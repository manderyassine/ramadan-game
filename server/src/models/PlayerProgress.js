const mongoose = require('mongoose');

const playerProgressSchema = new mongoose.Schema(
  {
    playerId: {
      type: String,
      required: true,
      unique: true,
    },
    completedLevels: {
      type: [{ type: Number, min: 1, max: 30 }],
      default: [],
    },
    score: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('PlayerProgress', playerProgressSchema);
