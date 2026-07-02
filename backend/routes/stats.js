const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');
const auth    = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// GET /api/stats — Admin only
router.get('/', auth, authorize('admin'), async (req, res) => {
  try {
    const [[{ total_users }]]       = await pool.query('SELECT COUNT(*) AS total_users FROM users');
    const [[{ total_faculty }]]     = await pool.query("SELECT COUNT(*) AS total_faculty FROM users WHERE role_id = 2");
    const [[{ total_students }]]    = await pool.query("SELECT COUNT(*) AS total_students FROM users WHERE role_id = 3");
    const [[{ total_admins }]]      = await pool.query("SELECT COUNT(*) AS total_admins FROM users WHERE role_id = 1");
    const [[{ total_courses }]]     = await pool.query('SELECT COUNT(*) AS total_courses FROM courses');
    const [[{ total_enrollments }]] = await pool.query('SELECT COUNT(*) AS total_enrollments FROM enrollments');
    const [[{ unassigned_courses }]]= await pool.query('SELECT COUNT(*) AS unassigned_courses FROM courses WHERE teacher_id IS NULL');

    // Recent users (last 5)
    const [recent_users] = await pool.query(
      `SELECT u.id, u.name, u.email, r.role_name AS role, u.created_at
       FROM users u JOIN roles r ON u.role_id = r.id
       ORDER BY u.created_at DESC LIMIT 5`
    );

    // Recent courses (last 5)
    const [recent_courses] = await pool.query(
      `SELECT c.id, c.course_name, c.description, u.name AS teacher_name,
              COUNT(e.id) AS enrollment_count
       FROM courses c
       LEFT JOIN users u ON c.teacher_id = u.id
       LEFT JOIN enrollments e ON e.course_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC LIMIT 5`
    );

    // Top enrolled courses
    const [top_courses] = await pool.query(
      `SELECT c.id, c.course_name, u.name AS teacher_name,
              COUNT(e.id) AS enrollment_count
       FROM courses c
       LEFT JOIN users u ON c.teacher_id = u.id
       LEFT JOIN enrollments e ON e.course_id = c.id
       GROUP BY c.id
       ORDER BY enrollment_count DESC LIMIT 5`
    );

    res.json({
      stats: {
        total_users,
        total_faculty,
        total_students,
        total_admins,
        total_courses,
        total_enrollments,
        unassigned_courses,
      },
      recent_users,
      recent_courses,
      top_courses,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;