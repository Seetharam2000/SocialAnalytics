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
import java.time.LocalDate;

/**
 * Campaigns management controller
 */
public class CampaignsController {
    private static final Logger logger = LoggerUtil.getLogger(CampaignsController.class);
    private final Stage primaryStage;
    private final DatabaseManager databaseManager;
    private Scene campaignsScene;

    public CampaignsController(Stage primaryStage, DatabaseManager databaseManager) {
        this.primaryStage = primaryStage;
        this.databaseManager = databaseManager;
        createCampaignsScene();
    }

    private void createCampaignsScene() {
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

        campaignsScene = new Scene(mainContainer, 1200, 800);
    }

    private HBox createTopBar() {
        HBox topBar = new HBox(20);
        topBar.setAlignment(Pos.CENTER_LEFT);
        topBar.setPadding(new Insets(15, 30, 15, 30));
        topBar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 0 1 0;");

        Label titleLabel = new Label("Campaigns");
        titleLabel.setFont(Font.font("Arial", FontWeight.BOLD, 24));
        titleLabel.setTextFill(Color.WHITE);

        Button newCampaignButton = new Button("+ New Campaign");
        newCampaignButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-font-weight: bold; -fx-padding: 10 20; -fx-background-radius: 5;");

        newCampaignButton.setOnAction(e -> showNewCampaignDialog());

        topBar.getChildren().addAll(titleLabel, newCampaignButton);
        HBox.setHgrow(titleLabel, Priority.ALWAYS);

        return topBar;
    }

