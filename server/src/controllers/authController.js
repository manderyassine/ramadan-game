const { randomBytes, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const User = require('../models/User');
const { clearSessionCookie, createSessionToken, setSessionCookie } = require('../middleware/authentication');

const scryptAsync = promisify(scrypt);
const PASSWORD_KEY_LENGTH = 64;
const DUMMY_SALT = 'ramadan-puzzle-login-check';
const DUMMY_HASH = Buffer.alloc(PASSWORD_KEY_LENGTH).toString('hex');
const NICKNAME_PATTERN = /^[\p{L}0-9_-]{3,24}$/u;

function normalizeNickname(nickname) {
  if (typeof nickname !== 'string') return null;

  const normalized = nickname.normalize('NFKC').trim();
  if (!NICKNAME_PATTERN.test(normalized)) return null;

  return {
    nickname: normalized,
    nicknameKey: normalized.toLowerCase(),
  };
}

function isValidPassword(password) {
  if (typeof password !== 'string') return false;
  const length = Array.from(password).length;
  return length >= 8 && length <= 128 && Buffer.byteLength(password, 'utf8') <= 1024;
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt, PASSWORD_KEY_LENGTH);
  return { passwordSalt: salt, passwordHash: hash.toString('hex') };
}

async function verifyPassword(password, salt, expectedHash) {
  const expected = Buffer.from(expectedHash, 'hex');
  const derived = await scryptAsync(password, salt, PASSWORD_KEY_LENGTH);
  return expected.length === derived.length && timingSafeEqual(derived, expected);
}

function publicUser(user) {
  return { nickname: user.nickname };
}

async function register(request, response) {
  const { nickname, password } = request.body || {};
  const normalized = normalizeNickname(nickname);

  if (!normalized) {
    return response.status(400).json({
      message: 'اختر اسمًا مستعارًا من 3 إلى 24 حرفًا أو رقمًا، دون مسافات.',
    });
  }
  if (!isValidPassword(password)) {
    return response.status(400).json({
      message: 'يجب أن تتكوّن كلمة المرور من 8 إلى 128 حرفًا.',
    });
  }

  const passwordFields = await hashPassword(password);
  let user;
  try {
    user = await User.create({
      ...normalized,
      playerId: randomUUID(),
      ...passwordFields,
    });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'هذا الاسم مستخدم بالفعل. اختر اسمًا آخر.' });
    }
    throw error;
  }

  setSessionCookie(response, createSessionToken(user._id));
  return response.status(201).json({ user: publicUser(user) });
}

async function login(request, response) {
  const { nickname, password } = request.body || {};
  const normalized = normalizeNickname(nickname);

  if (!normalized || !isValidPassword(password)) {
    return response.status(400).json({ message: 'أدخل الاسم المستعار وكلمة المرور.' });
  }

  const user = await User.findOne({ nicknameKey: normalized.nicknameKey })
    .select('+passwordSalt +passwordHash');
  const salt = user ? user.passwordSalt : DUMMY_SALT;
  const expectedHash = user ? user.passwordHash : DUMMY_HASH;
  const passwordMatches = await verifyPassword(password, salt, expectedHash);

  if (!user || !passwordMatches) {
    return response.status(401).json({ message: 'الاسم المستعار أو كلمة المرور غير صحيحة.' });
  }

  setSessionCookie(response, createSessionToken(user._id));
  return response.json({ user: publicUser(user) });
}

function getCurrentUser(request, response) {
  return response.json({ user: publicUser(request.user) });
}

function logout(_request, response) {
  clearSessionCookie(response);
  return response.json({ message: 'تم تسجيل الخروج.' });
}

module.exports = {
  getCurrentUser,
  hashPassword,
  login,
  logout,
  normalizeNickname,
  register,
  verifyPassword,
};
