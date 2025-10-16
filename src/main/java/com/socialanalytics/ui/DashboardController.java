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
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * Main dashboard controller with analytics overview
 */
public class DashboardController {
    private static final Logger logger = LoggerUtil.getLogger(DashboardController.class);
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene dashboardScene;

    public DashboardController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createDashboardScene();
    }

    private void createDashboardScene() {
        // Main container with black background
        BorderPane mainContainer = new BorderPane();
        mainContainer.setStyle("-fx-background-color: #000000;");

        // Top navigation bar
        HBox topBar = createTopBar();
        mainContainer.setTop(topBar);

        // Left sidebar
        VBox sidebar = createSidebar();
        mainContainer.setLeft(sidebar);

        // Center content area
        ScrollPane contentArea = createContentArea();
        mainContainer.setCenter(contentArea);

        dashboardScene = new Scene(mainContainer, 1200, 800);
    }

    private HBox createTopBar() {
        HBox topBar = new HBox(20);
        topBar.setAlignment(Pos.CENTER_LEFT);
        topBar.setPadding(new Insets(15, 30, 15, 30));
        topBar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 0 1 0;");

        // Logo and title
        Label titleLabel = new Label("SocialAnalytics");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        titleLabel.setTextFill(Color.WHITE);

        // Search bar
        TextField searchField = new TextField();
        searchField.setPromptText("Search campaigns, posts, users...");
        searchField.setStyle("-fx-background-color: #2a2a2a; -fx-text-fill: white; -fx-border-color: #444444; -fx-border-radius: 20; -fx-padding: 8 15;");
        searchField.setPrefWidth(300);

        // User menu
        HBox userMenu = new HBox(10);
        userMenu.setAlignment(Pos.CENTER_RIGHT);

        Button notificationsButton = new Button("🔔");
        notificationsButton.setStyle("-fx-background-color: transparent; -fx-text-fill: white; -fx-font-size: 16;");

        Button profileButton = new Button("👤");
        profileButton.setStyle("-fx-background-color: transparent; -fx-text-fill: white; -fx-font-size: 16;");

        Button logoutButton = new Button("Logout");
        logoutButton.setStyle("-fx-background-color: #cc0000; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");

        userMenu.getChildren().addAll(notificationsButton, profileButton, logoutButton);

        // Event handlers
        logoutButton.setOnAction(e -> {
            LoginController loginController = new LoginController(primaryStage, databaseManager);
            primaryStage.setScene(loginController.getScene());
            primaryStage.setTitle("Social Media Analytics - Login");
        });

        topBar.getChildren().addAll(titleLabel, searchField, userMenu);
        HBox.setHgrow(searchField, Priority.ALWAYS);

        return topBar;
    }

    private VBox createSidebar() {
        VBox sidebar = new VBox(10);
        sidebar.setPadding(new Insets(20));
        sidebar.setPrefWidth(250);
        sidebar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 1 0 0;");

        // Navigation buttons
        Button dashboardButton = createNavButton("📊 Dashboard", true);
        Button campaignsButton = createNavButton("📢 Campaigns", false);
        Button analyticsButton = createNavButton("📈 Analytics", false);
        Button realTimeButton = createNavButton("⚡ Real-time", false);
        Button crisisButton = createNavButton("🚨 Crisis Management", false);
        Button teamButton = createNavButton("👥 Team", false);
        Button settingsButton = createNavButton("⚙️ Settings", false);

        // Event handlers
        campaignsButton.setOnAction(e -> showCampaignsView());
        analyticsButton.setOnAction(e -> showAnalyticsView());
        realTimeButton.setOnAction(e -> showRealTimeView());
        crisisButton.setOnAction(e -> showCrisisView());
        teamButton.setOnAction(e -> showTeamView());
        settingsButton.setOnAction(e -> showSettingsView());

        sidebar.getChildren().addAll(
            dashboardButton, campaignsButton, analyticsButton, 
            realTimeButton, crisisButton, teamButton, settingsButton
        );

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

        // Welcome section
        Label welcomeLabel = new Label("Welcome to SocialAnalytics Dashboard");
        welcomeLabel.setFont(Font.font("Arial", FontWeight.BOLD, 28));
        welcomeLabel.setTextFill(Color.WHITE);

        // Metrics overview
        HBox metricsContainer = createMetricsOverview();
        
        // Recent campaigns
        VBox campaignsSection = createRecentCampaignsSection();
        
        // Trending topics
        VBox trendingSection = createTrendingTopicsSection();

        content.getChildren().addAll(welcomeLabel, metricsContainer, campaignsSection, trendingSection);

        ScrollPane scrollPane = new ScrollPane(content);
        scrollPane.setStyle("-fx-background-color: #000000; -fx-border-color: transparent;");
        scrollPane.setFitToWidth(true);
        scrollPane.setFitToHeight(true);

        return scrollPane;
    }

    private HBox createMetricsOverview() {
        HBox metricsContainer = new HBox(20);
        metricsContainer.setAlignment(Pos.CENTER);

        // Total Posts metric
        VBox totalPostsCard = createMetricCard("Total Posts", "1,247", "+12.5%", Color.GREEN);
        
        // Total Engagement metric
        VBox totalEngagementCard = createMetricCard("Total Engagement", "45,632", "+8.3%", Color.BLUE);
        
        // Total Reach metric
        VBox totalReachCard = createMetricCard("Total Reach", "234,567", "+15.2%", Color.ORANGE);
        
        // Viral Posts metric
        VBox viralPostsCard = createMetricCard("Viral Posts", "23", "+5.1%", Color.PURPLE);

        metricsContainer.getChildren().addAll(totalPostsCard, totalEngagementCard, totalReachCard, viralPostsCard);

        return metricsContainer;
    }

    private VBox createMetricCard(String title, String value, String change, Color changeColor) {
        VBox card = new VBox(10);
        card.setAlignment(Pos.CENTER);
        card.setPadding(new Insets(20));
        card.setPrefWidth(200);
        card.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        Label titleLabel = new Label(title);
        titleLabel.setFont(Font.font("Arial", 14));
        titleLabel.setTextFill(Color.GRAY);

        Label valueLabel = new Label(value);
        valueLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        valueLabel.setTextFill(Color.WHITE);

        Label changeLabel = new Label(change);
        changeLabel.setFont(Font.font("Arial", 12));
        changeLabel.setTextFill(changeColor);

        card.getChildren().addAll(titleLabel, valueLabel, changeLabel);

        return card;
    }

    private VBox createRecentCampaignsSection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("Recent Campaigns");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 20));
        sectionTitle.setTextFill(Color.WHITE);

        // Campaign list
        VBox campaignList = new VBox(10);
        
        try {
            ResultSet campaigns = databaseManager.getCampaigns();
            while (campaigns.next()) {
                HBox campaignItem = createCampaignItem(
                    campaigns.getString("name"),
                    campaigns.getString("status"),
                    campaigns.getInt("id")
                );
                campaignList.getChildren().add(campaignItem);
            }
        } catch (SQLException e) {
            logger.error("Error loading campaigns", e);
            Label errorLabel = new Label("Error loading campaigns");
            errorLabel.setTextFill(Color.RED);
            campaignList.getChildren().add(errorLabel);
        }

        section.getChildren().addAll(sectionTitle, campaignList);
        return section;
    }

    private HBox createCampaignItem(String name, String status, int id) {
        HBox item = new HBox(15);
        item.setAlignment(Pos.CENTER_LEFT);
        item.setPadding(new Insets(10));
        item.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 5;");

        Label nameLabel = new Label(name);
        nameLabel.setFont(Font.font("Arial", 14));
        nameLabel.setTextFill(Color.WHITE);

        Label statusLabel = new Label(status.toUpperCase());
        statusLabel.setFont(Font.font("Arial", 12));
        statusLabel.setTextFill(status.equals("active") ? Color.GREEN : Color.ORANGE);

        Button viewButton = new Button("View");
        viewButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-padding: 5 15; -fx-background-radius: 3;");

        item.getChildren().addAll(nameLabel, statusLabel, viewButton);
        HBox.setHgrow(nameLabel, Priority.ALWAYS);

        return item;
    }

    private VBox createTrendingTopicsSection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("Trending Topics");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 20));
        sectionTitle.setTextFill(Color.WHITE);

        VBox topicsList = new VBox(10);
        
        // Sample trending topics
        String[] topics = {"#socialmedia", "#marketing", "#analytics", "#branding", "#engagement"};
        int[] counts = {89, 67, 45, 34, 28};
        
        for (int i = 0; i < topics.length; i++) {
            HBox topicItem = new HBox(10);
            topicItem.setAlignment(Pos.CENTER_LEFT);
            topicItem.setPadding(new Insets(8));
            topicItem.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 5;");

            Label topicLabel = new Label(topics[i]);
            topicLabel.setFont(Font.font("Arial", 14));
            topicLabel.setTextFill(Color.CYAN);

            Label countLabel = new Label(String.valueOf(counts[i]));
            countLabel.setFont(Font.font("Arial", 12));
            countLabel.setTextFill(Color.GRAY);

            topicItem.getChildren().addAll(topicLabel, countLabel);
            HBox.setHgrow(topicLabel, Priority.ALWAYS);
            
            topicsList.getChildren().add(topicItem);
        }

        section.getChildren().addAll(sectionTitle, topicsList);
        return section;
    }

    // Navigation methods
    private void showCampaignsView() {
        CampaignsController campaignsController = new CampaignsController(primaryStage, databaseManager);
        primaryStage.setScene(campaignsController.getScene());
    }

    private void showAnalyticsView() {
        AnalyticsController analyticsController = new AnalyticsController(primaryStage, databaseManager);
        primaryStage.setScene(analyticsController.getScene());
    }

    private void showRealTimeView() {
        RealTimeController realTimeController = new RealTimeController(primaryStage, databaseManager);
        primaryStage.setScene(realTimeController.getScene());
    }

    private void showCrisisView() {
        CrisisController crisisController = new CrisisController(primaryStage, databaseManager);
        primaryStage.setScene(crisisController.getScene());
    }

    private void showTeamView() {
        TeamController teamController = new TeamController(primaryStage, databaseManager);
        primaryStage.setScene(teamController.getScene());
    }

    private void showSettingsView() {
        SettingsController settingsController = new SettingsController(primaryStage, databaseManager);
        primaryStage.setScene(settingsController.getScene());
    }

    public Scene getScene() {
        return dashboardScene;
    }
}
