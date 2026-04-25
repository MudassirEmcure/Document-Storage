const express = require('express');
const router = express.Router();
const c = require('./dashboard.controller');
const auth = require('../../middleware/auth');
const roleGuard = require('../../middleware/roleGuard');

router.get('/stats', auth, roleGuard('admin', 'uploader'), c.getStats);
router.get('/expiring', auth, roleGuard('admin'), c.getExpiring);

module.exports = router;
