const { sequelize } = require('./models');
const bcrypt = require('bcryptjs');

async function initializeDatabase() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Sync all models (create tables)
    await sequelize.sync({ force: false }); // Use force: true to recreate tables
    console.log('Database tables created successfully.');

    console.log('Database initialization completed successfully!');
    
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
}

// Run the initialization
initializeDatabase();
