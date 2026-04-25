const sequelize = require('../config/db');
const User = require('./user');
const Entity = require('./entity');
const Location = require('./location');
const Department = require('./department');
const Document = require('./document');
const Tag = require('./tag');
const DocumentTag = require('./documentTag');
const AuditLog = require('./auditLog');
const RefreshToken = require('./refreshToken');
const DocumentIdSequence = require('./documentIdSequence');

// Documents belong to entity, location, department (by stored IDs — no FK constraints in DB)
Document.belongsTo(Entity,     { foreignKey: 'entity_id',     as: 'entity',     constraints: false });
Document.belongsTo(Location,   { foreignKey: 'location_id',   as: 'location',   constraints: false });
Document.belongsTo(Department, { foreignKey: 'department_id', as: 'department', constraints: false });
Document.belongsTo(User,       { foreignKey: 'uploaded_by',   as: 'uploader',   constraints: false });

Entity.hasMany(Document,     { foreignKey: 'entity_id',     as: 'documents', constraints: false });
Location.hasMany(Document,   { foreignKey: 'location_id',   as: 'documents', constraints: false });
Department.hasMany(Document, { foreignKey: 'department_id', as: 'documents', constraints: false });
User.hasMany(Document,       { foreignKey: 'uploaded_by',   as: 'uploadedDocuments', constraints: false });

// Document <-> Tags (many-to-many via document_tags)
Document.belongsToMany(Tag, { through: DocumentTag, foreignKey: 'document_id', otherKey: 'tag_id', as: 'tags', constraints: false });
Tag.belongsToMany(Document, { through: DocumentTag, foreignKey: 'tag_id', otherKey: 'document_id', as: 'documents', constraints: false });

// AuditLog
AuditLog.belongsTo(User,     { foreignKey: 'user_id',     as: 'user',     constraints: false });
AuditLog.belongsTo(Document, { foreignKey: 'document_id', as: 'document', constraints: false });
User.hasMany(AuditLog,       { foreignKey: 'user_id',     as: 'auditLogs', constraints: false });
Document.hasMany(AuditLog,   { foreignKey: 'document_id', as: 'auditLogs', constraints: false });

// RefreshToken
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user', constraints: false });
User.hasMany(RefreshToken,   { foreignKey: 'user_id', as: 'refreshTokens', constraints: false });

// DocumentIdSequence — tracks per entity+location+department combo
DocumentIdSequence.belongsTo(Entity,     { foreignKey: 'entity_id',     as: 'entity',     constraints: false });
DocumentIdSequence.belongsTo(Location,   { foreignKey: 'location_id',   as: 'location',   constraints: false });
DocumentIdSequence.belongsTo(Department, { foreignKey: 'department_id', as: 'department', constraints: false });

module.exports = {
  sequelize,
  User, Entity, Location, Department,
  Document, Tag, DocumentTag,
  AuditLog, RefreshToken, DocumentIdSequence,
};
