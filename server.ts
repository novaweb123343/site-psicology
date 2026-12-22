import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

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

// Bounded in-memory rate limits (no sensitive payloads logged)
const ipRateLimitMap = new Map<string, number[]>();
const emailCooldownMap = new Map<string, number>();

const IP_WINDOW_MS = 15 * 60 * 1000;
const IP_MAX_REQUESTS = 4;
const EMAIL_COOLDOWN_MS = 2 * 60 * 60 * 1000;

function cleanupRateMaps(now: number) {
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

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isValidEmailAddress(email: string): boolean {
  if (email.length < 5 || email.length > 150) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isDisposableEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase() || '';
  return DISPOSABLE_EMAIL_DOMAINS.has(domain);
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  // Non-secret status endpoint so the Admin Panel knows if server-side keys are configured
  app.get('/api/config/status', (_req, res) => {
    const emailProxyConfigured = Boolean(process.env.WEB3FORMS_ACCESS_KEY?.trim());
    const captchaConfigured = Boolean(process.env.HCAPTCHA_SECRET_KEY?.trim());
    res.json({
      serverReady: true,
      emailProxyConfigured,
      captchaConfigured,
    });
  });

  // Server-side appointment email proxy (keeps WEB3FORMS_ACCESS_KEY strictly on the server)
  app.post('/api/appointments', async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        res.status(400).json({ ok: false, error: 'Dados inválidos.' });
        return;
      }

      // Honeypot check: silently succeed to avoid teaching bots
      if (body.botcheck === true || body.botcheck === 'on' || body.botcheck === 'true') {
        res.status(200).json({ ok: true, emailSent: false });
        return;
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
        res.status(400).json({ ok: false, error: 'Informe um nome completo válido.' });
        return;
      }
      if (!isValidEmailAddress(email)) {
        res.status(400).json({ ok: false, error: 'Informe um e-mail válido.' });
        return;
      }
      if (email !== confirmEmail) {
        res.status(400).json({ ok: false, error: 'Os e-mails informados não coincidem.' });
        return;
      }
      if (isDisposableEmail(email)) {
        res.status(400).json({
          ok: false,
          error: 'Não aceitamos e-mails temporários. Use um e-mail pessoal válido.',
        });
        return;
      }
      if (phone.length < 8 || phone.length > 30) {
        res.status(400).json({ ok: false, error: 'Informe um telefone de contato válido.' });
        return;
      }
      if (!ALLOWED_SESSION_FORMATS.has(sessionFormat)) {
        res.status(400).json({ ok: false, error: 'Formato de sessão inválido.' });
        return;
      }
      if (!ALLOWED_DAY_TIMES.has(preferredDayTime)) {
        res.status(400).json({ ok: false, error: 'Período preferencial inválido.' });
        return;
      }

      const now = Date.now();
      cleanupRateMaps(now);

      const clientIp = getClientIp(req);
      const ipHistory = (ipRateLimitMap.get(clientIp) || []).filter(
        (t) => now - t < IP_WINDOW_MS
      );
      if (ipHistory.length >= IP_MAX_REQUESTS) {
        res.status(429).json({
          ok: false,
          error: 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.',
        });
        return;
      }

      const lastEmailAt = emailCooldownMap.get(email);
      if (lastEmailAt && now - lastEmailAt < EMAIL_COOLDOWN_MS) {
        const remainingMin = Math.ceil((EMAIL_COOLDOWN_MS - (now - lastEmailAt)) / 60000);
        res.status(429).json({
          ok: false,
          error: `Já recebemos uma solicitação recente deste e-mail. Tente novamente em cerca de ${remainingMin} min.`,
        });
        return;
      }

      // Optional server-side hCaptcha verification when secret is configured
      const hcaptchaSecret = process.env.HCAPTCHA_SECRET_KEY?.trim();
      if (hcaptchaSecret) {
        if (!hcaptchaToken) {
          res.status(400).json({
            ok: false,
            error: 'Confirme a verificação de segurança antes de enviar.',
          });
          return;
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
        const verifyJson = (await verifyRes.json()) as { success?: boolean };
        if (!verifyJson.success) {
          res.status(400).json({
            ok: false,
            error: 'A verificação de segurança falhou. Tente novamente.',
          });
          return;
        }
      }

      // Forward email via Web3Forms strictly on the server (key never exposed to client)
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
        const upstreamData = (await upstreamRes.json()) as { success?: boolean };
        if (upstreamRes.ok && upstreamData.success) {
          emailSent = true;
        } else {
          res.status(502).json({
            ok: false,
            error: 'Não foi possível enviar o e-mail no momento. Sua solicitação ficou registrada no painel.',
          });
          return;
        }
      }

      ipHistory.push(now);
      ipRateLimitMap.set(clientIp, ipHistory);
      emailCooldownMap.set(email, now);

      res.status(200).json({ ok: true, emailSent });
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Erro interno ao processar a solicitação.',
      });
    }
  });

  // Safe static route for export ZIP downloads in dev
  const exportsDir = path.resolve(__dirname, '.aistudio', 'exports');
  app.get('/site-pronto-netlify.zip', (_req, res, next) => {
    const target = path.resolve(exportsDir, 'site-pronto-netlify.zip');
    if (target.startsWith(exportsDir + path.sep) && fs.existsSync(target)) {
      res.download(target, 'site-pronto-netlify.zip');
      return;
    }
    next();
  });
  app.get('/codigo-fonte-github.zip', (_req, res, next) => {
    const target = path.resolve(exportsDir, 'codigo-fonte-github.zip');
    if (target.startsWith(exportsDir + path.sep) && fs.existsSync(target)) {
      res.download(target, 'codigo-fonte-github.zip');
      return;
    }
    next();
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
