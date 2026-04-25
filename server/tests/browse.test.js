const path = require('path');
const fs = require('fs');
const { app, request, createTestContext, models } = require('./helpers');
const { ctx, setupDB, teardownDB, createUsers, loginAll, cleanupUsers, createMasterData, cleanupMasterData } = createTestContext();
const { Document, DocumentIdSequence, Entity } = models;

const TEST_FILE = path.join(__dirname, 'temp_browse.pdf');

beforeAll(async () => {
  fs.writeFileSync(TEST_FILE, '%PDF-1.4 browse test');
  await setupDB();
  await createUsers();
  await loginAll();
  await createMasterData();

  await request(app)
    .post('/api/documents')
    .set('Authorization', `Bearer ${ctx.uploaderToken}`)
    .field('title', 'Browse Test Doc')
    .field('entity_id', ctx.testEntity.id)
    .field('location_id', ctx.testLocation.id)
    .field('department_id', ctx.testDepartment.id)
    .attach('file', TEST_FILE);
});

afterAll(async () => {
  if (fs.existsSync(TEST_FILE)) fs.unlinkSync(TEST_FILE);
  await Document.update({ is_active: false }, { where: { entity_id: ctx.testEntity.id } }).catch(() => {});
  await DocumentIdSequence.destroy({ where: { entity_id: ctx.testEntity.id } }).catch(() => {});
  await cleanupMasterData();
  await cleanupUsers();
  await teardownDB();
});

describe('GET /api/browse/entities', () => {
  test('authenticated user can list entities', async () => {
    const res = await request(app)
      .get('/api/browse/entities')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('unauthenticated request returns 401', async () => {
    const res = await request(app).get('/api/browse/entities');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/browse/entities/:id/locations', () => {
  test('returns locations mapped to entity via document sequences', async () => {
    const res = await request(app)
      .get(`/api/browse/entities/${ctx.testEntity.id}/locations`)
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    const ids = res.body.data.map(l => l.id);
    expect(ids).toContain(ctx.testLocation.id);
  });

  test('returns empty array for entity with no documents', async () => {
    const emptyEntity = await Entity.create({ name: `Empty_${Date.now()}`, code: `EE${Date.now()}`.slice(-6) });
    const res = await request(app)
      .get(`/api/browse/entities/${emptyEntity.id}/locations`)
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
    await emptyEntity.destroy();
  });
});

describe('GET /api/browse/locations/:id/departments', () => {
  test('returns departments mapped to location', async () => {
    const res = await request(app)
      .get(`/api/browse/locations/${ctx.testLocation.id}/departments`)
      .query({ entity_id: ctx.testEntity.id })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    const ids = res.body.data.map(d => d.id);
    expect(ids).toContain(ctx.testDepartment.id);
  });
});

describe('GET /api/browse/departments/:id/documents', () => {
  test('returns documents in department', async () => {
    const res = await request(app)
      .get(`/api/browse/departments/${ctx.testDepartment.id}/documents`)
      .query({ entity_id: ctx.testEntity.id, location_id: ctx.testLocation.id })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('documents');
    expect(res.body.data.documents.length).toBeGreaterThan(0);
  });

  test('pagination works', async () => {
    const res = await request(app)
      .get(`/api/browse/departments/${ctx.testDepartment.id}/documents`)
      .query({ page: 1, limit: 1 })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.documents.length).toBeLessThanOrEqual(1);
    expect(res.body.data).toHaveProperty('totalPages');
  });
});

describe('GET /api/browse/all-locations', () => {
  test('any authenticated user can get all locations', async () => {
    const res = await request(app)
      .get('/api/browse/all-locations')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('GET /api/browse/all-departments', () => {
  test('any authenticated user can get all departments', async () => {
    const res = await request(app)
      .get('/api/browse/all-departments')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
