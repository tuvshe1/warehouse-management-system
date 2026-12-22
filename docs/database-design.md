# L08 — Өгөгдлийн сангийн загвар

## 1. Ашигласан технологи

- Өгөгдлийн сан: MySQL
- MySQL Server: 9.6.0
- Өгөгдлийн сангийн нэр: `warehouse_db`
- SQL эх файл: `docs/examples/warehouse-schema.sql`

## 2. Хүснэгтийн бүтэц

### products

Барааны үндсэн мэдээллийг хадгална.

| Багана | Тайлбар |
|---|---|
| product_id | Үндсэн түлхүүр |
| sku | Барааны давтагдашгүй код |
| product_name | Барааны нэр |
| unit | Хэмжих нэгж |
| created_at | Үүсгэсэн огноо |

`sku` талбарт UNIQUE нөхцөл тавьсан.

### warehouse_documents

Агуулахын орлого, зарлагын баримтыг хадгална.

| Багана | Тайлбар |
|---|---|
| document_id | Үндсэн түлхүүр |
| document_no | Баримтын дугаар |
| document_type | IN эсвэл OUT |
| document_date | Баримтын огноо |
| status | DRAFT эсвэл CONFIRMED |
| note | Тайлбар |

### document_items

Баримт бүрийн бараа, тоо хэмжээг хадгална.

| Багана | Тайлбар |
|---|---|
| item_id | Үндсэн түлхүүр |
| document_id | warehouse_documents хүснэгтийн гадаад түлхүүр |
| product_id | products хүснэгтийн гадаад түлхүүр |
| quantity | Барааны тоо хэмжээ |

`quantity > 0` гэсэн CHECK нөхцөлтэй. Нэг баримтад нэг барааг давхар оруулахгүй байх UNIQUE нөхцөлтэй.

## 3. Хүснэгтүүдийн холбоо

- Нэг баримт олон барааны мөртэй байж болно.
- Нэг бараа олон баримтын мөрөнд орж болно.
- `document_items` нь `products` болон `warehouse_documents` хүснэгттэй гадаад түлхүүрээр холбогдоно.

## 4. Үлдэгдэл тооцох зарчим

- Баталгаажсан IN баримт үлдэгдлийг нэмэгдүүлнэ.
- Баталгаажсан OUT баримт үлдэгдлийг бууруулна.
- DRAFT баримтыг үлдэгдэлд тооцохгүй.
- Бага үлдэгдэлтэй барааг `balance < 5` нөхцөлөөр шүүнэ.

SQL эх файлд үлдэгдэл тооцох болон бага үлдэгдэлтэй бараа шүүх SELECT query байгаа.

## 5. Бодит MySQL туршилт

Шалгасан огноо: 2026-11-16

MySQL Server: 9.6.0

### Хүснэгт үүсгэсэн шалгалт

`warehouse_db` өгөгдлийн санд дараах 3 хүснэгт үүссэн:

- products
- warehouse_documents
- document_items

### Барааны үлдэгдлийн шалгалт

Эхний орлогын баримтаар оруулсан бараануудын үлдэгдэл:

| SKU | Барааны нэр | Үлдэгдэл |
|---|---|---:|
| A01 | Цаас | 10 |
| A02 | Үзэг | 3 |
| A03 | Дэвтэр | 7 |
| A04 | Хавтас | 2 |
| A05 | Баллуур | 6 |

### Давхардсан SKU шалгалт

Туршилт: `A01` SKU-тай барааг дахин INSERT хийх.

Бодит үр дүн: `Error Code: 1062. Duplicate entry 'A01' for key 'products.sku'`

Төлөв: PASS — давхардсан SKU бүртгэгдээгүй.

### Тэг тоо хэмжээний шалгалт

Туршилт: `quantity = 0` утгатай мөр INSERT хийх.

Бодит үр дүн: `Error Code: 3819. Check constraint 'chk_quantity_positive' is violated.`

Төлөв: PASS — тэг тоо хэмжээтэй мөр бүртгэгдээгүй.

## 6. Дүгнэлт

MySQL дээр өгөгдлийн сангийн 3 хүснэгтийг үүсгэж, жишээ барааны мэдээлэл болон орлогын баримтыг оруулж шалгасан. Давхардсан SKU болон тэг тоо хэмжээний нөхцөлийг MySQL-ийн UNIQUE болон CHECK хязгаарлалтаар хориглож байгааг бодитоор баталгаажуулсан.

### Үлдэгдэл тооцох SQL query-ийн шалгалт

Туршилт: Баталгаажсан IN баримтаар орсон барааны үлдэгдлийг JOIN ашиглан тооцов.

Бодит үр дүн:

| SKU | Үлдэгдэл |
|---|---:|
| A01 | 10 |
| A02 | 3 |
| A03 | 7 |
| A04 | 2 |
| A05 | 6 |

Төлөв: PASS — 5 барааны үлдэгдэл зөв тооцогдсон.

