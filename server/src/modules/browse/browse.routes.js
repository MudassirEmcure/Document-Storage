const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const { sendSuccess, sendError } = require('../../utils/response');
const { Entity, Location, Department, Document, DocumentIdSequence, Tag, User } = require('../../models');
const { Op } = require('sequelize');

// GET /api/browse/entities — all entities
router.get('/entities', auth, async (req, res) => {
  try {
    const entities = await Entity.findAll({ order: [['name', 'ASC']] });
    return sendSuccess(res, entities);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/all-locations — all locations (for upload form)
router.get('/all-locations', auth, async (req, res) => {
  try {
    const locations = await Location.findAll({ order: [['name', 'ASC']] });
    return sendSuccess(res, locations);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/all-departments — all departments (for upload form)
router.get('/all-departments', auth, async (req, res) => {
  try {
    const departments = await Department.findAll({ order: [['name', 'ASC']] });
    return sendSuccess(res, departments);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/entities/:id — single entity
router.get('/entities/:id', auth, async (req, res) => {
  try {
    const entity = await Entity.findByPk(req.params.id);
    if (!entity) return sendError(res, 'Entity not found', 404);
    return sendSuccess(res, entity);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/entities/:id/locations
// Returns locations that have at least one document_id_sequence entry for this entity
router.get('/entities/:id/locations', auth, async (req, res) => {
  try {
    const seqs = await DocumentIdSequence.findAll({
      where: { entity_id: req.params.id },
      attributes: ['location_id'],
      group: ['location_id'],
    });
    const locationIds = [...new Set(seqs.map(s => s.location_id))];
    const locations = await Location.findAll({
      where: { id: locationIds },
      order: [['name', 'ASC']],
    });
    return sendSuccess(res, locations);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/locations/:id — single location
router.get('/locations/:id', auth, async (req, res) => {
  try {
    const loc = await Location.findByPk(req.params.id);
    if (!loc) return sendError(res, 'Location not found', 404);
    return sendSuccess(res, loc);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/locations/:id/departments?entity_id=
// Returns departments mapped to this location (optionally filtered by entity)
router.get('/locations/:id/departments', auth, async (req, res) => {
  try {
    const where = { location_id: req.params.id };
    if (req.query.entity_id) where.entity_id = req.query.entity_id;
    const seqs = await DocumentIdSequence.findAll({
      where,
      attributes: ['department_id'],
      group: ['department_id'],
    });
    const deptIds = [...new Set(seqs.map(s => s.department_id))];
    const departments = await Department.findAll({
      where: { id: deptIds },
      order: [['name', 'ASC']],
    });
    return sendSuccess(res, departments);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/departments/:id — single department
router.get('/departments/:id', auth, async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return sendError(res, 'Department not found', 404);
    return sendSuccess(res, dept);
  } catch (e) { return sendError(res, e.message, 500); }
});

// GET /api/browse/departments/:id/documents?entity_id=&location_id=
router.get('/departments/:id/documents', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, entity_id, location_id } = req.query;
    const where = { department_id: req.params.id, is_active: true };
    if (entity_id)   where.entity_id = entity_id;
    if (location_id) where.location_id = location_id;

    const offset = (page - 1) * limit;
    const { count, rows } = await Document.findAndCountAll({
      where,
      include: [
        { model: Entity,     as: 'entity',     attributes: ['id', 'name', 'code'] },
        { model: Location,   as: 'location',   attributes: ['id', 'name', 'code'] },
        { model: User,       as: 'uploader',   attributes: ['id', 'name'] },
        { model: Tag,        as: 'tags',        attributes: ['id', 'name'], through: { attributes: [] } },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset, distinct: true,
    });
    return sendSuccess(res, { documents: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) });
  } catch (e) { return sendError(res, e.message, 500); }
});

module.exports = router;
