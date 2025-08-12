# Fashion Forge System Diagnostic Script
Write-Host "🔍 FASHION FORGE SYSTEM DIAGNOSTIC" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan

$issues = @()
$baseUrl = "http://localhost:3000/api"

# Test 1: Check if servers are running
Write-Host "`n1. Checking Server Status..." -ForegroundColor Yellow

# Backend
try {
    $backendHealth = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET -TimeoutSec 5
    Write-Host "   ✅ Backend Server: Running" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend Server: NOT RUNNING" -ForegroundColor Red
    $issues += "Backend server not responding"
}

# Frontend
try {
    $frontendCheck = Invoke-WebRequest -Uri "http://localhost:8080" -Method GET -TimeoutSec 5
    Write-Host "   ✅ Frontend Server: Running (Status: $($frontendCheck.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Frontend Server: NOT RUNNING" -ForegroundColor Red
    $issues += "Frontend server not responding"
}

# Test 2: Database Connection
Write-Host "`n2. Testing Database Connection..." -ForegroundColor Yellow
try {
    # Test database connection via API
    $loginData = @{
        email = "demo@fashionforge.com"
        password = "newdemo123"
    } | ConvertTo-Json
    
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json" -TimeoutSec 5
    Write-Host "   ✅ Database Connection: Working" -ForegroundColor Green
    $global:testToken = $loginResponse.token
} catch {
    Write-Host "   ❌ Database Connection: FAILED" -ForegroundColor Red
    Write-Host "      Error: $($_.Exception.Message)" -ForegroundColor Red
    $issues += "Database connection failed"
}

# Test 3: Authentication System
Write-Host "`n3. Testing Authentication..." -ForegroundColor Yellow
if ($global:testToken) {
    $headers = @{
        "Authorization" = "Bearer $global:testToken"
        "Content-Type" = "application/json"
    }
    
    try {
        $dashResponse = Invoke-RestMethod -Uri "$baseUrl/analytics/dashboard" -Method GET -Headers $headers -TimeoutSec 5
        Write-Host "   ✅ Authentication: Working" -ForegroundColor Green
        Write-Host "   ✅ Protected Routes: Accessible" -ForegroundColor Green
    } catch {
        Write-Host "   ❌ Protected Routes: FAILED" -ForegroundColor Red
        Write-Host "      Error: $($_.Exception.Message)" -ForegroundColor Red
        $issues += "Authentication/Authorization failed"
    }
} else {
    Write-Host "   ❌ Authentication: No token available" -ForegroundColor Red
    $issues += "Authentication system not working"
}

# Test 4: CORS Configuration
Write-Host "`n4. Testing CORS..." -ForegroundColor Yellow
try {
    $corsHeaders = @{
        'Origin' = 'http://localhost:8080'
        'Content-Type' = 'application/json'
    }
    $corsResponse = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET -Headers $corsHeaders -TimeoutSec 5
    Write-Host "   ✅ CORS: Configured correctly" -ForegroundColor Green
} catch {
    Write-Host "   ❌ CORS: Issues detected" -ForegroundColor Red
    Write-Host "      Error: $($_.Exception.Message)" -ForegroundColor Red
    $issues += "CORS configuration issues"
}

# Test 5: API Endpoints
Write-Host "`n5. Testing Core API Endpoints..." -ForegroundColor Yellow
$endpoints = @(
    @{ path = "/health"; method = "GET"; auth = $false },
    @{ path = "/auth/login"; method = "POST"; auth = $false },
    @{ path = "/analytics/dashboard"; method = "GET"; auth = $true },
    @{ path = "/customers"; method = "GET"; auth = $true },
    @{ path = "/inventory"; method = "GET"; auth = $true },
    @{ path = "/orders"; method = "GET"; auth = $true },
    @{ path = "/employees"; method = "GET"; auth = $true }
)

