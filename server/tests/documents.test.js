const path = require('path');
const fs = require('fs');
const { app, request, createTestContext, models } = require('./helpers');
const { ctx, setupDB, teardownDB, createUsers, loginAll, cleanupUsers, createMasterData, cleanupMasterData } = createTestContext();
const { Document, DocumentTag, AuditLog, DocumentIdSequence } = models;

const TEST_FILE = path.join(__dirname, 'temp_test.pdf');
let uploadedDocId;

beforeAll(async () => {
  fs.writeFileSync(TEST_FILE, '%PDF-1.4 test content');
  await setupDB();
  await createUsers();
  await loginAll();
  await createMasterData();
});

afterAll(async () => {
  if (fs.existsSync(TEST_FILE)) fs.unlinkSync(TEST_FILE);
  await Document.update({ is_active: false }, { where: { entity_id: ctx.testEntity.id } }).catch(() => {});
  await DocumentIdSequence.destroy({ where: { entity_id: ctx.testEntity.id } }).catch(() => {});
  await cleanupMasterData();
  await cleanupUsers();
  await teardownDB();
});

describe('POST /api/documents (upload)', () => {
  test('uploader can upload a document', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${ctx.uploaderToken}`)
      .field('title', 'Test Document')
      .field('entity_id', ctx.testEntity.id)
      .field('location_id', ctx.testLocation.id)
      .field('department_id', ctx.testDepartment.id)
      .field('tags', 'test,upload')
      .attach('file', TEST_FILE);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('document_id');
    expect(res.body.data.document_id).toMatch(/^[A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+-\d{5}$/);
    expect(res.body.data.tags).toHaveLength(2);
    uploadedDocId = res.body.data.id;
  });

  test('user (read-only) cannot upload', async () => {
    // Use a fresh request to avoid connection issues from previous multipart upload
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${ctx.userToken}`)
      .set('Content-Type', 'application/json')
      .send({ title: 'Forbidden', entity_id: ctx.testEntity.id });
    // Should be 403 (role guard) before even reaching file validation
    expect(res.status).toBe(403);
  });

  test('upload without file returns 400', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${ctx.uploaderToken}`)
      .send({ title: 'No File', entity_id: ctx.testEntity.id, location_id: ctx.testLocation.id, department_id: ctx.testDepartment.id });
    expect(res.status).toBe(400);
  });

  test('upload creates audit log entry', async () => {
    const log = await AuditLog.findOne({ where: { document_id: uploadedDocId, action: 'UPLOAD' } });
    expect(log).not.toBeNull();
  });
});

describe('GET /api/documents/:id', () => {
  test('any authenticated user can view a document', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(uploadedDocId);
    expect(res.body.data).toHaveProperty('entity');
    expect(res.body.data).toHaveProperty('location');
    expect(res.body.data).toHaveProperty('department');
    expect(res.body.data).toHaveProperty('tags');
  });

  test('view creates audit log entry', async () => {
    const log = await AuditLog.findOne({ where: { document_id: uploadedDocId, action: 'VIEW' } });
    expect(log).not.toBeNull();
  });

  test('returns 404 for non-existent document', async () => {
    const res = await request(app)
      .get('/api/documents/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(404);
  });

  test('unauthenticated request returns 401', async () => {
    const res = await request(app).get(`/api/documents/${uploadedDocId}`);
    expect(res.status).toBe(401);
  });
});

describe('GET /api/documents', () => {
  test('returns paginated document list', async () => {
    const res = await request(app)
      .get('/api/documents')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('documents');
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data).toHaveProperty('page');
    expect(res.body.data).toHaveProperty('totalPages');
  });

  test('filters by entity_id', async () => {
    const res = await request(app)
      .get('/api/documents')
      .query({ entity_id: ctx.testEntity.id })
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    res.body.data.documents.forEach(d => expect(d.entity_id).toBe(ctx.testEntity.id));
  });
});

describe('GET /api/documents/my', () => {
  test('uploader sees only their own documents', async () => {
    const res = await request(app)
      .get('/api/documents/my')
      .set('Authorization', `Bearer ${ctx.uploaderToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.documents.length).toBeGreaterThan(0);
  });

  test('user role cannot access /my', async () => {
    const res = await request(app)
      .get('/api/documents/my')
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(403);
  });
});

describe('PUT /api/documents/:id', () => {
  test('uploader can update their document title', async () => {
    const res = await request(app)
      .put(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${ctx.uploaderToken}`)
      .send({ title: 'Updated Title', tags: 'updated,tag' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Updated Title');
  });

  test('user cannot update documents', async () => {
    const res = await request(app)
      .put(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${ctx.userToken}`)
      .send({ title: 'Hacked' });
    expect(res.status).toBe(403);
  });
});

describe('GET /api/documents/:id/download', () => {
  test('any authenticated user can download', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-disposition']).toMatch(/attachment/);
  });

  test('download creates audit log', async () => {
    const log = await AuditLog.findOne({ where: { document_id: uploadedDocId, action: 'DOWNLOAD' } });
    expect(log).not.toBeNull();
  });
});

describe('GET /api/documents/:id/preview', () => {
  test('preview returns inline content-disposition', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}/preview`)
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-disposition']).toMatch(/inline/);
  });

  test('preview works with token in query param', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}/preview`)
      .query({ token: ctx.userToken });
    expect(res.status).toBe(200);
  });
});

describe('DELETE /api/documents/:id', () => {
  test('uploader cannot delete (admin only)', async () => {
    const res = await request(app)
      .delete(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${ctx.uploaderToken}`);
    expect(res.status).toBe(403);
  });

  test('admin can soft-delete document', async () => {
    const res = await request(app)
      .delete(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${ctx.adminToken}`);
    expect(res.status).toBe(200);
  });

  test('deleted document is no longer accessible', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${ctx.userToken}`);
    expect(res.status).toBe(404);
  });

  test('delete creates audit log', async () => {
    const log = await AuditLog.findOne({ where: { document_id: uploadedDocId, action: 'DELETE' } });
    expect(log).not.toBeNull();
  });
});
