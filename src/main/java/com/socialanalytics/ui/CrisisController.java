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
 * Crisis management controller
 */
public class CrisisController {
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene crisisScene;

    public CrisisController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createCrisisScene();
    }

    private void createCrisisScene() {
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

        crisisScene = new Scene(mainContainer, 1200, 800);
    }

    private HBox createTopBar() {
        HBox topBar = new HBox(20);
        topBar.setAlignment(Pos.CENTER_LEFT);
        topBar.setPadding(new Insets(15, 30, 15, 30));
        topBar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 0 1 0;");

        Label titleLabel = new Label("Crisis Management");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        titleLabel.setTextFill(Color.WHITE);

        Button newAlertButton = new Button("+ New Alert");
        newAlertButton.setStyle("-fx-background-color: #cc0000; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 10 20; -fx-background-radius: 5;");

        topBar.getChildren().addAll(titleLabel, newAlertButton);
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
        Button crisisButton = createNavButton("🚨 Crisis Management", true);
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
        realTimeButton.setOnAction(e -> {
            RealTimeController realTimeController = new RealTimeController(primaryStage, databaseManager);
            primaryStage.setScene(realTimeController.getScene());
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

        // Crisis alerts section
        VBox alertsSection = createCrisisAlertsSection();
        content.getChildren().add(alertsSection);

        // Response metrics section
        HBox metricsContainer = createResponseMetrics();
        content.getChildren().add(metricsContainer);

        // Crisis history section
        VBox historySection = createCrisisHistorySection();
        content.getChildren().add(historySection);

        ScrollPane scrollPane = new ScrollPane(content);
        scrollPane.setStyle("-fx-background-color: #000000; -fx-border-color: transparent;");
        scrollPane.setFitToWidth(true);
        scrollPane.setFitToHeight(true);

        return scrollPane;
    }

    private VBox createCrisisAlertsSection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("🚨 Active Crisis Alerts");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 20));
        sectionTitle.setTextFill(Color.WHITE);

        VBox alertsList = new VBox(10);
        
        // Sample crisis alerts
        String[] alertTitles = {
            "Negative Sentiment Spike",
            "Brand Mention Crisis",
            "Competitor Attack Detected"
        };
        
        String[] descriptions = {
            "Sudden increase in negative mentions detected",
            "Major brand reputation issue identified",
            "Competitor spreading false information"
        };
        
        String[] severities = {"High", "Medium", "Low"};
        Color[] severityColors = {Color.RED, Color.ORANGE, Color.YELLOW};
        
        for (int i = 0; i < alertTitles.length; i++) {
            VBox alertCard = new VBox(10);
            alertCard.setPadding(new Insets(15));
            alertCard.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

            HBox headerContainer = new HBox(10);
            headerContainer.setAlignment(Pos.CENTER_LEFT);

            Label titleLabel = new Label(alertTitles[i]);
            titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 16));
            titleLabel.setTextFill(Color.WHITE);

            Label severityLabel = new Label(severities[i]);
            severityLabel.setFont(Font.font("Arial", FontWeight.BOLD, 12));
            severityLabel.setTextFill(severityColors[i]);
            severityLabel.setStyle("-fx-background-color: " + toHexColor(severityColors[i].deriveColor(0, 1, 1, 0.2)) + "; -fx-padding: 4 8; -fx-background-radius: 3;");

            headerContainer.getChildren().addAll(titleLabel, severityLabel);
            HBox.setHgrow(titleLabel, Priority.ALWAYS);

            Label descLabel = new Label(descriptions[i]);
            descLabel.setFont(Font.font("Arial", 12));
            descLabel.setTextFill(Color.GRAY);
            descLabel.setWrapText(true);

            HBox actionContainer = new HBox(10);
            Button acknowledgeButton = new Button("Acknowledge");
            acknowledgeButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
            
            Button resolveButton = new Button("Resolve");
            resolveButton.setStyle("-fx-background-color: #00cc00; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");

            actionContainer.getChildren().addAll(acknowledgeButton, resolveButton);

            alertCard.getChildren().addAll(headerContainer, descLabel, actionContainer);
            alertsList.getChildren().add(alertCard);
        }

        section.getChildren().addAll(sectionTitle, alertsList);
        return section;
    }

    private HBox createResponseMetrics() {
        HBox metricsContainer = new HBox(20);
        metricsContainer.setAlignment(Pos.CENTER);

        VBox responseTimeCard = createMetricCard("Avg Response Time", "25 min", "Target: 30 min", Color.GREEN);
        VBox resolutionTimeCard = createMetricCard("Resolution Time", "2.5 hours", "Target: 4 hours", Color.BLUE);
        VBox escalationCard = createMetricCard("Escalations", "3", "This month", Color.ORANGE);
        VBox satisfactionCard = createMetricCard("Satisfaction", "4.2/5", "Post-crisis", Color.PURPLE);

        metricsContainer.getChildren().addAll(responseTimeCard, resolutionTimeCard, escalationCard, satisfactionCard);

        return metricsContainer;
    }

    private VBox createMetricCard(String title, String value, String target, Color statusColor) {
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

        Label targetLabel = new Label(target);
        targetLabel.setFont(Font.font("Arial", 12));
        targetLabel.setTextFill(statusColor);

        card.getChildren().addAll(titleLabel, valueLabel, targetLabel);

        return card;
    }

    private VBox createCrisisHistorySection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("📊 Crisis History");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 20));
        sectionTitle.setTextFill(Color.WHITE);

        VBox historyList = new VBox(10);
        
        // Sample crisis history
        String[] crisisTitles = {
            "Product Recall Issue",
            "Social Media Backlash",
            "Data Breach Concerns"
        };
        
        String[] dates = {"2024-01-15", "2024-02-03", "2024-03-10"};
        String[] statuses = {"Resolved", "Resolved", "Resolved"};
        String[] durations = {"4 hours", "2 days", "1 day"};
        
        for (int i = 0; i < crisisTitles.length; i++) {
            HBox historyItem = new HBox(15);
            historyItem.setAlignment(Pos.CENTER_LEFT);
            historyItem.setPadding(new Insets(10));
            historyItem.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 5;");

            Label titleLabel = new Label(crisisTitles[i]);
            titleLabel.setFont(Font.font("Arial", 14));
            titleLabel.setTextFill(Color.WHITE);

            Label dateLabel = new Label(dates[i]);
            dateLabel.setFont(Font.font("Arial", 12));
            dateLabel.setTextFill(Color.GRAY);

            Label statusLabel = new Label(statuses[i]);
            statusLabel.setFont(Font.font("Arial", 12));
            statusLabel.setTextFill(Color.GREEN);

            Label durationLabel = new Label(durations[i]);
            durationLabel.setFont(Font.font("Arial", 12));
            durationLabel.setTextFill(Color.CYAN);

            historyItem.getChildren().addAll(titleLabel, dateLabel, statusLabel, durationLabel);
            HBox.setHgrow(titleLabel, Priority.ALWAYS);
            
            historyList.getChildren().add(historyItem);
        }

        section.getChildren().addAll(sectionTitle, historyList);
        return section;
    }

    private String toHexColor(Color color) {
        return String.format("#%02X%02X%02X",
            (int) (color.getRed() * 255),
            (int) (color.getGreen() * 255),
            (int) (color.getBlue() * 255));
    }

    public Scene getScene() {
        return crisisScene;
    }
}
