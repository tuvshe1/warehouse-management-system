const test = require('node:test');
const assert = require('node:assert/strict');
const { createHandler, createServer } = require('./server');

function makeRepository() {
  const products = [{ product_id: 1, sku: 'A01', product_name: 'Paper', unit: 'box' }];
  const documents = new Map();
  let nextProductId = 2;
  let nextDocumentId = 1;
  return {
    async listProducts() { return [...products].sort((a, b) => a.sku.localeCompare(b.sku)); },
    async createProduct(product) {
      if (products.some((item) => item.sku === product.sku)) {
        const error = new Error('duplicate'); error.code = 'ER_DUP_ENTRY'; throw error;
      }
      const saved = { product_id: nextProductId++, ...product }; products.push(saved); return saved;
    },
    async warehouseExists(id) { return id === 1; },
    async listBalances(id) { return [{ warehouse_id: id, product_id: 1, sku: 'A01', balance: 10 }]; },
    async existingProductIds(ids) { return ids.filter((id) => products.some((item) => item.product_id === id)); },
    async createDocument(document) {
      const saved = { document_id: nextDocumentId++, ...document, status: 'DRAFT' };
      documents.set(saved.document_id, saved); return saved;
    },
    async postDocument(id) {
      const document = documents.get(id);
      if (!document) { const error = new Error(); error.code = 'DOCUMENT_NOT_FOUND'; throw error; }
      if (document.status !== 'DRAFT') { const error = new Error(); error.code = 'INVALID_DOCUMENT_STATE'; throw error; }
      if (document.document_type === 'OUT') { const error = new Error(); error.code = 'INSUFFICIENT_STOCK'; throw error; }
      document.status = 'POSTED';
      return { document_id: id, status: 'POSTED', movement_count: document.items.length };
    },
  };
}

function request(repository, path, options = {}) {
  const handler = createHandler(repository, { error() {} });
  const request = {
    url: path,
    method: options.method || 'GET',
    headers: options.headers || {},
    async *[Symbol.asyncIterator]() { if (options.body !== undefined) yield options.body; },
  };
  const response = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    writeHead(status) { this.status = status; },
    end(body) { this.body = JSON.parse(body); },
  };
  return Promise.resolve(handler(request, response)).then(() => ({ status: response.status, body: response.body }));
}

const post = (body) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('GET products and POST product return documented success responses', async () => {
  const repository = makeRepository();
  assert.deepEqual(await request(repository, '/api/products'), {
    status: 200,
    body: { data: [{ product_id: 1, sku: 'A01', product_name: 'Paper', unit: 'box' }] },
  });
  const created = await request(repository, '/api/products', post({ sku: 'A02', product_name: 'Pen', unit: 'each' }));
  assert.equal(created.status, 201);
  assert.equal(created.body.data.sku, 'A02');
});

test('duplicate SKU and malformed input use the documented error envelope', async () => {
  const repository = makeRepository();
  const duplicate = await request(repository, '/api/products', post({ sku: 'A01', product_name: 'Paper', unit: 'box' }));
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error.code, 'DUPLICATE_SKU');
  const invalid = await request(repository, '/api/products', post({ sku: '', product_name: 'Pen', unit: 'each' }));
  assert.equal(invalid.status, 422);
  assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');
});

test('warehouse balance route validates IDs and reports missing warehouses', async () => {
  const repository = makeRepository();
  assert.equal((await request(repository, '/api/warehouses/1/balances')).status, 200);
  assert.equal((await request(repository, '/api/warehouses/nope/balances')).body.error.code, 'VALIDATION_ERROR');
  assert.equal((await request(repository, '/api/warehouses/9/balances')).body.error.code, 'WAREHOUSE_NOT_FOUND');
});

