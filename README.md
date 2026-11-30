# Warehouse Management System

## Төслийн зорилго

Агуулахын барааны бүртгэл, орлого, зарлага, үлдэгдлийг ойлгож, шаардлага болон GitHub-ийн ажлын урсгалыг дадлагаар сурах төсөл.

## Хамрах хүрээ

- Бараа болон SKU бүртгэх
- Орлого, зарлагын баримт, мөр бүртгэх
- Агуулах тус бүрийн үлдэгдэл тооцох
- Баримтын төлөв ба хөдөлгөөний журнал
- API гэрээ ба давхаргат архитектур

## Ашиглах технологи

- JavaScript (Node.js)
- Python
- MySQL / InnoDB
- Git, GitHub

## Баримт бичиг

| Файл | Зориулалт |
|---|---|
| docs/baseline.md | L01 суурь ойлголт |
| docs/environment.md | L02 хөгжүүлэлтийн орчин |
| docs/problem.md | L03 асуудал ба процесс |
| docs/requirements.md | L04 user story ба acceptance criteria |
| docs/backlog.md | L05 ажлын төлөвлөгөө |
| docs/risks.md | L05 эрсдэл |
| docs/ai-log.md | L06 AI зөвлөгөө ба шалгалтын тэмдэглэл |
| docs/debug-log.md | L06 алдаа оношилгоо |
| docs/traceability.md | L07 Story–AC уялдаа |
| docs/reviews/G1.md | G1 нотолгооны индекс |
| docs/database-design.md | L08 өгөгдлийн сангийн загвар ба туршилтын тэмдэглэл |
| docs/data-dictionary.md | L09 өгөгдлийн тайлбар толь |
| docs/erd/l09-warehouse-erd.md | L09 агуулахын ERD |
| docs/examples/l09-l10-warehouse-migration.sql | L09-L10 migration жишээ |
| docs/erd/l10-document-movement-erd.md | L10 баримт ба хөдөлгөөний ERD |
| docs/state-rules.md | L10 баримтын төлөвийн дүрэм |
| docs/api-contract.md | L11 API гэрээ |
| docs/architecture.md | L11 архитектур |

## SQL

L08 эх schema: docs/examples/warehouse-schema.sql

L09-L10 migration: docs/examples/l09-l10-warehouse-migration.sql. Энэ нь одоо байгаа L08 database-д зориулсан нэг удаагийн migration; эхлээд backup авч, MySQL дээр турших шаардлагатай.

## Төлөв

L01-L11-ийн баримт бичиг болон SQL migration загвар repository-д байна. Migration болон API endpoint-үүдийг бодитоор ажиллуулж шалгаагүй хэсгийг PASS гэж тэмдэглэхгүй. Энэ repository сургалтын зориулалттай; локал шалгалтын үр дүнгээр төлөв шинэчилнэ.
