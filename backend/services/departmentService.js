const pool = require('../config/db');

const listDepartments = async () => {
  const [rows] = await pool.query('SELECT * FROM departments ORDER BY id ASC');
  return rows;
};

const createDepartment = async (departmentData) => {
  const [result] = await pool.query('INSERT INTO departments (department_name, description) VALUES (?, ?)', [departmentData.departmentName, departmentData.description]);
  return { id: result.insertId };
};

const updateDepartment = async (id, departmentData) => {
  await pool.query('UPDATE departments SET department_name = ?, description = ? WHERE id = ?', [departmentData.departmentName, departmentData.description, id]);
  return true;
};

const deleteDepartment = async (id) => {
  await pool.query('DELETE FROM departments WHERE id = ?', [id]);
  return true;
};

module.exports = { listDepartments, createDepartment, updateDepartment, deleteDepartment };
