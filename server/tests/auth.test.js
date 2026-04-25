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

describe('POST /api/auth/login', () => {
  test('returns 200 + tokens on valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ctx.adminUser.email, password: 'Test@1234' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
    expect(res.body.data.user.role).toBe('admin');
  });

  test('returns 401 on wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ctx.adminUser.email, password: 'wrongpass' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('returns 401 on unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'Test@1234' });
    expect(res.status).toBe(401);
  });

  test('returns 400 when password missing', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: ctx.adminUser.email });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  test('returns user profile with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(ctx.adminUser.email);
    expect(res.body.data).not.toHaveProperty('password_hash');
  });

  test('returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/refresh', () => {
  test('returns new access token with valid refresh token', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: ctx.adminUser.email, password: 'Test@1234' });
    const { refreshToken } = loginRes.body.data;
    const res = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('accessToken');
  });

  test('returns 401 with invalid refresh token', async () => {
    const res = await request(app).post('/api/auth/refresh').send({ refreshToken: 'badtoken' });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  test('returns 200 and invalidates refresh token', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: ctx.adminUser.email, password: 'Test@1234' });
    const { refreshToken } = loginRes.body.data;

    const res = await request(app).post('/api/auth/logout').send({ refreshToken });
    expect(res.status).toBe(200);

    const refreshRes = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(refreshRes.status).toBe(401);
  });
});