    private VBox createSidebar() {
        VBox sidebar = new VBox(10);
        sidebar.setPadding(new Insets(20));
        sidebar.setPrefWidth(250);
        sidebar.setStyle("-fx-background-color: #1a1a1a; -fx-border-color: #333333; -fx-border-width: 0 1 0 0;");

        Button dashboardButton = createNavButton("📊 Dashboard", false);
        Button campaignsButton = createNavButton("📢 Campaigns", true);
        Button analyticsButton = createNavButton("📈 Analytics", false);
        Button realTimeButton = createNavButton("⚡ Real-time", false);
        Button crisisButton = createNavButton("🚨 Crisis Management", false);
        Button teamButton = createNavButton("👥 Team", false);
        Button settingsButton = createNavButton("⚙️ Settings", false);

        // Navigation handlers
        dashboardButton.setOnAction(e -> {
            DashboardController dashboardController = new DashboardController(primaryStage, databaseManager);
            primaryStage.setScene(dashboardController.getScene());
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

        // Filter and search
        HBox filterContainer = new HBox(15);
        filterContainer.setAlignment(Pos.CENTER_LEFT);

        TextField searchField = new TextField();
        searchField.setPromptText("Search campaigns...");
        searchField.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333; -fx-border-radius: 5; -fx-padding: 8 12;");
        searchField.setPrefWidth(300);

        ComboBox<String> statusFilter = new ComboBox<>();
        statusFilter.getItems().addAll("All", "Active", "Completed", "Paused");
        statusFilter.setValue("All");
        statusFilter.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333;");

        ComboBox<String> platformFilter = new ComboBox<>();
        platformFilter.getItems().addAll("All Platforms", "Facebook", "Twitter", "Instagram", "LinkedIn");
        platformFilter.setValue("All Platforms");
        platformFilter.setStyle("-fx-background-color: #1a1a1a; -fx-text-fill: white; -fx-border-color: #333333;");

        filterContainer.getChildren().addAll(searchField, statusFilter, platformFilter);

        // Campaigns grid
        GridPane campaignsGrid = new GridPane();
        campaignsGrid.setHgap(20);
        campaignsGrid.setVgap(20);
        campaignsGrid.setAlignment(Pos.TOP_LEFT);

        try {
            ResultSet campaigns = databaseManager.getCampaigns();
            int row = 0, col = 0;
            
            while (campaigns.next() && row < 10) { // Limit to 10 campaigns for display
                VBox campaignCard = createCampaignCard(campaigns);
                campaignsGrid.add(campaignCard, col, row);
                
                col++;
                if (col >= 3) {
                    col = 0;
                    row++;
                }
            }
        } catch (SQLException e) {
            logger.error("Error loading campaigns", e);
            Label errorLabel = new Label("Error loading campaigns");
            errorLabel.setTextFill(Color.RED);
            campaignsGrid.add(errorLabel, 0, 0);
        }

        content.getChildren().addAll(filterContainer, campaignsGrid);

        ScrollPane scrollPane = new ScrollPane(content);
        scrollPane.setStyle("-fx-background-color: #000000; -fx-border-color: transparent;");
        scrollPane.setFitToWidth(true);
        scrollPane.setFitToHeight(true);

        return scrollPane;
    }

    private VBox createCampaignCard(ResultSet campaign) throws SQLException {
        VBox card = new VBox(15);
        card.setPadding(new Insets(20));
        card.setPrefWidth(300);
        card.setStyle("-fx-background-color: #1a1a1a; -fx-background-radius: 10; -fx-border-color: #333333; -fx-border-radius: 10;");

        // Campaign name
        Label nameLabel = new Label(campaign.getString("name"));
        nameLabel.setFont(Font.font("Arial", FontWeight.BOLD, 16));
        nameLabel.setTextFill(Color.WHITE);
        nameLabel.setWrapText(true);

        // Description
        Label descLabel = new Label(campaign.getString("description"));
        descLabel.setFont(Font.font("Arial", 12));
        descLabel.setTextFill(Color.GRAY);
        descLabel.setWrapText(true);

        // Status
        String status = campaign.getString("status");
        Label statusLabel = new Label(status.toUpperCase());
        statusLabel.setFont(Font.font("Arial", FontWeight.BOLD, 12));
        statusLabel.setTextFill(status.equals("active") ? Color.GREEN : Color.ORANGE);

        // Metrics
        HBox metricsContainer = new HBox(20);
        
        VBox mentionsMetric = createMiniMetric("Mentions", "1,234");
        VBox engagementMetric = createMiniMetric("Engagement", "5,678");
        
        metricsContainer.getChildren().addAll(mentionsMetric, engagementMetric);

        // Action buttons
        HBox buttonContainer = new HBox(10);
        
        Button viewButton = new Button("View Details");
        viewButton.setStyle("-fx-background-color: #0066cc; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
        
        Button editButton = new Button("Edit");
        editButton.setStyle("-fx-background-color: #666666; -fx-text-fill: white; -fx-padding: 8 15; -fx-background-radius: 5;");
        
        buttonContainer.getChildren().addAll(viewButton, editButton);

        card.getChildren().addAll(nameLabel, descLabel, statusLabel, metricsContainer, buttonContainer);

        return card;
    }

    private VBox createMiniMetric(String label, String value) {
        VBox metric = new VBox(5);
        metric.setAlignment(Pos.CENTER);
        
        Label valueLabel = new Label(value);
        valueLabel.setFont(Font.font("Arial", FontWeight.BOLD, 14));
        valueLabel.setTextFill(Color.WHITE);
        
        Label labelLabel = new Label(label);
        labelLabel.setFont(Font.font("Arial", 10));
        labelLabel.setTextFill(Color.GRAY);
        
        metric.getChildren().addAll(valueLabel, labelLabel);
        return metric;
    }

    private void showNewCampaignDialog() {
        Dialog<String> dialog = new Dialog<>();
        dialog.setTitle("Create New Campaign");
        dialog.setHeaderText("Enter campaign details");

        GridPane grid = new GridPane();
        grid.setHgap(10);
        grid.setVgap(10);
        grid.setPadding(new Insets(20));

        TextField nameField = new TextField();
        nameField.setPromptText("Campaign Name");
        
        TextArea descriptionField = new TextArea();
        descriptionField.setPromptText("Campaign Description");
        descriptionField.setPrefRowCount(3);
        
        DatePicker startDatePicker = new DatePicker(LocalDate.now());
        DatePicker endDatePicker = new DatePicker(LocalDate.now().plusMonths(1));
        
        CheckBox facebookCheck = new CheckBox("Facebook");
        CheckBox twitterCheck = new CheckBox("Twitter");
        CheckBox instagramCheck = new CheckBox("Instagram");
        CheckBox linkedinCheck = new CheckBox("LinkedIn");

        grid.add(new Label("Name:"), 0, 0);
        grid.add(nameField, 1, 0);
        grid.add(new Label("Description:"), 0, 1);
        grid.add(descriptionField, 1, 1);
        grid.add(new Label("Start Date:"), 0, 2);
        grid.add(startDatePicker, 1, 2);
        grid.add(new Label("End Date:"), 0, 3);
        grid.add(endDatePicker, 1, 3);
        grid.add(new Label("Platforms:"), 0, 4);
        
        VBox platformsBox = new VBox(5);
        platformsBox.getChildren().addAll(facebookCheck, twitterCheck, instagramCheck, linkedinCheck);
        grid.add(platformsBox, 1, 4);

        dialog.getDialogPane().setContent(grid);
        dialog.getDialogPane().getButtonTypes().addAll(ButtonType.OK, ButtonType.CANCEL);

        dialog.setResultConverter(dialogButton -> {
            if (dialogButton == ButtonType.OK) {
                try {
                    // Collect selected platforms
                    java.util.List<String> platforms = new java.util.ArrayList<>();
                    if (facebookCheck.isSelected()) platforms.add("facebook");
                    if (twitterCheck.isSelected()) platforms.add("twitter");
                    if (instagramCheck.isSelected()) platforms.add("instagram");
                    if (linkedinCheck.isSelected()) platforms.add("linkedin");
                    
                    String[] platformArray = platforms.toArray(new String[0]);
                    
                    if (databaseManager.createCampaign(
                        nameField.getText(),
                        descriptionField.getText(),
                        platformArray,
                        java.sql.Date.valueOf(startDatePicker.getValue()),
                        java.sql.Date.valueOf(endDatePicker.getValue()),
                        1 // Default user ID
                    )) {
                        showAlert("Success", "Campaign created successfully!", Alert.AlertType.INFORMATION);
                        // Refresh the campaigns view
                        createCampaignsScene();
                        return "success";
                    } else {
                        showAlert("Error", "Failed to create campaign", Alert.AlertType.ERROR);
                    }
                } catch (SQLException e) {
                    logger.error("Database error during campaign creation", e);
                    showAlert("Database Error", "Unable to create campaign", Alert.AlertType.ERROR);
                }
            }
            return null;
        });

        dialog.showAndWait();
    }

    private void showAlert(String title, String message, Alert.AlertType type) {
        Alert alert = new Alert(type);
        alert.setTitle(title);
        alert.setHeaderText(null);
        alert.setContentText(message);
        alert.showAndWait();
    }

    public Scene getScene() {
        return campaignsScene;
    }
}
