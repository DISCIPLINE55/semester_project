-- =============================================
-- Fashion Forge Database Schema
-- Complete MySQL database schema for fashion business management
-- =============================================

-- Create database
CREATE DATABASE IF NOT EXISTS fashiondesign CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fashiondesign;

-- =============================================
-- USERS TABLE
-- Manages user authentication and basic info
-- =============================================
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    company VARCHAR(255) DEFAULT '',
    role ENUM('admin', 'user', 'manager') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_users_email (email),
    INDEX idx_users_role (role)
);

-- =============================================
-- CUSTOMERS TABLE
-- Customer information and statistics
-- =============================================
CREATE TABLE customers (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    total_orders INT DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_customers_email (email),
    INDEX idx_customers_status (status),
    INDEX idx_customers_total_spent (total_spent)
);

-- =============================================
-- INVENTORY TABLE
-- Product inventory management
-- =============================================
CREATE TABLE inventory (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    size VARCHAR(50) NOT NULL,
    color VARCHAR(50) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    price DECIMAL(10,2) NOT NULL,
    cost DECIMAL(10,2) NOT NULL,
    supplier VARCHAR(255),
    status ENUM('in_stock', 'low_stock', 'out_of_stock') AS (
        CASE 
            WHEN quantity = 0 THEN 'out_of_stock'
            WHEN quantity <= 5 THEN 'low_stock'
            ELSE 'in_stock'
        END
    ) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_inventory_sku (sku),
    INDEX idx_inventory_category (category),
    INDEX idx_inventory_status (status),
    INDEX idx_inventory_quantity (quantity),
    INDEX idx_inventory_supplier (supplier)
);

-- =============================================
-- ORDERS TABLE
-- Customer orders and order management
-- =============================================
CREATE TABLE orders (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    customer_id VARCHAR(36) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
    shipping_address TEXT NOT NULL,
    tracking_number VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_orders_customer_id (customer_id),
    INDEX idx_orders_status (status),
    INDEX idx_orders_payment_status (payment_status),
    INDEX idx_orders_created_at (created_at)
);

-- =============================================
-- ORDER_ITEMS TABLE
-- Individual items within orders
-- =============================================
CREATE TABLE order_items (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    order_id VARCHAR(36) NOT NULL,
    inventory_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    size VARCHAR(50) NOT NULL,
    color VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (inventory_id) REFERENCES inventory(id) ON DELETE RESTRICT,
    INDEX idx_order_items_order_id (order_id),
    INDEX idx_order_items_inventory_id (inventory_id),
    INDEX idx_order_items_sku (sku)
);

-- =============================================
-- EMPLOYEES TABLE
-- Employee management and HR information
-- =============================================
CREATE TABLE employees (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    department VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    salary DECIMAL(10,2) NOT NULL,
    hire_date DATE NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_employees_email (email),
    INDEX idx_employees_department (department),
    INDEX idx_employees_status (status),
    INDEX idx_employees_hire_date (hire_date)
);

-- =============================================
-- TRIGGERS FOR BUSINESS LOGIC
-- =============================================

-- Update customer statistics when orders change
DELIMITER //
CREATE TRIGGER update_customer_stats_after_order_insert
AFTER INSERT ON orders
FOR EACH ROW
BEGIN
    UPDATE customers 
    SET 
        total_orders = (SELECT COUNT(*) FROM orders WHERE customer_id = NEW.customer_id),
        total_spent = (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE customer_id = NEW.customer_id AND payment_status = 'paid')
    WHERE id = NEW.customer_id;
END//

CREATE TRIGGER update_customer_stats_after_order_update
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    UPDATE customers 
    SET 
        total_orders = (SELECT COUNT(*) FROM orders WHERE customer_id = NEW.customer_id),
        total_spent = (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE customer_id = NEW.customer_id AND payment_status = 'paid')
    WHERE id = NEW.customer_id;
END//

CREATE TRIGGER update_customer_stats_after_order_delete
AFTER DELETE ON orders
FOR EACH ROW
BEGIN
    UPDATE customers 
    SET 
        total_orders = (SELECT COUNT(*) FROM orders WHERE customer_id = OLD.customer_id),
        total_spent = (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE customer_id = OLD.customer_id AND payment_status = 'paid')
    WHERE id = OLD.customer_id;
END//

-- Update order total when order items change
CREATE TRIGGER update_order_total_after_item_insert
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    UPDATE orders 
    SET total_amount = (
        SELECT COALESCE(SUM(quantity * price), 0) 
        FROM order_items 
        WHERE order_id = NEW.order_id
    )
    WHERE id = NEW.order_id;
