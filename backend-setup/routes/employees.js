const express = require('express');
const { Employee } = require('../models');
const { Op } = require('sequelize');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyToken);

// Get all employees with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { department, position, status, search } = req.query;
    
    // Build where clause with user isolation
    const whereClause = { user_id: req.user.id };
    if (department) whereClause.department = department;
    if (position) whereClause.position = position;
    if (status) whereClause.status = status;
    if (search) {
      whereClause[Op.or] = [
        { full_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }
    
    const { count, rows } = await Employee.findAndCountAll({
      where: whereClause,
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

// Get single employee
router.get('/:id', async (req, res) => {
  try {
    const employee = await Employee.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json({ data: employee });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create employee
router.post('/', async (req, res) => {
  try {
    const employeeData = {
      ...req.body,
      user_id: req.user.id
    };
    const employee = await Employee.create(employeeData);
    res.status(201).json({ data: employee, message: 'Employee created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update employee
router.put('/:id', async (req, res) => {
  try {
    const [updatedRows] = await Employee.update(req.body, { 
      where: { id: req.params.id, user_id: req.user.id },
      individualHooks: true
    });
    
    if (updatedRows === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    const employee = await Employee.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    res.json({ data: employee, message: 'Employee updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update employee status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const employee = await Employee.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    await employee.update({ status, updated_at: new Date() });
    res.json({ data: employee, message: 'Employee status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete employee
router.delete('/:id', async (req, res) => {
  try {
    const deletedRows = await Employee.destroy({ 
      where: { id: req.params.id, user_id: req.user.id } 
    });
    if (deletedRows === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    res.json({ data: null, message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get employees by department
router.get('/departments/:department', async (req, res) => {
  try {
    const employees = await Employee.findAll({
      where: { 
        department: req.params.department,
        status: 'active',
        user_id: req.user.id
      },
      order: [['full_name', 'ASC']]
    });
    
    res.json({ data: employees });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all departments
router.get('/reports/departments', async (req, res) => {
  try {
    const departments = await Employee.findAll({
      attributes: ['department'],
      where: { user_id: req.user.id },
      group: ['department'],
      raw: true
    });
    
    res.json({ data: departments.map(d => d.department) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all positions
router.get('/reports/positions', async (req, res) => {
  try {
    const positions = await Employee.findAll({
      attributes: ['position'],
      where: { user_id: req.user.id },
      group: ['position'],
      raw: true
    });
    
    res.json({ data: positions.map(p => p.position) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get employee statistics
router.get('/reports/stats', async (req, res) => {
  try {
    const stats = await Employee.findAll({
      attributes: [
        'department',
        'status',
        [Employee.sequelize.fn('COUNT', Employee.sequelize.col('id')), 'count'],
        [Employee.sequelize.fn('AVG', Employee.sequelize.col('salary')), 'avg_salary']
      ],
      where: { user_id: req.user.id },
      group: ['department', 'status'],
      raw: true
    });
    
    res.json({ data: stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;