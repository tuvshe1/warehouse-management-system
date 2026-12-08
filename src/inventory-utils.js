function searchProducts(products, query) {
  if (!Array.isArray(products)) {
    throw new TypeError('Products must be an array.');
  }

  const keyword = String(query ?? '').trim().toLowerCase();

  if (keyword === '') {
    return [...products];
  }

  return products.filter((product) => {
    const sku = String(product.sku ?? '').toLowerCase();
    const name = String(product.product_name ?? '').toLowerCase();

    return sku.includes(keyword) || name.includes(keyword);
  });
}

function sortProductsByQuantity(products, direction = 'asc') {
  if (!Array.isArray(products)) {
    throw new TypeError('Products must be an array.');
  }

  if (!['asc', 'desc'].includes(direction)) {
    throw new TypeError('Direction must be asc or desc.');
  }

  return [...products].sort((a, b) => {
    const difference = a.quantity - b.quantity;

    return direction === 'asc' ? difference : -difference;
  });
}

function calculateStock(initialBalance, movements) {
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
      throw new TypeError('Each movement requires IN/OUT type and a positive integer quantity.');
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

module.exports = {
  searchProducts,
  sortProductsByQuantity,
  calculateStock,
};