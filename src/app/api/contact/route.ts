import { isIP } from 'node:net';
import { createTransport } from 'nodemailer';
import { site } from '../../site';

export const runtime = 'nodejs';
export const maxDuration = 30;

const maxBodyBytes = 16 * 1024;
const smtpDeadlineMs = 22_000;
const rateWindowMs = 60_000;
const maxPerAddress = 5;
const maxPerInstance = 20;
const officialOrigin = new URL(site.url).origin;
const receivedDate = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'long',
  timeStyle: 'long',
  timeZone: 'America/Mexico_City',
});

type ContactError = 'invalid' | 'blocked' | 'rate_limited' | 'unconfigured' | 'rejected' | 'temporary' | 'uncertain';
type ContactFields = { nombre: string; email: string; telefono: string; empresa: string; mensaje: string };

// These counters only protect the current instance. Their size is bounded by maxPerInstance.
const requestsByAddress = new Map<string, number>();
let windowEndsAt = 0;
let requestsInWindow = 0;

function contactError(code: ContactError, status: number, retryAfter?: number) {
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (retryAfter !== undefined) headers.set('Retry-After', String(retryAfter));
  return Response.json({ ok: false, code }, { status, headers });
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  if (!origin || (fetchSite !== null && fetchSite !== 'same-origin')) return false;
  if (origin === officialOrigin) return true;

  const deploymentHosts = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL];
  if (deploymentHosts.some((host) => host && origin === `https://${host}`)) return true;

  if (process.env.VERCEL || !URL.canParse(origin)) return false;
  const url = new URL(origin);
  const isLoopback = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]';
  return isLoopback && url.protocol === 'http:' && url.origin === origin &&
    (url.host === request.headers.get('host') || origin === new URL(request.url).origin);
}

async function readContactBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError('Empty body');

  const bytes = new Uint8Array(maxBodyBytes);
  let offset = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.byteLength > maxBodyBytes) {
        void reader.cancel().catch(() => undefined);
        throw new RangeError('Body too large');
      }
      bytes.set(value, offset);
      offset += value.byteLength;
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, offset)));
  } finally {
    reader.releaseLock();
  }
}

function isEmail(value: string): boolean {
  return value.length <= 254 && value.indexOf('@') <= 64 &&
    /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(value);
}

function normalizeFields(body: Record<string, unknown>): ContactFields | null {
  const { nombre, email, telefono, empresa = '', mensaje } = body;
  if (typeof nombre !== 'string' || nombre.length > 120 || !nombre.trim() ||
      typeof email !== 'string' || !isEmail(email) || /[\r\n]/.test(email) ||
      typeof telefono !== 'string' || telefono.length > 25 ||
      !/^\+?(?:[ ().-]*\d){7,15}[ ().-]*$/.test(telefono.trim()) ||
      typeof empresa !== 'string' || empresa.length > 150 ||
      typeof mensaje !== 'string' || mensaje.length > 3000 || !mensaje.trim()) {
    return null;
  }

  return { nombre: nombre.trim(), email, telefono: telefono.trim(), empresa: empresa.trim(), mensaje: mensaje.trim() };
}

function consumeContactQuota(request: Request): number | null {
  const now = Date.now();
  if (now >= windowEndsAt) {
    windowEndsAt = now + rateWindowMs;
    requestsInWindow = 0;
    requestsByAddress.clear();
  }

  const forwarded = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for') : null;
  const address = forwarded && isIP(forwarded) ? forwarded : 'unknown';
  const count = requestsByAddress.get(address) ?? 0;
  if (count >= maxPerAddress || requestsInWindow >= maxPerInstance) {
    return Math.ceil((windowEndsAt - now) / 1000);
  }

  requestsByAddress.set(address, count + 1);
  requestsInWindow++;
  return null;
}

