import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStock } from './inventory.js';

test('calculates stock using IN and OUT movements', () => {
  const result = calculateStock(10, [
    { type: 'IN', quantity: 5 },
    { type: 'OUT', quantity: 3 },
    { type: 'IN', quantity: 8 },
  ]);

  assert.equal(result, 20);
});

test('keeps initial balance when there are no movements', () => {
  assert.equal(calculateStock(10, []), 10);
});

test('rejects invalid movement types', () => {
  assert.throws(
    () => calculateStock(10, [{ type: 'INVALID', quantity: 5 }]),
    TypeError
  );
});

test('rejects negative stock balance', () => {
  assert.throws(
    () => calculateStock(2, [{ type: 'OUT', quantity: 5 }]),
    RangeError
  );
});
