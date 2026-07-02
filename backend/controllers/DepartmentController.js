const departmentService = require('../services/departmentService');

class DepartmentController {
  async list(req, res) {
    try {
      const departments = await departmentService.listDepartments();
      res.json(departments);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch departments.', error: error.message });
    }
  }

  async create(req, res) {
    try {
      const created = await departmentService.createDepartment(req.body);
      res.status(201).json({ message: 'Department created successfully.', ...created });
    } catch (error) {
      res.status(500).json({ message: 'Failed to create department.', error: error.message });
    }
  }

  async update(req, res) {
    try {
      await departmentService.updateDepartment(req.params.id, req.body);
      res.json({ message: 'Department updated successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update department.', error: error.message });
    }
  }

  async remove(req, res) {
    try {
      await departmentService.deleteDepartment(req.params.id);
      res.json({ message: 'Department deleted successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete department.', error: error.message });
    }
  }
}

module.exports = new DepartmentController();
