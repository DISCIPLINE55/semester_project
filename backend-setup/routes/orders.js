const express = require('express');
const { Order, OrderItem, Customer, Inventory, sequelize } = require('../models');
const { Op } = require('sequelize');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyToken);

// Get all orders with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { status, payment_status, customer_id } = req.query;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (payment_status) whereClause.payment_status = payment_status;
    if (customer_id) whereClause.customer_id = customer_id;

    const { count, rows } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'email']
        },
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: Inventory,
            as: 'inventory_item',
            attributes: ['name', 'sku', 'category']
          }]
        }
      ],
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

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: Customer, as: 'customer' },
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Inventory, as: 'inventory_item' }]
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ data: order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new order
router.post('/', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { customer_id, customer_name, shipping_address, items } = req.body;

    const customer = await Customer.findByPk(customer_id);
    if (!customer) {
      await transaction.rollback();
      return res.status(400).json({ error: 'Customer not found' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const inventoryItem = await Inventory.findByPk(item.inventory_id);
      if (!inventoryItem) {
        await transaction.rollback();
        return res.status(400).json({ error: `Inventory item ${item.inventory_id} not found` });
      }

      if (inventoryItem.quantity < item.quantity) {
        await transaction.rollback();
        return res.status(400).json({
          error: `Insufficient stock for ${inventoryItem.name}. Available: ${inventoryItem.quantity}, Requested: ${item.quantity}`
        });
      }

      const itemTotal = parseFloat(inventoryItem.price) * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        inventory_id: item.inventory_id,
        name: inventoryItem.name,
        sku: inventoryItem.sku,
        quantity: item.quantity,
        price: inventoryItem.price,
        size: inventoryItem.size,
        color: inventoryItem.color
      });
    }

    const order = await Order.create({
      customer_id,
      customer_name: customer_name || customer.name,
      total_amount: totalAmount,
      shipping_address,
      user_id: req.user.id
    }, { transaction });

    for (let i = 0; i < orderItems.length; i++) {
      orderItems[i].order_id = order.id;
      await OrderItem.create(orderItems[i], { transaction });

      await Inventory.decrement('quantity', {
        by: orderItems[i].quantity,
        where: { id: orderItems[i].inventory_id },
        transaction
      });
    }

    await transaction.commit();

    const completeOrder = await Order.findByPk(order.id, {
      include: [
        { model: Customer, as: 'customer' },
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Inventory, as: 'inventory_item' }]
        }
      ]
    });

    res.status(201).json({ data: completeOrder, message: 'Order created successfully' });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, tracking_number } = req.body;
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const updateData = { status, updated_at: new Date() };
    if (tracking_number) updateData.tracking_number = tracking_number;

    await order.update(updateData);
    res.json({ data: order, message: 'Order status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update payment status
router.patch('/:id/payment', async (req, res) => {
  try {
    const { payment_status } = req.body;
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({ payment_status, updated_at: new Date() });
    res.json({ data: order, message: 'Payment status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
/* 
// ✅ Combined PUT endpoint
router.put('/:id', async (req, res) => {
  try {
    const { status, tracking_number, payment_status } = req.body;
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({
      status: status || order.status,
      tracking_number: tracking_number || order.tracking_number,
      payment_status: payment_status || order.payment_status,
      updated_at: new Date()
    });

    res.json({ data: order, message: 'Order updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}); */

// Cancel order
router.patch('/:id/cancel', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, as: 'items' }]
    });

    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status === 'cancelled') {
      await transaction.rollback();
      return res.status(400).json({ error: 'Order is already cancelled' });
    }

    if (order.status === 'delivered') {
      await transaction.rollback();
      return res.status(400).json({ error: 'Cannot cancel delivered order' });
    }

    for (const item of order.items) {
      await Inventory.increment('quantity', {
        by: item.quantity,
        where: { id: item.inventory_id },
        transaction
      });
    }

    await order.update({
      status: 'cancelled',
      updated_at: new Date()
    }, { transaction });

    await transaction.commit();
    res.json({ data: order, message: 'Order cancelled successfully' });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ error: error.message });
  }
});

// Delete order
router.delete('/:id', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, as: 'items' }]
    });

    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Order not found' });
    }

    await OrderItem.destroy({
      where: { order_id: req.params.id },
      transaction
    });

    await Order.destroy({
      where: { id: req.params.id },
      transaction
    });

    await transaction.commit();
    res.json({ data: null, message: 'Order deleted successfully' });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ error: error.message });
  }
});

// Get order statistics
router.get('/reports/stats', async (req, res) => {
  try {
    const stats = await Order.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total_amount']
      ],
      group: ['status'],
      raw: true
    });

    res.json({ data: stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
