const levels = require('../../../shared/levels.json');

function getLevels(_request, response) {
  const publicLevels = levels.map(({ correctAnswerIndex, ...level }) => level);
  response.json({ levels: publicLevels });
}

module.exports = { getLevels };
