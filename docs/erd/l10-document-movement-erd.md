# L10 — Баримт, мөр ба хөдөлгөөний журналын ERD

## Холбоос

```mermaid
erDiagram
 WAREHOUSES ||--o{ WAREHOUSE_DOCUMENTS : owns
 WAREHOUSE_DOCUMENTS ||--|{ DOCUMENT_ITEMS : contains
 PRODUCTS ||--o{ DOCUMENT_ITEMS : appears_in
 WAREHOUSE_DOCUMENTS ||--o{ STOCK_MOVEMENTS : posts
 DOCUMENT_ITEMS ||--o| STOCK_MOVEMENTS : creates
 WAREHOUSES ||--o{ STOCK_MOVEMENTS : location
 PRODUCTS ||--o{ STOCK_MOVEMENTS : movement_of

 WAREHOUSES {
  int warehouse_id PK
  varchar warehouse_code UK
 }
 PRODUCTS {
  int product_id PK
  varchar sku UK
 }
 WAREHOUSE_DOCUMENTS {
  int document_id PK
  int warehouse_id FK
  enum document_type
  enum status
  int reversal_of_id FK, UK, nullable
 }
 DOCUMENT_ITEMS {
  int item_id PK
  int document_id FK
  int product_id FK
  int quantity
 }
 STOCK_MOVEMENTS {
  bigint movement_id PK
  int document_id FK
  int item_id FK, UK
  int warehouse_id FK
  int product_id FK
  enum movement_type
  int quantity
 }
```

## Загварын шийдвэр

- Баримтын толгой (warehouse_documents) нь агуулах, төрөл, огноо, төлөвийг хадгална.
- Баримтын мөр (document_items) нь бараа ба тоо хэмжээг хадгална. Толгой ба мөрийг тусад нь байлгах нь нормчлолын давхардлыг бууруулна.
- Нэг баримтад нэг барааг давхар оруулахгүй: UNIQUE(document_id, product_id).
- Батлах үед мөр бүрээс stock_movements журналын бичлэг үүснэ. UNIQUE(item_id) нь нэг мөрөөс давхар хөдөлгөөн үүсэхээс хамгаална.
- Үлдэгдлийг журналын IN/OUT хөдөлгөөнөөс агуулах + бараагаар тооцно.

## L08-тай нийцүүлэх нь

Сургалтын Documents / document_lines ойлголт нь одоогийн L08 хүснэгтийн warehouse_documents / document_items-тэй дүйцнэ. Одоо байгаа L08 хүснэгтүүдийг нэр сольж устгахгүй.

## Тоо хэмжээ ба буцаалтын дүрэм

- `document_items.quantity` болон `stock_movements.quantity` нь бүхэл тоон `INT`; бутархай ширхэг зөвшөөрөхгүй. Backend нь бичих/INT болгон хөрвүүлэхээс өмнө оролтыг бүхэл тоо эсэхийг шалгаж татгалзана. `INT` төрөл дангаараа энэ шалгалтыг батлахгүй.
- Буцаалтын баримт `warehouse_documents.reversal_of_id`-оор эх баримттай холбогдоно. NULL зөвшөөрнө; UNIQUE тул нэг эх баримтыг нэг л удаа буцаана. FK нь эх баримтыг буцаалтын мөр байхад устгахыг хориглоно.
- Буцаах хэмжээ нь эх баримтын орлогоос зарлагыг хассаны дараах үлдэгдлээс хэтрэхгүй. Жишээ нь 5 орлого, 4 зарлага бол дээд хэмжээ 1. Энэ дүрмийг backend/service баталгаажуулна.
