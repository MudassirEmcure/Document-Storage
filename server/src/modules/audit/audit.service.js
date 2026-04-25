const { AuditLog, User, Document, sequelize } = require('../../models');
const { Op } = require('sequelize');

async function getAuditLogs({ user_id, document_id, action, from_date, to_date, q, page = 1, limit = 50 }) {
  const where = {};
  if (user_id) where.user_id = user_id;
  // Cast to the audit_action enum type for PostgreSQL
  if (action) {
    const safeAction = action.replace(/[^A-Z_]/g, '');
    const { literal } = require('sequelize');
    where[Op.and] = [literal(`"AuditLog"."action" = '${safeAction}'::audit_action`)];
  }

  if (from_date || to_date) {
    where.created_at = {};
    if (from_date) where.created_at[Op.gte] = new Date(from_date);
    if (to_date) {
      const end = new Date(to_date);
      end.setHours(23, 59, 59, 999);
      where.created_at[Op.lte] = end;
    }
  }

  // Document filter — by document_id field or title search
  let documentWhere;
  if (document_id) {
    documentWhere = { id: document_id };
  } else if (q) {
    documentWhere = {
      [Op.or]: [
        { title: { [Op.iLike]: `%${q}%` } },
        { document_id: { [Op.iLike]: `%${q}%` } },
      ],
    };
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows } = await AuditLog.findAndCountAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      {
        model: Document,
        as: 'document',
        attributes: ['id', 'document_id', 'title'],
        required: !!documentWhere,
        where: documentWhere,
      },
    ],
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset,
    distinct: true,
  });

  // Action counts using raw query to avoid GROUP BY issues with Sequelize
  let actionCounts = {};
  try {
    const [countRows] = await sequelize.query(
      `SELECT action, COUNT(*) as count FROM audit_logs GROUP BY action`
    );
    countRows.forEach((r) => { actionCounts[r.action] = parseInt(r.count); });
  } catch (_) {}

  return {
    logs: rows,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / parseInt(limit)),
    actionCounts,
  };
}

module.exports = { getAuditLogs };
