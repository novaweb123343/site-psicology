export async function onRequestGet({ env }) {
  const emailProxyConfigured = Boolean(String(env?.WEB3FORMS_ACCESS_KEY || '').trim());
  const captchaConfigured = Boolean(String(env?.HCAPTCHA_SECRET_KEY || '').trim());

  return new Response(
    JSON.stringify({
      serverReady: true,
      emailProxyConfigured,
      captchaConfigured,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Cache-Control': 'no-store',
      },
    }
  );
}
