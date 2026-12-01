# L09 — Өгөгдлийн тайлбар толь (Data Dictionary)

## Зорилго

Барааны үндсэн мэдээлэл, агуулахын байршил, агуулах тус бүрийн үлдэгдлийг ялгаж загварчилна.

## Хүснэгтүүд

### products — Бараа

| Багана | Тайлбар |
|---|---|
| product_id | Primary Key |
| sku | Барааны давтагдашгүй код; UNIQUE |
| product_name | Барааны нэр |
| unit | Хэмжих нэгж |

### warehouses — Агуулах

| Багана | Тайлбар |
|---|---|
| warehouse_id | Primary Key |
| warehouse_code | Агуулахын давтагдашгүй код; UNIQUE |
| warehouse_name | Агуулахын нэр |
| location | Байршил |

### balances — Тооцоолсон үлдэгдэл

Balances нь тусдаа эх өгөгдөл болгон давхар хадгалагдахгүй. stock_movements журналаас warehouse_id + product_id хослолоор тооцогдоно.

| Талбар | Тайлбар |
|---|---|
| warehouse_id | Агуулахын ID |
| product_id | Барааны ID |
| balance | IN хөдөлгөөний нийлбэрээс OUT хөдөлгөөний нийлбэрийг хассан үлдэгдэл |

## Түлхүүрийн үүрэг

- PK мөрийг давтагдашгүй танина.
- UNIQUE products.sku нь SKU давхардахаас хамгаална.
- FK нь warehouse_documents болон stock_movements-ийг warehouses, products-той холбоно.
- Балансын логик composite key нь (warehouse_id, product_id). Нэг агуулах-барааны хослол нэг л balance мөр болж харагдана.

## Бизнес дүрэм ба шалгуур

1. Нэг SKU олон агуулахад байж болох боловч products-д нэг удаа бүртгэгдэнэ.
2. Нэг бараа олон агуулахад байрлаж болно.
3. Нэг агуулах-барааны хослолын үлдэгдэл нэг утгаар тооцогдоно.
4. Баримт аль агуулахад хамаарахыг warehouse_documents.warehouse_id заана.
5. Батлагдсан IN хөдөлгөөн нэмэгдүүлж, OUT хөдөлгөөн бууруулна.

## L09 шалгалтын төлөв

L09-L10 migration-ийг MySQL Server 9.6.0 дээр 2026-11-16-нд ажиллуулж шалгасан: `warehouses` болон `stock_movements` бүтэц үүсэж, агуулах + бараагаар balance query-г гаргасан. Үр дүн: PASS. Хураангуйг [database-design.md](database-design.md)-ийн 7-р хэсгээс үзнэ.

## L10 баримт ба хөдөлгөөний талбарууд

| Хүснэгт.Багана | Төрөл / дүрэм | Тайлбар |
|---|---|---|
| document_items.quantity | INT NOT NULL, CHECK > 0 | Бүхэл ширхэг; backend хөрвүүлэхээс өмнө бутархай оролтыг татгалзана (`INT` дангаараа оролтын validation биш). |
| stock_movements.quantity | INT NOT NULL, CHECK > 0 | Журналын бүхэл ширхэг. |
| warehouse_documents.reversal_of_id | INT NULL, FK, UNIQUE | Буцаалтын эх баримт; нэг эх баримт хамгийн ихдээ нэг удаа буцаагдана; FK `ON DELETE RESTRICT`. |

Буцаалтын нийт хэмжээ тухайн эх баримтын үлдэгдлээс хэтрэхгүй. 5 ширхэг орлогоос 4-ийг зарцуулсан бол хамгийн ихдээ 1-ийг буцаана. Үүнийг backend/service шалгана.
