const levels = require('../../../shared/levels.json');
const PlayerProgress = require('../models/PlayerProgress');

const POINTS_PER_LEVEL = 100;
const PLAYER_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidPlayerId(playerId) {
  return PLAYER_ID_PATTERN.test(playerId);
}

function serializeProgress(progress) {
  return {
    completedLevels: [...progress.completedLevels].sort((a, b) => a - b),
    score: progress.score,
  };
}

async function getProgress(request, response) {
  const { playerId } = request.user;

  if (!isValidPlayerId(playerId)) {
    return response.status(400).json({ message: 'معرّف اللاعب غير صالح.' });
  }

  const progress = await PlayerProgress.findOne({ playerId });

  return response.json({
    progress: progress ? serializeProgress(progress) : { completedLevels: [], score: 0 },
  });
}

async function completeLevel(request, response) {
  const { playerId } = request.user;
  const levelNumber = Number(request.params.levelNumber);
  const { answerIndex } = request.body;

  if (!isValidPlayerId(playerId)) {
    return response.status(400).json({ message: 'معرّف اللاعب غير صالح.' });
  }

  if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > levels.length) {
    return response.status(404).json({ message: 'هذه المرحلة غير موجودة.' });
  }

  if (!Number.isInteger(answerIndex)) {
    return response.status(400).json({ message: 'اختر إجابة للمتابعة.' });
  }

  const level = levels[levelNumber - 1];
  if (answerIndex !== level.correctAnswerIndex) {
    return response.status(422).json({
      correct: false,
      message: 'إجابة غير صحيحة. حاول مرة أخرى.',
    });
  }

  const progress = await PlayerProgress.findOneAndUpdate(
    { playerId },
    { $setOnInsert: { playerId } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

  if (progress.completedLevels.includes(levelNumber)) {
    return response.json({
      correct: true,
      alreadyCompleted: true,
      progress: serializeProgress(progress),
    });
  }

  if (levelNumber !== progress.completedLevels.length + 1) {
    return response.status(409).json({
      message: 'أكمل المرحلة السابقة قبل المتابعة.',
    });
  }

  const updatedProgress = await PlayerProgress.findOneAndUpdate(
    {
      _id: progress._id,
      completedLevels: { $size: progress.completedLevels.length },
    },
    {
      $addToSet: { completedLevels: levelNumber },
      $inc: { score: POINTS_PER_LEVEL },
    },
    { new: true, runValidators: true },
  );

  if (!updatedProgress) {
    const latestProgress = await PlayerProgress.findById(progress._id);
    if (latestProgress?.completedLevels.includes(levelNumber)) {
      return response.json({
        correct: true,
        alreadyCompleted: true,
        progress: serializeProgress(latestProgress),
      });
    }

    return response.status(409).json({
      message: 'تغيّر تقدّمك. حاول الإجابة مرة أخرى.',
    });
  }

  return response.json({
    correct: true,
    alreadyCompleted: false,
    progress: serializeProgress(updatedProgress),
  });
}

module.exports = { completeLevel, getProgress };
