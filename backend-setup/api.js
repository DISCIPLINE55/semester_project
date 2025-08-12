const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Auth Routes
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [user] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    // Add password verification here
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Customer Routes
router.get('/customers', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const [customers] = await db.query(
      'SELECT * FROM customers LIMIT ? OFFSET ?',
      [limit, offset]
    );
    const [total] = await db.query('SELECT COUNT(*) as count FROM customers');
    
    res.json({
      success: true,
      data: customers,
      pagination: {
        total: total[0].count,
        page,
        limit
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Inventory Routes
router.get('/inventory', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const [items] = await db.query(
      'SELECT * FROM inventory LIMIT ? OFFSET ?',
      [limit, offset]
    );
    const [total] = await db.query('SELECT COUNT(*) as count FROM inventory');
    
    res.json({
      success: true,
      data: items,
      pagination: {
        total: total[0].count,
        page,
        limit
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Orders Routes
router.get('/orders', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const [orders] = await db.query(
      'SELECT * FROM orders LIMIT ? OFFSET ?',
      [limit, offset]
    );
    const [total] = await db.query('SELECT COUNT(*) as count FROM orders');
    
    res.json({
      success: true,
      data: orders,
      pagination: {
        total: total[0].count,
        page,
        limit
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Employees Routes
router.get('/employees', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const [employees] = await db.query(
      'SELECT * FROM employees LIMIT ? OFFSET ?',
      [limit, offset]
    );
    const [total] = await db.query('SELECT COUNT(*) as count FROM employees');
    
    res.json({
      success: true,
      data: employees,
      pagination: {
        total: total[0].count,
        page,
        limit
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Analytics Routes
router.get('/analytics/dashboard', async (req, res) => {
  try {
    const [lowStock] = await db.query('SELECT * FROM low_stock_items');
    const [recentOrders] = await db.query('SELECT * FROM recent_orders LIMIT 5');
    const [topProducts] = await db.query('SELECT * FROM top_selling_products LIMIT 5');
    const [topCustomers] = await db.query('SELECT * FROM top_customers LIMIT 5');
    
    res.json({
      success: true,
      data: {
        lowStockItems: lowStock,
        recentOrders,
        topProducts,
        topCustomers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CRUD operations for each entity...
// Customers
router.post('/customers', async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    const [result] = await db.query(
      'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
      [name, email, phone, address]
    );
    res.json({ success: true, data: { id: result.insertId, ...req.body } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Similar PUT and DELETE endpoints for other entities...

module.exports = router;