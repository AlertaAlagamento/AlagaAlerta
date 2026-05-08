import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { create, getNumericDate } from 'https://deno.land/x/djwt@v3.0.2/mod.ts';

// Secrets configurados via supabase secrets set
const FCM_PROJECT_ID = Deno.env.get('FCM_PROJECT_ID')!;
const FCM_CLIENT_EMAIL = Deno.env.get('FCM_CLIENT_EMAIL')!;
const FCM_PRIVATE_KEY = Deno.env.get('FCM_PRIVATE_KEY')!.replace(/\\n/g, '\n');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// Gera um token OAuth2 valido por 1 hora usando a Service Account
async function getAccessToken(): Promise<string> {
  const now = getNumericDate(0);
  const exp = getNumericDate(60 * 60); // expira em 1 hora

  const payload = {
    iss: FCM_CLIENT_EMAIL,
    sub: FCM_CLIENT_EMAIL,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
  };

  // Importa a chave privada RSA da Service Account
  const keyData = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(FCM_PRIVATE_KEY),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const jwt = await create({ alg: 'RS256', typ: 'JWT' }, payload, keyData);

  // Troca o JWT por um access token OAuth2
  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth2:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  const data = await resp.json();
  return data.access_token;
}

// Converte PEM para ArrayBuffer (necessario para crypto.subtle)
function pemToArrayBuffer(pem: string): ArrayBuffer {
  const base64 = pem
    .replace(/-----BEGIN.*?-----/g, '')
    .replace(/-----END.*?-----/g, '')
    .replace(/\s/g, '');
  const binary = atob(base64);
  const buffer = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) buffer[i] = binary.charCodeAt(i);
  return buffer.buffer;
}

// Normaliza cidade para comparacao consistente
const normalizarCidade = (cidade: string) =>
  cidade
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

serve(async req => {
  try {
    const { record: alerta } = await req.json();
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE);

    // Busca usuarios da mesma cidade (exceto o criador)
    const cidadeNorm = normalizarCidade(alerta.cidade ?? '');
    const { data: usuarios } = await supabase
      .from('usuarios')
      .select('fcm_token, cidade')
      .not('fcm_token', 'is', null)
      .neq('id', alerta.criador_id);

    const tokens = (usuarios ?? [])
      .filter(u => normalizarCidade(u.cidade ?? '') === cidadeNorm)
      .map(u => u.fcm_token)
      .filter(Boolean);

    if (!tokens.length) return new Response(JSON.stringify({ enviados: 0 }));

    // Gera o token OAuth2 UMA VEZ para todos os envios
    const accessToken = await getAccessToken();
    const fcmUrl = `https://fcm.googleapis.com/v1/projects/${FCM_PROJECT_ID}/messages:send`;

    // FCM v1: envia UM token por request (sem batch)
    let enviados = 0;
    for (const token of tokens) {
      const resp = await fetch(fcmUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          message: {
            token,
            notification: {
              title: `Alerta ${alerta.nivel.toUpperCase()}: ${alerta.titulo}`,
              body: alerta.descricao.substring(0, 100),
            },
            data: { alertaId: String(alerta.id) },
          },
        }),
      });
      if (resp.ok) enviados++;
      else {
        const err = await resp.json();
        console.error('FCM erro token:', token, err);
      }
    }

    return new Response(JSON.stringify({ enviados, total: tokens.length }));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Edge Function erro:", message);
    return new Response(JSON.stringify({ erro: message }), { status: 500 });
  }
});
