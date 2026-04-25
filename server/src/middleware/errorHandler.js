const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('Unhandled error:', err);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'File too large. Maximum size is 20MB', 400);
    }
    return sendError(res, err.message, 400);
  }

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const messages = err.errors.map((e) => e.message).join(', ');
    return sendError(res, messages, 400);
  }

  return sendError(res, err.message || 'Internal server error', err.status || 500);
};

module.exports = errorHandler;
