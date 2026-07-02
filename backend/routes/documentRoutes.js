const express = require('express');
const router = express.Router();
const multer = require('multer');
const documentController = require('../controllers/DocumentController');
const authMiddleware = require('../middleware/authMiddleware');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/upload', authMiddleware, upload.single('file'), documentController.upload);
router.get('/', authMiddleware, documentController.list);

module.exports = router;
