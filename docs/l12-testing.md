# L12 — Тест ба баталгаажуулалт

## Хүрээ

L12-ын энэ үргэлжлэл нь PR #17-д нэмсэн API request validation шалгалтыг хадгалж, бодит MySQL-тэй HTTP/API урсгалыг шалгах тусгай integration test нэмэв. Integration test нь бараа, агуулахын fixture үүсгэнэ; IN/OUT баримтаар үлдэгдэл шалгаж, хүрэлцээгүй OUT баталгааны дараа баримт DRAFT хэвээр, хөдөлгөөн нэмэгдээгүй, үлдэгдэл өөрчлөгдөөгүйг шалгана. Төгсгөлд зөвхөн өөрийн fixture-ийг цэвэрлэнэ.

## Ажиллуулах

Энгийн, MySQL шаарддаггүй шалгалтууд:

```sh
npm test
```

Бодит MySQL integration test:

1. Тусгай зориулалтын, migration хийсэн test database үүсгэнэ. `DB_NAME` нь заавал `_test`-ээр төгсөх ёстой. SQL жишээнүүд `warehouse_db` нэрийг шууд ашигладаг тул production өгөгдлийн санд санамсаргүй холбогдохоос сэргийлж **хоёр SQL файлын түр хуулбар** дээрх `warehouse_db` нэрийг test database-ийн нэрээр солиод уг хуулбарыг ажиллуулна. Repository-ийн эх SQL файлыг бүү өөрчил.
2. `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`-ийг тохируулна. Энэ шалгалтыг production/ашиглаж буй өгөгдлийн санд ажиллуулж болохгүй.
3. `WMS_MYSQL_INTEGRATION=1` тохируулаад дараахыг ажиллуулна:

```sh
npm run test:mysql
```

Тест `src/mysql-repository.js`-ийг ашиглан бодит HTTP handler-аар хүсэлт илгээдэг. Integration flag тохируулаагүй үед тест алгасагдана; skip үр дүнг MySQL PASS гэж тооцохгүй.

## Энэ commit дээрх үр дүн

2026-12-02:

| Команд | Үр дүн |
|---|---|
| `npm test` | 8 PASS, 0 FAIL, 1 SKIP (MySQL integration; test database тохируулаагүй) |
| `npm run test:mysql` | 0 PASS, 0 FAIL, 1 SKIP (integration flag/test DB тохируулаагүй) |
| `git -c core.whitespace=cr-at-eol diff --check` | PASS (README uses CRLF line endings) |

Локал орчинд MySQL client/server болон test database-ийн тохиргоо олдоогүй тул бодит MySQL integration шалгалт одоогоор ажиллаагүй. Иймд MySQL repository болон transaction-ийн runtime ажиллагааг баталсан гэж үзэхгүй. L12-ын бодит MySQL баталгаажуулалт үлдсэн.
