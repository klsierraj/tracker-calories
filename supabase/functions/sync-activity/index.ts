import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CLIENT_ID = '771546466428-3vh6lkb2jqbd2966q3n43oudk1f5jdfh.apps.googleusercontent.com';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const HEALTH_BASE = 'https://health.googleapis.com/v4';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const userClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } },
  );

  const { data: userData } = await userClient.auth.getUser();
  const user = userData.user;
  if (!user) return json({ error: 'unauthorized' }, 401);

  const { data: tokenRow } = await admin
    .from('google_health_tokens')
    .select('refresh_token')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!tokenRow) return json({ connected: false });

  const accessToken = await refreshAccessToken(tokenRow.refresh_token);
  if (!accessToken) return json({ connected: true, error: 'refresh_failed' });

  const body = await req.json().catch(() => ({}));
  const date: string = body.date ?? new Date().toISOString().slice(0, 10);
  const [year, month, day] = date.split('-').map(Number);

  const steps = await rollup('steps', accessToken, year, month, day);
  const calories = await rollup('active-energy-burned', accessToken, year, month, day);
  const totalCalories = await rollup('total-calories', accessToken, year, month, day);
  const heart = await rollup('heart-rate', accessToken, year, month, day);
  const exercises = await listExercise(accessToken, date);

  const stepsPoint = steps.body?.rollupDataPoints?.[0]?.steps;
  const stepsValue = Number(stepsPoint?.countSum ?? stepsPoint?.count_sum ?? 0) || 0;

  const calPoint = calories.body?.rollupDataPoints?.[0];
  const calObj = calPoint?.activeEnergyBurned ?? calPoint?.energy ?? calPoint?.activeCalories ?? {};
  const activeKcal =
    Math.round(Number(calObj?.kcalSum ?? calObj?.energySum ?? calObj?.kcal ?? 0)) || 0;

  const totalPoint = totalCalories.body?.rollupDataPoints?.[0];
  const totalObj = totalPoint?.totalCalories ?? totalPoint?.energy ?? {};
  const totalKcal =
    Math.round(Number(totalObj?.kcalSum ?? totalObj?.energySum ?? totalObj?.kcal ?? 0)) || 0;

  const hrPoint = heart.body?.rollupDataPoints?.[0]?.heartRate;
  const avgHr = hrPoint?.beatsPerMinuteAvg != null ? Math.round(hrPoint.beatsPerMinuteAvg) : null;
  const restingHr = hrPoint?.beatsPerMinuteMin != null ? Math.round(hrPoint.beatsPerMinuteMin) : null;

  const { data: summary } = await admin
    .from('activity')
    .upsert(
      {
        user_id: user.id,
        date,
        steps: stepsValue,
        active_kcal: activeKcal,
        total_kcal: totalKcal,
        avg_heart_rate: avgHr,
        resting_heart_rate: restingHr,
        source: 'google_health',
      },
      { onConflict: 'user_id,date' },
    )
    .select()
    .single();

  return json({ connected: true, summary, exerciseRaw: exercises, totalRaw: totalCalories });
});

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: Deno.env.get('GOOGLE_HEALTH_CLIENT_SECRET') ?? '',
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) {
    console.error('Refresh failed', res.status, await res.text());
    return null;
  }
  const tokens = await res.json();
  return tokens.access_token ?? null;
}

// deno-lint-ignore no-explicit-any
async function rollup(dataType: string, accessToken: string, y: number, m: number, d: number): Promise<any> {
  const res = await fetch(`${HEALTH_BASE}/users/me/dataTypes/${dataType}/dataPoints:dailyRollUp`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      range: {
        start: { date: { year: y, month: m, day: d }, time: { hours: 0, minutes: 0 } },
        end: { date: { year: y, month: m, day: d }, time: { hours: 23, minutes: 59, seconds: 59 } },
      },
      windowSizeDays: 1,
    }),
  });
  const text = await res.text();
  try {
    return { ok: res.ok, status: res.status, body: JSON.parse(text) };
  } catch {
    return { ok: res.ok, status: res.status, body: text };
  }
}

// deno-lint-ignore no-explicit-any
async function listExercise(accessToken: string, date: string): Promise<any> {
  const start = `${date}T00:00:00Z`;
  const next = new Date(start);
  next.setUTCDate(next.getUTCDate() + 1);
  const filter =
    `exercise.interval.start_time >= "${start}" AND exercise.interval.start_time < "${next.toISOString()}"`;
  const url =
    `${HEALTH_BASE}/users/me/dataTypes/exercise/dataPoints` +
    `?filter=${encodeURIComponent(filter)}&pageSize=50`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const text = await res.text();
  try {
    return { ok: res.ok, status: res.status, body: JSON.parse(text) };
  } catch {
    return { ok: res.ok, status: res.status, body: text };
  }
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}
