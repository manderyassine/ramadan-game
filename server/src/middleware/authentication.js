const { createHmac, timingSafeEqual } = require('node:crypto');
const User = require('../models/User');

const COOKIE_NAME = 'ramadan-puzzle-session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getTokenSecret() {
  const secret = process.env.AUTH_TOKEN_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('إعداد AUTH_TOKEN_SECRET ناقص أو قصير جدًا.');
  }
  return secret;
}

function createSessionToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: String(userId),
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
  ).toString('base64url');
  const signature = createHmac('sha256', getTokenSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${signature}`;
}

function verifySessionToken(token) {
  if (typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  const expectedSignature = createHmac('sha256', getTokenSecret())
    .update(payload)
    .digest();
  const suppliedSignature = Buffer.from(signature, 'base64url');

  if (
    suppliedSignature.length !== expectedSignature.length
    || !timingSafeEqual(suppliedSignature, expectedSignature)
  ) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (
      typeof data.sub !== 'string'
      || !Number.isInteger(data.exp)
      || data.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function getSessionCookie(request) {
  const cookies = request.headers.cookie;
  if (typeof cookies !== 'string') return null;

  for (const cookie of cookies.split(';')) {
    const separator = cookie.indexOf('=');
    if (separator < 0 || cookie.slice(0, separator).trim() !== COOKIE_NAME) continue;
    return cookie.slice(separator + 1).trim();
  }

  return null;
}

function sessionCookie(token, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
}

function setSessionCookie(response, token) {
  response.setHeader('Set-Cookie', sessionCookie(token, SESSION_TTL_SECONDS));
}

function clearSessionCookie(response) {
  response.setHeader('Set-Cookie', sessionCookie('', 0));
}

async function requireAuthentication(request, response, next) {
  const token = getSessionCookie(request);
  if (!token) {
    return response.status(401).json({ message: 'سجّل الدخول للمتابعة.' });
  }

  const session = verifySessionToken(token);
  if (!session) {
    clearSessionCookie(response);
    return response.status(401).json({ message: 'انتهت الجلسة. سجّل الدخول مرة أخرى.' });
  }

  try {
    const user = await User.findById(session.sub).select('_id nickname +playerId');
    if (!user) {
      clearSessionCookie(response);
      return response.status(401).json({ message: 'الحساب غير موجود. سجّل الدخول مرة أخرى.' });
    }

    request.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  clearSessionCookie,
  createSessionToken,
  requireAuthentication,
  setSessionCookie,
};
