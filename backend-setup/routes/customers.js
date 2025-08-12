const express = require('express');
const { Customer } = require('../models');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyToken);

// Get all customers with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const { count, rows } = await Customer.findAndCountAll({
      where: { user_id: req.user.id },
      offset,
      limit,
      order: [['created_at', 'DESC']]
    });
    
    res.json({
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create customer
router.post('/', async (req, res) => {
  try {
    const customerData = {
      ...req.body,
      user_id: req.user.id
    };
    const customer = await Customer.create(customerData);
    res.status(201).json({ data: customer, message: 'Customer created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update customer
router.put('/:id', async (req, res) => {
  try {
    const [updatedRows] = await Customer.update(req.body, { 
      where: { 
        id: req.params.id, 
        user_id: req.user.id 
      } 
    });
    if (updatedRows === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    const customer = await Customer.findOne({ 
      where: { 
        id: req.params.id, 
        user_id: req.user.id 
      } 
    });
    res.json({ data: customer, message: 'Customer updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete customer
router.delete('/:id', async (req, res) => {
  try {
    const deletedRows = await Customer.destroy({ 
      where: { 
        id: req.params.id, 
        user_id: req.user.id 
      } 
    });
    if (deletedRows === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json({ data: null, message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;