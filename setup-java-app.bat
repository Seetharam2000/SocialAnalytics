@echo off
echo Setting up Social Media Analytics Platform...
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Java is not installed or not in PATH
    echo Please install Java 17 or higher from: https://adoptium.net/
    echo.
    echo After installing Java, run this script again.
    pause
    exit /b 1
)

echo Java is installed. Version:
java -version
echo.

REM Check if Maven is installed
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Maven is not installed. Installing Maven...
    call install-maven.bat
    if %errorlevel% neq 0 (
        echo Error: Failed to install Maven
        pause
        exit /b 1
    )
    echo.
    echo Please restart your command prompt and run this script again.
    pause
    exit /b 0
)

echo Maven is installed. Version:
mvn -version
echo.

REM Create logs directory
if not exist "logs" mkdir logs

REM Download Stanford CoreNLP models if not present
echo Checking for Stanford CoreNLP models...
if not exist "%USERPROFILE%\.m2\repository\edu\stanford\nlp\stanford-corenlp\4.5.4" (
    echo Downloading Stanford CoreNLP models (this may take a while)...
    mvn dependency:copy -Dartifact=edu.stanford.nlp:stanford-corenlp:4.5.4:jar:models
)

REM Build the application
echo Building Social Media Analytics Platform...
mvn clean compile

if %errorlevel% neq 0 (
    echo Error: Build failed
    echo.
    echo Common issues:
    echo 1. Make sure you have internet connection for downloading dependencies
    echo 2. Check if Java 17+ is installed
    echo 3. Try running as administrator
    pause
    exit /b 1
)

echo.
echo ========================================
echo  Setup completed successfully!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure PostgreSQL is running on localhost:5432
echo 2. Create database 'social_analytics'
echo 3. Run 'run.bat' to start the application
echo.
echo Database setup commands:
echo   CREATE DATABASE social_analytics;
echo   CREATE USER social_user WITH PASSWORD 'password';
echo   GRANT ALL PRIVILEGES ON DATABASE social_analytics TO social_user;
echo.

pause
