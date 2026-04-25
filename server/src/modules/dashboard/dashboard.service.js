const { Document, User, Entity, Location, Department, Tag } = require('../../models');
const { Op } = require('sequelize');

const RECENT_INCLUDES = [
  { model: Entity,     as: 'entity',     attributes: ['name', 'code'] },
  { model: Location,   as: 'location',   attributes: ['name', 'code'] },
  { model: Department, as: 'department', attributes: ['name', 'code'] },
  { model: User,       as: 'uploader',   attributes: ['name'] },
];

async function getAdminStats() {
  const [totalDocuments, totalUsers, totalEntities, recentUploads, expiringCount] = await Promise.all([
    Document.count({ where: { is_active: true } }),
    User.count({ where: { is_active: true } }),
    Entity.count(),
    Document.findAll({
      where: { is_active: true },
      include: RECENT_INCLUDES,
      order: [['created_at', 'DESC']],
      limit: 10,
    }),
    Document.count({
      where: {
        is_active: true,
        expiry_date: { [Op.between]: [new Date(), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)] },
      },
    }),
  ]);

  return { totalDocuments, totalUsers, totalEntities, expiringCount, recentUploads };
}

async function getUploaderStats(userId) {
  const [myDocuments, recentUploads] = await Promise.all([
    Document.count({ where: { uploaded_by: userId, is_active: true } }),
    Document.findAll({
      where: { uploaded_by: userId, is_active: true },
      include: RECENT_INCLUDES,
      order: [['created_at', 'DESC']],
      limit: 10,
    }),
  ]);
  return { myDocuments, recentUploads };
}

async function getExpiringDocuments(days = 30) {
  return Document.findAll({
    where: {
      is_active: true,
      expiry_date: { [Op.between]: [new Date(), new Date(Date.now() + days * 24 * 60 * 60 * 1000)] },
    },
    include: [
      { model: User,       as: 'uploader',   attributes: ['name', 'email'] },
      { model: Department, as: 'department', attributes: ['name'] },
    ],
    order: [['expiry_date', 'ASC']],
  });
}

module.exports = { getAdminStats, getUploaderStats, getExpiringDocuments };
