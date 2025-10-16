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

/**
 * Settings controller
 */
public class SettingsController {
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene settingsScene;

    public SettingsController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createSettingsScene();
    }

    private void createSettingsScene() {
        BorderPane mainContainer = new BorderPane();
        mainContainer.setStyle("-fx-background-color: #000000;");

        // Top bar
        HBox topBar = createTopBar();
        mainContainer.setTop(topBar);

        // Left sidebar
        VBox sidebar = createSidebar();
        mainContainer.setLeft(sidebar);

        // Center content
        ScrollPane contentArea = createContentArea();
        mainContainer.setCenter(contentArea);

        settingsScene = new Scene(mainContainer, 1200, 800);
    }

    private HBox createTopBar() {
        HBox topBar = new HBox(20);
        topBar.setAlignment(Pos.CENTER_LEFT);
        topBar.setPadding(new Insets(15, 30, 15, 30));
        topBar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 0 1 0;");

        Label titleLabel = new Label("Settings");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        titleLabel.setTextFill(Color.WHITE);

        Button saveButton = new Button("💾 Save Changes");
        saveButton.setStyle("-fx-background-color: #00cc00; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 10 20; -fx-background-radius: 5;");

        topBar.getChildren().addAll(titleLabel, saveButton);
        HBox.setHgrow(titleLabel, Priority.ALWAYS);

        return topBar;
    }

    private VBox createSidebar() {
        VBox sidebar = new VBox(10);
        sidebar.setPadding(new Insets(20));
        sidebar.setPrefWidth(250);
        sidebar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 1 0 0;");

        Button dashboardButton = createNavButton("📊 Dashboard", false);
        Button campaignsButton = createNavButton("📢 Campaigns", false);
        Button analyticsButton = createNavButton("📈 Analytics", false);
        Button realTimeButton = createNavButton("⚡ Real-time", false);
        Button crisisButton = createNavButton("🚨 Crisis Management", false);
        Button teamButton = createNavButton("👥 Team", false);
        Button settingsButton = createNavButton("⚙️ Settings", true);

        // Navigation handlers
        dashboardButton.setOnAction(e -> {
            DashboardController dashboardController = new DashboardController(primaryStage, databaseManager);
            primaryStage.setScene(dashboardController.getScene());
        });
        campaignsButton.setOnAction(e -> {
            CampaignsController campaignsController = new CampaignsController(primaryStage, databaseManager);
            primaryStage.setScene(campaignsController.getScene());
        });
        analyticsButton.setOnAction(e -> {
            AnalyticsController analyticsController = new AnalyticsController(primaryStage, databaseManager);
            primaryStage.setScene(analyticsController.getScene());
        });
        realTimeButton.setOnAction(e -> {
            RealTimeController realTimeController = new RealTimeController(primaryStage, databaseManager);
            primaryStage.setScene(realTimeController.getScene());
        });
        crisisButton.setOnAction(e -> {
            CrisisController crisisController = new CrisisController(primaryStage, databaseManager);
            primaryStage.setScene(crisisController.getScene());
        });
        teamButton.setOnAction(e -> {
            TeamController teamController = new TeamController(primaryStage, databaseManager);
            primaryStage.setScene(teamController.getScene());
        });

        sidebar.getChildren().addAll(dashboardButton, campaignsButton, analyticsButton, 
                                   realTimeButton, crisisButton, teamButton, settingsButton);

        return sidebar;
    }

    private Button createNavButton(String text, boolean isActive) {
        Button button = new Button(text);
        button.setAlignment(Pos.CENTER_LEFT);
        button.setPrefWidth(210);
        button.setPrefHeight(40);
        
        if (isActive) {
            button.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-font-weight: bold; -fx-background-radius: 5;");
        } else {
            button.setStyle("-fx-background-color: transparent; -fx-text-fill: #cccccc; -fx-background-radius: 5;");
            button.setOnMouseEntered(e -> button.setStyle("-fx-background-color: #333333; -fx-text-fill: white; -fx-background-radius: 5;"));
            button.setOnMouseExited(e -> button.setStyle("-fx-background-color: transparent; -fx-text-fill: #cccccc; -fx-background-radius: 5;"));
        }
        
        return button;
    }

    private ScrollPane createContentArea() {
        VBox content = new VBox(20);
        content.setPadding(new Insets(30));
        content.setStyle("-fx-background-color: #000000;");

        // Settings sections
        VBox profileSection = createProfileSection();
        VBox notificationSection = createNotificationSection();
        VBox securitySection = createSecuritySection();
        VBox integrationSection = createIntegrationSection();

        content.getChildren().addAll(profileSection, notificationSection, securitySection, integrationSection);

        ScrollPane scrollPane = new ScrollPane(content);
        scrollPane.setStyle("-fx-background-color: #000000; -fx-border-color: transparent;");
        scrollPane.setFitToWidth(true);
        scrollPane.setFitToHeight(true);

        return scrollPane;
    }

    private VBox createProfileSection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("👤 Profile Settings");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 18));
        sectionTitle.setTextFill(Color.WHITE);

        VBox profileForm = new VBox(15);
        profileForm.setPadding(new Insets(20));
        profileForm.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        // Name field
        HBox nameContainer = new HBox(10);
        nameContainer.setAlignment(Pos.CENTER_LEFT);
        Label nameLabel = new Label("Full Name:");
        nameLabel.setPrefWidth(120);
        nameLabel.setTextFill(Color.WHITE);
        TextField nameField = new TextField("John Smith");
        nameField.setStyle("-fx-background-color: #2a2a2a; -fx-text-fill: white; -fx-border-color: #444444; -fx-border-radius: 5; -fx-padding: 8;");
        nameContainer.getChildren().addAll(nameLabel, nameField);

        // Email field
        HBox emailContainer = new HBox(10);
        emailContainer.setAlignment(Pos.CENTER_LEFT);
        Label emailLabel = new Label("Email:");
        emailLabel.setPrefWidth(120);
        emailLabel.setTextFill(Color.WHITE);
        TextField emailField = new TextField("john@company.com");
        emailField.setStyle("-fx-background-color: #2a2a2a; -fx-text-fill: white; -fx-border-color: #444444; -fx-border-radius: 5; -fx-padding: 8;");
        emailContainer.getChildren().addAll(emailLabel, emailField);

        // Role field
        HBox roleContainer = new HBox(10);
        roleContainer.setAlignment(Pos.CENTER_LEFT);
        Label roleLabel = new Label("Role:");
        roleLabel.setPrefWidth(120);
        roleLabel.setTextFill(Color.WHITE);
        ComboBox<String> roleCombo = new ComboBox<>();
        roleCombo.getItems().addAll("Admin", "Manager", "Analyst", "Content Creator");
        roleCombo.setValue("Admin");
        roleCombo.setStyle("-fx-background-color: #2a2a2a; -fx-text-fill: white; -fx-border-color: #444444;");
        roleContainer.getChildren().addAll(roleLabel, roleCombo);

        profileForm.getChildren().addAll(nameContainer, emailContainer, roleContainer);
        section.getChildren().addAll(sectionTitle, profileForm);

        return section;
    }

    private VBox createNotificationSection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("🔔 Notification Settings");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 18));
        sectionTitle.setTextFill(Color.WHITE);

        VBox notificationForm = new VBox(15);
        notificationForm.setPadding(new Insets(20));
        notificationForm.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        // Email notifications
        HBox emailNotifContainer = new HBox(10);
        emailNotifContainer.setAlignment(Pos.CENTER_LEFT);
        CheckBox emailNotifCheck = new CheckBox("Email Notifications");
        emailNotifCheck.setSelected(true);
        emailNotifCheck.setTextFill(Color.WHITE);
        emailNotifContainer.getChildren().add(emailNotifCheck);

        // Push notifications
        HBox pushNotifContainer = new HBox(10);
        pushNotifContainer.setAlignment(Pos.CENTER_LEFT);
        CheckBox pushNotifCheck = new CheckBox("Push Notifications");
        pushNotifCheck.setSelected(true);
        pushNotifCheck.setTextFill(Color.WHITE);
        pushNotifContainer.getChildren().add(pushNotifCheck);

        // Crisis alerts
        HBox crisisAlertContainer = new HBox(10);
        crisisAlertContainer.setAlignment(Pos.CENTER_LEFT);
        CheckBox crisisAlertCheck = new CheckBox("Crisis Alerts");
        crisisAlertCheck.setSelected(true);
        crisisAlertCheck.setTextFill(Color.WHITE);
        crisisAlertContainer.getChildren().add(crisisAlertCheck);

        // Weekly reports
        HBox weeklyReportContainer = new HBox(10);
        weeklyReportContainer.setAlignment(Pos.CENTER_LEFT);
        CheckBox weeklyReportCheck = new CheckBox("Weekly Reports");
        weeklyReportCheck.setSelected(false);
        weeklyReportCheck.setTextFill(Color.WHITE);
        weeklyReportContainer.getChildren().add(weeklyReportCheck);

        notificationForm.getChildren().addAll(emailNotifContainer, pushNotifContainer, crisisAlertContainer, weeklyReportContainer);
        section.getChildren().addAll(sectionTitle, notificationForm);

        return section;
    }

    private VBox createSecuritySection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("🔒 Security Settings");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 18));
        sectionTitle.setTextFill(Color.WHITE);

        VBox securityForm = new VBox(15);
        securityForm.setPadding(new Insets(20));
        securityForm.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        // Two-factor authentication
        HBox twoFactorContainer = new HBox(10);
        twoFactorContainer.setAlignment(Pos.CENTER_LEFT);
        CheckBox twoFactorCheck = new CheckBox("Two-Factor Authentication");
        twoFactorCheck.setSelected(false);
        twoFactorCheck.setTextFill(Color.WHITE);
        twoFactorContainer.getChildren().add(twoFactorCheck);

        // Password change
        HBox passwordContainer = new HBox(10);
        passwordContainer.setAlignment(Pos.CENTER_LEFT);
        Label passwordLabel = new Label("Change Password:");
        passwordLabel.setPrefWidth(150);
        passwordLabel.setTextFill(Color.WHITE);
        Button changePasswordButton = new Button("Change Password");
        changePasswordButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
        passwordContainer.getChildren().addAll(passwordLabel, changePasswordButton);

        // Session timeout
        HBox sessionContainer = new HBox(10);
        sessionContainer.setAlignment(Pos.CENTER_LEFT);
        Label sessionLabel = new Label("Session Timeout:");
        sessionLabel.setPrefWidth(150);
        sessionLabel.setTextFill(Color.WHITE);
        ComboBox<String> sessionCombo = new ComboBox<>();
        sessionCombo.getItems().addAll("15 minutes", "30 minutes", "1 hour", "2 hours", "Never");
        sessionCombo.setValue("30 minutes");
        sessionCombo.setStyle("-fx-background-color: #2a2a2a; -fx-text-fill: white; -fx-border-color: #444444;");
        sessionContainer.getChildren().addAll(sessionLabel, sessionCombo);

        securityForm.getChildren().addAll(twoFactorContainer, passwordContainer, sessionContainer);
        section.getChildren().addAll(sectionTitle, securityForm);

        return section;
    }

    private VBox createIntegrationSection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("🔗 Platform Integrations");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 18));
        sectionTitle.setTextFill(Color.WHITE);

        VBox integrationForm = new VBox(15);
        integrationForm.setPadding(new Insets(20));
        integrationForm.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        // Facebook integration
        HBox facebookContainer = new HBox(10);
        facebookContainer.setAlignment(Pos.CENTER_LEFT);
        Label facebookLabel = new Label("Facebook:");
        facebookLabel.setPrefWidth(100);
        facebookLabel.setTextFill(Color.WHITE);
        Button facebookConnectButton = new Button("Connect");
        facebookConnectButton.setStyle("-fx-background-color: #1877f2; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
        facebookContainer.getChildren().addAll(facebookLabel, facebookConnectButton);

        // Twitter integration
        HBox twitterContainer = new HBox(10);
        twitterContainer.setAlignment(Pos.CENTER_LEFT);
        Label twitterLabel = new Label("Twitter:");
        twitterLabel.setPrefWidth(100);
        twitterLabel.setTextFill(Color.WHITE);
        Button twitterConnectButton = new Button("Connect");
        twitterConnectButton.setStyle("-fx-background-color: #1da1f2; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
        twitterContainer.getChildren().addAll(twitterLabel, twitterConnectButton);

        // Instagram integration
        HBox instagramContainer = new HBox(10);
        instagramContainer.setAlignment(Pos.CENTER_LEFT);
        Label instagramLabel = new Label("Instagram:");
        instagramLabel.setPrefWidth(100);
        instagramLabel.setTextFill(Color.WHITE);
        Button instagramConnectButton = new Button("Connect");
        instagramConnectButton.setStyle("-fx-background-color: #e4405f; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
        instagramContainer.getChildren().addAll(instagramLabel, instagramConnectButton);

        // LinkedIn integration
        HBox linkedinContainer = new HBox(10);
        linkedinContainer.setAlignment(Pos.CENTER_LEFT);
        Label linkedinLabel = new Label("LinkedIn:");
        linkedinLabel.setPrefWidth(100);
        linkedinLabel.setTextFill(Color.WHITE);
        Button linkedinConnectButton = new Button("Connect");
        linkedinConnectButton.setStyle("-fx-background-color: #0077b5; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
        linkedinContainer.getChildren().addAll(linkedinLabel, linkedinConnectButton);

        integrationForm.getChildren().addAll(facebookContainer, twitterContainer, instagramContainer, linkedinContainer);
        section.getChildren().addAll(sectionTitle, integrationForm);

        return section;
    }

    public Scene getScene() {
        return settingsScene;
    }
}
