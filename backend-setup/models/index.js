const sequelize = require('../config/database');
const User = require('./User');
const Customer = require('./Customer');
const Inventory = require('./Inventory');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Employee = require('./Employee');

// Define associations
// User associations for data isolation
User.hasMany(Customer, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Customer.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Inventory, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Inventory.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Order, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Employee, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Employee.belongsTo(User, { foreignKey: 'user_id' });

// Business logic associations
Order.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
Customer.hasMany(Order, { foreignKey: 'customer_id', as: 'orders' });

Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

OrderItem.belongsTo(Inventory, { foreignKey: 'inventory_id', as: 'inventory_item' });
Inventory.hasMany(OrderItem, { foreignKey: 'inventory_id', as: 'order_items' });

module.exports = {
  sequelize,
  User,
  Customer,
  Inventory,
  Order,
  OrderItem,
  Employee
};