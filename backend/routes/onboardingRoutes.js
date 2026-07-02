const express = require('express');
const router = express.Router();
const onboardingController = require('../controllers/OnboardingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/tasks', authMiddleware, onboardingController.listTasks);
router.get('/employees/:employeeId/tasks', authMiddleware, onboardingController.employeeTasks);
router.post('/tasks/complete', authMiddleware, onboardingController.completeTask);
router.post('/:employeeId/approve', authMiddleware, roleMiddleware(['admin']), onboardingController.approve);
router.post('/:employeeId/reject', authMiddleware, roleMiddleware(['admin']), onboardingController.reject);

module.exports = router;
