# L17 - Node.js Runtime and ES Modules

## Goal
Run JavaScript calculations in Node.js and separate logic using ES Modules.

## Requirements
- Node.js >= 20
- npm

## Project structure
- package.json
- package-lock.json
- README.md
- inventory.js
- inventory.test.js
- main.js

## Run application
Run npm start inside backend-node.

## Run tests
Run npm test inside backend-node.

## Expected application result
- Node version: v24.13.0
- Runtime: object
- Browser document: undefined
- Initial balance: 10
- Final balance: 20

## Expected tests
- 4 tests passed
- 0 failed

## Modules
- inventory.js exports calculateStock().
- main.js imports and executes calculateStock().
- inventory.test.js tests calculations and validation.
- package.json enables ES Modules with type=module.

## Environment
- Node.js: v24.13.0
- npm: 11.6.2
- Required Node.js: >=20
- External dependencies: none

## DOM
The calculation runs in Node.js without Browser DOM or document.
