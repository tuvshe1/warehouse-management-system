# L09 — Агуулахын өгөгдлийн загвар (ERD)

## 1. Логик ERD

Balances нь warehouse + product хослолоор гардаг тооцоолсон үр дүн; тусдаа давхар эх хүснэгт биш.

```mermaid
erDiagram
 PRODUCTS ||--o{ DOCUMENT_ITEMS : listed_in
 WAREHOUSES ||--o{ WAREHOUSE_DOCUMENTS : owns
 WAREHOUSE_DOCUMENTS ||--|{ DOCUMENT_ITEMS : contains
 WAREHOUSE_DOCUMENTS ||--o{ STOCK_MOVEMENTS : posts
 DOCUMENT_ITEMS ||--o| STOCK_MOVEMENTS : creates
 PRODUCTS ||--o{ STOCK_MOVEMENTS : movement_for
 WAREHOUSES ||--o{ STOCK_MOVEMENTS : location

 PRODUCTS {
  int product_id PK
  varchar sku UK
  varchar product_name
  varchar unit
 }
 WAREHOUSES {
  int warehouse_id PK
  varchar warehouse_code UK
  varchar warehouse_name
  varchar location
 }
 WAREHOUSE_DOCUMENTS {
  int document_id PK
  int warehouse_id FK
  enum document_type
  enum status
 }
 DOCUMENT_ITEMS {
  int item_id PK
  int document_id FK
  int product_id FK
  decimal quantity
 }
 STOCK_MOVEMENTS {
  bigint movement_id PK
  int warehouse_id FK
  int product_id FK
  int item_id FK, UK
  enum movement_type
  decimal quantity
 }
```

## 2. Balances-ийн утга

- Нэг SKU олон warehouse_id дээр өөр өөр үлдэгдэлтэй байж болно.
- Balance-ийн логик түлхүүр нь (warehouse_id, product_id).
- Ижил warehouse_id + product_id хослолыг GROUP BY нэг мөр болгон гаргана.
- IN хөдөлгөөн нэмэгдэж, OUT хөдөлгөөн хасагдана.

## 3. Түлхүүрүүд

- PK: хүснэгтийн мөрийн үндсэн түлхүүр.
- UNIQUE: products.sku болон warehouses.warehouse_code давхардахаас хамгаална.
- FK: баримт, бараа, агуулахын холбоог баталгаажуулна.
- Composite key: balance тайлангийн warehouse_id + product_id хослол.

## 4. Жишээ

| SKU | Агуулах | Үлдэгдэл |
|---|---|---:|
| A01 | Төв агуулах | 100 |
| A01 | Салбар агуулах | 50 |

Энэ нь ижил SKU хоёр агуулахад өөр үлдэгдэлтэй байж болохыг харуулна.

## 5. Хэрэгжилтийн төлөв

L09-L10 migration болон balance query MySQL Server 9.6.0 дээр 2026-11-16-нд PASS болсон. Туршилтын хураангуй: [database-design.md](../database-design.md)-ийн 7-р хэсэг.
