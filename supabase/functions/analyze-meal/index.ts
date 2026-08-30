const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    calories: { type: 'NUMBER' },
    protein: { type: 'NUMBER' },
    carbs: { type: 'NUMBER' },
    fat: { type: 'NUMBER' },
    items: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: ['calories', 'protein', 'carbs', 'fat', 'items'],
};

const PROMPT =
  'Estimate the nutrition of the meal in this photo. Return calories in kcal and protein, carbs and fat in grams for the whole plate, plus the list of foods you recognize. If the image is not food, return zeros and an empty list.';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) {
    return jsonResponse({ error: 'Server is missing GEMINI_API_KEY' }, 500);
  }

  let image: string | undefined;
  let mimeType: string | undefined;
  let context: string | undefined;
  try {
    ({ image, mimeType, context } = await req.json());
  } catch {
    return jsonResponse({ error: 'Invalid request body' }, 400);
  }

  if (!image) {
    return jsonResponse({ error: 'Missing image' }, 400);
  }

  const prompt = context?.trim()
    ? `${PROMPT}\n\nAdditional context from the user: "${context.trim()}"`
    : PROMPT;

  const geminiResponse = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType ?? 'image/jpeg', data: image } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!geminiResponse.ok) {
    console.error('Gemini error', geminiResponse.status, await geminiResponse.text());
    return jsonResponse({ error: 'Vision request failed' }, 502);
  }

  const payload = await geminiResponse.json();
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    return jsonResponse({ error: 'Empty vision response' }, 502);
  }

  return new Response(text, {
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
});

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}
