
# L09 — Агуулахын өгөгдлийн загвар (ERD)

## 1. ERD диаграмм

```mermaid
erDiagram
    PRODUCTS ||--o{ BALANCES : has
    WAREHOUSES ||--o{ BALANCES : stores

    PRODUCTS {
        int product_id PK
        varchar sku UK
        varchar product_name
        varchar unit
    }

    WAREHOUSES {
        int warehouse_id PK
        varchar warehouse_name
        varchar location
    }

    BALANCES {
        int warehouse_id PK, FK
        int product_id PK, FK
        int quantity
    }
```

## 2. Холбоосын тайлбар

- Нэг бараа олон агуулахад байж болно.
- Нэг агуулах олон төрлийн бараатай байж болно.
- `BALANCES` хүснэгт нь бараа болон агуулахын холбоог хадгална.

## 3. Түлхүүрийн тайлбар

- `PK`: Primary Key — үндсэн түлхүүр.
- `FK`: Foreign Key — гадаад түлхүүр.
- `UK`: Unique Key — давтагдашгүй утга.

`BALANCES` хүснэгтийн `warehouse_id` болон
`product_id`-ийг хамтад нь Composite Primary Key болгоно.

Ингэснээр нэг бараа нэг агуулахад давхар бүртгэгдэхгүй.

## 4. L09 шалгалтын жишээ

| Бараа | Агуулах | Үлдэгдэл |
|---|---|---:|
| SKU-001 | Төв агуулах | 100 |
| SKU-001 | Салбар агуулах | 50 |

Ижил SKU хоёр өөр агуулахад байж болохыг харуулж байна.

## 5. Төлөв

Төлөв: ERD загвар боловсруулсан.

Өгөгдлийн сан дээр бодитоор туршиж баталгаажуулах шаардлагатай.
