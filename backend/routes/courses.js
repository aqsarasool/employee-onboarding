const express  = require('express');
const router   = express.Router();
const pool     = require('../config/db');
const auth     = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// GET /api/courses
// Students receive course info only — enrollment_count is stripped server-side.
// Teachers see only their own courses. Admins see all.
router.get('/', auth, async (req, res) => {
  try {
    const isStudent = req.user.role === 'student';

    // Students get no enrollment_count — omit the JOIN entirely for efficiency
    const studentQuery = `
      SELECT c.id, c.course_name, c.description, c.created_at,
             c.teacher_id,
             u.name AS teacher_name
      FROM courses c
      LEFT JOIN users u ON c.teacher_id = u.id
      ORDER BY c.created_at DESC
    `;

    const baseQuery = `
      SELECT c.id, c.course_name, c.description, c.created_at,
             c.teacher_id,
             u.name        AS teacher_name,
             COUNT(e.id)   AS enrollment_count
      FROM courses c
      LEFT JOIN users u ON c.teacher_id = u.id
      LEFT JOIN enrollments e ON e.course_id = c.id
    `;

    let rows;
    if (isStudent) {
      [rows] = await pool.query(studentQuery);
    } else if (req.user.role === 'teacher') {
      [rows] = await pool.query(
        baseQuery + ' WHERE c.teacher_id = ? GROUP BY c.id ORDER BY c.created_at DESC',
        [req.user.id]
      );
    } else {
      // admin
      [rows] = await pool.query(baseQuery + ' GROUP BY c.id ORDER BY c.created_at DESC');
    }

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/courses — admin only
router.post('/', auth, authorize('admin'), async (req, res) => {
  const { course_name, description, teacher_id } = req.body;
  if (!course_name)
    return res.status(400).json({ message: 'Course name is required.' });
  try {
    const [result] = await pool.query(
      'INSERT INTO courses (course_name, description, teacher_id) VALUES (?, ?, ?)',
      [course_name, description || null, teacher_id || null]
    );
    res.status(201).json({ message: 'Course created.', courseId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/courses/:id — admin only
router.put('/:id', auth, authorize('admin'), async (req, res) => {
  const { course_name, description, teacher_id } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM courses WHERE id = ?', [req.params.id]);
    if (existing.length === 0)
      return res.status(404).json({ message: 'Course not found.' });
    await pool.query(
      'UPDATE courses SET course_name=?, description=?, teacher_id=? WHERE id=?',
      [course_name, description || null, teacher_id || null, req.params.id]
    );
    res.json({ message: 'Course updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/courses/:id — admin only
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT id FROM courses WHERE id = ?', [req.params.id]);
    if (existing.length === 0)
      return res.status(404).json({ message: 'Course not found.' });
    await pool.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
    res.json({ message: 'Course deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;