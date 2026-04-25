const service = require('./search.service');
const { sendSuccess, sendError } = require('../../utils/response');

const search = async (req, res) => {
  try {
    const result = await service.search(req.query, req.user.id);
    return sendSuccess(res, result);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

module.exports = { search };
