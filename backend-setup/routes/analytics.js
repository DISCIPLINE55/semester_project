const express = require('express');
const router = express.Router();
const { Customer, Order, Inventory, OrderItem } = require('../models');
const { fn, col, literal, Op } = require('sequelize');
const { verifyToken } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(verifyToken);

// GET /api/analytics/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    // Totals
    const [totalCustomers, totalOrders, totalRevenueRaw, totalProducts] = await Promise.all([
      Customer.count(),
      Order.count(),
      Order.sum('total_amount'),
      Inventory.count(),
    ]);

    const totalRevenue = Number(totalRevenueRaw || 0);

    // Recent orders (last 5)
    const recentOrders = await Order.findAll({
      attributes: ['id', 'customer_name', 'total_amount', 'status', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    // Top products by sales
    const topProductsRaw = await OrderItem.findAll({
      attributes: [
        'inventory_id',
        [col('name'), 'name'],
        [fn('SUM', col('quantity')), 'sales'],
        [fn('SUM', literal('quantity * price')), 'revenue'],
      ],
      group: ['inventory_id', 'name'],
      order: [[literal('sales'), 'DESC']],
      limit: 5,
      raw: true,
    });

    const topProducts = topProductsRaw.map((p) => ({
      id: p.inventory_id,
      name: p.name,
      sales: Number(p.sales) || 0,
      revenue: Number(p.revenue) || 0,
    }));

    // Sales trend for last 14 days
    const days = 14;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - (days - 1));

    const salesTrendRaw = await Order.findAll({
      attributes: [
        [fn('DATE', col('created_at')), 'date'],
        [fn('COUNT', col('id')), 'sales'],
        [fn('SUM', col('total_amount')), 'revenue'],
      ],
      where: { created_at: { [Op.gte]: startDate } },
      group: [fn('DATE', col('created_at'))],
      order: [[col('date'), 'ASC']],
      raw: true,
    });

    const trendMap = new Map();
    for (const row of salesTrendRaw) {
      const key = typeof row.date === 'string' ? row.date : new Date(row.date).toISOString().slice(0, 10);
      trendMap.set(key, {
        sales: Number(row.sales) || 0,
        revenue: Number(row.revenue) || 0,
      });
    }

    const salesTrend = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const v = trendMap.get(key) || { sales: 0, revenue: 0 };
      salesTrend.push({ date: key, sales: v.sales, revenue: v.revenue });
    }

    return res.json({
      data: {
        totalCustomers,
        totalOrders,
        totalRevenue,
        totalProducts,
        recentOrders,
        topProducts,
        salesTrend,
      },
      message: 'Dashboard statistics fetched successfully',
    });
  } catch (error) {
    console.error('Analytics dashboard error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load dashboard stats' });
  }
});

module.exports = router;
