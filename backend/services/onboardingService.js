const pool = require('../config/db');

const listTasks = async () => {
  const [rows] = await pool.query('SELECT * FROM onboarding_tasks ORDER BY id ASC');
  return rows;
};

const getEmployeeTasks = async (employeeId) => {
  const [rows] = await pool.query(`
    SELECT et.id, et.employee_id, et.task_id, et.completed, et.completed_date, ot.title, ot.description, ot.is_required
    FROM employee_tasks et
    JOIN onboarding_tasks ot ON et.task_id = ot.id
    WHERE et.employee_id = ?
    ORDER BY ot.id ASC
  `, [employeeId]);
  return rows;
};

const completeTask = async (employeeId, taskId) => {
  await pool.query(`
    INSERT INTO employee_tasks (employee_id, task_id, completed, completed_date)
    VALUES (?, ?, 1, NOW())
    ON DUPLICATE KEY UPDATE completed = 1, completed_date = NOW()
  `, [employeeId, taskId]);

  const [rows] = await pool.query('SELECT COUNT(*) AS count FROM employee_tasks WHERE employee_id = ? AND completed = 1', [employeeId]);
  const total = await pool.query('SELECT COUNT(*) AS count FROM onboarding_tasks');
  const progress = Math.round((rows[0].count / total[0][0].count) * 100);
  await pool.query('UPDATE employees SET onboarding_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [progress === 100 ? 'approved' : 'in_progress', employeeId]);
  return { progress };
};

const approveOnboarding = async (employeeId) => {
  await pool.query('UPDATE employees SET onboarding_status = ?, status = ? WHERE id = ?', ['approved', 'active', employeeId]);
  return true;
};

const rejectOnboarding = async (employeeId) => {
  await pool.query('UPDATE employees SET onboarding_status = ?, status = ? WHERE id = ?', ['rejected', 'inactive', employeeId]);
  return true;
};

module.exports = { listTasks, getEmployeeTasks, completeTask, approveOnboarding, rejectOnboarding };
