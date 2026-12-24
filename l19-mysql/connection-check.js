import { testConnection, closePool } from './db.js';

try {
  const result = await testConnection();

  console.log('MySQL connection successful!');
  console.log('Database:', result.databaseName);
  console.log('MySQL version:', result.mysqlVersion);
} catch (error) {
  console.error('MySQL connection failed:', error.message);
  process.exitCode = 1;
} finally {
  await closePool();
}