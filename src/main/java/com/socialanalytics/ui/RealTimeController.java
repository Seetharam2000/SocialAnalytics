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
 * Real-time monitoring controller
 */
public class RealTimeController {
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene realTimeScene;

    public RealTimeController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createRealTimeScene();
    }

    private void createRealTimeScene() {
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

        realTimeScene = new Scene(mainContainer, 1200, 800);
    }

    private HBox createTopBar() {
        HBox topBar = new HBox(20);
        topBar.setAlignment(Pos.CENTER_LEFT);
        topBar.setPadding(new Insets(15, 30, 15, 30));
        topBar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 0 1 0;");

        Label titleLabel = new Label("Real-time Monitoring");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        titleLabel.setTextFill(Color.WHITE);

        Button refreshButton = new Button("🔄 Refresh");
        refreshButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");

        topBar.getChildren().addAll(titleLabel, refreshButton);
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
        Button realTimeButton = createNavButton("⚡ Real-time", true);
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
        analyticsButton.setOnAction(e -> {
            AnalyticsController analyticsController = new AnalyticsController(primaryStage, databaseManager);
            primaryStage.setScene(analyticsController.getScene());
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

        // Real-time metrics
        HBox metricsContainer = createRealTimeMetrics();
        content.getChildren().add(metricsContainer);

        // Live feed section
        HBox feedContainer = new HBox(20);
        
        VBox trendingTopics = createTrendingTopicsPanel();
        VBox livePosts = createLivePostsPanel();
        VBox sentimentMonitor = createSentimentMonitorPanel();
        
        feedContainer.getChildren().addAll(trendingTopics, livePosts, sentimentMonitor);

        content.getChildren().add(feedContainer);

        ScrollPane scrollPane = new ScrollPane(content);
        scrollPane.setStyle("-fx-background-color: #000000; -fx-border-color: transparent;");
        scrollPane.setFitToWidth(true);
        scrollPane.setFitToHeight(true);

        return scrollPane;
    }

    private HBox createRealTimeMetrics() {
        HBox metricsContainer = new HBox(20);
        metricsContainer.setAlignment(Pos.CENTER);

        VBox postsPerMinuteCard = createMetricCard("Posts/Min", "23", "Live", Color.GREEN);
        VBox mentionsCard = createMetricCard("Mentions", "156", "+12", Color.BLUE);
        VBox sentimentCard = createMetricCard("Sentiment", "0.78", "Positive", Color.ORANGE);
        VBox engagementCard = createMetricCard("Engagement", "1,234", "+8%", Color.PURPLE);

        metricsContainer.getChildren().addAll(postsPerMinuteCard, mentionsCard, sentimentCard, engagementCard);

        return metricsContainer;
    }

    private VBox createMetricCard(String title, String value, String status, Color statusColor) {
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

        Label statusLabel = new Label(status);
        statusLabel.setFont(Font.font("Arial", 12));
        statusLabel.setTextFill(statusColor);

        card.getChildren().addAll(titleLabel, valueLabel, statusLabel);

        return card;
    }

    private VBox createTrendingTopicsPanel() {
        VBox panel = new VBox(15);
        panel.setPadding(new Insets(20));
        panel.setPrefWidth(350);
        panel.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        Label titleLabel = new Label("🔥 Trending Topics");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 16));
        titleLabel.setTextFill(Color.WHITE);

        VBox topicsList = new VBox(10);
        
        String[] topics = {"#socialmedia", "#marketing", "#analytics", "#branding", "#engagement"};
        int[] counts = {89, 67, 45, 34, 28};
        
        for (int i = 0; i < topics.length; i++) {
            HBox topicItem = new HBox(10);
            topicItem.setAlignment(Pos.CENTER_LEFT);
            topicItem.setPadding(new Insets(8));
            topicItem.setStyle("-fx-background-color: #2a2a2a; -fx-background-radius: 5;");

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

        panel.getChildren().addAll(titleLabel, topicsList);
        return panel;
    }

    private VBox createLivePostsPanel() {
        VBox panel = new VBox(15);
        panel.setPadding(new Insets(20));
        panel.setPrefWidth(400);
        panel.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        Label titleLabel = new Label("📱 Live Posts Feed");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 16));
        titleLabel.setTextFill(Color.WHITE);

        VBox postsList = new VBox(10);
        
        // Sample live posts
        String[] posts = {
            "Just launched our new product! Excited to see the response 🚀",
            "Amazing feedback from our latest campaign. Thank you everyone!",
            "Behind the scenes of our social media strategy 📸"
        };
        
        String[] platforms = {"Twitter", "Facebook", "Instagram"};
        String[] times = {"2m ago", "5m ago", "8m ago"};
        
        for (int i = 0; i < posts.length; i++) {
            VBox postItem = new VBox(8);
            postItem.setPadding(new Insets(10));
            postItem.setStyle("-fx-background-color: #2a2a2a; -fx-background-radius: 5;");

            Label postLabel = new Label(posts[i]);
            postLabel.setFont(Font.font("Arial", 12));
            postLabel.setTextFill(Color.WHITE);
            postLabel.setWrapText(true);

            HBox metaContainer = new HBox(10);
            Label platformLabel = new Label(platforms[i]);
            platformLabel.setFont(Font.font("Arial", 10));
            platformLabel.setTextFill(Color.CYAN);

            Label timeLabel = new Label(times[i]);
            timeLabel.setFont(Font.font("Arial", 10));
            timeLabel.setTextFill(Color.GRAY);

            metaContainer.getChildren().addAll(platformLabel, timeLabel);
            
            postItem.getChildren().addAll(postLabel, metaContainer);
            postsList.getChildren().add(postItem);
        }

        panel.getChildren().addAll(titleLabel, postsList);
        return panel;
    }

    private VBox createSentimentMonitorPanel() {
        VBox panel = new VBox(15);
        panel.setPadding(new Insets(20));
        panel.setPrefWidth(350);
        panel.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        Label titleLabel = new Label("😊 Sentiment Monitor");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 16));
        titleLabel.setTextFill(Color.WHITE);

        VBox sentimentList = new VBox(10);
        
        // Sample sentiment data
        String[] sentiments = {"Positive", "Neutral", "Negative"};
        int[] percentages = {75, 20, 5};
        Color[] colors = {Color.GREEN, Color.GRAY, Color.RED};
        
        for (int i = 0; i < sentiments.length; i++) {
            HBox sentimentItem = new HBox(10);
            sentimentItem.setAlignment(Pos.CENTER_LEFT);
            sentimentItem.setPadding(new Insets(8));

            Label sentimentLabel = new Label(sentiments[i]);
            sentimentLabel.setFont(Font.font("Arial", 14));
            sentimentLabel.setTextFill(colors[i]);

            ProgressBar progressBar = new ProgressBar(percentages[i] / 100.0);
            progressBar.setPrefWidth(150);
            progressBar.setStyle("-fx-accent: " + toHexColor(colors[i]) + ";");

            Label percentageLabel = new Label(percentages[i] + "%");
            percentageLabel.setFont(Font.font("Arial", 12));
            percentageLabel.setTextFill(Color.WHITE);

            sentimentItem.getChildren().addAll(sentimentLabel, progressBar, percentageLabel);
            HBox.setHgrow(progressBar, Priority.ALWAYS);
            
            sentimentList.getChildren().add(sentimentItem);
        }

        panel.getChildren().addAll(titleLabel, sentimentList);
        return panel;
    }

    private String toHexColor(Color color) {
        return String.format("#%02X%02X%02X",
            (int) (color.getRed() * 255),
            (int) (color.getGreen() * 255),
            (int) (color.getBlue() * 255));
    }

    public Scene getScene() {
        return realTimeScene;
    }
}
