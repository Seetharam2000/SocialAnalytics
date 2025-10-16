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
 * Team management controller
 */
public class TeamController {
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene teamScene;

    public TeamController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createTeamScene();
    }

    private void createTeamScene() {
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

        teamScene = new Scene(mainContainer, 1200, 800);
    }

    private HBox createTopBar() {
        HBox topBar = new HBox(20);
        topBar.setAlignment(Pos.CENTER_LEFT);
        topBar.setPadding(new Insets(15, 30, 15, 30));
        topBar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 0 1 0;");

        Label titleLabel = new Label("Team Management");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        titleLabel.setTextFill(Color.WHITE);

        Button inviteMemberButton = new Button("+ Invite Member");
        inviteMemberButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 10 20; -fx-background-radius: 5;");

        topBar.getChildren().addAll(titleLabel, inviteMemberButton);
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
        Button teamButton = createNavButton("👥 Team", true);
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
        crisisButton.setOnAction(e -> {
            CrisisController crisisController = new CrisisController(primaryStage, databaseManager);
            primaryStage.setScene(crisisController.getScene());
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

        // Team overview metrics
        HBox metricsContainer = createTeamMetrics();
        content.getChildren().add(metricsContainer);

        // Team members section
        VBox membersSection = createTeamMembersSection();
        content.getChildren().add(membersSection);

        // Team activity section
        VBox activitySection = createTeamActivitySection();
        content.getChildren().add(activitySection);

        ScrollPane scrollPane = new ScrollPane(content);
        scrollPane.setStyle("-fx-background-color: #000000; -fx-border-color: transparent;");
        scrollPane.setFitToWidth(true);
        scrollPane.setFitToHeight(true);

        return scrollPane;
    }

    private HBox createTeamMetrics() {
        HBox metricsContainer = new HBox(20);
        metricsContainer.setAlignment(Pos.CENTER);

        VBox totalMembersCard = createMetricCard("Total Members", "12", "+2 this month", Color.GREEN);
        VBox activeMembersCard = createMetricCard("Active Members", "10", "83% active", Color.BLUE);
        VBox avgResponseCard = createMetricCard("Avg Response", "2.5 min", "Team average", Color.ORANGE);
        VBox collaborationCard = createMetricCard("Collaboration", "4.8/5", "Team rating", Color.PURPLE);

        metricsContainer.getChildren().addAll(totalMembersCard, activeMembersCard, avgResponseCard, collaborationCard);

        return metricsContainer;
    }

    private VBox createMetricCard(String title, String value, String subtitle, Color subtitleColor) {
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

        Label subtitleLabel = new Label(subtitle);
        subtitleLabel.setFont(Font.font("Arial", 12));
        subtitleLabel.setTextFill(subtitleColor);

        card.getChildren().addAll(titleLabel, valueLabel, subtitleLabel);

        return card;
    }

    private VBox createTeamMembersSection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("👥 Team Members");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 20));
        sectionTitle.setTextFill(Color.WHITE);

        VBox membersList = new VBox(10);
        
        // Sample team members
        String[] names = {"John Smith", "Sarah Johnson", "Mike Davis", "Emily Chen"};
        String[] roles = {"Admin", "Manager", "Analyst", "Content Creator"};
        String[] emails = {"john@company.com", "sarah@company.com", "mike@company.com", "emily@company.com"};
        String[] statuses = {"Online", "Away", "Online", "Busy"};
        Color[] statusColors = {Color.GREEN, Color.ORANGE, Color.GREEN, Color.RED};
        
        for (int i = 0; i < names.length; i++) {
            HBox memberCard = new HBox(15);
            memberCard.setAlignment(Pos.CENTER_LEFT);
            memberCard.setPadding(new Insets(15));
            memberCard.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

            // Avatar placeholder
            Label avatarLabel = new Label("👤");
            avatarLabel.setFont(Font.font("Arial", 24));
            avatarLabel.setTextFill(Color.GRAY);

            VBox memberInfo = new VBox(5);
            
            Label nameLabel = new Label(names[i]);
            nameLabel.setFont(Font.font("Arial", FontWeight.BOLD, 16));
            nameLabel.setTextFill(Color.WHITE);

            Label roleLabel = new Label(roles[i]);
            roleLabel.setFont(Font.font("Arial", 12));
            roleLabel.setTextFill(Color.CYAN);

            Label emailLabel = new Label(emails[i]);
            emailLabel.setFont(Font.font("Arial", 10));
            emailLabel.setTextFill(Color.GRAY);

            memberInfo.getChildren().addAll(nameLabel, roleLabel, emailLabel);

            // Status indicator
            Label statusLabel = new Label("● " + statuses[i]);
            statusLabel.setFont(Font.font("Arial", 12));
            statusLabel.setTextFill(statusColors[i]);

            // Action buttons
            HBox buttonContainer = new HBox(10);
            Button messageButton = new Button("💬");
            messageButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-padding: 8; -fx-background-radius: 5;");
            
            Button editButton = new Button("✏️");
            editButton.setStyle("-fx-background-color: #666666; -fx-text-fill: white; -fx-padding: 8; -fx-background-radius: 5;");

            buttonContainer.getChildren().addAll(messageButton, editButton);

            memberCard.getChildren().addAll(avatarLabel, memberInfo, statusLabel, buttonContainer);
            HBox.setHgrow(memberInfo, Priority.ALWAYS);
            
            membersList.getChildren().add(memberCard);
        }

        section.getChildren().addAll(sectionTitle, membersList);
        return section;
    }

    private VBox createTeamActivitySection() {
        VBox section = new VBox(15);
        
        Label sectionTitle = new Label("📊 Recent Team Activity");
        sectionTitle.setFont(Font.font("Arial", FontWeight.BOLD, 20));
        sectionTitle.setTextFill(Color.WHITE);

        VBox activityList = new VBox(10);
        
        // Sample activities
        String[] activities = {
            "John created a new campaign: 'Summer Sale 2024'",
            "Sarah updated analytics dashboard",
            "Mike resolved crisis alert: 'Negative Sentiment Spike'",
            "Emily published new content on Instagram"
        };
        
        String[] times = {"2 hours ago", "4 hours ago", "1 day ago", "2 days ago"};
        
        for (int i = 0; i < activities.length; i++) {
            HBox activityItem = new HBox(10);
            activityItem.setAlignment(Pos.CENTER_LEFT);
            activityItem.setPadding(new Insets(10));
            activityItem.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 5;");

            Label activityLabel = new Label(activities[i]);
            activityLabel.setFont(Font.font("Arial", 12));
            activityLabel.setTextFill(Color.WHITE);
            activityLabel.setWrapText(true);

            Label timeLabel = new Label(times[i]);
            timeLabel.setFont(Font.font("Arial", 10));
            timeLabel.setTextFill(Color.GRAY);

            activityItem.getChildren().addAll(activityLabel, timeLabel);
            HBox.setHgrow(activityLabel, Priority.ALWAYS);
            
            activityList.getChildren().add(activityItem);
        }

        section.getChildren().addAll(sectionTitle, activityList);
        return section;
    }

    public Scene getScene() {
        return teamScene;
    }
}
