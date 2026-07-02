const employeeService = require('../services/employeeService');

class EmployeeController {
  async list(req, res) {
    try {
      const employees = await employeeService.listEmployees({ search: req.query.search, employeeStatus: req.query.status });
      res.json(employees);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch employees.', error: error.message });
    }
  }

  async getMe(req, res) {
    try {
      const employee = await employeeService.getEmployeeById(req.user.id);
      if (!employee) return res.status(404).json({ message: 'Employee not found.' });
      res.json(employee);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch profile.', error: error.message });
    }
  }

  async getById(req, res) {
    try {
      if (req.user.role !== 'admin' && Number(req.params.id) !== req.user.id) {
        return res.status(403).json({ message: 'Access denied.' });
      }
      const employee = await employeeService.getEmployeeById(req.params.id);
      if (!employee) return res.status(404).json({ message: 'Employee not found.' });
      res.json(employee);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch employee.', error: error.message });
    }
  }

  async create(req, res) {
    try {
      const created = await employeeService.createEmployee(req.body);
      res.status(201).json({ message: 'Employee created successfully.', employee: created });
    } catch (error) {
      res.status(400).json({ message: error.message || 'Failed to create employee.' });
    }
  }

  async update(req, res) {
    try {
      const updated = await employeeService.updateEmployee(req.params.id, req.body);
      if (!updated) return res.status(400).json({ message: 'No changes requested.' });
      res.json({ message: 'Employee updated successfully.' });
    } catch (error) {
      res.status(400).json({ message: error.message || 'Failed to update employee.' });
    }
  }

  async updateMe(req, res) {
    try {
      const updated = await employeeService.updateEmployee(req.user.id, req.body);
      if (!updated) return res.status(400).json({ message: 'No changes requested.' });
      res.json({ message: 'Profile updated successfully.' });
    } catch (error) {
      res.status(400).json({ message: error.message || 'Failed to update profile.' });
    }
  }

  async updateStatus(req, res) {
    try {
      await employeeService.updateEmployeeStatus(req.params.id, req.body.employeeStatus);
      res.json({ message: 'Employee status updated successfully.' });
    } catch (error) {
      res.status(400).json({ message: error.message || 'Failed to update status.' });
    }
  }

  async remove(req, res) {
    try {
      await employeeService.deleteEmployee(req.params.id);
      res.json({ message: 'Employee deleted successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete employee.', error: error.message });
    }
  }
}

module.exports = new EmployeeController();
