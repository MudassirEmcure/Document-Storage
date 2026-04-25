const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Document = sequelize.define('Document', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  document_id: { type: DataTypes.STRING, allowNull: false, unique: true },
  title: { type: DataTypes.STRING, allowNull: false },
  entity_id: { type: DataTypes.UUID },
  location_id: { type: DataTypes.UUID },
  department_id: { type: DataTypes.UUID },
  uploaded_by: { type: DataTypes.UUID },
  file_path: { type: DataTypes.STRING, allowNull: false },
  file_name: { type: DataTypes.STRING, allowNull: false },
  file_size: { type: DataTypes.BIGINT },
  mime_type: { type: DataTypes.STRING },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  expiry_date: { type: DataTypes.DATEONLY },
  expiry_notified: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'documents',
  underscored: true,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Document;
