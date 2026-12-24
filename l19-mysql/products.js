import { pool } from './db.js';

export async function getAllProducts() {
  const [rows] = await pool.execute(
    `SELECT id, sku, name, price, stock_quantity
     FROM products
     ORDER BY id`
  );

  return rows;
}

export async function findProductByName(name) {
  const [rows] = await pool.execute(
    `SELECT id, sku, name, price, stock_quantity
     FROM products
     WHERE name = ?`,
    [name]
  );

  return rows;
}