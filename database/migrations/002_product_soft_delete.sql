
-- L20: Product soft delete migration
-- Database: warehouse_db
-- Purpose: Add is_active to products without physically deleting records.

CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(50) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

SET @column_exists = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'products'
      AND COLUMN_NAME = 'is_active'
);

SET @migration_sql = IF(
    @column_exists = 0,
    'ALTER TABLE products ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE AFTER unit',
    'SELECT ''is_active column already exists'' AS migration_status'
);

PREPARE migration_statement FROM @migration_sql;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

INSERT INTO schema_migrations (version)
VALUES ('002_product_soft_delete')
ON DUPLICATE KEY UPDATE version = VALUES(version);
