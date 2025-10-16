@echo off
echo ========================================
echo SocialAnalytics - Local Development
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed.
    echo Please run setup-windows.bat first.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo [ERROR] .env file not found.
    echo Please run setup-windows.bat first.
    pause
    exit /b 1
)

echo [INFO] Starting SocialAnalytics Platform...
echo.

echo Starting Backend Server (Port 5000)...
start "Backend Server" cmd /k "cd server && npm run dev"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend Server (Port 3000)...
start "Frontend Server" cmd /k "cd client && npm start"

echo.
echo ========================================
echo Application Started!
echo ========================================
echo.
echo Services:
echo - Backend API: http://localhost:5000
echo - Frontend App: http://localhost:3000
echo - API Health: http://localhost:5000/api/health
echo.
echo Default Login:
echo - Email: admin@socialanalytics.com
echo - Password: admin123
echo.
echo To stop the servers, close the command windows.
echo.
echo Press any key to exit this window...
pause >nul
