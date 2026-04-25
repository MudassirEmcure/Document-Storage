const { app, request, createTestContext } = require('./helpers');
const { ctx, setupDB, teardownDB, createUsers, loginAll, cleanupUsers } = createTestContext();

beforeAll(async () => {
  await setupDB();
  await createUsers();
  await loginAll();
});

afterAll(async () => {
  await cleanupUsers();
  await teardownDB();
});

describe('GET /api/dashboard/stats', () => {
  test('admin gets full stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalDocuments');
    expect(res.body.data).toHaveProperty('totalUsers');
    expect(res.body.data).toHaveProperty('totalEntities');
    expect(res.body.data).toHaveProperty('expiringCount');
    expect(res.body.data).toHaveProperty('recentUploads');
    expect(Array.isArray(res.body.data.recentUploads)).toBe(true);
  });

  test('uploader gets their own stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${ctx.uploaderToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('myDocuments');
    expect(res.body.data).toHaveProperty('recentUploads');
  });

  test('user role cannot access dashboard stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(403);
  });

  test('unauthenticated returns 401', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/dashboard/expiring', () => {
  test('admin can get expiring documents', async () => {
    const res = await request(app)
      .get('/api/dashboard/expiring')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('uploader cannot access expiring endpoint', async () => {
    const res = await request(app)
      .get('/api/dashboard/expiring')
      .set('Authorization', `Bearer ${ctx.uploaderToken}`);
    expect(res.status).toBe(403);
  });
});
