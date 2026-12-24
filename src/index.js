
require('dotenv').config();

const mysql = require('mysql2/promise');
const { createMysqlRepository } = require('./mysql-repository');
const { createServer } = require('./server');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'warehouse_db',
  charset: 'UTF8MB4_UNICODE_CI',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  decimalNumbers: false,
});

const server = createServer(createMysqlRepository(pool));
const port = Number(process.env.PORT || 3000);

server.listen(port, () => {
  console.log(`Warehouse API listening on port ${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
