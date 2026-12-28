
const { randomUUID } = require('node:crypto');

function createMysqlRepository(pool) {
  return {
    async listProducts() {
      const [rows] = await pool.execute(
        `SELECT product_id, sku, product_name, unit, is_active
         FROM products
         ORDER BY sku`,
      );
      return rows;
    },

    async getProductById(productId) {
      const [rows] = await pool.execute(
        `SELECT product_id, sku, product_name, unit, is_active
         FROM products
         WHERE product_id = ?`,
        [productId],
      );
      return rows[0] || null;
    },

    async createProduct(product) {
      const [result] = await pool.execute(
        `INSERT INTO products (sku, product_name, unit, is_active)
         VALUES (?, ?, ?, TRUE)`,
        [product.sku, product.product_name, product.unit],
      );

      return {
        product_id: result.insertId,
        ...product,
        is_active: 1,
      };
    },

    async updateProduct(productId, product) {
      const [result] = await pool.execute(
        `UPDATE products
         SET sku = ?, product_name = ?, unit = ?
         WHERE product_id = ? AND is_active = TRUE`,
        [product.sku, product.product_name, product.unit, productId],
      );

      if (result.affectedRows === 0) {
        return null;
      }

      return this.getProductById(productId);
    },

    async deactivateProduct(productId) {
      const existing = await this.getProductById(productId);

      if (!existing) {
        return null;
      }

      if (Number(existing.is_active) === 0) {
        return existing;
      }

      await pool.execute(
        `UPDATE products
         SET is_active = FALSE
         WHERE product_id = ?`,
        [productId],
      );

      return this.getProductById(productId);
    },

    async warehouseExists(warehouseId) {
      const [rows] = await pool.execute(
        'SELECT 1 FROM warehouses WHERE warehouse_id = ?',
        [warehouseId],
      );
      return rows.length > 0;
    },

    async listBalances(warehouseId) {
      const [rows] = await pool.execute(
        `SELECT ? AS warehouse_id, p.product_id, p.sku,
                COALESCE(SUM(CASE WHEN sm.movement_type = 'IN' THEN sm.quantity
                                  WHEN sm.movement_type = 'OUT' THEN -sm.quantity ELSE 0 END), 0) AS balance
         FROM products p
         LEFT JOIN stock_movements sm
           ON sm.product_id = p.product_id AND sm.warehouse_id = ?
         GROUP BY p.product_id, p.sku
         ORDER BY p.sku`,
        [warehouseId, warehouseId],
      );
      return rows.map((row) => ({ ...row, balance: Number(row.balance) }));
    },

    async existingProductIds(productIds) {
      if (productIds.length === 0) {
        return [];
      }

      const placeholders = productIds.map(() => '?').join(',');
      const [rows] = await pool.execute(
        `SELECT product_id
         FROM products
         WHERE product_id IN (${placeholders})
           AND is_active = TRUE`,
        productIds,
      );
      return rows.map((row) => row.product_id);
    },

    async createDocument(document) {
      const connection = await pool.getConnection();

      try {
        await connection.beginTransaction();

        const documentNo = `API-${randomUUID()}`;

        const [result] = await connection.execute(
          `INSERT INTO warehouse_documents
             (document_no, document_type, status, warehouse_id)
           VALUES (?, ?, 'DRAFT', ?)`,
          [documentNo, document.document_type, document.warehouse_id],
        );

        for (const item of document.items) {
          await connection.execute(
            'INSERT INTO document_items (document_id, product_id, quantity) VALUES (?, ?, ?)',
            [result.insertId, item.product_id, item.quantity],
          );
        }

        await connection.commit();

        return {
          document_id: result.insertId,
          warehouse_id: document.warehouse_id,
          document_type: document.document_type,
          status: 'DRAFT',
          items: document.items,
        };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async postDocument(documentId) {
      const connection = await pool.getConnection();

      try {
        await connection.beginTransaction();

        const [documents] = await connection.execute(
          `SELECT document_id, warehouse_id, document_type, status
           FROM warehouse_documents
           WHERE document_id = ?
           FOR UPDATE`,
          [documentId],
        );

        if (documents.length === 0) {
          const error = new Error('Document not found');
          error.code = 'DOCUMENT_NOT_FOUND';
          throw error;
        }

        const document = documents[0];

        if (document.status !== 'DRAFT') {
          const error = new Error('Invalid document state');
          error.code = 'INVALID_DOCUMENT_STATE';
          throw error;
        }

        const [items] = await connection.execute(
          `SELECT item_id, product_id, quantity
           FROM document_items
           WHERE document_id = ?
           ORDER BY product_id
           FOR UPDATE`,
          [documentId],
        );

        if (document.document_type === 'OUT') {
          const productIds = [...new Set(items.map((item) => item.product_id))]
            .sort((a, b) => a - b);

          if (productIds.length) {
            const placeholders = productIds.map(() => '?').join(',');

            await connection.execute(
              `SELECT product_id
               FROM products
               WHERE product_id IN (${placeholders})
               ORDER BY product_id
               FOR UPDATE`,
              productIds,
            );
          }

          for (const item of items) {
            const [balances] = await connection.execute(
              `SELECT COALESCE(SUM(CASE WHEN movement_type = 'IN' THEN quantity
                                        WHEN movement_type = 'OUT' THEN -quantity ELSE 0 END), 0) AS balance
               FROM stock_movements
               WHERE warehouse_id = ? AND product_id = ?`,
              [document.warehouse_id, item.product_id],
            );

            if (Number(balances[0].balance) < Number(item.quantity)) {
              const error = new Error('Insufficient stock');
              error.code = 'INSUFFICIENT_STOCK';
              throw error;
            }
          }
        }

        for (const item of items) {
          await connection.execute(
            `INSERT INTO stock_movements
               (document_id, item_id, warehouse_id, product_id, movement_type, quantity)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              documentId,
              item.item_id,
              document.warehouse_id,
              item.product_id,
              document.document_type,
              item.quantity,
            ],
          );
        }

        await connection.execute(
          "UPDATE warehouse_documents SET status = 'POSTED' WHERE document_id = ?",
          [documentId],
        );

        await connection.commit();

        return {
          document_id: documentId,
          status: 'POSTED',
          movement_count: items.length,
        };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },
  };
}

module.exports = { createMysqlRepository };
