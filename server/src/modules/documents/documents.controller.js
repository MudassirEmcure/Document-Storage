const fs = require('fs');
const path = require('path');
const service = require('./documents.service');
const { sendSuccess, sendError } = require('../../utils/response');

const upload = async (req, res) => {
  try {
    if (!req.file) return sendError(res, 'No file uploaded', 400);
    const doc = await service.uploadDocument(req.body, req.file, req.user.id);
    return sendSuccess(res, doc, 'Document uploaded successfully', 201);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const getAll = async (req, res) => {
  try {
    const result = await service.getDocuments(req.query);
    return sendSuccess(res, result);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const getOne = async (req, res) => {
  try {
    const doc = await service.viewDocument(req.params.id, req.user.id);
    return sendSuccess(res, doc);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const update = async (req, res) => {
  try {
    const doc = await service.updateDocument(req.params.id, req.body, req.user.id);
    return sendSuccess(res, doc, 'Document updated');
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const remove = async (req, res) => {
  try {
    await service.deleteDocument(req.params.id, req.user.id);
    return sendSuccess(res, null, 'Document deleted');
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const download = async (req, res) => {
  try {
    const doc = await service.downloadDocument(req.params.id, req.user.id);
    res.setHeader('Content-Disposition', `attachment; filename="${doc.file_name}"`);
    res.setHeader('Content-Type', doc.mime_type || 'application/octet-stream');
    const stream = fs.createReadStream(doc.file_path);
    stream.pipe(res);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const preview = async (req, res) => {
  try {
    const doc = await service.downloadDocument(req.params.id, req.user.id);
    res.setHeader('Content-Disposition', `inline; filename="${doc.file_name}"`);
    res.setHeader('Content-Type', doc.mime_type || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    const stream = fs.createReadStream(doc.file_path);
    stream.pipe(res);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

const myDocuments = async (req, res) => {
  try {
    const result = await service.getMyDocuments(req.user.id, req.query.page, req.query.limit);
    return sendSuccess(res, result);
  } catch (e) {
    return sendError(res, e.message, e.status || 500);
  }
};

module.exports = { upload, getAll, getOne, update, remove, download, preview, myDocuments };
