const assert = require('node:assert/strict');
const test = require('node:test');
const { register, verifyPassword } = require('../src/controllers/authController');
const {
  createSessionToken,
  requireAuthentication,
} = require('../src/middleware/authentication');
const User = require('../src/models/User');

process.env.AUTH_TOKEN_SECRET = 'test-secret-with-more-than-thirty-two-bytes';

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('registration rejects invalid nicknames and short passwords', async (context) => {
  const createUser = context.mock.method(User, 'create', async () => {
    throw new Error('User.create should not be called for invalid credentials');
  });
  const response = createResponse();

  await register({ body: { nickname: 'a b', password: 'short' } }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(createUser.mock.callCount(), 0);
});

test('registration stores a password hash and starts an HTTP-only session', async (context) => {
  let savedUser;
  context.mock.method(User, 'create', async (fields) => {
    savedUser = fields;
    return { ...fields, _id: 'test-user-id' };
  });
  const response = createResponse();
  const password = 'ramadan-password';

  await register({ body: { nickname: 'قمر_رمضان', password } }, response);

  assert.equal(response.statusCode, 201);
  assert.deepEqual(response.body, { user: { nickname: 'قمر_رمضان' } });
  assert.notEqual(savedUser.passwordHash, password);
  assert.equal(await verifyPassword(password, savedUser.passwordSalt, savedUser.passwordHash), true);
  assert.equal(await verifyPassword('another-password', savedUser.passwordSalt, savedUser.passwordHash), false);
  assert.match(response.headers['Set-Cookie'], /HttpOnly; SameSite=Lax/u);
  assert.doesNotMatch(response.headers['Set-Cookie'], /Secure/u);
});

test('protected requests without a session are rejected', async () => {
  const response = createResponse();

  await requireAuthentication({ headers: {} }, response, () => {
    assert.fail('Unauthenticated request should not continue');
  });

  assert.equal(response.statusCode, 401);
});

test('a valid session loads its account player ID for progress requests', async (context) => {
  const account = {
    _id: 'test-user-id',
    nickname: 'قمر_رمضان',
    playerId: '4a3f7612-1c8b-4e51-9b77-50d5a77f46d0',
  };
  context.mock.method(User, 'findById', () => ({
    select: async (fields) => {
      assert.equal(fields, '_id nickname +playerId');
      return account;
    },
  }));
  const request = {
    headers: {
      cookie: `ramadan-puzzle-session=${createSessionToken(account._id)}`,
    },
  };
  const response = createResponse();
  let continued = false;

  await requireAuthentication(request, response, () => {
    continued = true;
  });

  assert.equal(continued, true);
  assert.equal(request.user.playerId, account.playerId);
});
