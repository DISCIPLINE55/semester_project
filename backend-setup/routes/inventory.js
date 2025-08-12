const express = require('express');
const { Inventory } = require('../models');
const { Op } = require('sequelize');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyToken);

// Get all inventory items with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { category, status, search } = req.query;
    
    // Build where clause with user isolation
    const whereClause = { user_id: req.user.id };
    if (category) whereClause.category = category;
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { sku: { [Op.like]: `%${search}%` } }
      ];
    }
    
    const { count, rows } = await Inventory.findAndCountAll({
      where: whereClause,
      offset,
      limit,
      order: [['created_at', 'DESC']]
    });
    
    // Add virtual status field based on quantity
    const itemsWithStatus = rows.map(item => {
      const plainItem = item.get({ plain: true });
      let itemStatus;
      if (plainItem.quantity === 0) {
        itemStatus = 'out_of_stock';
      } else if (plainItem.quantity <= 5) {
        itemStatus = 'low_stock';
      } else {
        itemStatus = 'in_stock';
      }
      return { ...plainItem, status: itemStatus };
    });
    
    // Filter by status if provided (virtual field)
    let filteredRows = itemsWithStatus;
    if (status) {
      filteredRows = itemsWithStatus.filter(item => item.status === status);
    }
    
    res.json({
      data: filteredRows,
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

// Get single inventory item
router.get('/:id', async (req, res) => {
  try {
    const inventory = await Inventory.findOne({ 
      where: { id: req.params.id, user_id: req.user.id } 
    });
    if (!inventory) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    
    // Add virtual status field based on quantity
    const plainItem = inventory.get({ plain: true });
    let itemStatus;
    if (plainItem.quantity === 0) {
      itemStatus = 'out_of_stock';
    } else if (plainItem.quantity <= 5) {
      itemStatus = 'low_stock';
    } else {
      itemStatus = 'in_stock';
    }
    
    res.json({ data: { ...plainItem, status: itemStatus } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create inventory item
router.post('/', async (req, res) => {
  try {
    const inventoryData = {
      ...req.body,
      user_id: req.user.id
    };
    const inventory = await Inventory.create(inventoryData);
    res.status(201).json({ data: inventory, message: 'Inventory item created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update inventory item
router.put('/:id', async (req, res) => {
  try {
    const [updatedRows] = await Inventory.update(req.body, { 
      where: { id: req.params.id, user_id: req.user.id },
      individualHooks: true
    });
    
    if (updatedRows === 0) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    
    const inventory = await Inventory.findOne({ 
      where: { id: req.params.id, user_id: req.user.id } 
    });
    res.json({ data: inventory, message: 'Inventory item updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update inventory quantity (specific endpoint for stock management)
router.patch('/:id/quantity', async (req, res) => {
  try {
    const { quantity, operation } = req.body; // operation: 'add', 'subtract', 'set'
    const inventory = await Inventory.findOne({ 
      where: { id: req.params.id, user_id: req.user.id } 
    });
    
    if (!inventory) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    
    let newQuantity;
    switch (operation) {
      case 'add':
        newQuantity = inventory.quantity + quantity;
        break;
      case 'subtract':
        newQuantity = Math.max(0, inventory.quantity - quantity);
        break;
      case 'set':
      default:
        newQuantity = quantity;
        break;
    }
    
    await inventory.update({ quantity: newQuantity, updated_at: new Date() });
    res.json({ data: inventory, message: 'Inventory quantity updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete inventory item
router.delete('/:id', async (req, res) => {
  try {
    const deletedRows = await Inventory.destroy({ 
      where: { id: req.params.id, user_id: req.user.id } 
    });
    if (deletedRows === 0) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    
    res.json({ data: null, message: 'Inventory item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get low stock items
router.get('/reports/low-stock', async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 5;
    const items = await Inventory.findAll({
      where: {
        quantity: { [Op.lte]: threshold },
        user_id: req.user.id
      },
      order: [['quantity', 'ASC']]
    });
    
    res.json({ data: items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get inventory categories
router.get('/reports/categories', async (req, res) => {
  try {
    const categories = await Inventory.findAll({
      attributes: ['category'],
      where: { user_id: req.user.id },
      group: ['category'],
      raw: true
    });
    
    res.json({ data: categories.map(c => c.category) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;