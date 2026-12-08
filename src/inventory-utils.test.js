const test = require('node:test');
const assert = require('node:assert/strict');

const {
  searchProducts,
  sortProductsByQuantity,
  calculateStock,
} = require('./inventory-utils');

const products = [
  { sku: 'A001', product_name: 'Paper', quantity: 10 },
  { sku: 'B002', product_name: 'Pen', quantity: 5 },
  { sku: 'C003', product_name: 'Notebook', quantity: 20 },
  { sku: 'D004', product_name: 'Pencil', quantity: 3 },
  { sku: 'E005', product_name: 'Folder', quantity: 15 },
];

test('search finds products by name and SKU', () => {
  assert.equal(searchProducts(products, 'Paper').length, 1);
  assert.equal(searchProducts(products, 'B002').length, 1);
  assert.equal(searchProducts(products, 'pen').length, 2);
});

test('search returns an empty array when no product matches', () => {
  assert.deepEqual(searchProducts(products, 'Laptop'), []);
});

test('empty search returns all products', () => {
  assert.equal(searchProducts(products, '').length, 5);
  assert.equal(searchProducts(products, '   ').length, 5);
});

test('sorts quantities in ascending order without changing original array', () => {
  const original = [...products];

  const result = sortProductsByQuantity(products, 'asc');

  assert.deepEqual(
    result.map((product) => product.quantity),
    [3, 5, 10, 15, 20],
  );

  assert.deepEqual(products, original);
});

test('sorts quantities in descending order', () => {
  const result = sortProductsByQuantity(products, 'desc');

  assert.deepEqual(
    result.map((product) => product.quantity),
    [20, 15, 10, 5, 3],
  );
});

test('calculates stock from IN and OUT movements', () => {
  const result = calculateStock(10, [
    { type: 'IN', quantity: 5 },
    { type: 'OUT', quantity: 4 },
  ]);

  assert.equal(result, 11);
});

test('empty movements keep the initial balance unchanged', () => {
  assert.equal(calculateStock(10, []), 10);
  assert.equal(calculateStock(0, []), 0);
});

test('rejects zero, negative, and fractional movement quantities', () => {
  for (const quantity of [0, -5, 2.5]) {
    assert.throws(
      () => calculateStock(10, [{ type: 'IN', quantity }]),
      TypeError,
    );
  }
});

test('rejects invalid initial balance and negative final stock', () => {
  assert.throws(() => calculateStock(-1, []), TypeError);
  assert.throws(() => calculateStock(10, [
    { type: 'OUT', quantity: 11 },
  ]), RangeError);
});

test('rejects invalid movement type', () => {
  assert.throws(
    () => calculateStock(10, [{ type: 'RETURN', quantity: 2 }]),
    TypeError,
  );
});