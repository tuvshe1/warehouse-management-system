
const express = require('express');
const { randomUUID } = require('node:crypto');

const app = express();
const PORT = 3001;

// Request ID middleware
app.use((req, res, next) => {
  req.requestId = randomUUID();
  res.setHeader('X-Request-ID', req.requestId);
  next();
});

// JSON body parser
app.use(express.json());

// In-memory products
const products = [
  {
    id: 1,
    sku: 'LAPTOP-001',
    name: 'Lenovo Laptop',
    unit: 'ширхэг'
  },
  {
    id: 2,
    sku: 'MOUSE-001',
    name: 'Wireless Mouse',
    unit: 'ширхэг'
  }
];

// Health route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Express server ажиллаж байна.',
    requestId: req.requestId
  });
});

// Get all products
app.get('/products', (req, res) => {
  res.status(200).json({
    success: true,
    data: products,
    requestId: req.requestId
  });
});

// Search products by query
app.get('/products/search', (req, res) => {
  const name = String(req.query.name || '').trim().toLowerCase();

  const result = products.filter((product) =>
    product.name.toLowerCase().includes(name)
  );

  res.status(200).json({
    success: true,
    data: result,
    requestId: req.requestId
  });
});

// Get product by ID
app.get('/products/:id', (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error('Барааны ID буруу байна.');
    error.status = 400;
    error.code = 'INVALID_ID';
    return next(error);
  }

  const product = products.find((item) => item.id === id);

  if (!product) {
    const error = new Error('Бараа олдсонгүй.');
    error.status = 404;
    error.code = 'PRODUCT_NOT_FOUND';
    return next(error);
  }

  res.status(200).json({
    success: true,
    data: product,
    requestId: req.requestId
  });
});

// Create product
app.post('/products', (req, res, next) => {
  const { sku, name, unit } = req.body || {};

  if (
    typeof sku !== 'string' ||
    !sku.trim() ||
    typeof name !== 'string' ||
    !name.trim() ||
    typeof unit !== 'string' ||
    !unit.trim()
  ) {
    const error = new Error('SKU, нэр болон хэмжих нэгж шаардлагатай.');
    error.status = 400;
    error.code = 'INVALID_PRODUCT';
    return next(error);
  }

  const normalizedSku = sku.trim();

  const duplicate = products.some(
    (product) => product.sku.toLowerCase() === normalizedSku.toLowerCase()
  );

  if (duplicate) {
    const error = new Error('Энэ SKU бүртгэлтэй байна.');
    error.status = 409;
    error.code = 'DUPLICATE_SKU';
    return next(error);
  }

  const newProduct = {
    id: Math.max(0, ...products.map((product) => product.id)) + 1,
    sku: normalizedSku,
    name: name.trim(),
    unit: unit.trim()
  };

  products.push(newProduct);

  res.status(201).json({
    success: true,
    data: newProduct,
    requestId: req.requestId
  });
});

// Unknown route
app.use((req, res, next) => {
  const error = new Error('Хүссэн зам олдсонгүй.');
  error.status = 404;
  error.code = 'ROUTE_NOT_FOUND';
  next(error);
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(`[${req.requestId}] ${err.message}`);

  const status = err.status || 500;

  res.status(status).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || 'Серверийн дотоод алдаа гарлаа.',
      requestId: req.requestId
    }
  });
});

// Start server only when app.js is executed directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Express server http://localhost:${PORT} дээр ажиллаж байна.`);
  });
}

module.exports = app;
