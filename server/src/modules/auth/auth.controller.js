const authService = require('./auth.service');
const { sendSuccess, sendError } = require('../../utils/response');

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return sendError(res, 'Email and password are required', 400);
    const result = await authService.login(email, password);
    return sendSuccess(res, result, 'Login successful');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return sendError(res, 'Refresh token required', 400);
    const result = await authService.refresh(refreshToken);
    return sendSuccess(res, result, 'Token refreshed');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
}

async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await authService.logout(refreshToken);
    return sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
}

async function me(req, res) {
  try {
    const { User } = require('../../models');
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
    });
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, user, 'User profile');
  } catch (err) {
    return sendError(res, err.message, 500);
  }
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return sendError(res, 'Both passwords required', 400);
    await authService.changePassword(req.user.id, currentPassword, newPassword);
    return sendSuccess(res, null, 'Password changed successfully');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
}

module.exports = { login, refresh, logout, me, changePassword };
