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
| docs/l12-testing.md | L12 test ба MySQL integration шалгалтын заавар, үр дүн |

## SQL

L08 эх schema: docs/examples/warehouse-schema.sql

L09-L10 migration: docs/examples/l09-l10-warehouse-migration.sql. Энэ нь одоо байгаа L08 database-д зориулсан нэг удаагийн migration; production-д ажиллуулахын өмнө backup авна. MySQL 9.6.0 дээрх 2026-11-16 PASS тэмдэглэлийг [docs/database-design.md](docs/database-design.md)-ээс үзнэ.

## Төлөв

L11 API нь `src/` дотор Node.js backend хэлбэрээр хэрэгжсэн. Гэрээ ба давхаргын тайлбарыг `docs/api-contract.md` болон `docs/architecture.md`-ээс үзнэ.

## L11 API ажиллуулах

1. MySQL-д эхлээд `docs/examples/warehouse-schema.sql`, дараа нь `docs/examples/l09-l10-warehouse-migration.sql`-ийг ажиллуулна.
2. Node.js 20+ болон MySQL 8+ шаардлагатай. Repository-ийн үндсэн хавтсанд `npm install` ажиллуулна.
3. Өгөгдлийн сангийн тохиргоог `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` орчны хувьсагчаар өгнө. Анхдагч утгууд: `127.0.0.1:3306`, `root`, хоосон нууц үг, `warehouse_db`.
4. `npm start` командаар API-г `http://localhost:3000` дээр асаана. `PORT` орчны хувьсагчаар портыг өөрчилж болно.
5. `npm test` командаар route/API шалгалтыг ажиллуулна. Бодит MySQL шалгалтын шаардлага, тусгай test database бэлтгэх зааврыг [docs/l12-testing.md](docs/l12-testing.md)-ээс үзнэ.

API нь бүтээгдэхүүн жагсаах/үүсгэх, агуулахын үлдэгдэл харах, DRAFT баримт үүсгэх, баримтыг гүйлгээнд бүртгэх 5 endpoint-тэй. Баримт батлах үед өөрчлөлтүүд transaction-д хийгдэнэ; OUT баримтын ижил бараанд зэрэг баталгаа хийхээс өмнө бүтээгдэхүүний мөрийг тогтмол дарааллаар түгжинэ.
