@echo off
echo Starting Social Media Analytics Platform...
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Java is not installed or not in PATH
    echo Please install Java 17 or higher
    pause
    exit /b 1
)

REM Check if Maven is installed
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Maven is not installed or not in PATH
    echo Please install Maven 3.6 or higher
    pause
    exit /b 1
)

echo Building application...
mvn clean compile

if %errorlevel% neq 0 (
    echo Error: Build failed
    pause
    exit /b 1
)

echo Starting application...
echo.
echo ========================================
echo  Social Media Analytics Platform
echo ========================================
echo.
echo Make sure PostgreSQL is running on localhost:5432
echo Database: social_analytics
echo.
echo Press Ctrl+C to stop the application
echo.

mvn javafx:run

pause
