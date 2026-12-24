CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(50) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    stock_quantity INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO products (sku, name, price, stock_quantity)
VALUES
    ('L19-001', 'Wireless Mouse', 45000.00, 20),
    ('L19-002', 'Mechanical Keyboard', 120000.00, 10),
    ('L19-003', 'O''Brien USB Drive', 25000.00, 15);

INSERT INTO schema_migrations (version)
VALUES ('001_initial_schema')
ON DUPLICATE KEY UPDATE version = VALUES(version);