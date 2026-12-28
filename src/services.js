
const { ApiError } = require('./errors');

const fail = (status, code, message) => {
  throw new ApiError(status, code, message);
};

function objectWithKeys(value, keys) {
  return value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key));
}

function positiveId(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function positiveQuantity(value) {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= 9999999999.99 &&
    /^\d+(?:\.\d{1,2})?$/.test(String(value));
}

function validateProduct(input) {
  const keys = ['sku', 'product_name', 'unit'];

  if (!objectWithKeys(input, keys) ||
      keys.some((key) =>
        typeof input[key] !== 'string' || input[key].trim() === ''
      )) {
    fail(
      422,
      'VALIDATION_ERROR',
      'sku, product_name, and unit must be non-empty strings.',
    );
  }

  const product = {
    sku: input.sku.trim(),
    product_name: input.product_name.trim(),
    unit: input.unit.trim(),
  };

  if (product.sku.length > 50 ||
      product.product_name.length > 150 ||
      product.unit.length > 30) {
    fail(422, 'VALIDATION_ERROR', 'One or more product fields exceed the allowed length.');
  }

  return product;
}

function createServices(repository) {
  return {
    listProducts() {
      return repository.listProducts();
    },

    async getProduct(rawProductId) {
      if (!/^\d+$/.test(rawProductId) || !positiveId(Number(rawProductId))) {
        fail(422, 'VALIDATION_ERROR', 'productId must be a positive integer.');
      }

      const product = await repository.getProductById(Number(rawProductId));

      if (!product) {
        fail(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      }

      return product;
    },

    async createProduct(input) {
      const product = validateProduct(input);

      try {
        return await repository.createProduct(product);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          fail(409, 'DUPLICATE_SKU', 'The SKU already exists.');
        }
        throw error;
      }
    },

    async updateProduct(rawProductId, input) {
      if (!/^\d+$/.test(rawProductId) || !positiveId(Number(rawProductId))) {
        fail(422, 'VALIDATION_ERROR', 'productId must be a positive integer.');
      }

      const product = validateProduct(input);
      const productId = Number(rawProductId);

      const existing = await repository.getProductById(productId);

      if (!existing) {
        fail(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      }

      if (Number(existing.is_active) === 0) {
        fail(409, 'PRODUCT_INACTIVE', 'An inactive product cannot be updated.');
      }

      try {
        return await repository.updateProduct(productId, product);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          fail(409, 'DUPLICATE_SKU', 'The SKU already exists.');
        }
        throw error;
      }
    },

    async deactivateProduct(rawProductId) {
      if (!/^\d+$/.test(rawProductId) || !positiveId(Number(rawProductId))) {
        fail(422, 'VALIDATION_ERROR', 'productId must be a positive integer.');
      }

      const product = await repository.deactivateProduct(Number(rawProductId));

      if (!product) {
        fail(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      }

      return product;
    },

    async listBalances(rawWarehouseId) {
      if (!/^\d+$/.test(rawWarehouseId) || !positiveId(Number(rawWarehouseId))) {
        fail(422, 'VALIDATION_ERROR', 'warehouseId must be a positive integer.');
      }

      const warehouseId = Number(rawWarehouseId);

      if (!(await repository.warehouseExists(warehouseId))) {
        fail(404, 'WAREHOUSE_NOT_FOUND', 'Warehouse not found.');
      }

      return repository.listBalances(warehouseId);
    },

    async createDocument(input) {
      const topKeys = ['warehouse_id', 'document_type', 'items'];

      if (!objectWithKeys(input, topKeys) ||
          !positiveId(input.warehouse_id) ||
          !['IN', 'OUT'].includes(input.document_type) ||
          !Array.isArray(input.items) ||
          input.items.length === 0) {
        fail(
          422,
          'VALIDATION_ERROR',
          'A positive warehouse_id, IN/OUT document_type, and non-empty items array are required.',
        );
      }

      const seen = new Set();

      const items = input.items.map((item) => {
        if (!objectWithKeys(item, ['product_id', 'quantity']) ||
            !positiveId(item.product_id) ||
            !positiveQuantity(item.quantity)) {
          fail(
            422,
            'VALIDATION_ERROR',
            'Each item requires a positive product_id and positive quantity with at most two decimal places.',
          );
        }

        if (seen.has(item.product_id)) {
          fail(
            409,
            'DUPLICATE_DOCUMENT_PRODUCT',
            'A product may appear only once in a document.',
          );
        }

        seen.add(item.product_id);

        return {
          product_id: item.product_id,
          quantity: item.quantity,
        };
      });

      const warehouseExists = await repository.warehouseExists(input.warehouse_id);

      if (!warehouseExists) {
        fail(404, 'WAREHOUSE_NOT_FOUND', 'Warehouse not found.');
      }

      const foundProducts = await repository.existingProductIds(
        items.map((item) => item.product_id),
      );

      const found = new Set(foundProducts);

      if (items.some((item) => !found.has(item.product_id))) {
        fail(404, 'PRODUCT_NOT_FOUND', 'One or more products were not found or are inactive.');
      }

      return repository.createDocument({
        warehouse_id: input.warehouse_id,
        document_type: input.document_type,
        items,
      });
    },

    async postDocument(rawDocumentId) {
      if (!/^\d+$/.test(rawDocumentId) || !positiveId(Number(rawDocumentId))) {
        fail(422, 'VALIDATION_ERROR', 'documentId must be a positive integer.');
      }

      try {
        return await repository.postDocument(Number(rawDocumentId));
      } catch (error) {
        if (
          error.code === 'DOCUMENT_NOT_FOUND' ||
          error.code === 'INVALID_DOCUMENT_STATE' ||
          error.code === 'INSUFFICIENT_STOCK'
        ) {
          const details = {
            DOCUMENT_NOT_FOUND: [
              404,
              'DOCUMENT_NOT_FOUND',
              'Document not found.',
            ],
            INVALID_DOCUMENT_STATE: [
              409,
              'INVALID_DOCUMENT_STATE',
              'Only a DRAFT document can be posted.',
            ],
            INSUFFICIENT_STOCK: [
              409,
              'INSUFFICIENT_STOCK',
              'Warehouse stock is insufficient.',
            ],
          }[error.code];

          fail(...details);
        }

        throw error;
      }
    },
  };
}

module.exports = { createServices, positiveQuantity };
