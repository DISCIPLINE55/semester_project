const mysql = require('mysql2/promise');
require('dotenv').config();

async function addResetPinColumns() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('Connected to MySQL database.');

    // Check if columns already exist
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME IN ('reset_pin', 'reset_pin_expires')
    `, [process.env.DB_NAME]);

    if (columns.length === 0) {
      // Add reset_pin and reset_pin_expires columns
      await connection.execute(`
        ALTER TABLE users 
        ADD COLUMN reset_pin VARCHAR(6) NULL,
        ADD COLUMN reset_pin_expires TIMESTAMP NULL
      `);
      console.log('✅ Successfully added reset_pin and reset_pin_expires columns to users table.');
    } else {
      console.log('⚠️  Reset PIN columns already exist.');
    }

  } catch (error) {
    console.error('❌ Error adding reset PIN columns:', error.message);
  } finally {
    await connection.end();
  }
}

addResetPinColumns();
