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

describe('GET /api/audit', () => {
  test('admin can access audit trail', async () => {
    const res = await request(app)
      .get('/api/audit')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('logs');
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data).toHaveProperty('actionCounts');
  });

  test('non-admin cannot access audit trail', async () => {
    const res = await request(app)
      .get('/api/audit')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(403);
  });

  test('filter by action returns only that action', async () => {
    const res = await request(app)
      .get('/api/audit')
      .query({ action: 'UPLOAD' })
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    if (res.body.data.logs.length > 0) {
      res.body.data.logs.forEach(l => expect(l.action).toBe('UPLOAD'));
    }
  });

  test('pagination works', async () => {
    const res = await request(app)
      .get('/api/audit')
      .query({ page: 1, limit: 5 })
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.logs.length).toBeLessThanOrEqual(5);
  });

  test('date range filter works', async () => {
    const today = new Date().toISOString().split('T')[0];
    const res = await request(app)
      .get('/api/audit')
      .query({ from_date: today, to_date: today })
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.logs)).toBe(true);
  });

  test('logs include user associations', async () => {
    const res = await request(app)
      .get('/api/audit')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    const logWithUser = res.body.data.logs.find(l => l.user);
    if (logWithUser) {
      expect(logWithUser.user).toHaveProperty('name');
      expect(logWithUser.user).toHaveProperty('email');
    }
  });

  test('actionCounts object is returned', async () => {
    const res = await request(app)
      .get('/api/audit')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(typeof res.body.data.actionCounts).toBe('object');
  });
});
