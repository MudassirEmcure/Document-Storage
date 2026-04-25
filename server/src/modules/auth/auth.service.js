const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, RefreshToken } = require('../../models');
require('dotenv').config();

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
  );
}

async function login(email, password) {
  const user = await User.findOne({ where: { email, is_active: true } });
  if (!user) throw { status: 401, message: 'Invalid credentials' };

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw { status: 401, message: 'Invalid credentials' };

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.create({ user_id: user.id, token: refreshToken, expires_at: expiresAt });

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}

async function refresh(token) {
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw { status: 401, message: 'Invalid refresh token' };
  }

  const stored = await RefreshToken.findOne({ where: { token } });
  if (!stored || new Date(stored.expires_at) < new Date()) {
    throw { status: 401, message: 'Refresh token expired or not found' };
  }

  const user = await User.findByPk(decoded.id);
  if (!user || !user.is_active) throw { status: 401, message: 'User not found or inactive' };

  const accessToken = generateAccessToken(user);
  return { accessToken };
}

async function logout(token) {
  await RefreshToken.destroy({ where: { token } });
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findByPk(userId);
  if (!user) throw { status: 404, message: 'User not found' };

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) throw { status: 400, message: 'Current password is incorrect' };

  const hashed = await bcrypt.hash(newPassword, 12);
  await user.update({ password_hash: hashed });
}

module.exports = { login, refresh, logout, changePassword };
