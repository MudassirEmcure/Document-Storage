const path = require('path');
const fs = require('fs');
const { app, request, createTestContext, models } = require('./helpers');
const { ctx, setupDB, teardownDB, createUsers, loginAll, cleanupUsers, createMasterData, cleanupMasterData } = createTestContext();
const { Document, DocumentIdSequence, AuditLog } = models;

const TEST_FILE = path.join(__dirname, 'temp_search.pdf');

beforeAll(async () => {
  fs.writeFileSync(TEST_FILE, '%PDF-1.4 search test');
  await setupDB();
  await createUsers();
  await loginAll();
  await createMasterData();

  await request(app)
    .post('/api/documents')
    .set('Authorization', `Bearer ${ctx.uploaderToken}`)
    .field('title', 'Unique Searchable Invoice Document')
    .field('entity_id', ctx.testEntity.id)
    .field('location_id', ctx.testLocation.id)
    .field('department_id', ctx.testDepartment.id)
    .field('tags', 'invoice,searchtest')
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

describe('GET /api/search', () => {
  test('returns results for keyword search', async () => {
    const res = await request(app)
      .get('/api/search')
      .query({ q: 'Unique Searchable Invoice' })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBeGreaterThan(0);
    expect(res.body.data.documents[0].title).toContain('Invoice');
  });

  test('returns empty for non-matching query', async () => {
    const res = await request(app)
      .get('/api/search')
      .query({ q: 'xyznonexistentdocument12345' })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(0);
  });

  test('filters by entity_id', async () => {
    const res = await request(app)
      .get('/api/search')
      .query({ entity_id: ctx.testEntity.id })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    res.body.data.documents.forEach(d => expect(d.entity_id).toBe(ctx.testEntity.id));
  });

  test('filters by department_id', async () => {
    const res = await request(app)
      .get('/api/search')
      .query({ department_id: ctx.testDepartment.id })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    res.body.data.documents.forEach(d => expect(d.department_id).toBe(ctx.testDepartment.id));
  });

  test('pagination works', async () => {
    const res = await request(app)
      .get('/api/search')
      .query({ page: 1, limit: 1 })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.documents.length).toBeLessThanOrEqual(1);
  });

  test('unauthenticated request returns 401', async () => {
    const res = await request(app).get('/api/search').query({ q: 'test' });
    expect(res.status).toBe(401);
  });

  test('search creates audit log', async () => {
    const log = await AuditLog.findOne({ where: { action: 'SEARCH' } });
    expect(log).not.toBeNull();
  });
});
