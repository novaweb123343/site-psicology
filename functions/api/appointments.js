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

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') {
    return jsonResponse(405, { ok: false, error: 'Method not allowed.' });
  }

  try {
    const rawText = await request.text();
    if (rawText.length > 32768) {
      return jsonResponse(413, { ok: false, error: 'Payload too large.' });
    }

    const body = rawText ? JSON.parse(rawText) : null;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse(400, { ok: false, error: 'Invalid request data.' });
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
      return jsonResponse(400, { ok: false, error: 'Please enter a valid full name.' });
    }
    if (!isValidEmailAddress(email)) {
      return jsonResponse(400, { ok: false, error: 'Please enter a valid email address.' });
    }
    if (email !== confirmEmail) {
      return jsonResponse(400, { ok: false, error: 'Email addresses do not match.' });
    }
    if (isDisposableEmail(email)) {
      return jsonResponse(400, {
        ok: false,
        error: 'Disposable email addresses are not accepted. Please use a personal email.',
      });
    }
    if (phone.length < 8 || phone.length > 30) {
      return jsonResponse(400, { ok: false, error: 'Please enter a valid phone number.' });
    }
    if (!ALLOWED_SESSION_FORMATS.has(sessionFormat)) {
      return jsonResponse(400, { ok: false, error: 'Invalid session format.' });
    }
    if (!ALLOWED_DAY_TIMES.has(preferredDayTime)) {
      return jsonResponse(400, { ok: false, error: 'Invalid preferred time.' });
    }

    const now = Date.now();
    cleanupRateMaps(now);

    const forwarded =
      request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '';
    const clientIp = forwarded.split(',')[0].trim() || 'unknown';
    const ipHistory = (ipRateLimitMap.get(clientIp) || []).filter((t) => now - t < IP_WINDOW_MS);
    if (ipHistory.length >= IP_MAX_REQUESTS) {
      return jsonResponse(429, {
        ok: false,
        error: 'Too many attempts. Please wait a few minutes and try again.',
      });
    }

    const lastEmailAt = emailCooldownMap.get(email);
    if (lastEmailAt && now - lastEmailAt < EMAIL_COOLDOWN_MS) {
      const remainingMin = Math.ceil((EMAIL_COOLDOWN_MS - (now - lastEmailAt)) / 60000);
      return jsonResponse(429, {
        ok: false,
        error: `We already received a recent request from this email. Try again in about ${remainingMin} min.`,
      });
    }

    const hcaptchaSecret = String(env?.HCAPTCHA_SECRET_KEY || '').trim();
    if (hcaptchaSecret) {
      if (!hcaptchaToken) {
        return jsonResponse(400, {
          ok: false,
          error: 'Please complete the security verification before submitting.',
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
          error: 'Security verification failed. Please try again.',
        });
      }
    }

    const web3formsKey = String(env?.WEB3FORMS_ACCESS_KEY || '').trim();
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
          subject: 'New Session Request - NovaWeb',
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
          error: 'Unable to send email right now. Your request was saved in the panel.',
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
      error: 'Internal error processing request.',
    });
  }
}
