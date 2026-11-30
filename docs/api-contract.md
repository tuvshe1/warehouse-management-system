# L11 — API гэрээ

## Ерөнхий дүрэм

- Суурь зам: /api; JSON UTF-8 ашиглана.
- Бизнес дүрэм route-д биш service давхаргад байна.
- Алдааны бүтэц: { "error": { "code": "ERROR_CODE", "message": "Тайлбар" } }.

## 1. GET /api/products

Барааны жагсаалт авна. Амжилт: 200 OK.
```json
{ "data": [{ "product_id": 1, "sku": "A01", "product_name": "Цаас", "unit": "боодол" }] }
```
Хоосон бол data: [].

## 2. POST /api/products

Request:
```json
{ "sku": "A06", "product_name": "Харандаа", "unit": "ширхэг" }
```
Амжилт: 201 Created, үүссэн барааны объект. Давхардсан SKU: 409 Conflict / DUPLICATE_SKU. Талбар дутуу эсвэл төрөл буруу: 422 Unprocessable Content / VALIDATION_ERROR.

## 3. GET /api/warehouses/:warehouseId/balances

Агуулахын үлдэгдэл авна. Амжилт: 200 OK.
```json
{ "data": [{ "warehouse_id": 1, "product_id": 1, "sku": "A01", "balance": 10 }] }
```
Агуулах олдохгүй: 404 / WAREHOUSE_NOT_FOUND.

## 4. POST /api/documents

Ноорог IN/OUT баримт үүсгэнэ. Request:
```json
{ "warehouse_id": 1, "document_type": "IN", "items": [{ "product_id": 1, "quantity": 10 }] }
```
Амжилт: 201 Created; status DRAFT. Агуулах/бараа байхгүй: 404. Формат буруу эсвэл quantity эерэг биш: 422. Нэг бараа давхар мөрөөр ирвэл: 409 / DUPLICATE_DOCUMENT_PRODUCT.

## 5. POST /api/documents/:id/post

Ноорог баримтыг баталж, журналд бичнэ. Амжилт: 200 OK.
```json
{ "data": { "document_id": 12, "status": "POSTED", "movement_count": 1 } }
```
Баримт байхгүй: 404. Ноорог биш төлөв/давхар батлалт: 409 / INVALID_DOCUMENT_STATE. Үлдэгдэл хүрэлцэхгүй: 409 / INSUFFICIENT_STOCK. ID формат буруу: 422.

## HTTP status-ийн ялгаа

| Status | Нөхцөл |
|---|---|
| 200 | Амжилттай унших эсвэл батлах |
| 201 | Нөөц үүссэн |
| 404 | Resource олдоогүй |
| 409 | Бизнес дүрэм/төлөвийн зөрчил |
| 422 | Request бүтэц эсвэл утга буруу |

Бизнес алдааг 200 response дотор нуухгүй; серверийн дотоод алдаа 5xx байна.
