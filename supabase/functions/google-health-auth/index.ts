import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CLIENT_ID = '771546466428-3vh6lkb2jqbd2966q3n43oudk1f5jdfh.apps.googleusercontent.com';
const REDIRECT_URI = 'https://scenamfihinkrbnklxts.supabase.co/functions/v1/google-health-auth';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const appUrl = Deno.env.get('APP_URL') ?? 'http://localhost:5173';

  const fail = (reason: string, detail = '') =>
    redirectTo(`${appUrl}/?health=error&reason=${reason}${detail ? `&detail=${encodeURIComponent(detail)}` : ''}`);

  if (!code || !state) return fail('missing_params');

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: stateRow, error: stateError } = await admin
    .from('oauth_states')
    .select('user_id')
    .eq('state', state)
    .maybeSingle();
  if (stateError) return fail('state_query', stateError.message);
  if (!stateRow) return fail('bad_state');
  await admin.from('oauth_states').delete().eq('state', state);

  const clientSecret = Deno.env.get('GOOGLE_HEALTH_CLIENT_SECRET');
  if (!clientSecret) return fail('no_secret');

  const tokenRes = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: REDIRECT_URI,
    }),
  });

  const tokenText = await tokenRes.text();
  if (!tokenRes.ok) {
    console.error('Token exchange failed', tokenRes.status, tokenText);
    let googleError: string;
    try {
      googleError = JSON.parse(tokenText).error ?? String(tokenRes.status);
    } catch {
      googleError = String(tokenRes.status);
    }
    return fail('token_exchange', googleError);
  }

  const tokens = JSON.parse(tokenText);
  if (!tokens.refresh_token) return fail('no_refresh');

  const { error } = await admin
    .from('google_health_tokens')
    .upsert({ user_id: stateRow.user_id, refresh_token: tokens.refresh_token }, { onConflict: 'user_id' });
  if (error) return fail('store_failed', error.message);

  return redirectTo(`${appUrl}/?health=connected`);
});

function redirectTo(location: string): Response {
  return new Response(null, { status: 302, headers: { Location: location } });
}
