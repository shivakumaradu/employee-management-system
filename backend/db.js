// db.js
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection on startup
(async () => {
  try {
    const connection = await pool.getConnection();
    await connection.ping(); // This sends a ping to MySQL
    console.log('✅ MySQL connection established!');
    connection.release();
  } catch (err) {
    console.error('❌ Unable to connect to MySQL:', err.message);
    process.exit(1); // Optional: stop the server if DB is not connected
  }
})();

module.exports = pool;
