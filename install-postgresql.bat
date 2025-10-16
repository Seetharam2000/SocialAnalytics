@echo off
echo Installing PostgreSQL for Social Media Analytics Platform...
echo.

REM Check if PostgreSQL is already installed
psql --version >nul 2>&1
if %errorlevel% equ 0 (
    echo PostgreSQL is already installed.
    psql --version
    echo.
    echo Setting up database...
    goto :setup_database
)

echo PostgreSQL is not installed. Installing...
echo.

REM Download PostgreSQL installer
echo Downloading PostgreSQL 15...
if not exist "temp" mkdir temp
cd temp

powershell -Command "Invoke-WebRequest -Uri 'https://get.enterprisedb.com/postgresql/postgresql-15.7-1-windows-x64.exe' -OutFile 'postgresql-installer.exe'"

if not exist "postgresql-installer.exe" (
    echo Error: Failed to download PostgreSQL installer
    echo Please download manually from: https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)

echo.
echo Running PostgreSQL installer...
echo Please follow the installation wizard:
echo - Use default installation directory
echo - Set password for 'postgres' user (remember this password!)
echo - Use default port 5432
echo - Install all components
echo.

postgresql-installer.exe

if %errorlevel% neq 0 (
    echo Error: PostgreSQL installation failed
    pause
    exit /b 1
)

echo.
echo PostgreSQL installed successfully!
echo.

:setup_database
echo Setting up database for Social Media Analytics...
echo.

REM Add PostgreSQL to PATH temporarily
set PATH=%PATH%;C:\Program Files\PostgreSQL\15\bin

REM Create database and user
echo Creating database and user...
psql -U postgres -c "CREATE DATABASE social_analytics;" 2>nul
psql -U postgres -c "CREATE USER social_user WITH PASSWORD 'password';" 2>nul
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE social_analytics TO social_user;" 2>nul

echo.
echo ========================================
echo  PostgreSQL setup completed!
echo ========================================
echo.
echo Database Details:
echo - Host: localhost
echo - Port: 5432
echo - Database: social_analytics
echo - Username: social_user
echo - Password: password
echo.
echo The application will automatically create tables on first run.
echo.

cd ..
rmdir /s /q temp 2>nul

pause
