import javafx.application.Application;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.scene.paint.Color;
import javafx.scene.text.Font;
import javafx.scene.text.FontWeight;
import javafx.stage.Stage;
import javafx.geometry.Pos;

public class SocialAnalytics extends Application {
    @Override
    public void start(Stage stage) {
        // Main container with black background
        VBox root = new VBox(30);
        root.setStyle("-fx-background-color: black; -fx-padding: 50; -fx-alignment: center;");

        // Title
        Label title = new Label("Social Media Analytics Platform");
        title.setFont(Font.font("Arial", FontWeight.BOLD, 36));
        title.setTextFill(Color.WHITE);

        // Subtitle
        Label subtitle = new Label("Built with Java Technologies");
        subtitle.setFont(Font.font("Arial", 18));
        subtitle.setTextFill(Color.GRAY);

        // Features list
        VBox features = new VBox(15);
        features.setAlignment(Pos.CENTER);

        Label f1 = new Label("✓ JavaFX - Modern UI Framework");
        f1.setFont(Font.font("Arial", 16));
        f1.setTextFill(Color.GREEN);

        Label f2 = new Label("✓ PostgreSQL - Database Management");
        f2.setFont(Font.font("Arial", 16));
        f2.setTextFill(Color.GREEN);

        Label f3 = new Label("✓ JGraphT - Social Network Analysis");
        f3.setFont(Font.font("Arial", 16));
        f3.setTextFill(Color.GREEN);

        Label f4 = new Label("✓ Stanford CoreNLP - Sentiment Analysis");
        f4.setFont(Font.font("Arial", 16));
        f4.setTextFill(Color.GREEN);

        Label f5 = new Label("✓ Force-Directed Visualization");
        f5.setFont(Font.font("Arial", 16));
        f5.setTextFill(Color.GREEN);

        features.getChildren().addAll(f1, f2, f3, f4, f5);

        // Login button
        Button loginButton = new Button("Login to Dashboard");
        loginButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 15 40; -fx-background-radius: 8;");
        loginButton.setPrefWidth(300);

        // Add all components
        root.getChildren().addAll(title, subtitle, features, loginButton);

        // Create scene
        Scene scene = new Scene(root, 1000, 800);
        stage.setTitle("Social Media Analytics Platform - Java Application");
        stage.setScene(scene);
        stage.show();
    }

    public static void main(String[] args) {
        launch(args);
    }
}

