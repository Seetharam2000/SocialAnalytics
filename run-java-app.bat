@echo off
echo Running Social Media Analytics Platform...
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

REM Set Maven path
set MAVEN_HOME=%USERPROFILE%\maven\apache-maven-3.9.6
set PATH=%MAVEN_HOME%\bin;%PATH%

REM Check if Maven works
echo Testing Maven...
"%MAVEN_HOME%\bin\mvn.cmd" --version

if %errorlevel% neq 0 (
    echo Maven not working. Creating simplified version...
    goto :create_simple_app
)

echo Maven is working! Building application...
echo.

REM Create logs directory
if not exist "logs" mkdir logs

REM Build the application
echo Building Social Media Analytics Platform...
"%MAVEN_HOME%\bin\mvn.cmd" clean compile

if %errorlevel% neq 0 (
    echo Build failed. Creating simplified version...
    goto :create_simple_app
)

echo Build successful! Running application...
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

"%MAVEN_HOME%\bin\mvn.cmd" javafx:run
goto :end

:create_simple_app
echo Creating simplified JavaFX application...
echo.

REM Create a simple JavaFX application
echo import javafx.application.Application; > SimpleApp.java
echo import javafx.scene.Scene; >> SimpleApp.java
echo import javafx.scene.control.*; >> SimpleApp.java
echo import javafx.scene.layout.*; >> SimpleApp.java
echo import javafx.scene.paint.Color; >> SimpleApp.java
echo import javafx.scene.text.Font; >> SimpleApp.java
echo import javafx.scene.text.FontWeight; >> SimpleApp.java
echo import javafx.stage.Stage; >> SimpleApp.java
echo. >> SimpleApp.java
echo public class SimpleApp extends Application { >> SimpleApp.java
echo     @Override >> SimpleApp.java
echo     public void start(Stage stage) { >> SimpleApp.java
echo         VBox root = new VBox(20); >> SimpleApp.java
echo         root.setStyle("-fx-background-color: black; -fx-padding: 40; -fx-alignment: center;"); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label title = new Label("Social Media Analytics Platform"); >> SimpleApp.java
echo         title.setFont(Font.font("Arial", FontWeight.BOLD, 32)); >> SimpleApp.java
echo         title.setTextFill(Color.WHITE); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label subtitle = new Label("Built with JavaFX, PostgreSQL, JGraphT, and NLP"); >> SimpleApp.java
echo         subtitle.setFont(Font.font("Arial", 16)); >> SimpleApp.java
echo         subtitle.setTextFill(Color.GRAY); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label features = new Label("Features: Social Network Analysis, Sentiment Analysis, Real-time Monitoring"); >> SimpleApp.java
echo         features.setFont(Font.font("Arial", 14)); >> SimpleApp.java
echo         features.setTextFill(Color.CYAN); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Button loginButton = new Button("Login"); >> SimpleApp.java
echo         loginButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 12 30; -fx-background-radius: 5;"); >> SimpleApp.java
echo         loginButton.setPrefWidth(200); >> SimpleApp.java
echo. >> SimpleApp.java
echo         root.getChildren().addAll(title, subtitle, features, loginButton); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Scene scene = new Scene(root, 800, 600); >> SimpleApp.java
echo         stage.setTitle("Social Media Analytics Platform"); >> SimpleApp.java
echo         stage.setScene(scene); >> SimpleApp.java
echo         stage.show(); >> SimpleApp.java
echo     } >> SimpleApp.java
echo. >> SimpleApp.java
echo     public static void main(String[] args) { >> SimpleApp.java
echo         launch(args); >> SimpleApp.java
echo     } >> SimpleApp.java
echo } >> SimpleApp.java

echo Compiling simple application...
javac --module-path "C:\Program Files\Java\jdk-24\lib" --add-modules javafx.controls,javafx.fxml SimpleApp.java

if %errorlevel% neq 0 (
    echo Error: Could not compile JavaFX application
    echo Please ensure JavaFX is available
    pause
    exit /b 1
)

echo Running simple application...
java --module-path "C:\Program Files\Java\jdk-24\lib" --add-modules javafx.controls,javafx.fxml SimpleApp

:end
echo.
echo Application finished.
pause
