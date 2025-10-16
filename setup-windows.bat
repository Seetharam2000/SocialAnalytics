@echo off
echo ========================================
echo SocialAnalytics Platform Setup (Windows)
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed.
    echo Please download and install Node.js from: https://nodejs.org/
    echo Make sure to install the LTS version.
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version

REM Check if npm is available
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not available.
    pause
    exit /b 1
)

echo [OK] npm is available
npm --version

echo.
echo ========================================
echo Installing Dependencies
echo ========================================

REM Install root dependencies
echo Installing root dependencies...
call npm install

REM Install server dependencies
echo Installing server dependencies...
cd server
call npm install
cd ..

REM Install client dependencies
echo Installing client dependencies...
cd client
call npm install
cd ..

echo.
echo ========================================
echo Environment Setup
echo ========================================

REM Check if .env file exists
if not exist .env (
    echo Creating .env file from template...
    copy env.example .env
    echo.
    echo [IMPORTANT] Please update the .env file with your configuration:
    echo - JWT_SECRET: Generate a secure random string
    echo - OPENAI_API_KEY: Your OpenAI API key
    echo - Social media API keys (optional for testing)
    echo.
    echo Opening .env file for editing...
    notepad .env
    echo.
    echo Press any key after updating the .env file...
    pause >nul
)

echo.
echo ========================================
echo Database Setup (Local Development)
echo ========================================

echo.
echo For local development, you have two options:
echo.
echo Option 1: Use MongoDB Atlas (Cloud) - Recommended
echo - Sign up at https://www.mongodb.com/atlas
echo - Create a free cluster
echo - Get your connection string
echo - Update MONGODB_URI in .env file
echo.
echo Option 2: Install MongoDB locally
echo - Download from https://www.mongodb.com/try/download/community
echo - Install MongoDB Community Server
echo - Start MongoDB service
echo - Use mongodb://localhost:27017/social-analytics in .env
echo.

set /p choice="Choose option (1 or 2): "
if "%choice%"=="1" (
    echo.
    echo [INFO] Using MongoDB Atlas (Cloud)
    echo Please update MONGODB_URI in .env file with your Atlas connection string
) else if "%choice%"=="2" (
    echo.
    echo [INFO] Using local MongoDB
    echo Please ensure MongoDB is installed and running
    echo Default connection: mongodb://localhost:27017/social-analytics
) else (
    echo [WARNING] Invalid choice. Please update .env file manually.
)

echo.
echo ========================================
echo Starting Development Servers
echo ========================================

echo.
echo Starting the application...
echo Backend will run on: http://localhost:5000
echo Frontend will run on: http://localhost:3000
echo.

REM Start both servers concurrently
start "Backend Server" cmd /k "cd server && npm run dev"
timeout /t 3 /nobreak >nul
start "Frontend Server" cmd /k "cd client && npm start"

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo The application is starting up...
echo.
echo Access URLs:
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:5000
echo - API Health: http://localhost:5000/api/health
echo.
echo Default Admin Credentials:
echo - Email: admin@socialanalytics.com
echo - Password: admin123
echo.
echo To stop the servers, close the command windows or press Ctrl+C
echo.
echo Press any key to exit...
pause >nul
