const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config();

const requiredEnv = ["DB_HOST", "DB_PORT", "DB_USER", "DB_NAME"];
for (const envKey of requiredEnv) {
  if (!process.env[envKey]) {
    throw new Error(`Missing required environment variable: ${envKey}`);
  }
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0
});

async function testDbConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

module.exports = pool;
module.exports.testDbConnection = testDbConnection;
