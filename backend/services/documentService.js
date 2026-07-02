const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

const uploadDocument = async (employeeId, file) => {
  const uploadDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const fileName = `${Date.now()}-${file.originalname}`;
  const savePath = path.join(uploadDir, fileName);
  fs.writeFileSync(savePath, file.buffer);

  const [result] = await pool.query('INSERT INTO documents (employee_id, document_name, file_path) VALUES (?, ?, ?)', [employeeId, file.originalname, `/uploads/${fileName}`]);
  return { id: result.insertId, filePath: `/uploads/${fileName}` };
};

const listDocuments = async (employeeId) => {
  const [rows] = await pool.query('SELECT * FROM documents WHERE employee_id = ? ORDER BY upload_date DESC', [employeeId]);
  return rows;
};

module.exports = { uploadDocument, listDocuments };
