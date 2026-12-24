import { getAllProducts, findProductByName } from './products.js';
import { closePool } from './db.js';

try {
  console.log('--- ALL PRODUCTS ---');

  const products = await getAllProducts();
  console.table(products);

  console.log("--- SEARCH: O'Brien USB Drive ---");

  const result = await findProductByName("O'Brien USB Drive");
  console.table(result);

  if (result.length === 1) {
    console.log('Parameterized query test: PASS');
  } else {
    console.log('Parameterized query test: FAIL');
    process.exitCode = 1;
  }
} catch (error) {
  console.error('Test failed:', error.message);
  process.exitCode = 1;
} finally {
  await closePool();
}