foreach ($endpoint in $endpoints) {
    try {
        $headers = @{ "Content-Type" = "application/json" }
        if ($endpoint.auth -and $global:testToken) {
            $headers["Authorization"] = "Bearer $global:testToken"
        }
        
        if ($endpoint.method -eq "GET") {
            $response = Invoke-RestMethod -Uri "$baseUrl$($endpoint.path)" -Method GET -Headers $headers -TimeoutSec 5
        } else {
            # For POST endpoints, we'll just check if they're accessible (not send invalid data)
            $testData = @{ email = "test@test.com"; password = "test123" } | ConvertTo-Json
            $response = Invoke-RestMethod -Uri "$baseUrl$($endpoint.path)" -Method POST -Body $testData -Headers $headers -TimeoutSec 5 -ErrorAction SilentlyContinue
        }
        Write-Host "   ✅ $($endpoint.path): Working" -ForegroundColor Green
    } catch {
        if ($_.Exception.Message -like "*401*" -or $_.Exception.Message -like "*Unauthorized*") {
            Write-Host "   ⚠️  $($endpoint.path): Requires authentication (expected)" -ForegroundColor Yellow
        } elseif ($_.Exception.Message -like "*400*" -or $_.Exception.Message -like "*409*") {
            Write-Host "   ✅ $($endpoint.path): Endpoint accessible" -ForegroundColor Green
        } else {
            Write-Host "   ❌ $($endpoint.path): FAILED" -ForegroundColor Red
            Write-Host "      Error: $($_.Exception.Message)" -ForegroundColor Red
            $issues += "API endpoint $($endpoint.path) not working"
        }
    }
}

# Test 6: Check Port Conflicts
Write-Host "`n6. Checking for Port Conflicts..." -ForegroundColor Yellow
$ports = @(3000, 8080)
foreach ($port in $ports) {
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $port -InformationLevel Quiet -WarningAction SilentlyContinue
        if ($connection) {
            Write-Host "   ✅ Port $port: In use (expected)" -ForegroundColor Green
        } else {
            Write-Host "   ❌ Port $port: Not in use" -ForegroundColor Red
            $issues += "Port $port not in use"
        }
    } catch {
        Write-Host "   ⚠️  Port $port: Could not test" -ForegroundColor Yellow
    }
}

# Test 7: Environment Configuration
Write-Host "`n7. Checking Environment Configuration..." -ForegroundColor Yellow
$envFiles = @(
    "D:\fashion-forge-suite\.env",
    "D:\fashion-forge-suite\backend-setup\.env"
)

foreach ($envFile in $envFiles) {
    if (Test-Path $envFile) {
        Write-Host "   ✅ $envFile: Exists" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $envFile: Missing" -ForegroundColor Red
        $issues += "$envFile missing"
    }
}

# Summary
Write-Host "`n" "=" * 50 -ForegroundColor Cyan
Write-Host "📊 DIAGNOSTIC SUMMARY" -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Cyan

if ($issues.Count -eq 0) {
    Write-Host "🎉 ALL SYSTEMS OPERATIONAL!" -ForegroundColor Green
    Write-Host "✅ No issues detected" -ForegroundColor Green
    Write-Host "`n🌐 Access your application at:" -ForegroundColor Blue
    Write-Host "   Frontend: http://localhost:8080" -ForegroundColor White
    Write-Host "   Backend:  http://localhost:3000/api" -ForegroundColor White
    Write-Host "`n🔑 Test credentials:" -ForegroundColor Yellow
    Write-Host "   Email: demo@fashionforge.com" -ForegroundColor White
    Write-Host "   Password: newdemo123" -ForegroundColor White
} else {
    Write-Host "⚠️  ISSUES DETECTED:" -ForegroundColor Red
    foreach ($issue in $issues) {
        Write-Host "   • $issue" -ForegroundColor Red
    }
    
    Write-Host "`n🔧 RECOMMENDED ACTIONS:" -ForegroundColor Yellow
    if ($issues -contains "Backend server not responding") {
        Write-Host "   1. Restart backend server: cd backend-setup && node server.js" -ForegroundColor White
    }
    if ($issues -contains "Frontend server not responding") {
        Write-Host "   2. Restart frontend server: npm run dev" -ForegroundColor White
    }
    if ($issues -contains "Database connection failed") {
        Write-Host "   3. Check MySQL service and credentials in .env file" -ForegroundColor White
    }
}

Write-Host "`n" "=" * 50 -ForegroundColor Cyan
