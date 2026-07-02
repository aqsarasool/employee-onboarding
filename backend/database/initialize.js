const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function ensureColumn(tableName, columnName, definition) {
  const [rows] = await pool.query(
    `SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );

  if (rows.length === 0) {
    await pool.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${definition}`);
  }
}

async function initializeDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  const statements = schema
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await pool.query(`${statement};`);
  }

  await ensureColumn('employees', 'username', 'VARCHAR(80)');
  await ensureColumn('employees', 'employee_status', "ENUM('active','inactive') NOT NULL DEFAULT 'active'");
}

module.exports = { initializeDatabase };
