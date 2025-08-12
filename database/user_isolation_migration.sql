-- =============================================
-- USER ISOLATION MIGRATION
-- Adds user_id foreign keys to all data tables for proper user isolation
-- =============================================

USE fashiondesign;

-- Add user_id to customers table
ALTER TABLE customers 
ADD COLUMN user_id VARCHAR(36) NOT NULL DEFAULT '',
ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
ADD INDEX idx_customers_user_id (user_id);

-- Add user_id to inventory table
ALTER TABLE inventory 
ADD COLUMN user_id VARCHAR(36) NOT NULL DEFAULT '',
ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
ADD INDEX idx_inventory_user_id (user_id);

-- Add user_id to orders table
ALTER TABLE orders 
ADD COLUMN user_id VARCHAR(36) NOT NULL DEFAULT '',
ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
ADD INDEX idx_orders_user_id (user_id);

-- Add user_id to employees table
ALTER TABLE employees 
ADD COLUMN user_id VARCHAR(36) NOT NULL DEFAULT '',
ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
ADD INDEX idx_employees_user_id (user_id);

-- Update triggers to maintain user isolation
DELIMITER //

-- Drop existing triggers
DROP TRIGGER IF EXISTS update_customer_stats_after_order_insert//
DROP TRIGGER IF EXISTS update_customer_stats_after_order_update//
DROP TRIGGER IF EXISTS update_customer_stats_after_order_delete//
DROP TRIGGER IF EXISTS update_order_total_after_item_insert//
DROP TRIGGER IF EXISTS update_order_total_after_item_update//
DROP TRIGGER IF EXISTS update_order_total_after_item_delete//
DROP TRIGGER IF EXISTS reduce_inventory_on_order//

-- Recreate customer stats triggers with user isolation
CREATE TRIGGER update_customer_stats_after_order_insert
AFTER INSERT ON orders
FOR EACH ROW
BEGIN
    UPDATE customers 
    SET 
        total_orders = (SELECT COUNT(*) FROM orders WHERE customer_id = NEW.customer_id AND user_id = NEW.user_id),
        total_spent = (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE customer_id = NEW.customer_id AND user_id = NEW.user_id AND payment_status = 'paid')
    WHERE id = NEW.customer_id AND user_id = NEW.user_id;
END//

CREATE TRIGGER update_customer_stats_after_order_update
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    UPDATE customers 
    SET 
        total_orders = (SELECT COUNT(*) FROM orders WHERE customer_id = NEW.customer_id AND user_id = NEW.user_id),
        total_spent = (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE customer_id = NEW.customer_id AND user_id = NEW.user_id AND payment_status = 'paid')
    WHERE id = NEW.customer_id AND user_id = NEW.user_id;
END//

CREATE TRIGGER update_customer_stats_after_order_delete
AFTER DELETE ON orders
FOR EACH ROW
BEGIN
    UPDATE customers 
    SET 
        total_orders = (SELECT COUNT(*) FROM orders WHERE customer_id = OLD.customer_id AND user_id = OLD.user_id),
        total_spent = (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE customer_id = OLD.customer_id AND user_id = OLD.user_id AND payment_status = 'paid')
    WHERE id = OLD.customer_id AND user_id = OLD.user_id;
END//

-- Recreate order total triggers (unchanged but need recreation)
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

-- Update inventory reduction trigger to check user ownership
CREATE TRIGGER reduce_inventory_on_order
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    -- Only reduce inventory if the inventory item belongs to the same user as the order
    UPDATE inventory i
    INNER JOIN orders o ON o.id = NEW.order_id
    SET i.quantity = i.quantity - NEW.quantity
    WHERE i.id = NEW.inventory_id AND i.user_id = o.user_id;
END//

DELIMITER ;

-- Update views to include user isolation
DROP VIEW IF EXISTS low_stock_items;
CREATE VIEW low_stock_items AS
SELECT 
    id, name, sku, category, size, color, quantity, price, supplier, user_id
FROM inventory 
WHERE quantity <= 5 AND quantity > 0
ORDER BY quantity ASC;

DROP VIEW IF EXISTS recent_orders;
CREATE VIEW recent_orders AS
SELECT 
    o.id, o.customer_name, o.total_amount, o.status, o.payment_status, o.created_at, o.user_id,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY o.id
ORDER BY o.created_at DESC;

DROP VIEW IF EXISTS top_selling_products;
CREATE VIEW top_selling_products AS
SELECT 
    i.id, i.name, i.sku, i.category, i.price, i.user_id,
    SUM(oi.quantity) as total_sold,
    SUM(oi.quantity * oi.price) as total_revenue
FROM inventory i
JOIN order_items oi ON i.id = oi.inventory_id
JOIN orders o ON oi.order_id = o.id
WHERE o.payment_status = 'paid'
GROUP BY i.id
ORDER BY total_sold DESC;

DROP VIEW IF EXISTS top_customers;
CREATE VIEW top_customers AS
SELECT 
    id, name, email, total_orders, total_spent, status, user_id
FROM customers 
WHERE status = 'active'
ORDER BY total_spent DESC;

-- Remove all sample data (since it doesn't have user_id)
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM inventory;
DELETE FROM customers;
DELETE FROM employees;

-- Remove sample users too (they were test accounts)
DELETE FROM users WHERE email IN ('admin@fashionforge.com', 'manager@fashionforge.com', 'user@fashionforge.com');

COMMIT;
