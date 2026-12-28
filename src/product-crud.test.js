
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHandler } = require('./server');

function makeRepository() {
  const products = [
    {
      product_id: 1,
      sku: 'A01',
      product_name: 'Paper',
      unit: 'box',
      is_active: 1,
    },
  ];

  let nextId = 2;

  return {
    async listProducts() {
      return [...products];
    },

    async getProductById(id) {
      return products.find((product) => product.product_id === id) || null;
    },

    async createProduct(product) {
      if (products.some((item) => item.sku === product.sku)) {
        const error = new Error('Duplicate SKU');
        error.code = 'ER_DUP_ENTRY';
        throw error;
      }

      const saved = {
        product_id: nextId++,
        ...product,
        is_active: 1,
      };

      products.push(saved);
      return saved;
    },

    async updateProduct(id, product) {
      const existing = products.find(
        (item) => item.product_id === id && item.is_active === 1,
      );

      if (!existing) return null;

      if (products.some(
        (item) => item.sku === product.sku && item.product_id !== id,
      )) {
        const error = new Error('Duplicate SKU');
        error.code = 'ER_DUP_ENTRY';
        throw error;
      }

      Object.assign(existing, product);
      return existing;
    },

    async deactivateProduct(id) {
      const existing = products.find((item) => item.product_id === id);

      if (!existing) return null;

      existing.is_active = 0;
      return existing;
    },

    async warehouseExists() {
      return true;
    },

    async listBalances() {
      return [];
    },

    async existingProductIds(ids) {
      return ids.filter((id) =>
        products.some(
          (item) => item.product_id === id && item.is_active === 1,
        ),
      );
    },

    async createDocument(document) {
      return document;
    },

    async postDocument() {
      return {};
    },
  };
}

function request(repository, url, options = {}) {
  const handler = createHandler(repository, { error() {} });

  const req = {
    url,
    method: options.method || 'GET',
    headers: options.headers || {},
    async *[Symbol.asyncIterator]() {
      if (options.body !== undefined) {
        yield options.body;
      }
    },
  };

  const res = {
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    writeHead(status) {
      this.status = status;
    },
    end(body) {
      this.body = JSON.parse(body);
    },
  };

  return Promise.resolve(handler(req, res)).then(() => ({
    status: res.status,
    body: res.body,
  }));
}

const json = (body) => ({
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

const validProduct = {
  sku: 'A02',
  product_name: 'Pen',
  unit: 'each',
};

test('POST creates a product and returns HTTP 201', async () => {
  const repository = makeRepository();

  const result = await request(
    repository,
    '/api/products',
    {
      method: 'POST',
      ...json(validProduct),
    },
  );

  assert.equal(result.status, 201);
  assert.equal(result.body.data.sku, 'A02');
  assert.equal(result.body.data.is_active, 1);
});

test('POST rejects duplicate SKU with HTTP 409', async () => {
  const repository = makeRepository();

  const result = await request(
    repository,
    '/api/products',
    {
      method: 'POST',
      ...json({
        sku: 'A01',
        product_name: 'Duplicate',
        unit: 'each',
      }),
    },
  );

  assert.equal(result.status, 409);
  assert.equal(result.body.error.code, 'DUPLICATE_SKU');
});

test('POST rejects empty product fields with HTTP 422', async () => {
  const repository = makeRepository();

  const result = await request(
    repository,
    '/api/products',
    {
      method: 'POST',
      ...json({
        sku: '',
        product_name: 'Pen',
        unit: 'each',
      }),
    },
  );

  assert.equal(result.status, 422);
  assert.equal(result.body.error.code, 'VALIDATION_ERROR');
});

test('GET retrieves one product by ID', async () => {
  const repository = makeRepository();

  const result = await request(repository, '/api/products/1');

  assert.equal(result.status, 200);
  assert.equal(result.body.data.product_id, 1);
  assert.equal(result.body.data.sku, 'A01');
});

test('GET returns HTTP 404 for missing product', async () => {
  const repository = makeRepository();

  const result = await request(repository, '/api/products/999');

  assert.equal(result.status, 404);
  assert.equal(result.body.error.code, 'PRODUCT_NOT_FOUND');
});

test('PUT updates an existing product', async () => {
  const repository = makeRepository();

  const result = await request(
    repository,
    '/api/products/1',
    {
      method: 'PUT',
      ...json({
        sku: 'A01-UPDATED',
        product_name: 'Updated Paper',
        unit: 'pack',
      }),
    },
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.data.product_name, 'Updated Paper');
  assert.equal(result.body.data.unit, 'pack');
});

test('PUT returns HTTP 409 for duplicate SKU', async () => {
  const repository = makeRepository();

  await repository.createProduct({
    sku: 'A02',
    product_name: 'Pen',
    unit: 'each',
  });

  const result = await request(
    repository,
    '/api/products/1',
    {
      method: 'PUT',
      ...json({
        sku: 'A02',
        product_name: 'Updated Paper',
        unit: 'pack',
      }),
    },
  );

  assert.equal(result.status, 409);
  assert.equal(result.body.error.code, 'DUPLICATE_SKU');
});

test('PATCH deactivates a product without deleting it', async () => {
  const repository = makeRepository();

  const result = await request(
    repository,
    '/api/products/1/deactivate',
    { method: 'PATCH' },
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.data.is_active, 0);

  const product = await repository.getProductById(1);
  assert.ok(product);
  assert.equal(product.is_active, 0);
});

test('PATCH returns HTTP 404 for missing product', async () => {
  const repository = makeRepository();

  const result = await request(
    repository,
    '/api/products/999/deactivate',
    { method: 'PATCH' },
  );

  assert.equal(result.status, 404);
  assert.equal(result.body.error.code, 'PRODUCT_NOT_FOUND');
});
