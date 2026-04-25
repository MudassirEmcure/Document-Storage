require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { sequelize, User, Entity, Location, Department, Document, DocumentIdSequence, Tag, DocumentTag, AuditLog, RefreshToken } = require('../src/models');

// Each test suite gets its own isolated context
function createTestContext() {
  const ctx = {
    adminToken: null,
    uploaderToken: null,
    userToken: null,
    adminUser: null,
    uploaderUser: null,
    regularUser: null,
    testEntity: null,
    testLocation: null,
    testDepartment: null,
  };

  async function setupDB() {
    await sequelize.authenticate();
  }

  async function teardownDB() {
    // Don't close — shared connection pool
  }

  async function createUsers() {
    const hash = await bcrypt.hash('Test@1234', 12);
    const ts = Date.now();
    ctx.adminUser = await User.create({
      name: 'Test Admin', email: `admin_${ts}_${Math.random().toString(36).slice(2)}@test.com`,
      password_hash: hash, role: 'admin',
    });
    ctx.uploaderUser = await User.create({
      name: 'Test Uploader', email: `uploader_${ts}_${Math.random().toString(36).slice(2)}@test.com`,
      password_hash: hash, role: 'uploader',
    });
    ctx.regularUser = await User.create({
      name: 'Test User', email: `user_${ts}_${Math.random().toString(36).slice(2)}@test.com`,
      password_hash: hash, role: 'user',
    });
  }

  async function loginAll() {
    const login = async (email) => {
      const res = await request(app).post('/api/auth/login').send({ email, password: 'Test@1234' });
      if (!res.body.data) throw new Error(`Login failed for ${email}: ${JSON.stringify(res.body)}`);
      return res.body.data.accessToken;
    };
    ctx.adminToken    = await login(ctx.adminUser.email);
    ctx.uploaderToken = await login(ctx.uploaderUser.email);
    ctx.userToken     = await login(ctx.regularUser.email);
  }

  async function createMasterData() {
    const ts = Date.now();
    ctx.testEntity     = await Entity.create({ name: `TestEntity_${ts}`, code: `TE${ts}`.slice(-6) });
    ctx.testLocation   = await Location.create({ name: `TestLocation_${ts}`, code: `TL${ts}`.slice(-6) });
    ctx.testDepartment = await Department.create({ name: `TestDept_${ts}`, code: `TD${ts}`.slice(-6) });
  }

  async function cleanupUsers() {
    const ids = [ctx.adminUser?.id, ctx.uploaderUser?.id, ctx.regularUser?.id].filter(Boolean);
    if (ids.length) {
      await Document.update({ is_active: false }, { where: { uploaded_by: ids } }).catch(() => {});
      await RefreshToken.destroy({ where: { user_id: ids } }).catch(() => {});
      await AuditLog.update({ user_id: null }, { where: { user_id: ids } }).catch(() => {});
      await User.update({ is_active: false }, { where: { id: ids } }).catch(() => {});
    }
  }

  async function cleanupMasterData() {
    if (ctx.testEntity)     await Entity.destroy({ where: { id: ctx.testEntity.id } }).catch(() => {});
    if (ctx.testLocation)   await Location.destroy({ where: { id: ctx.testLocation.id } }).catch(() => {});
    if (ctx.testDepartment) await Department.destroy({ where: { id: ctx.testDepartment.id } }).catch(() => {});
  }

  return {
    ctx,
    setupDB, teardownDB,
    createUsers, loginAll,
    createMasterData, cleanupUsers, cleanupMasterData,
  };
}

module.exports = {
  app,
  request,
  createTestContext,
  models: { User, Entity, Location, Department, Document, DocumentIdSequence, Tag, DocumentTag, AuditLog, RefreshToken },
};
