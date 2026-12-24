
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./app');

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);

  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});

// 1. Health endpoint
test('GET /health returns 200 and request ID', async () => {
  const response = await fetch(`${baseUrl}/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.ok(body.requestId);
  assert.equal(response.headers.get('x-request-id'), body.requestId);
});

// 2. Get all products
test('GET /products returns product list', async () => {
  const response = await fetch(`${baseUrl}/products`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data));
  assert.ok(body.data.length >= 2);
});

// 3. Get product by valid ID
test('GET /products/1 returns product', async () => {
  const response = await fetch(`${baseUrl}/products/1`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.id, 1);
  assert.ok(body.requestId);
});

// 4. Invalid product ID
test('GET /products/abc returns 400', async () => {
  const response = await fetch(`${baseUrl}/products/abc`);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'INVALID_ID');
  assert.ok(body.error.requestId);
});

// 5. Product not found
test('GET /products/999 returns 404', async () => {
  const response = await fetch(`${baseUrl}/products/999`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'PRODUCT_NOT_FOUND');
  assert.ok(body.error.requestId);
});

// 6. Query filter
test('GET /products/search?name=lenovo filters products', async () => {
  const response = await fetch(
    `${baseUrl}/products/search?name=lenovo`
  );
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.ok(body.data.length >= 1);

  assert.ok(
    body.data.every((product) =>
      product.name.toLowerCase().includes('lenovo')
    )
  );
});

// 7. Create product with JSON body
test('POST /products creates a product', async () => {
  const response = await fetch(`${baseUrl}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      sku: 'TEST-PRODUCT-001',
      name: 'Test Product',
      unit: 'ширхэг'
    })
  });

  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.success, true);
  assert.equal(body.data.sku, 'TEST-PRODUCT-001');
  assert.ok(body.requestId);
});

// 8. Invalid product data
test('POST /products rejects invalid product data', async () => {
  const response = await fetch(`${baseUrl}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      sku: '',
      name: '',
      unit: ''
    })
  });

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'INVALID_PRODUCT');
  assert.ok(body.error.requestId);
});

// 9. Unknown route
test('Unknown route returns 404', async () => {
  const response = await fetch(`${baseUrl}/unknown`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
  assert.ok(body.error.requestId);
});
