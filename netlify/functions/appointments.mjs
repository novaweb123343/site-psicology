const ALLOWED_SESSION_FORMATS = new Set([
  'Online (Brasil e exterior)',
  'Presencial',
]);

const ALLOWED_DAY_TIMES = new Set([
  'Manhã',
  'Tarde',
  'Noite',
  'Horário flexível',
]);

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'tempmail.com',
  'temp-mail.org',
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'yopmail.com',
  'throwawaymail.com',
  'trashmail.com',
  'sharklasers.com',
  'fakeinbox.com',
]);

const ipRateLimitMap = new Map();
const emailCooldownMap = new Map();

const IP_WINDOW_MS = 15 * 60 * 1000;
const IP_MAX_REQUESTS = 4;
const EMAIL_COOLDOWN_MS = 2 * 60 * 60 * 1000;

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'no-store',
    },
  });
}

function isValidEmailAddress(email) {
  if (email.length < 5 || email.length > 150) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isDisposableEmail(email) {
  const domain = email.split('@')[1]?.toLowerCase() || '';
  return DISPOSABLE_EMAIL_DOMAINS.has(domain);
}

function cleanupRateMaps(now) {
  if (ipRateLimitMap.size > 500) {
    for (const [ip, timestamps] of ipRateLimitMap.entries()) {
      const recent = timestamps.filter((t) => now - t < IP_WINDOW_MS);
      if (recent.length === 0) ipRateLimitMap.delete(ip);
      else ipRateLimitMap.set(ip, recent);
    }
  }
  if (emailCooldownMap.size > 500) {
    for (const [email, ts] of emailCooldownMap.entries()) {
      if (now - ts >= EMAIL_COOLDOWN_MS) emailCooldownMap.delete(email);
    }
  }
}

export default async (req) => {
  if (req.method !== 'POST') {
    return jsonResponse(405, { ok: false, error: 'Método não permitido.' });
  }

  try {
    const rawText = await req.text();
    if (rawText.length > 32768) {
      return jsonResponse(413, { ok: false, error: 'Payload muito grande.' });
    }

    const body = rawText ? JSON.parse(rawText) : null;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse(400, { ok: false, error: 'Dados inválidos.' });
    }

    // Honeypot check: silently succeed
    if (body.botcheck === true || body.botcheck === 'on' || body.botcheck === 'true') {
      return jsonResponse(200, { ok: true, emailSent: false });
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const confirmEmail =
      typeof body.confirmEmail === 'string' ? body.confirmEmail.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const sessionFormat =
      typeof body.sessionFormat === 'string' ? body.sessionFormat.trim() : '';
    const preferredDayTime =
      typeof body.preferredDayTime === 'string' ? body.preferredDayTime.trim() : '';
    const hcaptchaToken =
      typeof body.hcaptchaToken === 'string' ? body.hcaptchaToken.trim() : '';

    if (fullName.length < 2 || fullName.length > 100) {
      return jsonResponse(400, { ok: false, error: 'Informe um nome completo válido.' });
    }
    if (!isValidEmailAddress(email)) {
      return jsonResponse(400, { ok: false, error: 'Informe um e-mail válido.' });
    }
    if (email !== confirmEmail) {
      return jsonResponse(400, { ok: false, error: 'Os e-mails informados não coincidem.' });
    }
    if (isDisposableEmail(email)) {
      return jsonResponse(400, {
        ok: false,
        error: 'Não aceitamos e-mails temporários. Use um e-mail pessoal válido.',
      });
    }
    if (phone.length < 8 || phone.length > 30) {
      return jsonResponse(400, { ok: false, error: 'Informe um telefone de contato válido.' });
    }
    if (!ALLOWED_SESSION_FORMATS.has(sessionFormat)) {
      return jsonResponse(400, { ok: false, error: 'Formato de sessão inválido.' });
    }
    if (!ALLOWED_DAY_TIMES.has(preferredDayTime)) {
      return jsonResponse(400, { ok: false, error: 'Período preferencial inválido.' });
    }

    const now = Date.now();
    cleanupRateMaps(now);

    const forwarded = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || '';
    const clientIp = forwarded.split(',')[0].trim() || 'unknown';
    const ipHistory = (ipRateLimitMap.get(clientIp) || []).filter((t) => now - t < IP_WINDOW_MS);
    if (ipHistory.length >= IP_MAX_REQUESTS) {
      return jsonResponse(429, {
        ok: false,
        error: 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.',
      });
    }

    const lastEmailAt = emailCooldownMap.get(email);
    if (lastEmailAt && now - lastEmailAt < EMAIL_COOLDOWN_MS) {
      const remainingMin = Math.ceil((EMAIL_COOLDOWN_MS - (now - lastEmailAt)) / 60000);
      return jsonResponse(429, {
        ok: false,
        error: `Já recebemos uma solicitação recente deste e-mail. Tente novamente em cerca de ${remainingMin} min.`,
      });
    }

    const hcaptchaSecret = process.env.HCAPTCHA_SECRET_KEY?.trim();
    if (hcaptchaSecret) {
      if (!hcaptchaToken) {
        return jsonResponse(400, {
          ok: false,
          error: 'Confirme a verificação de segurança antes de enviar.',
        });
      }
      const verifyParams = new URLSearchParams({
        secret: hcaptchaSecret,
        response: hcaptchaToken,
      });
      const verifyRes = await fetch('https://hcaptcha.com/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: verifyParams,
      });
      const verifyJson = await verifyRes.json();
      if (!verifyJson?.success) {
        return jsonResponse(400, {
          ok: false,
          error: 'A verificação de segurança falhou. Tente novamente.',
        });
      }
    }

    const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
    let emailSent = false;

    if (web3formsKey) {
      const upstreamRes = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: 'Nova Solicitação de Sessão - NovaWeb',
          from_name: 'NovaWeb',
          replyto: email,
          nome: fullName,
          email,
          telefone: phone,
          formato: sessionFormat,
          horario_preferencial: preferredDayTime,
        }),
      });
      const upstreamData = await upstreamRes.json();
      if (upstreamRes.ok && upstreamData?.success) {
        emailSent = true;
      } else {
        return jsonResponse(502, {
          ok: false,
          error: 'Não foi possível enviar o e-mail no momento. Sua solicitação ficou registrada no painel.',
        });
      }
    }

    ipHistory.push(now);
    ipRateLimitMap.set(clientIp, ipHistory);
    emailCooldownMap.set(email, now);

    return jsonResponse(200, { ok: true, emailSent });
  } catch {
    return jsonResponse(500, {
      ok: false,
      error: 'Erro interno ao processar a solicitação.',
    });
  }
};