function smtpSettings() {
  const { SMTP_HOST: host, SMTP_PORT: port, SMTP_USER: user, SMTP_PASS: pass, CONTACT_EMAIL: to } = process.env;
  if (host !== 'smtp.gmail.com' || port !== '465' || !user || !pass?.trim() || !to ||
      !isEmail(user) || !isEmail(to) || /[\r\n]/.test(user + to)) {
    return null;
  }
  return { host, port: Number(port), user, pass, to };
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function renderContact(fields: ContactFields, receivedAt: Date) {
  const rows = [
    ['Nombre completo', fields.nombre],
    ['Correo electrónico', fields.email],
    ['Teléfono', fields.telefono],
    ['Empresa', fields.empresa || 'Sin especificar'],
    ['Fecha y hora de recepción', receivedDate.format(receivedAt)],
  ];

  return {
    text: `Nuevo contacto de CleanCore360\n\n${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\nMensaje:\n${fields.mensaje}`,
    html: `<div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.5;max-width:640px">
      <h1 style="color:#0369a1;font-size:24px">Nuevo contacto de CleanCore360</h1>
      <table style="width:100%;border-collapse:collapse;background:#f0f9ff">
        ${rows.map(([label, value]) => `<tr><th scope="row" style="text-align:left;vertical-align:top;padding:8px 12px">${label}</th><td style="padding:8px 12px;overflow-wrap:anywhere">${escapeHtml(value)}</td></tr>`).join('')}
      </table>
      <h2 style="font-size:18px">Mensaje</h2>
      <div style="overflow-wrap:anywhere">${escapeHtml(fields.mensaje).replace(/\r\n|\r|\n/g, '<br>')}</div>
    </div>`,
  };
}

function smtpFailure(error: unknown) {
  if (typeof error !== 'object' || error === null) return contactError('uncertain', 504);

  const code = 'code' in error ? error.code : undefined;
  const reply = 'responseCode' in error ? error.responseCode : undefined;
  if (code === 'EAUTH') return contactError('rejected', 502);
  if (typeof reply === 'number' && reply >= 400 && reply < 500) return contactError('temporary', 503);
  if (reply === 503) return contactError('temporary', 503);
  if (typeof reply === 'number' && reply >= 500 && reply < 600) return contactError('rejected', 502);
  if (code === 'EDNS' || code === 'ECONNREFUSED' || code === 'ETLS') return contactError('temporary', 503);
  return contactError('uncertain', 504);
}

export async function POST(request: Request) {
  const receivedAt = new Date();
  if (!isAllowedOrigin(request)) return contactError('blocked', 403);
  if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    return contactError('invalid', 415);
  }
  if (Number(request.headers.get('content-length')) > maxBodyBytes) return contactError('invalid', 413);

  let body: unknown;
  try {
    body = await readContactBody(request);
  } catch (error) {
    return contactError('invalid', error instanceof RangeError ? 413 : 400);
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return contactError('invalid', 400);
  if ('website' in body && body.website !== '') return contactError('blocked', 403);

  const fields = normalizeFields(body as Record<string, unknown>);
  if (!fields) return contactError('invalid', 400);

  const smtp = smtpSettings();
  if (!smtp) return contactError('unconfigured', 503);
  const retryAfter = consumeContactQuota(request);
  if (retryAfter !== null) return contactError('rate_limited', 429, retryAfter);

  try {
    const transporter = createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: true,
      auth: { user: smtp.user, pass: smtp.pass },
      tls: { rejectUnauthorized: true, minVersion: 'TLSv1.2' },
      dnsTimeout: 4_000,
      connectionTimeout: 5_000,
      greetingTimeout: 5_000,
      socketTimeout: 10_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    const mail = await transporter.sendMail({
      from: { name: 'CleanCore360', address: smtp.user },
      to: smtp.to,
      replyTo: fields.email,
      subject: 'Nuevo contacto desde CleanCore360 Landing',
      ...renderContact(fields, receivedAt),
      signal: AbortSignal.timeout(smtpDeadlineMs),
    });

    const recipient = smtp.to.toLowerCase();
    if (mail.accepted.some((address) => address.toLowerCase() === recipient)) {
      return Response.json({ ok: true, code: 'accepted' }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (mail.rejected.some((address) => address.toLowerCase() === recipient)) {
      const rejection = mail.rejectedErrors?.[0];
      return rejection ? smtpFailure(rejection) : contactError('rejected', 502);
    }
    return contactError('uncertain', 504);
  } catch (error) {
    return smtpFailure(error);
  }
}
