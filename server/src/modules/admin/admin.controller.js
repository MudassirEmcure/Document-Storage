const service = require('./admin.service');
const { sendSuccess, sendError } = require('../../utils/response');

const wrap = (fn, msg, code = 201) => async (req, res) => {
  try { return sendSuccess(res, await fn(req), msg, code); }
  catch (e) { return sendError(res, e.message, e.status || 500); }
};

// Users
const getUsers    = wrap((req) => service.getUsers(), 'OK', 200);
const createUser  = wrap((req) => service.createUser(req.body), 'User created');
const updateUser  = wrap((req) => service.updateUser(req.params.id, req.body), 'User updated', 200);
const deleteUser  = wrap((req) => service.deleteUser(req.params.id).then(() => null), 'User deactivated', 200);

// Entities
const getEntities   = wrap((req) => service.getEntities(), 'OK', 200);
const createEntity  = wrap((req) => service.createEntity(req.body), 'Entity created');
const updateEntity  = wrap((req) => service.updateEntity(req.params.id, req.body), 'Entity updated', 200);
const deleteEntity  = wrap((req) => service.deleteEntity(req.params.id).then(() => null), 'Entity deleted', 200);

// Locations (standalone)
const getLocations   = wrap((req) => service.getLocations(), 'OK', 200);
const createLocation = wrap((req) => service.createLocation(req.body), 'Location created');
const updateLocation = wrap((req) => service.updateLocation(req.params.id, req.body), 'Location updated', 200);
const deleteLocation = wrap((req) => service.deleteLocation(req.params.id).then(() => null), 'Location deleted', 200);

// Departments (standalone)
const getDepartments   = wrap((req) => service.getDepartments(), 'OK', 200);
const createDepartment = wrap((req) => service.createDepartment(req.body), 'Department created');
const updateDepartment = wrap((req) => service.updateDepartment(req.params.id, req.body), 'Department updated', 200);
const deleteDepartment = wrap((req) => service.deleteDepartment(req.params.id).then(() => null), 'Department deleted', 200);

module.exports = {
  getUsers, createUser, updateUser, deleteUser,
  getEntities, createEntity, updateEntity, deleteEntity,
  getLocations, createLocation, updateLocation, deleteLocation,
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
};
