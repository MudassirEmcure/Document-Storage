const bcrypt = require('bcryptjs');
const { User, Entity, Location, Department } = require('../../models');

// --- Users ---
async function getUsers() {
  return User.findAll({ attributes: { exclude: ['password_hash'] }, order: [['created_at', 'DESC']] });
}

async function createUser(data) {
  const existing = await User.findOne({ where: { email: data.email } });
  if (existing) throw { status: 400, message: 'Email already in use' };
  const hashed = await bcrypt.hash(data.password, 12);
  const user = await User.create({ name: data.name, email: data.email, password_hash: hashed, role: data.role || 'user' });
  const { password_hash, ...safe } = user.toJSON();
  return safe;
}

async function updateUser(id, data) {
  const user = await User.findByPk(id);
  if (!user) throw { status: 404, message: 'User not found' };
  if (data.password) {
    data.password_hash = await bcrypt.hash(data.password, 12);
    delete data.password;
  }
  await user.update(data);
  const { password_hash, ...safe } = user.toJSON();
  return safe;
}

async function deleteUser(id) {
  const user = await User.findByPk(id);
  if (!user) throw { status: 404, message: 'User not found' };
  await user.update({ is_active: false });
}

// --- Entities (standalone) ---
async function getEntities() {
  return Entity.findAll({ order: [['name', 'ASC']] });
}

async function createEntity(data) {
  const existing = await Entity.findOne({ where: { code: data.code.toUpperCase() } });
  if (existing) throw { status: 400, message: 'Entity code already exists' };
  return Entity.create({ name: data.name, code: data.code.toUpperCase() });
}

async function updateEntity(id, data) {
  const entity = await Entity.findByPk(id);
  if (!entity) throw { status: 404, message: 'Entity not found' };
  if (data.code) data.code = data.code.toUpperCase();
  await entity.update(data);
  return entity;
}

async function deleteEntity(id) {
  const entity = await Entity.findByPk(id);
  if (!entity) throw { status: 404, message: 'Entity not found' };
  await entity.destroy();
}

// --- Locations (standalone) ---
async function getLocations() {
  return Location.findAll({ order: [['name', 'ASC']] });
}

async function createLocation(data) {
  return Location.create({ name: data.name, code: data.code.toUpperCase() });
}

async function updateLocation(id, data) {
  const loc = await Location.findByPk(id);
  if (!loc) throw { status: 404, message: 'Location not found' };
  if (data.code) data.code = data.code.toUpperCase();
  await loc.update(data);
  return loc;
}

async function deleteLocation(id) {
  const loc = await Location.findByPk(id);
  if (!loc) throw { status: 404, message: 'Location not found' };
  await loc.destroy();
}

// --- Departments (standalone) ---
async function getDepartments() {
  return Department.findAll({ order: [['name', 'ASC']] });
}

async function createDepartment(data) {
  return Department.create({ name: data.name, code: data.code.toUpperCase() });
}

async function updateDepartment(id, data) {
  const dept = await Department.findByPk(id);
  if (!dept) throw { status: 404, message: 'Department not found' };
  if (data.code) data.code = data.code.toUpperCase();
  await dept.update(data);
  return dept;
}

async function deleteDepartment(id) {
  const dept = await Department.findByPk(id);
  if (!dept) throw { status: 404, message: 'Department not found' };
  await dept.destroy();
}

module.exports = {
  getUsers, createUser, updateUser, deleteUser,
  getEntities, createEntity, updateEntity, deleteEntity,
  getLocations, createLocation, updateLocation, deleteLocation,
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
};
