const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const OFF_SEARCH = 'https://search.openfoodfacts.org/search';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const { q } = await req.json().catch(() => ({}));
  const url =
    `${OFF_SEARCH}?q=${encodeURIComponent(q ?? '')}` +
    '&countries_tags=en:colombia&page_size=25' +
    '&fields=code,product_name,brands,nutriments,serving_quantity';

  const res = await fetch(url, { headers: { 'User-Agent': 'FitMe/1.0 (fitme fitness app)' } });
  const text = await res.text();

  return new Response(text, {
    status: res.ok ? 200 : 502,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
});
