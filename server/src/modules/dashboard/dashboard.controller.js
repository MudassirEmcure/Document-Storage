const service = require('./dashboard.service');
const { sendSuccess, sendError } = require('../../utils/response');

const getStats = async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return sendSuccess(res, await service.getAdminStats());
    }
    return sendSuccess(res, await service.getUploaderStats(req.user.id));
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const getExpiring = async (req, res) => {
  try {
    const docs = await service.getExpiringDocuments(req.query.days || 30);
    return sendSuccess(res, docs);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

module.exports = { getStats, getExpiring };
