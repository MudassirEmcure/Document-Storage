const express = require('express');
const router = express.Router();
const { sendSuccess, sendError } = require('../../utils/response');
const service = require('./audit.service');
const auth = require('../../middleware/auth');
const roleGuard = require('../../middleware/roleGuard');

router.get('/', auth, roleGuard('admin'), async (req, res) => {
  try {
    return sendSuccess(res, await service.getAuditLogs(req.query));
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
});

module.exports = router;
