# L11 — API гэрээ

Энэ файл нь сургалтын API-ийн гэрээ. Backend-ийн route, service, MySQL repository хэрэгжилт `src/` хавтаст байна.

## Ерөнхий дүрэм

- Суурь зам `/api`; request ба response нь UTF-8 JSON.
- Амжилтын response `{ "data": ... }` хэлбэртэй.
- Алдааны response `{ "error": { "code": "ERROR_CODE", "message": "Тайлбар" } }` хэлбэртэй.
- `product_id`, `warehouse_id`, `document_id` нь эерэг бүхэл тоо; `quantity` нь 0-ээс их аравтын тоо.
- Request-ийн заагаагүй талбар татгалзана. `Content-Type: application/json` шаардана.
- Route нь HTTP оролтыг шалгаж, service рүү дамжуулна. Бизнес дүрмийг service хэрэгжүүлнэ.

## Endpoint-үүд

### 1. `GET /api/products`

Бүх барааг SKU-аар өсөхөөр буцаана. Амжилт `200 OK`; хоосон жагсаалтад `data` нь `[]` байна.

```json
{ "data": [{ "product_id": 1, "sku": "A01", "product_name": "Цаас", "unit": "боодол" }] }
```

### 2. `POST /api/products`

Request:

```json
{ "sku": "A06", "product_name": "Харандаа", "unit": "ширхэг" }
```

Амжилт `201 Created`:

```json
{ "data": { "product_id": 6, "sku": "A06", "product_name": "Харандаа", "unit": "ширхэг" } }
```

Давхардсан SKU `409 DUPLICATE_SKU`; хоосон/буруу төрөлтэй талбар `422 VALIDATION_ERROR`.

### 3. `GET /api/warehouses/{warehouseId}/balances`

Нэг агуулахын үлдэгдлийг SKU-аар өсөхөөр буцаана. `warehouseId` нь эерэг бүхэл тоон ID.

Амжилт `200 OK`:

```json
{ "data": [{ "warehouse_id": 1, "product_id": 1, "sku": "A01", "balance": 10.00 }] }
```

Агуулах олдохгүй бол `404 WAREHOUSE_NOT_FOUND`; ID буруу форматтай бол `422 VALIDATION_ERROR`. Balance нь тухайн warehouse/product хослолын POSTED хөдөлгөөний IN нийлбэрээс OUT нийлбэрийг хассан утга.

### 4. `POST /api/documents`

IN эсвэл OUT төрлийн DRAFT баримт толгой ба мөрүүдийн хамт үүсгэнэ.

Request:

```json
{ "warehouse_id": 1, "document_type": "IN", "items": [{ "product_id": 1, "quantity": 10.00 }] }
```

Амжилт `201 Created`:

```json
{ "data": { "document_id": 12, "warehouse_id": 1, "document_type": "IN", "status": "DRAFT", "items": [{ "product_id": 1, "quantity": 10.00 }] } }
```

Агуулах эсвэл бараа олдохгүй бол `404 WAREHOUSE_NOT_FOUND` эсвэл `404 PRODUCT_NOT_FOUND`. Талбар дутуу, хоосон мөрийн жагсаалт, буруу төрөл/ID, эерэг биш quantity бол `422 VALIDATION_ERROR`. Нэг барааг олон мөрөөр давтвал `409 DUPLICATE_DOCUMENT_PRODUCT`.

### 5. `POST /api/documents/{documentId}/post`

DRAFT баримтыг шалгаж, бүх мөрийн хөдөлгөөнийг үүсгэн, төлөвийг POSTED болгоно. Эдгээр өөрчлөлт нэг transaction-д хийгдэх бөгөөд аль нэг нь алдахад бүхэлдээ rollback хийнэ.

Амжилт `200 OK`:

```json
{ "data": { "document_id": 12, "status": "POSTED", "movement_count": 1 } }
```

Баримт олдохгүй бол `404 DOCUMENT_NOT_FOUND`. DRAFT биш эсвэл аль хэдийн POSTED бол `409 INVALID_DOCUMENT_STATE`. OUT баримтын үлдэгдэл хүрэхгүй бол `409 INSUFFICIENT_STOCK`. ID формат буруу бол `422 VALIDATION_ERROR`.

## HTTP status ба алдааны код

| HTTP | Хэрэглээ |
|---|---|
| 200 | Амжилттай унших эсвэл баримт батлах |
| 201 | Нөөц үүсгэх |
| 400 | JSON бүтэц буруу эсвэл хүсэлтийн бие хэт том |
| 404 | Заасан resource олдоогүй |
| 409 | UNIQUE зөрчил эсвэл бизнес/төлөвийн зөрчил |
| 422 | Request-ийн бүтэц эсвэл утга буруу |
| 500 | Тодорхойлоогүй серверийн алдаа; дотоод мэдээллийг ил гаргахгүй |

Алдааны жишээ:

```json
{ "error": { "code": "INSUFFICIENT_STOCK", "message": "Агуулахын үлдэгдэл хүрэлцэхгүй." } }
```

Бизнес алдааг `200` response дотор буцаахгүй. Дотоод SQL/stack trace-г client-д харуулахгүй.

## Scope ба баталгаажуулалт

Эдгээр 5 endpoint `src/server.js` болон `src/services.js`-д хэрэгжсэн. MySQL persistence нь `src/mysql-repository.js`-д байна. `npm test`-ийн HTTP шалгалтууд тусгаарласан repository ашигладаг; MySQL-тэй integration шалгалт тусад нь ажиллуулаагүй бол runtime шалгалт гэж тооцохгүй.

OUT баримтыг зэрэг батлах үед ижил product_id-д зориулсан Service-ийн түгжээ (архитектурын баримтад тодорхойлсон) үлдэгдэл шалгалт ба бичилтийг цуваалж, сөрөг үлдэгдэл үүсэхээс хамгаална.
