const { Customer, Inventory, User } = require('./models');
require('dotenv').config();

async function addSampleData() {
  try {
    console.log('Adding sample data for testing...');
    
    // Find the demo user
    const user = await User.findOne({ where: { email: 'demo2@fashionforge.com' } });
    if (!user) {
      console.error('Demo user not found! Please login first.');
      return;
    }
    
    console.log(`Found user: ${user.email} (ID: ${user.id})`);
    
    // Add sample customers
    const customers = [
      {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        phone: '(555) 123-4567',
        address: '123 Fashion Ave, Style City, SC 12345',
        user_id: user.id
      },
      {
        name: 'Bob Smith',
        email: 'bob@example.com',
        phone: '(555) 987-6543',
        address: '456 Design Blvd, Trend Town, TT 67890',
        user_id: user.id
      },
      {
        name: 'Carol Williams',
        email: 'carol@example.com',
        phone: '(555) 555-0123',
        address: '789 Couture St, Fashion District, FD 11111',
        user_id: user.id
      }
    ];
    
    for (const customerData of customers) {
      const existing = await Customer.findOne({ 
        where: { 
          email: customerData.email,
          user_id: user.id
        }
      });
      if (!existing) {
        await Customer.create(customerData);
        console.log(`✅ Created customer: ${customerData.name}`);
      } else {
        console.log(`⚠️  Customer already exists: ${customerData.name}`);
      }
    }
    
    // Add sample inventory items for the user
    const inventoryItems = [
      {
        name: 'Silk Fabric - Premium',
        category: 'Fabrics',
        sku: 'SILK-PREM-101',
        quantity: 50,
        price: 25.99,
        cost: 15.00,
        supplier: 'Premium Fabrics Co.',
        size: 'Per Yard',
        color: 'Ivory',
        user_id: user.id
      },
      {
        name: 'Cotton Blend - Organic',
        category: 'Fabrics',
        sku: 'COT-ORG-102',
        quantity: 75,
        price: 12.50,
        cost: 8.00,
        supplier: 'Eco Textiles',
        size: 'Per Yard',
        color: 'Natural',
        user_id: user.id
      },
      {
        name: 'Designer Buttons - Gold',
        category: 'Accessories',
        sku: 'BTN-GOLD-103',
        quantity: 200,
        price: 2.99,
        cost: 1.50,
        supplier: 'Button Boutique',
        size: '15mm',
        color: 'Gold',
        user_id: user.id
      },
      {
        name: 'Zipper - Heavy Duty',
        category: 'Accessories',
        sku: 'ZIP-HD-104',
        quantity: 30,
        price: 4.50,
        cost: 2.25,
        supplier: 'Zipper World',
        size: '12 inch',
        color: 'Black',
        user_id: user.id
      },
      {
        name: 'Thread - Polyester',
        category: 'Sewing Supplies',
        sku: 'THR-POLY-105',
        quantity: 100,
        price: 1.99,
        cost: 0.75,
        supplier: 'Thread Masters',
        size: '1000 yards',
        color: 'White',
        user_id: user.id
      },
      {
        name: 'Lace Trim - Vintage',
        category: 'Trims',
        sku: 'LACE-VIN-106',
        quantity: 25,
        price: 8.99,
        cost: 5.00,
        supplier: 'Vintage Lace Co.',
        size: 'Per Yard',
        color: 'Cream',
        user_id: user.id
      },
      {
        name: 'Velvet Fabric - Luxury',
        category: 'Fabrics',
        sku: 'VEL-LUX-107',
        quantity: 15,
        price: 35.00,
        cost: 22.00,
        supplier: 'Luxury Textiles',
        size: 'Per Yard',
        color: 'Deep Blue',
        user_id: user.id
      },
      {
        name: 'Sequins - Mixed Pack',
        category: 'Accessories',
        sku: 'SEQ-MIX-108',
        quantity: 5,
        price: 15.99,
        cost: 9.00,
        supplier: 'Sparkle Supplies',
        size: 'Pack of 1000',
        color: 'Multi-colored',
        user_id: user.id
      }
    ];
    
    for (const itemData of inventoryItems) {
      const existing = await Inventory.findOne({ 
        where: { 
          sku: itemData.sku, 
          user_id: user.id 
        } 
      });
      if (!existing) {
        await Inventory.create(itemData);
        console.log(`✅ Created inventory item: ${itemData.name}`);
      } else {
        console.log(`⚠️  Inventory item already exists: ${itemData.name}`);
      }
    }
    
    console.log('\n🎉 Sample data added successfully!');
    console.log('✅ Added customers for order creation');
    console.log('✅ Added inventory items for the current user');
    console.log('\nYou can now:');
    console.log('- View the inventory page without crashes');
    console.log('- Create orders with available inventory items');
    console.log('- Test all functionality properly');
    
  } catch (error) {
    console.error('❌ Error adding sample data:', error.message);
  }
}

addSampleData();
