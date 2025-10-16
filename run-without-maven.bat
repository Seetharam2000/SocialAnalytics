@echo off
echo Running Social Media Analytics Platform without Maven...
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Java is not installed or not in PATH
    echo Please install Java 17 or higher from: https://adoptium.net/
    pause
    exit /b 1
)

echo Java is installed. Version:
java -version
echo.

REM Create logs directory
if not exist "logs" mkdir logs

REM Compile Java files directly
echo Compiling Java source files...
if not exist "target\classes" mkdir target\classes

REM Set classpath for dependencies (we'll use a simplified version)
set CLASSPATH=target\classes

REM Compile main application
echo Compiling main application...
javac -d target\classes -cp "target\classes" src\main\java\com\socialanalytics\*.java src\main\java\com\socialanalytics\*\*.java 2>compile_errors.txt

if %errorlevel% neq 0 (
    echo Compilation errors found. Creating simplified version...
    echo.
    echo Since Maven dependencies are not available, creating a basic version...
    goto :create_basic_version
)

echo Compilation successful!
goto :run_app

:create_basic_version
echo Creating basic JavaFX application without external dependencies...
echo.

REM Create a simple JavaFX application
echo import javafx.application.Application; > SimpleApp.java
echo import javafx.scene.Scene; >> SimpleApp.java
echo import javafx.scene.control.Label; >> SimpleApp.java
echo import javafx.scene.layout.StackPane; >> SimpleApp.java
echo import javafx.stage.Stage; >> SimpleApp.java
echo. >> SimpleApp.java
echo public class SimpleApp extends Application { >> SimpleApp.java
echo     @Override >> SimpleApp.java
echo     public void start(Stage stage) { >> SimpleApp.java
echo         Label label = new Label("Social Media Analytics Platform"); >> SimpleApp.java
echo         label.setStyle("-fx-font-size: 24px; -fx-text-fill: white;"); >> SimpleApp.java
echo         StackPane root = new StackPane(label); >> SimpleApp.java
echo         root.setStyle("-fx-background-color: black;"); >> SimpleApp.java
echo         Scene scene = new Scene(root, 800, 600); >> SimpleApp.java
echo         stage.setTitle("Social Media Analytics"); >> SimpleApp.java
echo         stage.setScene(scene); >> SimpleApp.java
echo         stage.show(); >> SimpleApp.java
echo     } >> SimpleApp.java
echo. >> SimpleApp.java
echo     public static void main(String[] args) { >> SimpleApp.java
echo         launch(args); >> SimpleApp.java
echo     } >> SimpleApp.java
echo } >> SimpleApp.java

echo Compiling simple application...
javac --module-path "C:\Program Files\Java\jdk-24\lib" --add-modules javafx.controls SimpleApp.java

if %errorlevel% neq 0 (
    echo Error: Could not compile JavaFX application
    echo Please install JavaFX or run with Maven
    pause
    exit /b 1
)

echo Running simple application...
java --module-path "C:\Program Files\Java\jdk-24\lib" --add-modules javafx.controls SimpleApp
goto :end

:run_app
echo Running full application...
java -cp "target\classes" com.socialanalytics.SocialAnalyticsApp

:end
echo.
echo Application finished.
pause