END//

CREATE TRIGGER update_order_total_after_item_update
AFTER UPDATE ON order_items
FOR EACH ROW
BEGIN
    UPDATE orders 
    SET total_amount = (
        SELECT COALESCE(SUM(quantity * price), 0) 
        FROM order_items 
        WHERE order_id = NEW.order_id
    )
    WHERE id = NEW.order_id;
END//

CREATE TRIGGER update_order_total_after_item_delete
AFTER DELETE ON order_items
FOR EACH ROW
BEGIN
    UPDATE orders 
    SET total_amount = (
        SELECT COALESCE(SUM(quantity * price), 0) 
        FROM order_items 
        WHERE order_id = OLD.order_id
    )
    WHERE id = OLD.order_id;
END//

-- Reduce inventory when order items are added
CREATE TRIGGER reduce_inventory_on_order
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    UPDATE inventory 
    SET quantity = quantity - NEW.quantity
    WHERE id = NEW.inventory_id;
END//

DELIMITER ;

-- =============================================
-- SAMPLE DATA FOR TESTING
-- =============================================

-- Insert sample users
INSERT INTO users (email, password, full_name, company, role) VALUES
('admin@fashionforge.com', '$2b$10$example_hashed_password', 'Admin User', 'Fashion Forge', 'admin'),
('manager@fashionforge.com', '$2b$10$example_hashed_password', 'Jane Manager', 'Fashion Forge', 'manager'),
('user@fashionforge.com', '$2b$10$example_hashed_password', 'John User', 'Fashion Forge', 'user');

-- Insert sample customers
INSERT INTO customers (name, email, phone, address) VALUES
('Alice Johnson', 'alice@example.com', '+1-555-0101', '123 Fashion St, New York, NY 10001'),
('Bob Smith', 'bob@example.com', '+1-555-0102', '456 Style Ave, Los Angeles, CA 90210'),
('Carol Williams', 'carol@example.com', '+1-555-0103', '789 Trend Blvd, Miami, FL 33101');

-- Insert sample inventory
INSERT INTO inventory (name, sku, category, size, color, quantity, price, cost, supplier) VALUES
('Summer Dress', 'SD001-M-BLU', 'Dresses', 'M', 'Blue', 25, 89.99, 45.00, 'Fashion Supplier Inc'),
('Cotton T-Shirt', 'CT001-L-WHT', 'Tops', 'L', 'White', 50, 29.99, 12.00, 'Cotton Mills Co'),
('Denim Jeans', 'DJ001-32-BLK', 'Bottoms', '32', 'Black', 30, 79.99, 35.00, 'Denim Works Ltd'),
('Silk Blouse', 'SB001-S-RED', 'Tops', 'S', 'Red', 15, 120.00, 60.00, 'Silk Traders');

-- Insert sample employees
INSERT INTO employees (full_name, email, phone, department, position, salary, hire_date) VALUES
('Sarah Manager', 'sarah@fashionforge.com', '+1-555-1001', 'Management', 'Store Manager', 75000.00, '2023-01-15'),
('Mike Designer', 'mike@fashionforge.com', '+1-555-1002', 'Design', 'Fashion Designer', 65000.00, '2023-03-01'),
('Lisa Sales', 'lisa@fashionforge.com', '+1-555-1003', 'Sales', 'Sales Associate', 35000.00, '2023-06-15');

-- =============================================
-- USEFUL VIEWS FOR ANALYTICS
-- =============================================

-- Low stock items view
CREATE VIEW low_stock_items AS
SELECT 
    id, name, sku, category, size, color, quantity, price, supplier
FROM inventory 
WHERE quantity <= 5 AND quantity > 0
ORDER BY quantity ASC;

-- Recent orders view
CREATE VIEW recent_orders AS
SELECT 
    o.id, o.customer_name, o.total_amount, o.status, o.payment_status, o.created_at,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY o.id
ORDER BY o.created_at DESC;

-- Top selling products view
CREATE VIEW top_selling_products AS
SELECT 
    i.id, i.name, i.sku, i.category, i.price,
    SUM(oi.quantity) as total_sold,
    SUM(oi.quantity * oi.price) as total_revenue
FROM inventory i
JOIN order_items oi ON i.id = oi.inventory_id
JOIN orders o ON oi.order_id = o.id
WHERE o.payment_status = 'paid'
GROUP BY i.id
ORDER BY total_sold DESC;

-- Customer rankings view
CREATE VIEW top_customers AS
SELECT 
    id, name, email, total_orders, total_spent, status
FROM customers 
WHERE status = 'active'
ORDER BY total_spent DESC;