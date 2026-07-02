const onboardingService = require('../services/onboardingService');

class OnboardingController {
  async listTasks(req, res) {
    try {
      const tasks = await onboardingService.listTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch tasks.', error: error.message });
    }
  }

  async employeeTasks(req, res) {
    try {
      const tasks = await onboardingService.getEmployeeTasks(req.params.employeeId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch employee tasks.', error: error.message });
    }
  }

  async completeTask(req, res) {
    try {
      const result = await onboardingService.completeTask(req.user.id, req.body.taskId);
      res.json({ message: 'Task marked complete.', ...result });
    } catch (error) {
      res.status(500).json({ message: 'Failed to complete task.', error: error.message });
    }
  }

  async approve(req, res) {
    try {
      await onboardingService.approveOnboarding(req.params.employeeId);
      res.json({ message: 'Onboarding approved.' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to approve onboarding.', error: error.message });
    }
  }

  async reject(req, res) {
    try {
      await onboardingService.rejectOnboarding(req.params.employeeId);
      res.json({ message: 'Onboarding rejected.' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to reject onboarding.', error: error.message });
    }
  }
}

module.exports = new OnboardingController();
