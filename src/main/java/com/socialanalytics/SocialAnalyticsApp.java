package com.socialanalytics;

import javafx.application.Application;
import javafx.scene.Scene;
import javafx.stage.Stage;
import com.socialanalytics.ui.LoginController;
import com.socialanalytics.database.DatabaseManager;
import com.socialanalytics.utils.LoggerUtil;
import org.slf4j.Logger;

/**
 * Main application class for Social Media Analytics Platform
 * Built with JavaFX, PostgreSQL, JGraphT, and NLP libraries
 */
public class SocialAnalyticsApp extends Application {
    private static final Logger logger = LoggerUtil.getLogger(SocialAnalyticsApp.class);
    private DatabaseManager databaseManager;

    @Override
    public void start(Stage primaryStage) {
        try {
            logger.info("Starting Social Media Analytics Platform");
            
            // Initialize database connection
            databaseManager = DatabaseManager.getInstance();
            databaseManager.initializeDatabase();
            
            // Create and show login screen
            LoginController loginController = new LoginController(primaryStage, databaseManager);
            Scene loginScene = loginController.getScene();
            
            primaryStage.setTitle("Social Media Analytics Platform");
            primaryStage.setScene(loginScene);
            primaryStage.setMinWidth(1200);
            primaryStage.setMinHeight(800);
            primaryStage.show();
            
            logger.info("Application started successfully");
            
        } catch (Exception e) {
            logger.error("Failed to start application", e);
            System.exit(1);
        }
    }

    @Override
    public void stop() {
        logger.info("Shutting down application");
        if (databaseManager != null) {
            databaseManager.close();
        }
    }

    public static void main(String[] args) {
        launch(args);
    }
}
