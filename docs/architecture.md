# L11 — Системийн архитектур

## Давхаргын үүрэг

- Browser / UI: хэрэглэгчийн үйлдэл, form-ийн туслах шалгалт, loading/error төлөв, JSON response харуулна. Бизнесийн эцсийн дүрэм шийдэхгүй.
- Route / Controller: HTTP method/path хүлээн авч request validation эхлүүлэх, service дуудах, HTTP status болон response буцаах.
- Service: бизнес дүрмийн эзэн. SKU давхардал, баримтын төлөв, үлдэгдэл, transaction, батлах логик энд байна.
- Repository: параметрт SQL ашиглан MySQL унших/бичих; HTTP ойлголт агуулахгүй.
- Database: PK, FK, UNIQUE, CHECK, transaction, InnoDB constraint-ээр өгөгдлийн бүрэн бүтэн байдлыг хамгаална.

## Урсгал

```mermaid
flowchart TD
 B[Browser UI] -->|HTTP JSON| R[Route / Controller]
 R --> V[Request validation]
 V --> S[Service]
 S --> T[Transaction]
 T --> P[Repository]
 P --> D[(MySQL InnoDB)]
 D --> P
 P --> S
 S --> R
 R -->|JSON + HTTP status| B
```

## Баримт батлах дараалал

```mermaid
sequenceDiagram
 participant UI as Browser
 participant Route
 participant Service as DocumentService
 participant Repo as Repository
 participant DB as MySQL
 UI->>Route: POST /api/documents/{id}/post
 Route->>Service: postDocument(id)
 Service->>Repo: begin transaction
 Repo->>DB: SELECT document FOR UPDATE
 DB-->>Repo: document + state
 Service->>Service: validate DRAFT and stock rules
 Service->>Repo: insert stock movements
 Repo->>DB: INSERT movement rows
 Service->>Repo: update status POSTED
 Repo->>DB: UPDATE document
 Service->>Repo: commit
 Route-->>UI: 200 JSON
```

## Архитектурын дүрэм

- Route SQL бичихгүй; Repository HTTP status сонгохгүй.
- Service бизнес алдааг тодорхой code-той гаргана.
- UI-ийн validation нь серверийн validation-ийг орлохгүй.
- SQL query бүр параметртэй байна.
- Батлах үед баримтыг түгжиж, хөдөлгөөн болон төлөвийн өөрчлөлтийг нэг transaction-д хийнэ.

## L11 хүлээн авах шалгалт

- [API гэрээ](api-contract.md)-нд 5 endpoint-ийн method, path, request, response, status, error code тодорхой.
- GET /api/products болон POST /api/products барааны жагсаалт/үүсгэлтийг тодорхойлсон.
- GET /api/warehouses/{warehouseId}/balances үлдэгдлийн агуулахын хүрээг тодорхойлсон.
- POST /api/documents DRAFT толгой ба мөр үүсгэхийг тодорхойлсон.
- POST /api/documents/{documentId}/post нь transaction дотор батлахыг тодорхойлсон.
- Browser → route → service → repository → database урсгал зураглагдсан.
- Бизнес дүрэм service давхаргад, HTTP хөрвүүлэлт route давхаргад байрлана.
- HTTP route хэрэгжилт `src/server.js`, бизнес дүрэм `src/services.js`, параметртэй MySQL query ба transaction `src/mysql-repository.js`-д байрлана.
- `npm test` HTTP/API шалгалтыг MySQL-гүй, тусгаарласан repository-оор ажиллуулна; бодит DB migration/integration шалгалт нь тусдаа.

- OUT баримтын зэрэг баталгаажуулалт үлдэгдлийг давхар хасахаас сэргийлнэ: Repository нь эхлээд баримтын мөрүүдийг, дараа нь хамрагдсан `products` мөрүүдийг `product_id` өсөх дарааллаар `SELECT ... FOR UPDATE`-аар түгжинэ. Үүний дараа агуулахын үлдэгдлийг уншиж шалгана. Ижил бараа оролцсон батлалтууд дараалж ажиллана.
