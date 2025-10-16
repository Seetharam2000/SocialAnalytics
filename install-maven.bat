@echo off
echo Installing Maven for Social Media Analytics Platform...
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Java is not installed or not in PATH
    echo Please install Java 17 or higher from: https://adoptium.net/
    pause
    exit /b 1
)

echo Java is installed. Checking version...
java -version

echo.
echo Downloading Maven...
echo.

REM Create temp directory
if not exist "temp" mkdir temp
cd temp

REM Download Maven 3.9.6
echo Downloading Maven 3.9.6...
powershell -Command "Invoke-WebRequest -Uri 'https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip' -OutFile 'maven.zip'"

if not exist "maven.zip" (
    echo Error: Failed to download Maven
    pause
    exit /b 1
)

echo Extracting Maven...
powershell -Command "Expand-Archive -Path 'maven.zip' -DestinationPath '.' -Force"

REM Move Maven to C:\maven
if exist "C:\maven" rmdir /s /q "C:\maven"
move "apache-maven-3.9.6" "C:\maven"

REM Add Maven to PATH
echo Adding Maven to PATH...
setx PATH "%PATH%;C:\maven\bin" /M

echo.
echo Maven installed successfully!
echo Location: C:\maven
echo.
echo Please restart your command prompt or PowerShell for PATH changes to take effect.
echo.
echo After restarting, you can run:
echo   mvn --version
echo   run.bat
echo.

cd ..
rmdir /s /q temp

pause
