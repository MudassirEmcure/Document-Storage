const { Op } = require('sequelize');
const { Document, Entity, Location, Department, Tag, User, AuditLog } = require('../../models');
const ACTIONS = require('../../constants/actions');

async function search({ q, entity_id, location_id, department_id, from_date, to_date, sort_by = 'created_at', sort_order = 'DESC', page = 1, limit = 20 }, userId) {
  const where = { is_active: true };

  if (q) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${q}%` } },
      { document_id: { [Op.iLike]: `%${q}%` } },
    ];
  }

  if (entity_id)     where.entity_id = entity_id;
  if (location_id)   where.location_id = location_id;
  if (department_id) where.department_id = department_id;

  if (from_date || to_date) {
    where.created_at = {};
    if (from_date) where.created_at[Op.gte] = new Date(from_date);
    if (to_date)   where.created_at[Op.lte] = new Date(to_date);
  }

  const validSortFields = ['created_at', 'title', 'document_id'];
  const orderField = validSortFields.includes(sort_by) ? sort_by : 'created_at';
  const orderDir = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  const offset = (page - 1) * limit;

  const { count, rows } = await Document.findAndCountAll({
    where,
    include: [
      { model: Entity,     as: 'entity',     attributes: ['id', 'name', 'code'] },
      { model: Location,   as: 'location',   attributes: ['id', 'name', 'code'] },
      { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
      { model: User,       as: 'uploader',   attributes: ['id', 'name'] },
      { model: Tag,        as: 'tags',        attributes: ['id', 'name'], through: { attributes: [] } },
    ],
    order: [[orderField, orderDir]],
    limit: parseInt(limit), offset, distinct: true,
  });

  if (userId) {
    AuditLog.create({ user_id: userId, action: ACTIONS.SEARCH, metadata: { query: q } }).catch(() => {});
  }

  return { documents: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) };
}

module.exports = { search };
