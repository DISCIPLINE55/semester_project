# 🔧 Fashion Forge Troubleshooting Guide

## 🚨 Common Errors & Solutions

### 1. "Fetch Failed" or Network Errors
**Symptoms:** Dashboard shows "fail to fetch", network errors in browser console
**Causes & Solutions:**
```bash
# ✅ SOLUTION 1: Restart Backend Server
cd D:\fashion-forge-suite\backend-setup
node server.js

# ✅ SOLUTION 2: Check Backend Status
curl http://localhost:3000/api/health

# ✅ SOLUTION 3: Restart Both Servers
# Backend:
cd D:\fashion-forge-suite\backend-setup
node server.js

# Frontend (new terminal):
cd D:\fashion-forge-suite
npm run dev
```

### 2. "Access Denied Token" Errors
**Symptoms:** Can't add customers/inventory/employees/orders
**Causes & Solutions:**
```bash
# ✅ SOLUTION: Login Required
# Users must be logged in to access protected features
# Use these test credentials:
Email: demo@fashionforge.com  
Password: newdemo123
```

### 3. Database Connection Errors
**Symptoms:** "SequelizeDatabaseError", "Connection refused"
**Causes & Solutions:**
```bash
# ✅ SOLUTION 1: Restart MySQL Service
# Check if MySQL/XAMPP is running

# ✅ SOLUTION 2: Verify Database Credentials
# Check backend-setup/.env file:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=@Discipline@5588.
DB_NAME=fashiondesign

# ✅ SOLUTION 3: Recreate Database
cd D:\fashion-forge-suite\backend-setup
node init-db.js
```

### 4. Port Conflicts
**Symptoms:** "EADDRINUSE", "Port already in use"
**Causes & Solutions:**
```bash
# ✅ SOLUTION: Kill existing processes
Get-Process -Name "node" | Stop-Process -Force

# Then restart servers:
cd D:\fashion-forge-suite\backend-setup
node server.js
```

### 5. Frontend Won't Load
**Symptoms:** "This site can't be reached", blank page
**Causes & Solutions:**
```bash
# ✅ SOLUTION 1: Check correct port
# Frontend runs on: http://localhost:8080
# NOT http://localhost:5173

# ✅ SOLUTION 2: Restart Frontend
cd D:\fashion-forge-suite  
npm run dev
```

### 6. "Unknown column 'reset_pin'" Errors
**Symptoms:** Database schema errors
**Causes & Solutions:**
```bash
# ✅ SOLUTION: Run migration
cd D:\fashion-forge-suite\backend-setup
node migrate-reset-pin.js
```

### 7. CORS Errors
**Symptoms:** Cross-origin request blocked
**Causes & Solutions:**
```bash
# ✅ SOLUTION: Already configured
# CORS is enabled in server.js
# If still seeing errors, restart backend server
```

## 🆘 Emergency Recovery Steps

### If Nothing Works:
```bash
# 1. Kill all Node processes
Get-Process -Name "node" | Stop-Process -Force

# 2. Restart MySQL/Database service

# 3. Reinitialize database  
cd D:\fashion-forge-suite\backend-setup
node init-db.js
node migrate-reset-pin.js

# 4. Start backend server
node server.js

# 5. In new terminal, start frontend
cd D:\fashion-forge-suite
npm run dev

# 6. Access application
# Frontend: http://localhost:8080
# Login: demo@fashionforge.com / newdemo123
```

## 📊 System Status Check

Run this PowerShell command to check system status:
```powershell
# Quick status check
$backend = try { Invoke-RestMethod "http://localhost:3000/api/health" -TimeoutSec 3 } catch { "FAILED" }
$frontend = try { (Invoke-WebRequest "http://localhost:8080" -TimeoutSec 3).StatusCode } catch { "FAILED" }
Write-Host "Backend: $($backend.message ?? $backend)" 
Write-Host "Frontend: $frontend"
```

## 🔑 Current Working Credentials

- **Email:** `demo@fashionforge.com`
- **Password:** `newdemo123`

## 📍 Current Server URLs

- **Frontend:** `http://localhost:8080`
- **Backend API:** `http://localhost:3000/api`
- **Health Check:** `http://localhost:3000/api/health`

## 💡 Pro Tips

1. **Always check both servers are running** before troubleshooting
2. **Clear browser cache** if seeing old errors
3. **Use incognito/private mode** to test fresh
4. **Check browser console** for detailed error messages
5. **Verify credentials** - wrong password = access denied

---

**Need help?** The system status shows everything is working perfectly as of the last check. If you're still seeing errors, please specify the exact error message you're encountering.
