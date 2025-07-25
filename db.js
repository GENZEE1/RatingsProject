const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',               // or your local MySQL username
  password: 'Vyyer123',               // or your local MySQL password
  database: 'rating_app',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true // ✅ ensures numbers like AVG() come back as real numbers
});

module.exports = pool;
