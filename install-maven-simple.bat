@echo off
echo Installing Maven (Simple Method)...
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Java is not installed
    pause
    exit /b 1
)

echo Java is installed. Installing Maven to user directory...
echo.

REM Create user maven directory
if not exist "%USERPROFILE%\maven" mkdir "%USERPROFILE%\maven"
cd "%USERPROFILE%\maven"

REM Download Maven
echo Downloading Maven 3.9.6...
powershell -Command "Invoke-WebRequest -Uri 'https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip' -OutFile 'maven.zip'"

if not exist "maven.zip" (
    echo Error: Failed to download Maven
    pause
    exit /b 1
)

echo Extracting Maven...
powershell -Command "Expand-Archive -Path 'maven.zip' -DestinationPath '.' -Force"

REM Rename to maven
if exist "apache-maven-3.9.6" (
    if exist "maven" rmdir /s /q "maven"
    move "apache-maven-3.9.6" "maven"
)

REM Add to user PATH
echo Adding Maven to user PATH...
setx PATH "%PATH%;%USERPROFILE%\maven\bin"

echo.
echo Maven installed to: %USERPROFILE%\maven
echo.
echo Please restart your command prompt and run:
echo   mvn --version
echo   cd "C:\Users\Hp\OneDrive\Desktop\SRM\3rd Sem\AOOP\PBL project app"
echo   mvn clean compile
echo   mvn javafx:run
echo.

cd "C:\Users\Hp\OneDrive\Desktop\SRM\3rd Sem\AOOP\PBL project app"

pause
