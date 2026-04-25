const express = require('express');
const router = express.Router();
const controller = require('./auth.controller');
const auth = require('../../middleware/auth');

router.post('/login', controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);
router.get('/me', auth, controller.me);
router.put('/change-password', auth, controller.changePassword);

module.exports = router;
