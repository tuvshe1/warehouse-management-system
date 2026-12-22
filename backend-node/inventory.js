export function calculateStock(initialBalance, movements) {
  if (!Number.isSafeInteger(initialBalance) || initialBalance < 0) {
    throw new TypeError('Initial balance must be a non-negative integer.');
  }

  if (!Array.isArray(movements)) {
    throw new TypeError('Movements must be an array.');
  }

  let balance = initialBalance;

  for (const movement of movements) {
    if (
      !movement ||
      !['IN', 'OUT'].includes(movement.type) ||
      !Number.isSafeInteger(movement.quantity) ||
      movement.quantity <= 0
    ) {
      throw new TypeError(
        'Each movement requires IN/OUT type and a positive integer quantity.'
      );
    }

    if (movement.type === 'IN') {
      balance += movement.quantity;
    } else {
      balance -= movement.quantity;
    }

    if (balance < 0) {
      throw new RangeError('Stock balance cannot be negative.');
    }
  }

  return balance;
}