test('document creation validates products and duplicate product lines', async () => {
  const repository = makeRepository();
  const payload = { warehouse_id: 1, document_type: 'IN', items: [{ product_id: 1, quantity: 4 }] };
  assert.equal((await request(repository, '/api/documents', post(payload))).status, 201);
  const duplicate = { ...payload, items: [{ product_id: 1, quantity: 1 }, { product_id: 1, quantity: 2 }] };
  assert.equal((await request(repository, '/api/documents', post(duplicate))).body.error.code, 'DUPLICATE_DOCUMENT_PRODUCT');
  const missing = { ...payload, items: [{ product_id: 9, quantity: 1 }] };
  assert.equal((await request(repository, '/api/documents', post(missing))).body.error.code, 'PRODUCT_NOT_FOUND');
});

test('posting returns transactional business errors and success response', async () => {
  const repository = makeRepository();
  assert.equal((await request(repository, '/api/documents/88/post', post({}))).body.error.code, 'DOCUMENT_NOT_FOUND');
  const outDocument = await request(repository, '/api/documents', post({ warehouse_id: 1, document_type: 'OUT', items: [{ product_id: 1, quantity: 1 }] }));
  assert.equal((await request(repository, `/api/documents/${outDocument.body.data.document_id}/post`, post({}))).body.error.code, 'INSUFFICIENT_STOCK');
  const inDocument = await request(repository, '/api/documents', post({ warehouse_id: 1, document_type: 'IN', items: [{ product_id: 1, quantity: 1 }] }));
  const posted = await request(repository, `/api/documents/${inDocument.body.data.document_id}/post`, post({}));
  assert.equal(posted.status, 200);
  assert.deepEqual(posted.body.data, { document_id: inDocument.body.data.document_id, status: 'POSTED', movement_count: 1 });
});

test('unknown routes and invalid JSON return safe errors', async () => {
  const repository = makeRepository();
  assert.equal((await request(repository, '/api/unknown')).body.error.code, 'NOT_FOUND');
  const invalid = await request(repository, '/api/products', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.code, 'INVALID_JSON');
});

test('JSON endpoints reject missing or unsupported content types', async () => {
  const repository = makeRepository();
  const missing = await request(repository, '/api/products', { method: 'POST', body: '{}' });
  assert.equal(missing.status, 422);
  assert.equal(missing.body.error.code, 'UNSUPPORTED_MEDIA_TYPE');

  const unsupported = await request(repository, '/api/products', {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: '{}',
  });
  assert.equal(unsupported.status, 422);
  assert.equal(unsupported.body.error.code, 'UNSUPPORTED_MEDIA_TYPE');
});

test('document creation rejects extra fields and non-positive or over-precision quantities', async () => {
  const repository = makeRepository();
  const valid = { warehouse_id: 1, document_type: 'IN', items: [{ product_id: 1, quantity: 1 }] };

  for (const payload of [
    { ...valid, unexpected: true },
    { ...valid, items: [{ product_id: 1, quantity: 0 }] },
    { ...valid, items: [{ product_id: 1, quantity: -1 }] },
    { ...valid, items: [{ product_id: 1, quantity: 1.001 }] },
  ]) {
    const result = await request(repository, '/api/documents', post(payload));
    assert.equal(result.status, 422);
    assert.equal(result.body.error.code, 'VALIDATION_ERROR');
  }
});

test('frontend static routes serve HTML, CSS, and JavaScript with correct content types', async () => {
  const server = createServer(makeRepository(), { error() {} });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const cases = [
      { path: '/', type: 'text/html; charset=utf-8', includes: '<html lang="mn">' },
      { path: '/style.css', type: 'text/css; charset=utf-8', includes: ':focus-visible' },
      { path: '/app.js', type: 'text/javascript; charset=utf-8', includes: 'function renderProducts()' },
    ];

    for (const item of cases) {
      const response = await fetch(`http://127.0.0.1:${port}${item.path}`);
      assert.equal(response.status, 200, item.path);
      assert.equal(response.headers.get('content-type'), item.type, item.path);
      assert.ok((await response.text()).includes(item.includes), item.path);
    }
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
