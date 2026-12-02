const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    nickname: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 24,
    },
    nicknameKey: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    playerId: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    passwordSalt: {
      type: String,
      required: true,
      select: false,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('User', userSchema);
