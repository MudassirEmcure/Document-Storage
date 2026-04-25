const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/response');
require('dotenv').config();

const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  // Also accept token from query string (for iframe/img preview)
  const queryToken = req.query.token;

  let token;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (queryToken) {
    token = queryToken;
  } else {
    return sendError(res, 'No token provided', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return sendError(res, 'Invalid or expired token', 401);
  }
};

module.exports = auth;
