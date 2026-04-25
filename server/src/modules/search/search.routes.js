const express = require('express');
const router = express.Router();
const c = require('./search.controller');
const auth = require('../../middleware/auth');

router.get('/', auth, c.search);

module.exports = router;
