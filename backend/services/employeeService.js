const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const buildEmployeePayload = (row) => ({
  id: row.id,
  employeeId: row.employee_id,
  firstName: row.first_name,
  lastName: row.last_name,
  fullName: `${row.first_name} ${row.last_name}`,
  email: row.email,
  username: row.username,
  phone: row.phone,
  joiningDate: row.joining_date,
  departmentId: row.department_id,
  managerId: row.manager_id,
  role: row.role,
  status: row.status,
  employeeStatus: row.employee_status,
  onboardingStatus: row.onboarding_status,
  departmentName: row.department_name,
  managerName: row.manager_name,
});

const listEmployees = async ({ search, employeeStatus } = {}) => {
  let query = `
    SELECT e.*, d.department_name, CONCAT(m.first_name, ' ', m.last_name) AS manager_name
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN employees m ON e.manager_id = m.id
  `;
  const values = [];
  const where = [];

  if (search) {
    where.push('(e.first_name LIKE ? OR e.last_name LIKE ? OR e.email LIKE ? OR e.username LIKE ? OR e.employee_id LIKE ? OR d.department_name LIKE ?)');
    const term = `%${search}%`;
    values.push(term, term, term, term, term, term);
  }

  if (employeeStatus) {
    where.push('e.employee_status = ?');
    values.push(employeeStatus);
  }

  if (where.length) {
    query += ` WHERE ${where.join(' AND ')}`;
  }

  query += ' ORDER BY e.created_at DESC';
  const [rows] = await pool.query(query, values);
  return rows.map(buildEmployeePayload);
};

const getEmployeeById = async (id) => {
  const [rows] = await pool.query(`
    SELECT e.*, d.department_name, CONCAT(m.first_name, ' ', m.last_name) AS manager_name
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN employees m ON e.manager_id = m.id
    WHERE e.id = ?
  `, [id]);
  if (!rows.length) return null;
  return buildEmployeePayload(rows[0]);
};

const createEmployee = async (employeeData) => {
  const firstName = employeeData.firstName || employeeData.first_name || employeeData.fullName?.split(' ')[0] || '';
  const lastName = employeeData.lastName || employeeData.last_name || employeeData.fullName?.split(' ').slice(1).join(' ') || '';
  const username = employeeData.username?.trim();
  const email = employeeData.email?.trim().toLowerCase();

  if (!firstName || !lastName || !email || !username || !employeeData.employeeId) {
    throw new Error('First name, last name, email, username, and employee ID are required.');
  }

  const [existing] = await pool.query('SELECT id FROM employees WHERE email = ? OR username = ?', [email, username]);
  if (existing.length) {
    throw new Error('An employee with that email or username already exists.');
  }

  const password = employeeData.password || `${firstName.toLowerCase()}1234`;
  const hashedPassword = await bcrypt.hash(password, 10);
  const employeeId = employeeData.employeeId;
  const [result] = await pool.query(`
    INSERT INTO employees (
      employee_id, first_name, last_name, email, username, password, phone, joining_date, department_id, manager_id, role, status, employee_status, onboarding_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    employeeId,
    firstName,
    lastName,
    email,
    username,
    hashedPassword,
    employeeData.phone || null,
    employeeData.joiningDate || null,
    employeeData.departmentId || null,
    employeeData.managerId || null,
    employeeData.role || 'employee',
    employeeData.status || 'pending',
    employeeData.employeeStatus || 'active',
    employeeData.onboardingStatus || 'not_started',
  ]);
  return { id: result.insertId, employeeId, username, password };
};

const updateEmployee = async (id, employeeData) => {
  const fields = [];
  const values = [];
  const preparedData = { ...employeeData };

  if (preparedData.firstName !== undefined || preparedData.first_name !== undefined) {
    fields.push('first_name = ?');
    values.push(preparedData.firstName || preparedData.first_name);
  }
  if (preparedData.lastName !== undefined || preparedData.last_name !== undefined) {
    fields.push('last_name = ?');
    values.push(preparedData.lastName || preparedData.last_name);
  }
  if (preparedData.email !== undefined) {
    fields.push('email = ?');
    values.push(preparedData.email.toLowerCase());
  }
  if (preparedData.username !== undefined) {
    const [existing] = await pool.query('SELECT id FROM employees WHERE username = ? AND id != ?', [preparedData.username, id]);
    if (existing.length) throw new Error('That username is already in use.');
    fields.push('username = ?');
    values.push(preparedData.username);
  }
  if (preparedData.phone !== undefined) {
    fields.push('phone = ?');
    values.push(preparedData.phone);
  }
  if (preparedData.joiningDate !== undefined) {
    fields.push('joining_date = ?');
    values.push(preparedData.joiningDate);
  }
  if (preparedData.departmentId !== undefined) {
    fields.push('department_id = ?');
    values.push(preparedData.departmentId);
  }
  if (preparedData.managerId !== undefined) {
    fields.push('manager_id = ?');
    values.push(preparedData.managerId);
  }
  if (preparedData.role !== undefined) {
    fields.push('role = ?');
    values.push(preparedData.role);
  }
  if (preparedData.status !== undefined) {
    fields.push('status = ?');
    values.push(preparedData.status);
  }
  if (preparedData.onboardingStatus !== undefined) {
    fields.push('onboarding_status = ?');
    values.push(preparedData.onboardingStatus);
  }
  if (preparedData.employeeStatus !== undefined) {
    fields.push('employee_status = ?');
    values.push(preparedData.employeeStatus);
  }
  if (preparedData.password !== undefined) {
    fields.push('password = ?');
    values.push(await bcrypt.hash(preparedData.password, 10));
  }

  if (!fields.length) return null;

  values.push(id);
  await pool.query(`UPDATE employees SET ${fields.join(', ')} WHERE id = ?`, values);
  return true;
};

const updateEmployeeStatus = async (id, employeeStatus) => {
  await pool.query('UPDATE employees SET employee_status = ? WHERE id = ?', [employeeStatus, id]);
  return true;
};

const deleteEmployee = async (id) => {
  await pool.query('DELETE FROM employees WHERE id = ?', [id]);
  return true;
};

module.exports = { listEmployees, getEmployeeById, createEmployee, updateEmployee, updateEmployeeStatus, deleteEmployee };
