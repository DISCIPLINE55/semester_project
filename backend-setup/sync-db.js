const { sequelize, User, Customer, Inventory, Order, OrderItem, Employee } = require('./models');

async function syncDatabase() {
  try {
    console.log('Starting database synchronization...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✓ Database connection established successfully.');
    
    // Check if users table exists and create if not
    await User.sync({ force: false });
    console.log('✓ Users table synchronized.');
    
    // Create a default admin user if none exists
    const userCount = await User.count();
    let adminUser;
    
    if (userCount === 0) {
      adminUser = await User.create({
        email: 'admin@fashionforge.com',
        password: '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password'
        full_name: 'System Administrator',
        company: 'Fashion Forge Suite',
        role: 'admin'
      });
      console.log('✓ Default admin user created (email: admin@fashionforge.com, password: password)');
    } else {
      adminUser = await User.findOne({ where: { role: 'admin' } });
      if (!adminUser) {
        adminUser = await User.findOne(); // Get any user as fallback
      }
    }
    
    // Clear existing data to avoid foreign key conflicts during migration
    console.log('🗑️  Clearing existing data for clean migration...');
    await OrderItem.destroy({ where: {}, force: true });
    await Order.destroy({ where: {}, force: true });
    await Customer.destroy({ where: {}, force: true });
    await Inventory.destroy({ where: {}, force: true });
    await Employee.destroy({ where: {}, force: true });
    
    // Now sync all models with the proper schema
    await sequelize.sync({ alter: true, force: false });
    console.log('✓ All models synchronized successfully.');
    
    console.log('✓ Associations are already defined in models/index.js');
    
    console.log('✓ Database synchronization completed successfully!');
    console.log('\nUpdated tables:');
    console.log('- users (authentication)');
    console.log('- customers (with user_id column)');
    console.log('- inventory (with user_id column)');
    console.log('- orders (with user_id column)');
    console.log('- order_items');
    console.log('- employees (with user_id column)');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database synchronization failed:', error);
    process.exit(1);
  }
}

syncDatabase();
