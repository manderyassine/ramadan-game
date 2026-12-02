const express = require('express');
const { getCurrentUser, login, logout, register } = require('../controllers/authController');
const { getLevels } = require('../controllers/levelsController');
const { completeLevel, getProgress } = require('../controllers/progressController');
const { requireAuthentication } = require('../middleware/authentication');

const router = express.Router();

router.get('/health', (_request, response) => response.json({ status: 'ok' }));
router.get('/levels', getLevels);
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/logout', logout);
router.get('/auth/me', requireAuthentication, getCurrentUser);
router.get('/progress', requireAuthentication, getProgress);
router.post('/progress/levels/:levelNumber', requireAuthentication, completeLevel);

module.exports = router;
