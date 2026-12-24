# L18 - Express Routes and Middleware

## Goal

Understand Express routes, middleware order, request parameters,
query filters, JSON request bodies, and centralized error handling.

## Server

- Framework: Express.js
- Port: 3001
- Product storage: In-memory array

## Request Flow

1. Client sends HTTP request.
2. Request ID middleware generates a unique ID.
3. Express JSON middleware parses JSON request bodies.
4. Express matches the request with a route.
5. Route processes the request.
6. Response returns JSON with request ID.
7. Errors are passed to centralized error middleware.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /health | Health check |
| GET | /products | Get all products |
| GET | /products/search?name=lenovo | Search products |
| GET | /products/:id | Get product by ID |
| POST | /products | Create product |

## Request Data Types

- Route parameter: req.params.id
- Query parameter: req.query.name
- JSON body: req.body

## Error Responses

- 400 INVALID_ID
- 400 INVALID_PRODUCT
- 404 PRODUCT_NOT_FOUND
- 404 ROUTE_NOT_FOUND
- 409 DUPLICATE_SKU
- 500 INTERNAL_SERVER_ERROR

## Request ID

Every request receives a unique UUID.
The ID is returned in the X-Request-ID response header.

## Tests

Run:

node --test ./l18-express/app.test.js

Expected result:

- 9 tests passed
- 0 failed