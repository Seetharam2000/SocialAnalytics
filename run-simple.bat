@echo off
echo Starting Social Media Analytics Platform...
echo.

REM Set Maven path
set MAVEN_HOME=%USERPROFILE%\maven\apache-maven-3.9.6

REM Create simple JavaFX application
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
echo         VBox root = new VBox(30); >> SimpleApp.java
echo         root.setStyle("-fx-background-color: black; -fx-padding: 50; -fx-alignment: center;"); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label title = new Label("Social Media Analytics Platform"); >> SimpleApp.java
echo         title.setFont(Font.font("Arial", FontWeight.BOLD, 36)); >> SimpleApp.java
echo         title.setTextFill(Color.WHITE); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label subtitle = new Label("Built with Java Technologies"); >> SimpleApp.java
echo         subtitle.setFont(Font.font("Arial", 18)); >> SimpleApp.java
echo         subtitle.setTextFill(Color.GRAY); >> SimpleApp.java
echo. >> SimpleApp.java
echo         VBox features = new VBox(15); >> SimpleApp.java
echo         features.setAlignment(javafx.geometry.Pos.CENTER); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label f1 = new Label("✓ JavaFX - Modern UI Framework"); >> SimpleApp.java
echo         f1.setFont(Font.font("Arial", 16)); >> SimpleApp.java
echo         f1.setTextFill(Color.GREEN); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label f2 = new Label("✓ PostgreSQL - Database Management"); >> SimpleApp.java
echo         f2.setFont(Font.font("Arial", 16)); >> SimpleApp.java
echo         f2.setTextFill(Color.GREEN); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label f3 = new Label("✓ JGraphT - Social Network Analysis"); >> SimpleApp.java
echo         f3.setFont(Font.font("Arial", 16)); >> SimpleApp.java
echo         f3.setTextFill(Color.GREEN); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label f4 = new Label("✓ Stanford CoreNLP - Sentiment Analysis"); >> SimpleApp.java
echo         f4.setFont(Font.font("Arial", 16)); >> SimpleApp.java
echo         f4.setTextFill(Color.GREEN); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Label f5 = new Label("✓ Force-Directed Visualization"); >> SimpleApp.java
echo         f5.setFont(Font.font("Arial", 16)); >> SimpleApp.java
echo         f5.setTextFill(Color.GREEN); >> SimpleApp.java
echo. >> SimpleApp.java
echo         features.getChildren().addAll(f1, f2, f3, f4, f5); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Button loginButton = new Button("Login to Dashboard"); >> SimpleApp.java
echo         loginButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 15 40; -fx-background-radius: 8;"); >> SimpleApp.java
echo         loginButton.setPrefWidth(300); >> SimpleApp.java
echo. >> SimpleApp.java
echo         root.getChildren().addAll(title, subtitle, features, loginButton); >> SimpleApp.java
echo. >> SimpleApp.java
echo         Scene scene = new Scene(root, 1000, 800); >> SimpleApp.java
echo         stage.setTitle("Social Media Analytics Platform - Java Application"); >> SimpleApp.java
echo         stage.setScene(scene); >> SimpleApp.java
echo         stage.show(); >> SimpleApp.java
echo     } >> SimpleApp.java
echo. >> SimpleApp.java
echo     public static void main(String[] args) { >> SimpleApp.java
echo         launch(args); >> SimpleApp.java
echo     } >> SimpleApp.java
echo } >> SimpleApp.java

echo Compiling JavaFX application...
javac --module-path "C:\Program Files\Java\jdk-24\lib" --add-modules javafx.controls,javafx.fxml SimpleApp.java

if %errorlevel% neq 0 (
    echo Error: Could not compile JavaFX application
    echo Please ensure JavaFX is available
    pause
    exit /b 1
)

echo Running Social Media Analytics Platform...
java --module-path "C:\Program Files\Java\jdk-24\lib" --add-modules javafx.controls,javafx.fxml SimpleApp

echo.
echo Application finished.
pause

