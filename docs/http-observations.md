# L14 — Асинхрон UI ба HTTP туршилт

## 1. Лабораторийн зорилго

Энэ лабораторийн ажлаар JavaScript-ийн `fetch()`, `async`, `await` ашиглан HTTP хүсэлт илгээх, JSON өгөгдөл авах, UI дээр харуулах болон алдааны төлөвүүдийг туршив.

## 2. JSON өгөгдөл амжилттай авах

`public/products.json` файлаас барааны мэдээллийг HTTP хүсэлтээр авсан.

Хүсэлт:
```js
fetch('/products.json')
  .then(response => response.json())
  .then(result => {
    console.log('JSON өгөгдөл:', result);
    console.log('Барааны тоо:', result.data.length);
  })
  .catch(error => console.error('Алдаа:', error));
```

Үр дүн:
- HTTP хүсэлт амжилттай болсон.
- JSON өгөгдөл зөв уншигдсан.
- Нийт 3 барааны мэдээлэл авсан.

| Код | Барааны нэр | Хэмжих нэгж |
|---|---|---|
| A01 | Цаас | боодол |
| A02 | Үзэг | ширхэг |
| A03 | Дэвтэр | ширхэг |

## 3. HTTP 404 алдааны туршилт

Байхгүй JSON файл руу хүсэлт илгээж туршив.

```js
fetch('/not-found.json')
  .then(async response => {
    console.log('HTTP статус:', response.status);
    console.log('Амжилттай эсэх:', response.ok);
    console.log('Хариу:', await response.text());
  })
  .catch(error => console.error('Сүлжээний алдаа:', error));
```

Үр дүн:
- HTTP статус: 404
- `response.ok`: false
- Серверээс `Route not found` гэсэн алдааны хариу ирсэн.

**Дүгнэлт:** HTTP 404 алдаа гарсан ч `fetch()` автоматаар reject болохгүй. Тиймээс `response.ok` утгыг шалгах шаардлагатай.

## 4. Сүлжээний алдааны туршилт

Chrome DevTools-ийн Network хэсэгт Offline горимыг сонгож туршив.

```js
fetch('/products.json')
  .then(response => console.log('Хариу:', response.status))
  .catch(error => console.error('Сүлжээний алдаа:', error.message));
```

Үр дүн:
- `ERR_INTERNET_DISCONNECTED`
- `Failed to fetch`

**Дүгнэлт:** Сүлжээ тасарсан үед HTTP хариу ирэхгүй бөгөөд `fetch()` Promise reject болно.

## 5. JSON parse алдааны туршилт

JSON формат биш текстийг JSON болгон унших гэж туршив.

```js
new Response('энэ бол JSON биш')
  .json()
  .then(data => console.log(data))
  .catch(error => console.error('JSON parse алдаа:', error.message));
```

Үр дүн:
- JSON parse алдаа гарсан.
- Өгөгдөл JSON форматад тохирохгүй байсан.

**Дүгнэлт:** Серверээс хариу ирсэн ч JSON формат буруу байвал `response.json()` алдаа үүсгэнэ.

## 6. UI төлөвүүд

| Төлөв | Тайлбар | Үр дүн |
|---|---|---|
| Loading | Барааны мэдээлэл ачаалж байна гэсэн мэдэгдэл харуулсан. | PASS |
| Success | Барааны мэдээлэл амжилттай ачааллаа гэсэн мэдэгдэл болон 3 барааг харуулсан. | PASS |
| Empty | `products.json` файлд `data: []` үед "Одоогоор бүртгэлтэй бараа алга." мэдэгдэл харуулж, хүснэгтийг нуусан. | PASS |
| Error | HTTP, сүлжээ эсвэл JSON алдаа гарсан үед алдааны мэдэгдэл харуулсан. | PASS |

Empty төлөвийг `products.json` файлын `data` массивыг түр хоосолж, браузер дээр шалгасан. Туршилтын дараа анхны 3 барааны мэдээллийг буцаан сэргээсэн.

## 7. Promise, async, await

**Promise:** Асинхрон үйлдлийн үр дүнг ирээдүйд хүлээн авах объект.

**async:** Функцийг асинхрон функц болгоно. Тухайн функц Promise буцаана.

**await:** Promise-ийн үр дүнг хүлээж, кодын дараагийн мөрийг үргэлжлүүлэн ажиллуулна.

Жишээ:

```js
async function loadProducts() {
  const response = await fetch('/products.json');
  const result = await response.json();

  console.log(result.data);
}
```

## 8. Дүгнэлт

L14 лабораторийн ажлаар JSON өгөгдлийг HTTP хүсэлтээр авах, хүсэлтийн хариуг шалгах, 404 алдаа, сүлжээний алдаа болон JSON parse алдааг туршиж үзэв.

`fetch()` нь HTTP алдааг автоматаар reject болгодоггүй тул `response.ok`-ийг шалгах хэрэгтэйг ойлгосон.

Мөн `Promise`, `async`, `await` ашиглан асинхрон үйлдлийг удирдах үндсэн ойлголтыг судалсан.