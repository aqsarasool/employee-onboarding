const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/DepartmentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware(['admin']), departmentController.list);
router.post('/', authMiddleware, roleMiddleware(['admin']), departmentController.create);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), departmentController.update);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), departmentController.remove);

module.exports = router;
