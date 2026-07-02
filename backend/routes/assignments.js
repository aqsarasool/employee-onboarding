const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');
const auth    = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// GET /api/assignments/course/:courseId
router.get('/course/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId   = req.user.role === 'student' ? req.user.id : null;

    if (req.user.role === 'student') {
      const [enrolled] = await pool.query(
        'SELECT id FROM enrollments WHERE student_id=? AND course_id=?',
        [req.user.id, courseId]
      );
      if (enrolled.length === 0)
        return res.status(403).json({ message: 'Not enrolled.' });
    }

    const [rows] = await pool.query(
      `SELECT a.*,
              u.name AS created_by_name,
              s.id AS submission_id,
              s.status AS submission_status,
              s.marks,
              s.submitted_at,
              s.feedback
       FROM assignments a
       JOIN users u ON a.created_by = u.id
       LEFT JOIN assignment_submissions s
         ON s.assignment_id = a.id AND s.student_id = ?
       WHERE a.course_id = ?
       ORDER BY a.due_date ASC`,
      [studentId || 0, courseId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/assignments
router.post('/', auth, authorize('admin','teacher'), async (req, res) => {
  const { course_id, title, description, due_date, total_marks, submission_type } = req.body;
  if (!course_id || !title || !due_date)
    return res.status(400).json({ message: 'course_id, title and due_date are required.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO assignments
       (course_id, title, description, due_date, total_marks, submission_type, created_by)
       VALUES (?,?,?,?,?,?,?)`,
      [course_id, title, description||null, due_date,
       total_marks||100, submission_type||'text', req.user.id]
    );
    res.status(201).json({ message: 'Assignment created.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/assignments/:id
router.put('/:id', auth, authorize('admin','teacher'), async (req, res) => {
  const { title, description, due_date, total_marks, submission_type } = req.body;
  try {
    await pool.query(
      `UPDATE assignments
       SET title=?, description=?, due_date=?, total_marks=?, submission_type=?, updated_at=NOW()
       WHERE id=?`,
      [title, description||null, due_date, total_marks, submission_type, req.params.id]
    );
    res.json({ message: 'Assignment updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/assignments/:id
router.delete('/:id', auth, authorize('admin','teacher'), async (req, res) => {
  try {
    await pool.query('DELETE FROM assignments WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/assignments/:id/submissions — faculty/admin
router.get('/:id/submissions', auth, authorize('admin','teacher'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, u.name AS student_name, u.email AS student_email
       FROM assignment_submissions s
       JOIN users u ON s.student_id = u.id
       WHERE s.assignment_id = ?
       ORDER BY s.submitted_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/assignments/:id/submit — student
router.post('/:id/submit', auth, authorize('student'), async (req, res) => {
  const { submission_text, file_url } = req.body;
  try {
    const [asgn] = await pool.query('SELECT * FROM assignments WHERE id=?', [req.params.id]);
    if (asgn.length === 0) return res.status(404).json({ message: 'Assignment not found.' });

    const isLate   = new Date() > new Date(asgn[0].due_date);
    const status   = isLate ? 'late' : 'submitted';

    const [existing] = await pool.query(
      'SELECT id FROM assignment_submissions WHERE assignment_id=? AND student_id=?',
      [req.params.id, req.user.id]
    );

    if (existing.length > 0) {
      await pool.query(
        `UPDATE assignment_submissions
         SET submission_text=?, file_url=?, submitted_at=NOW(), status=?
         WHERE assignment_id=? AND student_id=?`,
        [submission_text||null, file_url||null, status, req.params.id, req.user.id]
      );
    } else {
      await pool.query(
        `INSERT INTO assignment_submissions
         (assignment_id, student_id, submission_text, file_url, status)
         VALUES (?,?,?,?,?)`,
        [req.params.id, req.user.id, submission_text||null, file_url||null, status]
      );
    }
    res.json({ message: 'Submitted.', status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/assignments/submissions/:subId/grade — faculty/admin
router.patch('/submissions/:subId/grade', auth, authorize('admin','teacher'), async (req, res) => {
  const { marks, feedback } = req.body;
  try {
    await pool.query(
      `UPDATE assignment_submissions
       SET marks=?, feedback=?, status='graded'
       WHERE id=?`,
      [marks, feedback||null, req.params.subId]
    );
    res.json({ message: 'Graded.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;