const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// GET /api/users — get all users (Admin only)
router.get('/', auth, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, r.role_name AS role, u.created_at
       FROM users u
       JOIN roles r ON u.role_id = r.id
       ORDER BY u.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/users/:id — get single user (Admin only)
router.get('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.role_id, r.role_name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/users — create user (Admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  const { name, email, password, role_id } = req.body;

  if (!name || !email || !password || !role_id) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  try {
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role_id) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role_id]
    );

    res.status(201).json({ message: 'User created.', userId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/users/:id — update user (Admin only)
router.put('/:id', auth, authorize('admin'), async (req, res) => {
  const { name, email, role_id, password } = req.body;

  try {
    const [existing] = await pool.query(
      'SELECT id, email FROM users WHERE id = ?', [req.params.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Protect Super Admin account
    if (existing[0].email === 'admin@ums.com') {
      return res.status(403).json({ message: 'Super Admin account cannot be modified.' });
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.query(
        'UPDATE users SET name=?, email=?, role_id=?, password=? WHERE id=?',
        [name, email, role_id, hashedPassword, req.params.id]
      );
    } else {
      await pool.query(
        'UPDATE users SET name=?, email=?, role_id=? WHERE id=?',
        [name, email, role_id, req.params.id]
      );
    }

    res.json({ message: 'User updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/users/:id — delete user (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const [existing] = await pool.query(
      'SELECT id, email FROM users WHERE id = ?', [req.params.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Protect Super Admin account
    if (existing[0].email === 'admin@ums.com') {
      return res.status(403).json({ message: 'Super Admin account cannot be deleted.' });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;