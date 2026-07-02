const express  = require('express');
const router   = express.Router();
const pool     = require('../config/db');
const auth     = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// POST /api/enrollments — student enrolls in a course
router.post('/', auth, authorize('student'), async (req, res) => {
  const { course_id } = req.body;
  const student_id    = req.user.id;

  if (!course_id)
    return res.status(400).json({ message: 'Course ID is required.' });

  try {
    const [course] = await pool.query('SELECT id FROM courses WHERE id = ?', [course_id]);
    if (course.length === 0)
      return res.status(404).json({ message: 'Course not found.' });

    const [existing] = await pool.query(
      'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?',
      [student_id, course_id]
    );
    if (existing.length > 0)
      return res.status(409).json({ message: 'Already enrolled in this course.' });

    await pool.query(
      'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)',
      [student_id, course_id]
    );
    res.status(201).json({ message: 'Enrolled successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/enrollments/my-courses — student views their own enrolled courses only
router.get('/my-courses', auth, authorize('student'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.course_name, c.description,
              u.name AS teacher_name, e.enrolled_at
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN users u ON c.teacher_id = u.id
       WHERE e.student_id = ?`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/enrollments/course/:courseId — admin/teacher only.
// Students are blocked here at the middleware level — even a direct API call
// with a valid student JWT returns 403. No student data is ever sent.
router.get('/course/:courseId', auth, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, e.enrolled_at
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       WHERE e.course_id = ?
       ORDER BY e.enrolled_at DESC`,
      [req.params.courseId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;