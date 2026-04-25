const { app, request, createTestContext, models } = require('./helpers');
const { ctx, setupDB, teardownDB, createUsers, loginAll, cleanupUsers } = createTestContext();
const { Entity, Location, Department, User } = models;

let createdEntityId, createdLocationId, createdDeptId, createdUserId;

beforeAll(async () => {
  await setupDB();
  await createUsers();
  await loginAll();
});

afterAll(async () => {
  if (createdDeptId)     await Department.destroy({ where: { id: createdDeptId } }).catch(() => {});
  if (createdLocationId) await Location.destroy({ where: { id: createdLocationId } }).catch(() => {});
  if (createdEntityId)   await Entity.destroy({ where: { id: createdEntityId } }).catch(() => {});
  if (createdUserId)     await User.update({ is_active: false }, { where: { id: createdUserId } }).catch(() => {});
  await cleanupUsers();
  await teardownDB();
});

describe('Admin role guard', () => {
  test('uploader cannot access admin endpoints', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${ctx.uploaderToken}`);
    expect(res.status).toBe(403);
  });

  test('user cannot access admin endpoints', async () => {
    const res = await request(app)
      .get('/api/admin/entities')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(403);
  });
});

describe('Admin Entities CRUD', () => {
  const code = `EC${Date.now()}`.slice(-6);

  test('admin can create entity', async () => {
    const res = await request(app)
      .post('/api/admin/entities')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({ name: `Test Entity ${Date.now()}`, code });
    expect(res.status).toBe(201);
    expect(res.body.data.code).toBe(code.toUpperCase());
    createdEntityId = res.body.data.id;
  });

  test('duplicate code returns 400', async () => {
    const res = await request(app)
      .post('/api/admin/entities')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({ name: 'Another Entity', code });
    expect(res.status).toBe(400);
  });

  test('admin can list entities', async () => {
    const res = await request(app)
      .get('/api/admin/entities')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('admin can update entity', async () => {
    const res = await request(app)
      .put(`/api/admin/entities/${createdEntityId}`)
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({ name: 'Updated Entity' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated Entity');
  });

  test('admin can delete entity', async () => {
    const res = await request(app)
      .delete(`/api/admin/entities/${createdEntityId}`)
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    createdEntityId = null;
  });
});

describe('Admin Locations CRUD', () => {
  test('admin can create location', async () => {
    const res = await request(app)
      .post('/api/admin/locations')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({ name: 'Test Location', code: `LC${Date.now()}`.slice(-6) });
    expect(res.status).toBe(201);
    createdLocationId = res.body.data.id;
  });

  test('admin can list locations', async () => {
    const res = await request(app)
      .get('/api/admin/locations')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('admin can update location', async () => {
    const res = await request(app)
      .put(`/api/admin/locations/${createdLocationId}`)
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({ name: 'Updated Location' });
    expect(res.status).toBe(200);
  });

  test('admin can delete location', async () => {
    const res = await request(app)
      .delete(`/api/admin/locations/${createdLocationId}`)
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    createdLocationId = null;
  });
});

describe('Admin Departments CRUD', () => {
  test('admin can create department', async () => {
    const res = await request(app)
      .post('/api/admin/departments')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({ name: 'Test Dept', code: `DC${Date.now()}`.slice(-6) });
    expect(res.status).toBe(201);
    createdDeptId = res.body.data.id;
  });

  test('admin can list departments', async () => {
    const res = await request(app)
      .get('/api/admin/departments')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('admin can delete department', async () => {
    const res = await request(app)
      .delete(`/api/admin/departments/${createdDeptId}`)
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    createdDeptId = null;
  });
});

describe('Admin Users CRUD', () => {
  test('admin can create user', async () => {
    const res = await request(app)
      .post('/api/admin/users')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({ name: 'New User', email: `newuser_${Date.now()}@test.com`, password: 'Pass@123', role: 'user' });
    expect(res.status).toBe(201);
    expect(res.body.data).not.toHaveProperty('password_hash');
    createdUserId = res.body.data.id;
  });

  test('admin can list users (no password_hash)', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    res.body.data.forEach(u => expect(u).not.toHaveProperty('password_hash'));
  });

  test('admin can deactivate user', async () => {
    const res = await request(app)
      .delete(`/api/admin/users/${createdUserId}`)
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    createdUserId = null;
  });
});
