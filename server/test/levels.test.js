const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const levels = require('../../shared/levels.json');
const { getLevels } = require('../src/controllers/levelsController');
const { completeLevel } = require('../src/controllers/progressController');
const PlayerProgress = require('../src/models/PlayerProgress');
const dialectExpression = /(?<![\p{Script=Arabic}\p{M}])(?:شنوة|كيفاش|وقتاش|باش|برشا|نحبّوا|نستعملوا|نقولوا|نقرؤوه|نعاونوا|نعطيو|يجي|يصوموا|نرويوا|موش|علاش)(?![\p{Script=Arabic}\p{M}])/u;

function createResponse() {
  return {
    statusCode: 200,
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

test('the game has 30 consecutive Fusha Arabic levels with four valid answers each', () => {
  assert.equal(levels.length, 30);
  assert.deepEqual(
    levels.map((level) => level.puzzlePieces),
    [...Array(4).fill(4), ...Array(10).fill(6), ...Array(10).fill(9), ...Array(6).fill(12)],
  );

  levels.forEach((level, index) => {
    assert.equal(level.id, index + 1);
    assert.equal(level.image, `/img/${level.id}.jpg`);
    assert.equal(level.answers.length, 4);
    assert.ok(level.correctAnswerIndex >= 0);
    assert.ok(level.correctAnswerIndex < level.answers.length);
    assert.ok(level.question.length > 0);
    assert.ok(level.imageAlt.length > 0);
    assert.ok(level.explanation.length > 0);
    const visibleText = [
      level.title,
      level.imageAlt,
      level.question,
      ...level.answers,
      level.explanation,
    ];
    assert.ok(visibleText.every((text) => /\p{Script=Arabic}/u.test(text)));
    assert.ok(visibleText.every((text) => !dialectExpression.test(text)));
    assert.ok(fs.existsSync(path.join(__dirname, '../../client/public', level.image)));
  });
});

test('the levels API response does not include correct answer indexes', () => {
  let responseBody;
  getLevels({}, {
    json(body) {
      responseBody = body;
    },
  });

  assert.equal(responseBody.levels.length, 30);
  assert.ok(responseBody.levels.every((level) => !('correctAnswerIndex' in level)));
});

test('an incorrect answer is rejected before progress can be saved', async () => {
  const response = createResponse();

  await completeLevel(
    {
      user: { playerId: '4a3f7612-1c8b-4e51-9b77-50d5a77f46d0' },
      params: { levelNumber: '1' },
      body: { answerIndex: (levels[0].correctAnswerIndex + 1) % 4 },
    },
    response,
  );

  assert.equal(response.statusCode, 422);
  assert.equal(response.body.correct, false);
});

test('a correct answer saves one completion and awards 100 points', async (context) => {
  let scoreUpdate;
  const savedProgress = {
    _id: 'progress-record',
    completedLevels: [1],
    score: 100,
  };

  context.mock.method(PlayerProgress, 'findOneAndUpdate', async (_filter, update) => {
    if (update.$setOnInsert) {
      return { _id: 'progress-record', completedLevels: [], score: 0 };
    }

    scoreUpdate = update;
    return savedProgress;
  });

  const response = createResponse();
  await completeLevel(
    {
      user: { playerId: '4a3f7612-1c8b-4e51-9b77-50d5a77f46d0' },
      params: { levelNumber: '1' },
      body: { answerIndex: levels[0].correctAnswerIndex },
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.progress.completedLevels, [1]);
  assert.equal(response.body.progress.score, 100);
  assert.deepEqual(scoreUpdate.$addToSet, { completedLevels: 1 });
  assert.deepEqual(scoreUpdate.$inc, { score: 100 });
});

test('a correct answer cannot skip an unfinished level', async (context) => {
  const findProgress = context.mock.method(
    PlayerProgress,
    'findOneAndUpdate',
    async () => ({ _id: 'progress-record', completedLevels: [], score: 0 }),
  );
  const response = createResponse();

  await completeLevel(
    {
      user: { playerId: '4a3f7612-1c8b-4e51-9b77-50d5a77f46d0' },
      params: { levelNumber: '2' },
      body: { answerIndex: levels[1].correctAnswerIndex },
    },
    response,
  );

  assert.equal(response.statusCode, 409);
  assert.equal(findProgress.mock.callCount(), 1);
});
