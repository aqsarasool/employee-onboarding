const pool = require('./config/db');

async function testConnection() {
  try {
    const [rows] = await pool.query('SELECT * FROM roles');
    console.log('✅ Database connected successfully!');
    console.log('Roles found:', rows);
    process.exit(0);
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
}

testConnection();