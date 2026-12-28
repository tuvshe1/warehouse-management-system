

\# L20 - Product CRUD and Validation



\## Overview



Product API supports creating, reading, updating, and deactivating products.



Products are deactivated using soft delete. Records are not physically deleted.



\## API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| GET | /api/products | List products |

| GET | /api/products/:id | Get one product |

| POST | /api/products | Create product |

| PUT | /api/products/:id | Update product |

| PATCH | /api/products/:id/deactivate | Deactivate product |



\## Product JSON



Example:



{

&#x20; "sku": "A06",

&#x20; "product\_name": "Notebook",

&#x20; "unit": "piece"

}



\## Validation Rules



\- sku must be a non-empty string.

\- product\_name must be a non-empty string.

\- unit must be a non-empty string.

\- sku maximum length: 50 characters.

\- product\_name maximum length: 150 characters.

\- unit maximum length: 30 characters.

\- Product ID must be a positive integer.

\- SKU must be unique.



\## HTTP Response Codes



| Status | Code | Meaning |

|---|---|---|

| 200 | SUCCESS | Read or update successful |

| 201 | SUCCESS | Product created |

| 404 | PRODUCT\_NOT\_FOUND | Product does not exist |

| 409 | DUPLICATE\_SKU | SKU already exists |

| 409 | PRODUCT\_INACTIVE | Product is inactive |

| 422 | VALIDATION\_ERROR | Invalid input |



\## Test Cases



\### Case 1: Create valid product



Request:

POST /api/products



Expected:

HTTP 201



\### Case 2: Duplicate SKU



Request:

POST /api/products



Expected:

HTTP 409

DUPLICATE\_SKU



\### Case 3: Empty product name



Request:

POST /api/products



Expected:

HTTP 422

VALIDATION\_ERROR



\### Case 4: Get missing product



Request:

GET /api/products/999999



Expected:

HTTP 404

PRODUCT\_NOT\_FOUND



\### Case 5: Update product



Request:

PUT /api/products/1



Expected:

HTTP 200



\### Case 6: Deactivate product



Request:

PATCH /api/products/1/deactivate



Expected:

HTTP 200

is\_active = false



\## Database



The products table contains:



\- product\_id

\- sku

\- product\_name

\- unit

\- is\_active

\- created\_at



The is\_active column defaults to TRUE.



Deactivation updates is\_active to FALSE instead of deleting the row.



Migration:

database/migrations/002\_product\_soft\_delete.sql
