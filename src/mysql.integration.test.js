const { randomUUID } = require('node:crypto');
const http = require('node:http');
const test = require('node:test');
const assert = require('node:assert/strict');
const mysql = require('mysql2/promise');
const { createMysqlRepository } = require('./mysql-repository');
const { createHandler } = require('./server');

const enabled = process.env.WMS_MYSQL_INTEGRATION === '1';

test('MySQL API persists stock movements and rolls back insufficient stock', {
  skip: enabled ? false : 'Set WMS_MYSQL_INTEGRATION=1 and provide a migrated, dedicated test database.',
}, async (t) => {
  if (!process.env.DB_NAME || !/_test$/i.test(process.env.DB_NAME)) {
    throw new Error('Set DB_NAME to a dedicated database ending in _test before enabling MySQL integration tests.');
  }
  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'warehouse_db',
    waitForConnections: true,
    connectionLimit: 2,
    decimalNumbers: false,
  });
  const suffix = randomUUID().replaceAll('-', '').slice(0, 16);
  let warehouseId;
  let productId;
  let server;
  let baseUrl;

  try {
    const [warehouse] = await pool.execute(
      'INSERT INTO warehouses (warehouse_code, warehouse_name) VALUES (?, ?)',
      [`IT-${suffix}`, `Integration ${suffix}`],
    );
    warehouseId = warehouse.insertId;
    const [product] = await pool.execute(
      'INSERT INTO products (sku, product_name, unit) VALUES (?, ?, ?)',
      [`IT-${suffix}`, `Integration ${suffix}`, 'each'],
    );
    productId = product.insertId;

    server = http.createServer(createHandler(createMysqlRepository(pool), { error() {} }));
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;

    const createAndPost = async (type, quantity) => {
      const created = await fetch(`${baseUrl}/api/documents`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          warehouse_id: warehouseId,
          document_type: type,
          items: [{ product_id: productId, quantity }],
        }),
      });
      const createdBody = await created.json();
      assert.equal(created.status, 201, JSON.stringify(createdBody));
      const posted = await fetch(`${baseUrl}/api/documents/${createdBody.data.document_id}/post`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      });
      return { document: createdBody.data, response: posted, body: await posted.json() };
    };

    const incoming = await createAndPost('IN', 7);
    assert.equal(incoming.response.status, 200, JSON.stringify(incoming.body));
    let balances = await fetch(`${baseUrl}/api/warehouses/${warehouseId}/balances`).then((r) => r.json());
    assert.equal(Number(balances.data.find((row) => row.product_id === productId).balance), 7);

    const outgoing = await createAndPost('OUT', 3);
    assert.equal(outgoing.response.status, 200, JSON.stringify(outgoing.body));
    balances = await fetch(`${baseUrl}/api/warehouses/${warehouseId}/balances`).then((r) => r.json());
    assert.equal(Number(balances.data.find((row) => row.product_id === productId).balance), 4);

    const insufficient = await fetch(`${baseUrl}/api/documents`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        warehouse_id: warehouseId,
        document_type: 'OUT',
        items: [{ product_id: productId, quantity: 5 }],
      }),
    }).then((r) => r.json());
    const failedPost = await fetch(`${baseUrl}/api/documents/${insufficient.data.document_id}/post`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    });
    assert.equal(failedPost.status, 409);
    assert.equal((await failedPost.json()).error.code, 'INSUFFICIENT_STOCK');

    const [[document]] = await pool.execute(
      'SELECT status FROM warehouse_documents WHERE document_id = ?',
      [insufficient.data.document_id],
    );
    assert.equal(document.status, 'DRAFT');
    const [[movementCount]] = await pool.execute(
      'SELECT COUNT(*) AS count FROM stock_movements WHERE document_id = ?',
      [insufficient.data.document_id],
    );
    assert.equal(Number(movementCount.count), 0);
    balances = await fetch(`${baseUrl}/api/warehouses/${warehouseId}/balances`).then((r) => r.json());
    assert.equal(Number(balances.data.find((row) => row.product_id === productId).balance), 4);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (warehouseId) {
      const [documents] = await pool.execute(
        'SELECT document_id FROM warehouse_documents WHERE warehouse_id = ?',
        [warehouseId],
      );
      const documentIds = documents.map((row) => row.document_id);
      if (documentIds.length) {
        const placeholders = documentIds.map(() => '?').join(',');
        await pool.execute(`DELETE FROM stock_movements WHERE document_id IN (${placeholders})`, documentIds);
        await pool.execute(`DELETE FROM document_items WHERE document_id IN (${placeholders})`, documentIds);
        await pool.execute(`DELETE FROM warehouse_documents WHERE document_id IN (${placeholders})`, documentIds);
      }
      if (productId) await pool.execute('DELETE FROM products WHERE product_id = ?', [productId]);
      await pool.execute('DELETE FROM warehouses WHERE warehouse_id = ?', [warehouseId]);
    }
    await pool.end();
  }
});
