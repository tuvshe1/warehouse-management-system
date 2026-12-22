import { calculateStock } from './inventory.js';

console.log('Node.js Runtime and ES Module Test');
console.log('Node version:', process.version);
console.log('Runtime:', typeof process);
console.log('Browser document:', typeof document);

const initialBalance = 10;

const movements = [
  { type: 'IN', quantity: 5 },
  { type: 'OUT', quantity: 3 },
  { type: 'IN', quantity: 8 },
];

const finalBalance = calculateStock(initialBalance, movements);

console.log('Initial balance:', initialBalance);
console.log('Movements:', movements);
console.log('Final balance:', finalBalance);
