# Fashion Forge Backend Setup Guide

## 🚀 Quick Setup (5 minutes)

### 1. Install MySQL
- Download from [mysql.com](https://dev.mysql.com/downloads/mysql/)
- Set root password: `@Discipline@5588.`
- Install MySQL Workbench (optional but helpful)

### 2. Create Database
```sql
-- Run this in MySQL Workbench or command line
CREATE DATABASE fashiondesign;
```

### 3. Setup Backend
```bash
# Copy the backend-setup folder to your laptop
# Navigate to the folder
cd fashion-forge-api

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start the server
npm run dev
```

### 4. Test Connection
Open browser: `http://localhost:3000/api/health`
Should see: `{"message":"Fashion Forge API is running!"}`

## 📁 Project Structure
```
fashion-forge-api/
├── config/
│   └── database.js          # Sequelize configuration
├── models/
│   ├── index.js            # Model associations
│   ├── User.js             # User model
│   ├── Customer.js         # Customer model
│   ├── Inventory.js        # Inventory model
│   ├── Order.js            # Order model
│   ├── OrderItem.js        # Order items model
│   └── Employee.js         # Employee model
├── routes/
│   ├── auth.js             # Login/register endpoints
│   └── customers.js        # Customer CRUD endpoints
├── server.js               # Main server file
├── package.json            # Dependencies
└── .env                    # Environment variables
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Customers
- `GET /api/customers` - Get all customers (paginated)
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

## 🛠️ Adding More Endpoints

1. Copy `routes/customers.js` and rename for your entity
2. Update the model import and route logic
3. Add the route to `server.js`

Example for inventory:
```javascript
// In server.js
const inventoryRoutes = require('./routes/inventory');
app.use('/api/inventory', inventoryRoutes);
```

## 🐛 Troubleshooting

**MySQL Connection Error?**
- Check if MySQL is running
- Verify credentials in `.env`
- Make sure database `fashiondesign` exists

**Port 3000 Busy?**
- Change PORT in `.env` file
- Update frontend config: `src/config/database.ts`

**CORS Errors?**
- Make sure backend is running on localhost:3000
- Check frontend is making requests to correct URL

## 🎯 Next Steps

1. Run the SQL schema file to create tables
2. Add remaining routes (inventory, orders, employees)
3. Test with your Fashion Forge frontend
4. Add authentication middleware
5. Deploy when ready!

## 💡 Pro Tips

- Use `npm run dev` for development (auto-restarts)
- Check console for SQL queries when debugging
- Use MySQL Workbench to view data
- Test endpoints with Postman or browser

Your Fashion Forge backend is ready! 🎉