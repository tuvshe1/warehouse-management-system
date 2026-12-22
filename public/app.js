
const form = document.getElementById('product-form');

const skuInput = document.getElementById('sku');
const nameInput = document.getElementById('product_name');
const unitInput = document.getElementById('unit');

const skuError = document.getElementById('sku-error');
const nameError = document.getElementById('product-name-error');
const unitError = document.getElementById('unit-error');
const formMessage = document.getElementById('form-message');

const productsList = document.getElementById('products-list');
const emptyState = document.getElementById('empty-state');
const productsTable = document.getElementById('products-table');

let products = [];

// 1. Барааны мэдээллийг шалгах
function validateProduct(product) {
  const errors = {};

  if (!product.sku.trim()) {
    errors.sku = 'Барааны код оруулна уу.';
  }

  if (!product.product_name.trim()) {
    errors.product_name = 'Барааны нэр оруулна уу.';
  }

  if (!product.unit.trim()) {
    errors.unit = 'Хэмжих нэгж оруулна уу.';
  }

  return errors;
}

// 2. Алдааг DOM дээр харуулах
function showErrors(errors) {
  skuError.textContent = errors.sku || '';
  nameError.textContent = errors.product_name || '';
  unitError.textContent = errors.unit || '';

  skuInput.setAttribute('aria-invalid', String(Boolean(errors.sku)));
  nameInput.setAttribute('aria-invalid', String(Boolean(errors.product_name)));
  unitInput.setAttribute('aria-invalid', String(Boolean(errors.unit)));
}

// 3. Барааны жагсаалтыг DOM дээр харуулах
function renderProducts() {
  productsList.replaceChildren();

  emptyState.hidden = products.length > 0;
  productsTable.hidden = products.length === 0;

  products.forEach((product, index) => {
    const row = document.createElement('tr');

    const numberCell = document.createElement('td');
    const skuCell = document.createElement('td');
    const nameCell = document.createElement('td');
    const unitCell = document.createElement('td');

    numberCell.textContent = index + 1;
    skuCell.textContent = product.sku;
    nameCell.textContent = product.product_name;
    unitCell.textContent = product.unit;

    row.append(numberCell, skuCell, nameCell, unitCell);
    productsList.appendChild(row);
  });
}

// 4. API-аас барааны жагсаалт авах
async function loadProducts(showMessage = true) {
  if (showMessage) {
    formMessage.textContent = 'Барааны мэдээлэл ачаалж байна...';
  }

  try {
    const response = await fetch('/api/products');

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error?.message || 'Барааны жагсаалт авахад алдаа гарлаа.'
      );
    }

    if (!Array.isArray(result.data)) {
      throw new Error('API өгөгдлийн бүтэц буруу байна.');
    }

    products = result.data;
    renderProducts();

    if (showMessage) {
      formMessage.textContent = 'Барааны мэдээлэл амжилттай ачааллаа.';
    }

    return products;
  } catch (error) {
    if (showMessage) {
      formMessage.textContent = `Алдаа: ${error.message}`;
    }

    throw error;
  }
}

// 5. API-аар шинэ бараа бүртгэх
async function createProduct(product) {
  const response = await fetch('/api/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(product)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || 'Бараа бүртгэхэд алдаа гарлаа.'
    );
  }

  return result.data;
}

// 6. Form илгээх үйлдэл
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const product = {
    sku: skuInput.value.trim(),
    product_name: nameInput.value.trim(),
    unit: unitInput.value.trim()
  };

  const errors = validateProduct(product);
  showErrors(errors);

  if (Object.keys(errors).length > 0) {
    formMessage.textContent = 'Алдаатай талбараа шалгана уу.';

    if (errors.sku) {
      skuInput.focus();
    } else if (errors.product_name) {
      nameInput.focus();
    } else {
      unitInput.focus();
    }

    return;
  }

  try {
    formMessage.textContent = 'Бараа бүртгэж байна...';

    await createProduct(product);

    // Бүртгэсний дараа жагсаалтыг API-аас дахин авна
    await loadProducts(false);

    form.reset();
    showErrors({});

    formMessage.textContent = 'Бараа амжилттай бүртгэгдлээ.';
    skuInput.focus();
  } catch (error) {
    formMessage.textContent = `Алдаа: ${error.message}`;
  }
});

// 7. Хуудас нээгдэхэд API-аас жагсаалт авах
loadProducts().catch(() => {
  // Алдааны мэдээллийг loadProducts() өөрөө харуулна.
});
