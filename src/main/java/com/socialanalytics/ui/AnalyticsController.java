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
 * Analytics dashboard controller
 */
public class AnalyticsController {
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene analyticsScene;

    public AnalyticsController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createAnalyticsScene();
    }

    private void createAnalyticsScene() {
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

        analyticsScene = new Scene(mainContainer, 1200, 800);
    }

    private HBox createTopBar() {
        HBox topBar = new HBox(20);
        topBar.setAlignment(Pos.CENTER_LEFT);
        topBar.setPadding(new Insets(15, 30, 15, 30));
        topBar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 0 1 0;");

        Label titleLabel = new Label("Analytics");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        titleLabel.setTextFill(Color.WHITE);

        ComboBox<String> timeRangeCombo = new ComboBox<>();
        timeRangeCombo.getItems().addAll("Last 7 days", "Last 30 days", "Last 90 days", "Custom");
        timeRangeCombo.setValue("Last 30 days");
        timeRangeCombo.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333;");

        topBar.getChildren().addAll(titleLabel, timeRangeCombo);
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
        Button analyticsButton = createNavButton("📈 Analytics", true);
        Button realTimeButton = createNavButton("⚡ Real-time", false);
        Button crisisButton = createNavButton("🚨 Crisis Management", false);
        Button teamButton = createNavButton("👥 Team", false);
        Button settingsButton = createNavButton("⚙️ Settings", false);

        // Navigation handlers
        dashboardButton.setOnAction(e -> {
            DashboardController dashboardController = new DashboardController(primaryStage, databaseManager);
            primaryStage.setScene(dashboardController.getScene());
        });
        campaignsButton.setOnAction(e -> {
            CampaignsController campaignsController = new CampaignsController(primaryStage, databaseManager);
            primaryStage.setScene(campaignsController.getScene());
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
        settingsButton.setOnAction(e -> {
            SettingsController settingsController = new SettingsController(primaryStage, databaseManager);
            primaryStage.setScene(settingsController.getScene());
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

        // Key metrics
        HBox metricsContainer = createKeyMetrics();
        content.getChildren().add(metricsContainer);

        // Charts section
        HBox chartsContainer = new HBox(20);
        
        VBox engagementChart = createChartCard("Engagement Over Time", "Line chart showing engagement trends");
        VBox sentimentChart = createChartCard("Sentiment Analysis", "Pie chart of positive/negative/neutral sentiment");
        VBox platformChart = createChartCard("Platform Performance", "Bar chart comparing platform metrics");
        
        chartsContainer.getChildren().addAll(engagementChart, sentimentChart, platformChart);

        content.getChildren().add(chartsContainer);

        ScrollPane scrollPane = new ScrollPane(content);
        scrollPane.setStyle("-fx-background-color: #000000; -fx-border-color: transparent;");
        scrollPane.setFitToWidth(true);
        scrollPane.setFitToHeight(true);

        return scrollPane;
    }

    private HBox createKeyMetrics() {
        HBox metricsContainer = new HBox(20);
        metricsContainer.setAlignment(Pos.CENTER);

        VBox totalPostsCard = createMetricCard("Total Posts", "1,247", "+12.5%", Color.GREEN);
        VBox totalEngagementCard = createMetricCard("Total Engagement", "45,632", "+8.3%", Color.BLUE);
        VBox avgSentimentCard = createMetricCard("Avg Sentiment", "0.75", "+0.05", Color.ORANGE);
        VBox reachCard = createMetricCard("Total Reach", "234,567", "+15.2%", Color.PURPLE);

        metricsContainer.getChildren().addAll(totalPostsCard, totalEngagementCard, avgSentimentCard, reachCard);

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

    private VBox createChartCard(String title, String description) {
        VBox card = new VBox(15);
        card.setAlignment(Pos.CENTER);
        card.setPadding(new Insets(20));
        card.setPrefWidth(350);
        card.setPrefHeight(250);
        card.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        Label titleLabel = new Label(title);
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 16));
        titleLabel.setTextFill(Color.WHITE);

        Label descLabel = new Label(description);
        descLabel.setFont(Font.font("Arial", 12));
        descLabel.setTextFill(Color.GRAY);
        descLabel.setWrapText(true);

        // Placeholder for chart
        Label chartPlaceholder = new Label("📊 Chart Placeholder");
        chartPlaceholder.setFont(Font.font("Arial", 48));
        chartPlaceholder.setTextFill(Color.DARKGRAY);

        card.getChildren().addAll(titleLabel, descLabel, chartPlaceholder);

        return card;
    }

    public Scene getScene() {
        return analyticsScene;
    }
}
