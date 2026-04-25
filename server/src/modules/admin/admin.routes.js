const express = require('express');
const router = express.Router();
const c = require('./admin.controller');
const auth = require('../../middleware/auth');
const roleGuard = require('../../middleware/roleGuard');

router.use(auth, roleGuard('admin'));

router.get('/users',          c.getUsers);
router.post('/users',         c.createUser);
router.put('/users/:id',      c.updateUser);
router.delete('/users/:id',   c.deleteUser);

router.get('/entities',          c.getEntities);
router.post('/entities',         c.createEntity);
router.put('/entities/:id',      c.updateEntity);
router.delete('/entities/:id',   c.deleteEntity);

router.get('/locations',         c.getLocations);
router.post('/locations',        c.createLocation);
router.put('/locations/:id',     c.updateLocation);
router.delete('/locations/:id',  c.deleteLocation);

router.get('/departments',        c.getDepartments);
router.post('/departments',       c.createDepartment);
router.put('/departments/:id',    c.updateDepartment);
router.delete('/departments/:id', c.deleteDepartment);

module.exports = router;
