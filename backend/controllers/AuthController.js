const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

class AuthController {
  async login(req, res) {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Username/email and password are required.' });
    }

    try {
      const [rows] = await pool.query('SELECT * FROM employees WHERE email = ? OR username = ?', [identifier, identifier]);
      if (!rows.length) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }

      const employee = rows[0];
      if (employee.employee_status === 'inactive') {
        return res.status(403).json({ message: 'Your account has been deactivated. Please contact the administrator.' });
      }

      const isMatch = await bcrypt.compare(password, employee.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }

      const token = jwt.sign({ id: employee.id, role: employee.role }, process.env.JWT_SECRET || 'onboarding-secret', { expiresIn: '8h' });
      res.json({
        token,
        user: {
          id: employee.id,
          employeeId: employee.employee_id,
          firstName: employee.first_name,
          lastName: employee.last_name,
          role: employee.role,
          email: employee.email,
          username: employee.username,
          employeeStatus: employee.employee_status,
          status: employee.status,
          onboardingStatus: employee.onboarding_status,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Login failed.', error: error.message });
    }
  }

  async changePassword(req, res) {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required.' });
    }

    try {
      const [rows] = await pool.query('SELECT password FROM employees WHERE id = ?', [req.user.id]);
      const match = await bcrypt.compare(currentPassword, rows[0].password);
      if (!match) {
        return res.status(401).json({ message: 'Current password is incorrect.' });
      }

      const hash = await bcrypt.hash(newPassword, 10);
      await pool.query('UPDATE employees SET password = ? WHERE id = ?', [hash, req.user.id]);
      res.json({ message: 'Password updated successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to change password.', error: error.message });
    }
  }
}

module.exports = new AuthController();
