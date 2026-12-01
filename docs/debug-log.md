# L06 — Алдаа оношилгооны тэмдэглэл

## 1. Судалсан асуудал

GitHub Pull Request нээсэн боловч PR дээр өөрчлөгдсөн файл харагдахгүй байх асуудлыг судлав.

Мөн Git-ийн хоёр branch дээр нэг файлын ижил мөрийг өөр өөрөөр өөрчлөх үед үүсэх Merge Conflict-ийг туршиж, гараар шийдвэрлэв.

## 2. Жишээ болсон бодит repository-ийн ажиглалт

Өмнөх шалгалтаар PR #8-ийн дараах мэдээлэл ажиглагдсан:

- Base branch: `main`
- Head branch: `fix/l07-traceability`
- Changed files: `0`
- Additions: `0`
- Deletions: `0`

Энэ нь PR нээсэн боловч GitHub харьцуулж буй хоёр branch-ийн хооронд шинэ файл өөрчлөлт олж хараагүй гэсэн үг.

Энэ асуудал нь Merge Conflict биш юм.

## 3. Боломжит шалтгаан

1. Файл өмнө нь `main` branch-д орсон тул дахин өөрчлөлт гэж харагдахгүй байх.
2. Өөрчлөлт буруу branch дээр хийгдсэн байх.
3. PR-ийн Base болон Head branch буруу сонгогдсон байх.
4. Commit нь бодит файлын өөрчлөлт агуулаагүй байх.

## 4. Шалгах алхам

1. PR-ийн Base болон Compare branch-ийг шалгах.
2. `Files changed` таб дээр өөрчлөлтийн тоог харах.
3. Compare view ашиглан хоёр branch-ийн ялгааг шалгах.
4. Шинэ branch дээр бодит файл өөрчилж, commit үүсгэсний дараа PR нээх.
5. Review иртэл PR-ийг merge хийхгүй байх.

## 5. Оношилгооны дүгнэлт

PR #8 дээрх `0 changed files` гэдэг нь ажиглагдсан бодит баримт юм.

Энэ нь Merge Conflict биш, харин харьцуулж буй хоёр branch-ийн хооронд шинэ diff байхгүй байсантай холбоотой асуудал юм.

Иймээс PR дээр файл харагдахгүй байх асуудлыг Merge Conflict-той андуурч болохгүй.

## 6. Туршилтын төлөв

PR #8-ийн ажиглалтаас тусдаа бодит Merge Conflict туршилт хийсэн.

- Хоёр branch дээр нэг файлын ижил мөрийг өөр өөрөөр өөрчилсөн.
- Git Merge Conflict үүсгэсэн.
- Conflict-ийг гараар шийдвэрлэсэн.
- Шийдвэрлэсэн commit: `8acb5b4`
- Туршилтын дэлгэрэнгүй явц, үр дүнг §9-д бүртгэсэн.

**Төлөв: PASS — бодит Merge Conflict үүсгэж, амжилттай шийдвэрлэсэн.**

## 7. Эх сурвалж

- [GitHub Docs — About pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
- [GitHub Docs — Merge conflicts](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts)

## 8. Миний дүгнэлт

Pull Request нээх нь дангаараа файл өөрчлөгдсөнийг батлахгүй.

PR-ийн Base болон Head branch, мөн бодит diff-ийг шалгах шаардлагатай.

Хэрэв `0 changed files` гэж харагдвал merge хийхээс өмнө шалтгааныг олж, бодит өөрчлөлттэй PR үүсгэх нь зөв.

Мөн Merge Conflict нь хоёр branch-ийн өөрчлөлтийг автоматаар нэгтгэх боломжгүй болсон тусдаа асуудал юм.

## 9. Бодит Merge Conflict туршилт

### 9.1 Туршилтын зорилго

Git-ийн хоёр branch дээр нэг файлд ижил мөрийг өөр өөрөөр өөрчлөхөд Merge Conflict үүсэх эсэхийг шалгах.

### 9.2 Туршилтын явц

1. `main` branch дээр `conflict-demo.txt` файл үүсгэж commit хийсэн.
2. `test/conflict-a` branch дээр файлын мөрийг `Change from branch A` болгож өөрчилсөн.
3. `test/conflict-b` branch дээр ижил мөрийг `Change from branch B` болгож өөрчилсөн.
4. `test/conflict-a` branch дээр `git merge test/conflict-b` командыг ажиллуулсан.

### 9.3 Илэрсэн алдаа

Git дараах алдааг харуулсан:

`CONFLICT (content): Merge conflict in conflict-demo.txt`

Git файлын өөрчлөлтүүдийг автоматаар нэгтгэх боломжгүй болсон.

### 9.4 Алдааг шийдвэрлэсэн нь

`conflict-demo.txt` файлыг гараар засаж, хоёр branch-ийн өөрчлөлтийг нэгтгэсэн дараах мөрийг үлдээсэн:

`Change from branches A and B`

Дараа нь дараах командуудыг ажиллуулсан:

- `git add conflict-demo.txt`
- `git commit -m "Resolve merge conflict"`

### 9.5 Туршилтын үр дүн

- Merge Conflict бодитоор үүссэн.
- Хоёр branch-ийн өөрчлөлтийг гараар нэгтгэсэн.
- Шийдвэрлэсэн commit: `8acb5b4`
- `git status` — working tree clean.
- Файлын эцсийн агуулга зөв хадгалагдсан.

**Төлөв: PASS**

### 9.6 Дүгнэлт

Хоёр branch нэг файлын ижил мөрийг өөр өөрөөр өөрчилсөн үед Git Merge Conflict үүсгэж байгааг туршилтаар батлав.

Conflict-ийг гараар шийдвэрлэж, commit хийснээр merge ажиллагааг амжилттай дуусгав.
