const fs = require('fs');
const { Document, Tag, DocumentTag, Entity, Location, Department, User, AuditLog } = require('../../models');
const { generateDocId } = require('../../utils/docIdGenerator');
const { sendDeleteNotification } = require('../../utils/emailService');
const ACTIONS = require('../../constants/actions');

const DOC_INCLUDES = [
  { model: Entity,     as: 'entity',     attributes: ['id', 'name', 'code'] },
  { model: Location,   as: 'location',   attributes: ['id', 'name', 'code'] },
  { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
  { model: User,       as: 'uploader',   attributes: ['id', 'name', 'email'] },
  { model: Tag,        as: 'tags',       attributes: ['id', 'name'], through: { attributes: [] } },
];

async function uploadDocument(data, file, userId) {
  const { title, entity_id, location_id, department_id, expiry_date, tags } = data;

  const docId = await generateDocId(entity_id, location_id, department_id);

  const doc = await Document.create({
    document_id: docId,
    title,
    entity_id,
    location_id,
    department_id,
    uploaded_by: userId,
    file_path: file.path,
    file_name: file.originalname,
    file_size: file.size,
    mime_type: file.mimetype,
    expiry_date: expiry_date || null,
    is_active: true,
  });

  if (tags) {
    const tagList = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim()).filter(Boolean);
    for (const tagName of tagList) {
      const [tag] = await Tag.findOrCreate({ where: { name: tagName.toLowerCase() } });
      await DocumentTag.create({ document_id: doc.id, tag_id: tag.id });
    }
  }

  await AuditLog.create({ user_id: userId, document_id: doc.id, action: ACTIONS.UPLOAD });
  return getDocumentById(doc.id);
}

async function getDocuments({ entity_id, location_id, department_id, page = 1, limit = 20 }) {
  const where = { is_active: true };
  if (entity_id)     where.entity_id = entity_id;
  if (location_id)   where.location_id = location_id;
  if (department_id) where.department_id = department_id;

  const offset = (page - 1) * limit;
  const { count, rows } = await Document.findAndCountAll({
    where, include: DOC_INCLUDES,
    order: [['created_at', 'DESC']],
    limit: parseInt(limit), offset, distinct: true,
  });
  return { documents: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) };
}

async function getDocumentById(id) {
  return Document.findOne({ where: { id, is_active: true }, include: DOC_INCLUDES });
}

async function updateDocument(id, data, userId) {
  const doc = await Document.findOne({ where: { id, is_active: true } });
  if (!doc) throw { status: 404, message: 'Document not found' };

  const updateFields = {};
  if (data.title !== undefined) updateFields.title = data.title;
  if (data.expiry_date !== undefined) updateFields.expiry_date = data.expiry_date || null;
  if (Object.keys(updateFields).length) await doc.update(updateFields);

  if (data.tags !== undefined) {
    await DocumentTag.destroy({ where: { document_id: id } });
    const raw = data.tags;
    const tagList = Array.isArray(raw) ? raw : String(raw).split(',').map((t) => t.trim()).filter(Boolean);
    for (const tagName of tagList) {
      const [tag] = await Tag.findOrCreate({ where: { name: tagName.toLowerCase() } });
      await DocumentTag.findOrCreate({ where: { document_id: id, tag_id: tag.id } });
    }
  }

  await AuditLog.create({ user_id: userId, document_id: id, action: ACTIONS.VIEW });
  return getDocumentById(id);
}

async function deleteDocument(id, userId) {
  const doc = await Document.findOne({ where: { id, is_active: true } });
  if (!doc) throw { status: 404, message: 'Document not found' };

  await doc.update({ is_active: false });
  await AuditLog.create({ user_id: userId, document_id: id, action: ACTIONS.DELETE });

  try {
    const uploader = await User.findByPk(doc.uploaded_by);
    const deletedBy = await User.findByPk(userId);
    if (uploader?.email && deletedBy) {
      sendDeleteNotification(doc, deletedBy, uploader.email).catch(() => {});
    }
  } catch (_) {}
}

async function downloadDocument(id, userId) {
  const doc = await Document.findOne({ where: { id, is_active: true } });
  if (!doc) throw { status: 404, message: 'Document not found' };
  if (!fs.existsSync(doc.file_path)) throw { status: 404, message: 'File not found on disk' };
  await AuditLog.create({ user_id: userId, document_id: id, action: ACTIONS.DOWNLOAD });
  return doc;
}

async function viewDocument(id, userId) {
  const doc = await getDocumentById(id);
  if (!doc) throw { status: 404, message: 'Document not found' };
  await AuditLog.create({ user_id: userId, document_id: id, action: ACTIONS.VIEW });
  return doc;
}

async function getMyDocuments(userId, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const { count, rows } = await Document.findAndCountAll({
    where: { uploaded_by: userId, is_active: true },
    include: DOC_INCLUDES,
    order: [['created_at', 'DESC']],
    limit: parseInt(limit), offset, distinct: true,
  });
  return { documents: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) };
}

module.exports = { uploadDocument, getDocuments, getDocumentById, updateDocument, deleteDocument, downloadDocument, viewDocument, getMyDocuments };
