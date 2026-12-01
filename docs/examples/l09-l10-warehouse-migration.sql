-- L09-L10 migration for the existing L08 warehouse_db schema.
-- Run ONCE against warehouse_db after taking a backup.
-- L08 source tables are preserved: products, warehouse_documents, document_items.
USE warehouse_db;

CREATE TABLE IF NOT EXISTS warehouses (
 warehouse_id INT AUTO_INCREMENT PRIMARY KEY,
 warehouse_code VARCHAR(30) NOT NULL UNIQUE,
 warehouse_name VARCHAR(150) NOT NULL,
 location VARCHAR(255) NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO warehouses (warehouse_code, warehouse_name, location)
VALUES ('WH-MAIN', 'Төв агуулах', 'Тодорхойлоогүй')
ON DUPLICATE KEY UPDATE warehouse_code = VALUES(warehouse_code);

ALTER TABLE warehouse_documents ADD COLUMN warehouse_id INT NULL AFTER document_no;
UPDATE warehouse_documents
SET warehouse_id = (SELECT warehouse_id FROM warehouses WHERE warehouse_code = 'WH-MAIN')
WHERE warehouse_id IS NULL;
ALTER TABLE warehouse_documents
 MODIFY warehouse_id INT NOT NULL,
 ADD CONSTRAINT fk_document_warehouse FOREIGN KEY (warehouse_id)
 REFERENCES warehouses(warehouse_id) ON DELETE RESTRICT;

-- Temporarily allow POSTED before converting historical CONFIRMED rows.
ALTER TABLE warehouse_documents
 MODIFY status ENUM('DRAFT','CONFIRMED','POSTED','CANCELLED') NOT NULL DEFAULT 'DRAFT';
UPDATE warehouse_documents SET status = 'POSTED' WHERE status = 'CONFIRMED';

-- Convert existing document quantities to whole numbers.
ALTER TABLE document_items
 MODIFY quantity INT NOT NULL;

ALTER TABLE warehouse_documents
 MODIFY status ENUM('DRAFT','POSTED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
 ADD COLUMN reversal_of_id INT NULL,
 ADD CONSTRAINT uq_document_reversal UNIQUE (reversal_of_id),
 ADD CONSTRAINT fk_document_reversal FOREIGN KEY (reversal_of_id)
  REFERENCES warehouse_documents(document_id) ON DELETE RESTRICT;

CREATE TABLE IF NOT EXISTS stock_movements (
 movement_id BIGINT AUTO_INCREMENT PRIMARY KEY,
 document_id INT NOT NULL,
 item_id INT NOT NULL,
 warehouse_id INT NOT NULL,
 product_id INT NOT NULL,
 movement_type ENUM('IN','OUT') NOT NULL,
 quantity INT NOT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT uq_movement_document_item UNIQUE (item_id),
 CONSTRAINT chk_movement_quantity_positive CHECK (quantity > 0),
 CONSTRAINT fk_movement_document FOREIGN KEY (document_id)
  REFERENCES warehouse_documents(document_id) ON DELETE RESTRICT,
 CONSTRAINT fk_movement_item FOREIGN KEY (item_id)
  REFERENCES document_items(item_id) ON DELETE RESTRICT,
 CONSTRAINT fk_movement_warehouse FOREIGN KEY (warehouse_id)
  REFERENCES warehouses(warehouse_id) ON DELETE RESTRICT,
 CONSTRAINT fk_movement_product FOREIGN KEY (product_id)
  REFERENCES products(product_id) ON DELETE RESTRICT,
 INDEX idx_movement_warehouse_product (warehouse_id, product_id),
 INDEX idx_movement_document (document_id)
) ENGINE=InnoDB;

-- Backfill historical confirmed documents once; UNIQUE(item_id) prevents duplicates.
INSERT INTO stock_movements
 (document_id, item_id, warehouse_id, product_id, movement_type, quantity)
SELECT d.document_id, i.item_id, d.warehouse_id, i.product_id, d.document_type, i.quantity
FROM warehouse_documents d
JOIN document_items i ON i.document_id = d.document_id
WHERE d.status = 'POSTED'
AND NOT EXISTS (SELECT 1 FROM stock_movements sm WHERE sm.item_id = i.item_id);

-- One balance row per warehouse and product.
SELECT w.warehouse_code, w.warehouse_name, p.sku, p.product_name,
 COALESCE(SUM(CASE WHEN sm.movement_type='IN' THEN sm.quantity
                   WHEN sm.movement_type='OUT' THEN -sm.quantity END),0) AS balance
FROM warehouses w
CROSS JOIN products p
LEFT JOIN stock_movements sm ON sm.warehouse_id=w.warehouse_id AND sm.product_id=p.product_id
GROUP BY w.warehouse_id,w.warehouse_code,w.warehouse_name,p.product_id,p.sku,p.product_name
ORDER BY w.warehouse_code,p.sku;
