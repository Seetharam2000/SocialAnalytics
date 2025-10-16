@echo off
echo ========================================
echo Setting up Environment Variables
echo ========================================
echo.

REM Check if .env file exists
if not exist .env (
    echo Creating .env file...
    copy env.example .env
    echo.
    echo [IMPORTANT] Please update the .env file with your configuration:
    echo - JWT_SECRET: Generate a secure random string
    echo - OPENAI_API_KEY: Your OpenAI API key (optional)
    echo - Social media API keys (optional for testing)
    echo.
    echo Opening .env file for editing...
    notepad .env
    echo.
    echo Press any key after updating the .env file...
    pause >nul
) else (
    echo .env file already exists
)

echo.
echo ========================================
echo Database Setup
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
    echo Example: mongodb+srv://username:password@cluster.mongodb.net/social-analytics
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
echo Environment Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Update .env file with your configuration
echo 2. Run: npm start
echo 3. Access: http://localhost:3000
echo.
echo Press any key to exit...
pause >nul
