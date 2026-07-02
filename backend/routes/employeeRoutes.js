const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const employeeController = require('../controllers/EmployeeController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateRequest');

router.get('/me', authMiddleware, employeeController.getMe);
router.put('/me', authMiddleware, [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('email').optional().isEmail(),
  body('phone').optional().trim(),
], validateRequest, employeeController.updateMe);
router.get('/', authMiddleware, roleMiddleware(['admin']), employeeController.list);
router.get('/:id', authMiddleware, employeeController.getById);
router.post('/', authMiddleware, roleMiddleware(['admin']), [
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  body('email').isEmail(),
  body('employeeId').notEmpty(),
  body('username').notEmpty(),
  body('password').isLength({ min: 6 }),
], validateRequest, employeeController.create);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), employeeController.update);
router.patch('/:id/status', authMiddleware, roleMiddleware(['admin']), employeeController.updateStatus);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), employeeController.remove);

module.exports = router;
