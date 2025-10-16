package com.socialanalytics.ui;

import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.scene.paint.Color;
import javafx.scene.text.Font;
import javafx.scene.text.FontWeight;
import javafx.stage.Stage;
import com.socialanalytics.database.DatabaseManager;
import com.socialanalytics.utils.LoggerUtil;
import org.slf4j.Logger;
import java.sql.SQLException;

/**
 * Login screen controller with black theme
 */
public class LoginController {
    private static final Logger logger = LoggerUtil.getLogger(LoginController.class);
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene loginScene;

    public LoginController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createLoginScene();
    }

    private void createLoginScene() {
        // Main container with black background
        VBox mainContainer = new VBox(20);
        mainContainer.setAlignment(Pos.CENTER);
        mainContainer.setPadding(new Insets(40));
        mainContainer.setStyle("-fx-background-color: #000000;");

        // Title
        Label titleLabel = new Label("SocialAnalytics");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 32));
        titleLabel.setTextFill(Color.WHITE);

        // Subtitle
        Label subtitleLabel = new Label("Sign in to your account");
        subtitleLabel.setFont(Font.font("Arial", 18));
        subtitleLabel.setTextFill(Color.WHITE);

        // Login form
        VBox formContainer = new VBox(15);
        formContainer.setAlignment(Pos.CENTER);
        formContainer.setMaxWidth(400);

        // Email field
        Label emailLabel = new Label("Email address");
        emailLabel.setFont(Font.font("Arial", 14));
        emailLabel.setTextFill(Color.WHITE);

        TextField emailField = new TextField();
        emailField.setPromptText("Enter your email");
        emailField.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333; -fx-border-radius: 5; -fx-padding: 10;");
        emailField.setPrefHeight(40);

        // Password field
        Label passwordLabel = new Label("Password");
        passwordLabel.setFont(Font.font("Arial", 14));
        passwordLabel.setTextFill(Color.WHITE);

        PasswordField passwordField = new PasswordField();
        passwordField.setPromptText("Enter your password");
        passwordField.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333; -fx-border-radius: 5; -fx-padding: 10;");
        passwordField.setPrefHeight(40);

        // Remember me checkbox
        CheckBox rememberMeCheckbox = new CheckBox("Remember me");
        rememberMeCheckbox.setTextFill(Color.WHITE);
        rememberMeCheckbox.setStyle("-fx-text-fill: white;");

        // Forgot password link
        Hyperlink forgotPasswordLink = new Hyperlink("Forgot your password?");
        forgotPasswordLink.setTextFill(Color.CYAN);
        forgotPasswordLink.setVisited(true);

        // Sign in button
        Button signInButton = new Button("Sign in");
        signInButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 12 30; -fx-background-radius: 5;");
        signInButton.setPrefWidth(200);
        signInButton.setPrefHeight(40);

        // Register link
        HBox registerContainer = new HBox(5);
        registerContainer.setAlignment(Pos.CENTER);
        Label registerLabel = new Label("Don't have an account?");
        registerLabel.setTextFill(Color.GRAY);
        Hyperlink registerLink = new Hyperlink("Create one");
        registerLink.setTextFill(Color.CYAN);
        registerLink.setVisited(true);
        registerContainer.getChildren().addAll(registerLabel, registerLink);

        // Social login buttons
        HBox socialContainer = new HBox(10);
        socialContainer.setAlignment(Pos.CENTER);

        Button googleButton = new Button("Google");
        googleButton.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333; -fx-padding: 10 20; -fx-background-radius: 5;");
        googleButton.setPrefWidth(120);

        Button twitterButton = new Button("Twitter");
        twitterButton.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333; -fx-padding: 10 20; -fx-background-radius: 5;");
        twitterButton.setPrefWidth(120);

        socialContainer.getChildren().addAll(googleButton, twitterButton);

        // Add all components to form
        formContainer.getChildren().addAll(
            emailLabel, emailField,
            passwordLabel, passwordField,
            rememberMeCheckbox,
            forgotPasswordLink,
            signInButton,
            registerContainer,
            socialContainer
        );

        // Add to main container
        mainContainer.getChildren().addAll(titleLabel, subtitleLabel, formContainer);

        // Event handlers
        signInButton.setOnAction(e -> handleLogin(emailField.getText(), passwordField.getText()));
        registerLink.setOnAction(e -> showRegisterDialog());
        forgotPasswordLink.setOnAction(e -> showForgotPasswordDialog());

        // Enter key handling
        emailField.setOnAction(e -> passwordField.requestFocus());
        passwordField.setOnAction(e -> handleLogin(emailField.getText(), passwordField.getText()));

        loginScene = new Scene(mainContainer, 1200, 800);
    }

    private void handleLogin(String email, String password) {
        if (email.isEmpty() || password.isEmpty()) {
            showAlert("Error", "Please enter both email and password", Alert.AlertType.ERROR);
            return;
        }

        try {
            if (databaseManager.authenticateUser(email, password)) {
                logger.info("User logged in successfully: {}", email);
                showMainDashboard();
            } else {
                showAlert("Login Failed", "Invalid email or password", Alert.AlertType.ERROR);
            }
        } catch (SQLException e) {
            logger.error("Database error during login", e);
            showAlert("Database Error", "Unable to connect to database", Alert.AlertType.ERROR);
        }
    }

    private void showRegisterDialog() {
        Dialog<String> dialog = new Dialog<>();
        dialog.setTitle("Create Account");
        dialog.setHeaderText("Register for SocialAnalytics");

        // Create form
        GridPane grid = new GridPane();
        grid.setHgap(10);
        grid.setVgap(10);
        grid.setPadding(new Insets(20));

        TextField usernameField = new TextField();
        usernameField.setPromptText("Username");
        TextField emailField = new TextField();
        emailField.setPromptText("Email");
        PasswordField passwordField = new PasswordField();
        passwordField.setPromptText("Password");

        grid.add(new Label("Username:"), 0, 0);
        grid.add(usernameField, 1, 0);
        grid.add(new Label("Email:"), 0, 1);
        grid.add(emailField, 1, 1);
        grid.add(new Label("Password:"), 0, 2);
        grid.add(passwordField, 1, 2);

        dialog.getDialogPane().setContent(grid);
        dialog.getDialogPane().getButtonTypes().addAll(ButtonType.OK, ButtonType.CANCEL);

        dialog.setResultConverter(dialogButton -> {
            if (dialogButton == ButtonType.OK) {
                try {
                    if (databaseManager.createUser(usernameField.getText(), emailField.getText(), passwordField.getText())) {
                        showAlert("Success", "Account created successfully!", Alert.AlertType.INFORMATION);
                        return "success";
                    } else {
                        showAlert("Error", "Failed to create account", Alert.AlertType.ERROR);
                    }
                } catch (SQLException e) {
                    logger.error("Database error during registration", e);
                    showAlert("Database Error", "Unable to create account", Alert.AlertType.ERROR);
                }
            }
            return null;
        });

        dialog.showAndWait();
    }

    private void showForgotPasswordDialog() {
        TextInputDialog dialog = new TextInputDialog();
        dialog.setTitle("Reset Password");
        dialog.setHeaderText("Enter your email address");
        dialog.setContentText("Email:");

        dialog.showAndWait().ifPresent(email -> {
            showAlert("Password Reset", "Password reset instructions sent to " + email, Alert.AlertType.INFORMATION);
        });
    }

    private void showMainDashboard() {
        DashboardController dashboardController = new DashboardController(primaryStage, databaseManager);
        primaryStage.setScene(dashboardController.getScene());
        primaryStage.setTitle("Social Media Analytics - Dashboard");
    }

    private void showAlert(String title, String message, Alert.AlertType type) {
        Alert alert = new Alert(type);
        alert.setTitle(title);
        alert.setHeaderText(null);
        alert.setContentText(message);
        alert.showAndWait();
    }

    public Scene getScene() {
        return loginScene;
    }
}
