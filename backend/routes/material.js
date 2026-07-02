const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');
const auth    = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// GET /api/materials/course/:courseId
router.get('/course/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;

    if (req.user.role === 'student') {
      const [enrolled] = await pool.query(
        'SELECT id FROM enrollments WHERE student_id=? AND course_id=?',
        [req.user.id, courseId]
      );
      if (enrolled.length === 0)
        return res.status(403).json({ message: 'Not enrolled in this course.' });
    }

    const publishedOnly = req.user.role === 'student' ? 'AND m.is_published=1' : '';
    const [rows] = await pool.query(
      `SELECT m.*, u.name AS created_by_name
       FROM course_materials m
       JOIN users u ON m.created_by = u.id
       WHERE m.course_id = ? ${publishedOnly}
       ORDER BY m.created_at DESC`,
      [courseId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/materials — faculty/admin
router.post('/', auth, authorize('admin','teacher'), async (req, res) => {
  const { course_id, title, description, material_type, file_url, is_published } = req.body;
  if (!course_id || !title || !material_type)
    return res.status(400).json({ message: 'course_id, title and material_type are required.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO course_materials
       (course_id, title, description, material_type, file_url, is_published, created_by)
       VALUES (?,?,?,?,?,?,?)`,
      [course_id, title, description||null, material_type, file_url||null,
       is_published !== false ? 1 : 0, req.user.id]
    );
    res.status(201).json({ message: 'Material created.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/materials/:id
router.put('/:id', auth, authorize('admin','teacher'), async (req, res) => {
  const { title, description, material_type, file_url, is_published } = req.body;
  try {
    await pool.query(
      `UPDATE course_materials
       SET title=?, description=?, material_type=?, file_url=?, is_published=?, updated_at=NOW()
       WHERE id=?`,
      [title, description||null, material_type, file_url||null,
       is_published ? 1 : 0, req.params.id]
    );
    res.json({ message: 'Material updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/materials/:id
router.delete('/:id', auth, authorize('admin','teacher'), async (req, res) => {
  try {
    await pool.query('DELETE FROM course_materials WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/materials/:id/publish
router.patch('/:id/publish', auth, authorize('admin','teacher'), async (req, res) => {
  try {
    const { is_published } = req.body;
    await pool.query(
      'UPDATE course_materials SET is_published=? WHERE id=?',
      [is_published ? 1 : 0, req.params.id]
    );
    res.json({ message: 'Visibility updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;