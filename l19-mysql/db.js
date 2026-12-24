import 'dotenv/config';
import mysql from 'mysql2/promise';

const requiredEnv = [
  'DB_HOST',
  'DB_PORT',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Environment variable ${key} is missing`);
  }
}

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
  queueLimit: 0,

  // Local сургалтын орчинд MySQL public key-г авахыг зөвшөөрнө.
  // Production орчинд TLS эсвэл итгэмжлэгдсэн RSA key ашиглана.
  allowPublicKeyRetrieval: true,
});

export async function testConnection() {
  const connection = await pool.getConnection();

  try {
    const [rows] = await connection.query(
      'SELECT DATABASE() AS databaseName, VERSION() AS mysqlVersion'
    );

    return rows[0];
  } finally {
    connection.release();
  }
}

export async function closePool() {
  await pool.end();
}