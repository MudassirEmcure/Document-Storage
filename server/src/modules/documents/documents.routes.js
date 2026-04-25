const express = require('express');
const router = express.Router();
const c = require('./documents.controller');
const auth = require('../../middleware/auth');
const roleGuard = require('../../middleware/roleGuard');
const upload = require('../../config/multer-config');

router.use(auth);

router.get('/my', roleGuard('uploader', 'admin'), c.myDocuments);
router.post('/', roleGuard('uploader', 'admin'), upload.single('file'), c.upload);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.put('/:id', roleGuard('uploader', 'admin'), c.update);
router.delete('/:id', roleGuard('admin'), c.remove);
router.get('/:id/download', c.download);
router.get('/:id/preview', c.preview);

module.exports = router;