### Бага үлдэгдэл шүүх SQL query-ийн шалгалт

Туршилт: `HAVING balance < 5` нөхцөлөөр бага үлдэгдэлтэй барааг шүүв.

Бодит үр дүн:

| SKU | Үлдэгдэл |
|---|---:|
| A02 | 3 |
| A04 | 2 |

Төлөв: PASS — зөвхөн 5-аас бага үлдэгдэлтэй 2 бараа гарсан.

Шалгасан огноо: 2026-11-16
MySQL Server: 9.6.0


## 7. L09-L10 өргөтгөлийн тэмдэглэл

L09-L10-ийн санал болгосон нэг удаагийн migration:
docs/examples/l09-l10-warehouse-migration.sql

Migration нь warehouses хүснэгт нэмэх, хуучин warehouse_documents мөрүүдийг WH-MAIN агуулахтай холбох, CONFIRMED төлөвийг POSTED болгон шилжүүлэх, stock_movements журнал үүсгэхээр төлөвлөгдсөн. L08 эх schema-г өөрчлөхгүй.

Энэ migration-ийг MySQL Server 9.6.0 дээр 2026-11-16-нд туршсан. `warehouses`-ийн WH-MAIN мөр, баримтын warehouse холбоос, POSTED төлөв, `stock_movements` хүснэгт болон хуучин батлагдсан мөрүүдийн backfill амжилттай хийгдэж, warehouse + product balance query ажилласан. Үр дүн: PASS.

Энэ migration нь нэг удаа ажиллуулах зориулалттай; дахин ажиллуулахын өмнө schema болон өгөгдлийн төлөвийг шалгана. Туршилт нь migration-ийн цэвэр L08 өгөгдөлтэй MySQL орчин дахь амжилтыг тэмдэглэж байгаа бөгөөд давтан/буцаах (rollback) туршилт гэж ойлгож болохгүй.

## 8. L11 API ба архитектурын баримт

- docs/api-contract.md — 5 endpoint-ийн method, path, request, response, HTTP status, error code.
- docs/architecture.md — Browser/UI → Route/Controller → Service → Repository → MySQL урсгал.

Эдгээр API гэрээ болон архитектурын загвар нь ажиллаж буй backend хэрэгжүүлэлттэй нийцнэ.

- Backend нь Node.js ашиглан HTTP сервер ажиллуулна.
- Route/Controller → Service → Repository → MySQL архитектурын дагуу өгөгдөл боловсруулна.
- Бүтээгдэхүүний жагсаалтыг GET /api/products endpoint-оор авна.
- Бүтээгдэхүүн нэмэх үйлдлийг POST /api/products endpoint-оор гүйцэтгэнэ.
- API болон MySQL integration тестүүдээр өгөгдлийн ажиллагаа, validation болон алдааны боловсруулалтыг шалгана.

Тайлбар: GitHub Actions-ийн үндсэн CI болон MySQL integration тестийн хамрах хүрээг тусад нь үнэлнэ.

## 9. L09 үлдэгдлийн query (агуулах + бараа)

Үлдэгдэл хадгалагдахгүй, `stock_movements`-ээс (агуулах, бараа) хосоор бодогдоно. Шалгасан: 2026-12-10, MySQL Server 9.6.0.

```sql
SELECT warehouses.warehouse_id,
       products.product_id,
       COALESCE(
         SUM(CASE WHEN stock_movements.movement_type = 'IN'
                  THEN stock_movements.quantity
                  ELSE -stock_movements.quantity END),
         0) AS balance
FROM products
CROSS JOIN warehouses
LEFT JOIN stock_movements
  ON stock_movements.warehouse_id = warehouses.warehouse_id
 AND stock_movements.product_id = products.product_id
GROUP BY warehouses.warehouse_id, products.product_id;
```

Туршилтын өгөгдөл: TEST-IN-001 (орлого 10), TEST-OUT-001 (зарлага 4), агуулах 1, бараа 1.

| warehouse_id | product_id | balance |
|---|---|---|
| 1 | 1 | 6.00 |
| 1 | 2 | 0.00 |
| 1 | 3 | 0.00 |
| 1 | 4 | 0.00 |
| 1 | 5 | 0.00 |

Төлөв: PASS. Хөдөлгөөнгүй хосууд NULL биш 0.00 гарсан.

### Тайлбар
- CASE WHEN: Хөдөлгөөний төрлийг шалгаж, IN бол тоо хэмжээг нэмнэ, OUT бол тоо хэмжээг хасна.
- COALESCE: SUM-ийн үр дүн NULL байвал 0 утга буцаана. Ингэснээр хөдөлгөөнгүй барааны үлдэгдэл 0.00 гэж харагдана.
- GROUP BY: Үр дүнг агуулах болон барааны хослолоор бүлэглэж, тухайн хослолын нийт үлдэгдлийг тооцно.
