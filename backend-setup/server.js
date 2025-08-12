const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize } = require('./models');

// Import routes
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const inventoryRoutes = require('./routes/inventory');
const orderRoutes = require('./routes/orders');
const employeeRoutes = require('./routes/employees');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Fashion Forge API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log('Available endpoints:');
      console.log('- GET  /api/health');
      console.log('- POST /api/auth/login');
      console.log('- POST /api/auth/register');
      console.log('- POST /api/auth/forgot-password');
      console.log('- POST /api/auth/reset-password');
      console.log('- GET  /api/customers');
      console.log('- POST /api/customers');
      console.log('- PUT  /api/customers/:id');
      console.log('- DELETE /api/customers/:id');
      console.log('- GET  /api/inventory');
      console.log('- POST /api/inventory');
      console.log('- PUT  /api/inventory/:id');
      console.log('- PATCH /api/inventory/:id/quantity');
      console.log('- DELETE /api/inventory/:id');
      console.log('- GET  /api/orders');
      console.log('- POST /api/orders');
      console.log('- PATCH /api/orders/:id/status');
      console.log('- PATCH /api/orders/:id/payment');
      console.log('- DELETE /api/orders/:id');
      console.log('- GET  /api/employees');
      console.log('- POST /api/employees');
      console.log('- PUT  /api/employees/:id');
      console.log('- PATCH /api/employees/:id/status');
      console.log('- DELETE /api/employees/:id');
      console.log('- GET  /api/analytics/dashboard');
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
}

startServer();