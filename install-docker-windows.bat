@echo off
echo ========================================
echo Docker Installation for Windows
echo ========================================
echo.

echo This script will help you install Docker Desktop on Windows.
echo.

REM Check if Docker is already installed
docker --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Docker is already installed!
    docker --version
    echo.
    echo Checking Docker Compose...
    docker compose version >nul 2>&1
    if %errorlevel% equ 0 (
        echo [OK] Docker Compose is available!
        docker compose version
        echo.
        echo Docker is ready to use!
        echo You can now run: docker-compose up -d
        pause
        exit /b 0
    ) else (
        echo [WARNING] Docker Compose not found, but Docker is installed.
        echo This might be an older version. Please update Docker Desktop.
    )
)

echo.
echo ========================================
echo Docker Desktop Installation Steps
echo ========================================
echo.

echo Step 1: Download Docker Desktop
echo - Go to: https://www.docker.com/products/docker-desktop/
echo - Click "Download for Windows"
echo - The installer will be downloaded
echo.

echo Step 2: System Requirements
echo - Windows 10 64-bit: Pro, Enterprise, or Education (Build 15063 or later)
echo - Windows 11 64-bit: Home or Pro version 21H2 or higher
echo - WSL 2 feature enabled
echo - Virtualization enabled in BIOS
echo.

echo Step 3: Install Docker Desktop
echo - Run the downloaded installer
echo - Follow the installation wizard
echo - Enable "Use WSL 2 instead of Hyper-V" if prompted
echo - Restart your computer when prompted
echo.

echo Step 4: Verify Installation
echo - Start Docker Desktop from Start menu
echo - Wait for Docker to start (whale icon in system tray)
echo - Open Command Prompt and run: docker --version
echo.

echo Step 5: Enable Docker Compose
echo - Docker Compose is included with Docker Desktop
echo - Use: docker compose (new syntax) or docker-compose (legacy)
echo.

echo ========================================
echo Alternative: Manual Installation
echo ========================================
echo.

echo If you prefer manual installation:
echo.
echo 1. Download Docker Desktop:
echo    https://www.docker.com/products/docker-desktop/
echo.
echo 2. Install Docker Desktop:
echo    - Run the installer as Administrator
echo    - Follow the setup wizard
echo    - Enable WSL 2 integration
echo    - Restart your computer
echo.
echo 3. Start Docker Desktop:
echo    - Launch from Start menu
echo    - Wait for Docker to be ready
echo    - Check system tray for Docker icon
echo.
echo 4. Test installation:
echo    docker --version
echo    docker compose version
echo.

echo ========================================
echo Troubleshooting
echo ========================================
echo.

echo Common Issues:
echo.
echo 1. "Docker Desktop failed to start"
echo    - Ensure virtualization is enabled in BIOS
echo    - Enable WSL 2 feature: wsl --install
echo    - Restart computer after enabling features
echo.
echo 2. "WSL 2 installation is incomplete"
echo    - Run: wsl --install
echo    - Restart computer
echo    - Update WSL: wsl --update
echo.
echo 3. "Hyper-V conflicts"
echo    - Use WSL 2 instead of Hyper-V
echo    - Disable Hyper-V if not needed
echo    - Check Windows Features settings
echo.

echo ========================================
echo Next Steps
echo ========================================
echo.

echo After Docker is installed:
echo.
echo 1. Run the setup script:
echo    setup-windows.bat
echo.
echo 2. Or use Docker directly:
echo    docker-compose up -d
echo.
echo 3. Access the application:
echo    - Frontend: http://localhost:3000
echo    - Backend: http://localhost:5000
echo.

echo Press any key to open Docker download page...
pause >nul

REM Open Docker download page
start https://www.docker.com/products/docker-desktop/

echo.
echo Installation guide completed!
echo Please follow the steps above to install Docker Desktop.
echo.
pause
