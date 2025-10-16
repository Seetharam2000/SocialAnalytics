package com.socialanalytics.analytics;

import com.socialanalytics.nlp.SentimentAnalyzer;
import com.socialanalytics.database.DatabaseManager;
import com.socialanalytics.utils.LoggerUtil;
import org.slf4j.Logger;
import java.sql.*;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * Core analytics engine that processes social media data
 */
public class AnalyticsEngine {
    private static final Logger logger = LoggerUtil.getLogger(AnalyticsEngine.class);
    private final DatabaseManager databaseManager;
    private final SentimentAnalyzer sentimentAnalyzer;
    private final SocialNetworkAnalyzer networkAnalyzer;
    private final ScheduledExecutorService scheduler;
    private final Map<Integer, CampaignMetrics> campaignMetricsCache;
    private final Map<String, UserMetrics> userMetricsCache;

    public AnalyticsEngine(DatabaseManager databaseManager) {
        this.databaseManager = databaseManager;
        this.sentimentAnalyzer = new SentimentAnalyzer();
        this.networkAnalyzer = new SocialNetworkAnalyzer();
        this.scheduler = Executors.newScheduledThreadPool(2);
        this.campaignMetricsCache = new HashMap<>();
        this.userMetricsCache = new HashMap<>();
        
        // Start periodic analytics processing
        startPeriodicProcessing();
        
        logger.info("Analytics engine initialized");
    }

    /**
     * Start periodic processing of analytics data
     */
    private void startPeriodicProcessing() {
        // Process sentiment analysis every 5 minutes
        scheduler.scheduleAtFixedRate(this::processSentimentAnalysis, 0, 5, TimeUnit.MINUTES);
        
        // Update network analysis every 15 minutes
        scheduler.scheduleAtFixedRate(this::updateNetworkAnalysis, 0, 15, TimeUnit.MINUTES);
        
        // Refresh metrics cache every 10 minutes
        scheduler.scheduleAtFixedRate(this::refreshMetricsCache, 0, 10, TimeUnit.MINUTES);
        
        logger.info("Started periodic analytics processing");
    }

    /**
     * Process sentiment analysis for recent posts
     */
    private void processSentimentAnalysis() {
        try {
            logger.info("Processing sentiment analysis for recent posts");
            
            String sql = """
                SELECT id, content, platform, campaign_id 
                FROM posts 
                WHERE sentiment_score IS NULL 
                AND created_at > NOW() - INTERVAL '1 hour'
                LIMIT 100
                """;
            
            try (Connection conn = databaseManager.getConnection();
                 PreparedStatement pstmt = conn.prepareStatement(sql);
                 ResultSet rs = pstmt.executeQuery()) {
                
                int processedCount = 0;
                while (rs.next()) {
                    int postId = rs.getInt("id");
                    String content = rs.getString("content");
                    String platform = rs.getString("platform");
                    Integer campaignId = rs.getObject("campaign_id", Integer.class);
                    
                    // Analyze sentiment
                    SentimentAnalyzer.SentimentResult result = sentimentAnalyzer.analyzeSentiment(content);
                    
                    // Update database
                    updatePostSentiment(postId, result.getScore(), result.getLabel());
                    
                    // Update campaign metrics if applicable
                    if (campaignId != null) {
                        updateCampaignSentimentMetrics(campaignId, result.getScore());
                    }
                    
                    processedCount++;
                }
                
                logger.info("Processed sentiment analysis for {} posts", processedCount);
            }
            
        } catch (SQLException e) {
            logger.error("Error processing sentiment analysis", e);
        }
    }

    /**
     * Update network analysis
     */
    private void updateNetworkAnalysis() {
        try {
            logger.info("Updating social network analysis");
            
            // Load social graph data from database
            loadSocialGraphFromDatabase();
            
            // Calculate network metrics
            SocialNetworkAnalyzer.NetworkStatistics stats = networkAnalyzer.getNetworkStatistics();
            logger.info("Network statistics: {}", stats);
            
            // Calculate user influence scores
            Map<String, Double> influenceScores = networkAnalyzer.calculateUserInfluence();
            logger.info("Calculated influence scores for {} users", influenceScores.size());
            
            // Detect communities
            Map<String, Set<String>> communities = networkAnalyzer.detectCommunities();
            logger.info("Detected {} communities", communities.size());
            
        } catch (Exception e) {
            logger.error("Error updating network analysis", e);
        }
    }

    /**
     * Load social graph data from database
     */
    private void loadSocialGraphFromDatabase() {
        try {
            String sql = """
                SELECT source_user, target_user, relationship_type, strength 
                FROM social_graph 
                WHERE created_at > NOW() - INTERVAL '7 days'
                """;
            
            try (Connection conn = databaseManager.getConnection();
                 PreparedStatement pstmt = conn.prepareStatement(sql);
                 ResultSet rs = pstmt.executeQuery()) {
                
                networkAnalyzer.clearNetwork();
                int loadedCount = 0;
                
                while (rs.next()) {
                    String sourceUser = rs.getString("source_user");
                    String targetUser = rs.getString("target_user");
                    String relationshipType = rs.getString("relationship_type");
                    double strength = rs.getDouble("strength");
                    
                    networkAnalyzer.addRelationship(sourceUser, targetUser, strength);
                    loadedCount++;
                }
                
                logger.info("Loaded {} social graph relationships", loadedCount);
            }
            
        } catch (SQLException e) {
            logger.error("Error loading social graph from database", e);
        }
    }

    /**
     * Refresh metrics cache
     */
    private void refreshMetricsCache() {
        try {
            logger.info("Refreshing metrics cache");
            
            // Refresh campaign metrics
            refreshCampaignMetricsCache();
            
            // Refresh user metrics
            refreshUserMetricsCache();
            
            logger.info("Metrics cache refreshed successfully");
            
        } catch (Exception e) {
            logger.error("Error refreshing metrics cache", e);
        }
    }

    /**
     * Refresh campaign metrics cache
     */
    private void refreshCampaignMetricsCache() {
        try {
            String sql = """
                SELECT c.id, c.name, c.status,
                       COUNT(p.id) as total_posts,
                       SUM(p.engagement_count) as total_engagement,
                       AVG(p.sentiment_score) as avg_sentiment,
                       COUNT(CASE WHEN p.sentiment_score > 2.5 THEN 1 END) as positive_posts,
                       COUNT(CASE WHEN p.sentiment_score < 1.5 THEN 1 END) as negative_posts
                FROM campaigns c
                LEFT JOIN posts p ON c.id = p.campaign_id
                WHERE c.status = 'active'
                GROUP BY c.id, c.name, c.status
                """;
            
            try (Connection conn = databaseManager.getConnection();
                 PreparedStatement pstmt = conn.prepareStatement(sql);
                 ResultSet rs = pstmt.executeQuery()) {
                
                campaignMetricsCache.clear();
                
                while (rs.next()) {
                    int campaignId = rs.getInt("id");
                    String campaignName = rs.getString("name");
                    String status = rs.getString("status");
                    int totalPosts = rs.getInt("total_posts");
                    int totalEngagement = rs.getInt("total_engagement");
                    double avgSentiment = rs.getDouble("avg_sentiment");
                    int positivePosts = rs.getInt("positive_posts");
                    int negativePosts = rs.getInt("negative_posts");
                    
                    CampaignMetrics metrics = new CampaignMetrics(
                        campaignId, campaignName, status, totalPosts, totalEngagement,
                        avgSentiment, positivePosts, negativePosts
                    );
                    
                    campaignMetricsCache.put(campaignId, metrics);
                }
                
                logger.info("Refreshed metrics for {} campaigns", campaignMetricsCache.size());
            }
            
        } catch (SQLException e) {
            logger.error("Error refreshing campaign metrics cache", e);
        }
    }

    /**
     * Refresh user metrics cache
     */
    private void refreshUserMetricsCache() {
        try {
            String sql = """
                SELECT u.username, u.email, u.role,
                       COUNT(p.id) as total_posts,
                       SUM(p.engagement_count) as total_engagement,
                       AVG(p.sentiment_score) as avg_sentiment
                FROM users u
                LEFT JOIN posts p ON u.username = p.author
                GROUP BY u.username, u.email, u.role
                """;
            
            try (Connection conn = databaseManager.getConnection();
                 PreparedStatement pstmt = conn.prepareStatement(sql);
                 ResultSet rs = pstmt.executeQuery()) {
                
                userMetricsCache.clear();
                
                while (rs.next()) {
                    String username = rs.getString("username");
                    String email = rs.getString("email");
                    String role = rs.getString("role");
                    int totalPosts = rs.getInt("total_posts");
                    int totalEngagement = rs.getInt("total_engagement");
                    double avgSentiment = rs.getDouble("avg_sentiment");
                    
                    UserMetrics metrics = new UserMetrics(
                        username, email, role, totalPosts, totalEngagement, avgSentiment
                    );
                    
                    userMetricsCache.put(username, metrics);
                }
                
                logger.info("Refreshed metrics for {} users", userMetricsCache.size());
            }
            
        } catch (SQLException e) {
            logger.error("Error refreshing user metrics cache", e);
        }
    }

    /**
     * Update post sentiment in database
     */
    private void updatePostSentiment(int postId, double sentimentScore, String sentimentLabel) {
        try {
            String sql = "UPDATE posts SET sentiment_score = ?, sentiment_label = ? WHERE id = ?";
            
            try (Connection conn = databaseManager.getConnection();
                 PreparedStatement pstmt = conn.prepareStatement(sql)) {
                
                pstmt.setDouble(1, sentimentScore);
                pstmt.setString(2, sentimentLabel);
                pstmt.setInt(3, postId);
                
                pstmt.executeUpdate();
            }
            
        } catch (SQLException e) {
            logger.error("Error updating post sentiment for post ID: {}", postId, e);
        }
    }

    /**
     * Update campaign sentiment metrics
     */
    private void updateCampaignSentimentMetrics(int campaignId, double sentimentScore) {
        try {
            String sql = """
                INSERT INTO analytics (campaign_id, metric_name, metric_value) 
                VALUES (?, 'sentiment_score', ?)
                ON CONFLICT DO NOTHING
                """;
            
            try (Connection conn = databaseManager.getConnection();
                 PreparedStatement pstmt = conn.prepareStatement(sql)) {
                
                pstmt.setInt(1, campaignId);
                pstmt.setDouble(2, sentimentScore);
                
                pstmt.executeUpdate();
            }
            
        } catch (SQLException e) {
            logger.error("Error updating campaign sentiment metrics for campaign ID: {}", campaignId, e);
        }
    }

    /**
     * Get campaign metrics
     */
    public CampaignMetrics getCampaignMetrics(int campaignId) {
        return campaignMetricsCache.get(campaignId);
    }

    /**
     * Get user metrics
     */
    public UserMetrics getUserMetrics(String username) {
        return userMetricsCache.get(username);
    }

    /**
     * Get all campaign metrics
     */
    public Map<Integer, CampaignMetrics> getAllCampaignMetrics() {
        return new HashMap<>(campaignMetricsCache);
    }

    /**
     * Get all user metrics
     */
    public Map<String, UserMetrics> getAllUserMetrics() {
        return new HashMap<>(userMetricsCache);
    }

    /**
     * Get network analyzer instance
     */
    public SocialNetworkAnalyzer getNetworkAnalyzer() {
        return networkAnalyzer;
    }

    /**
     * Get sentiment analyzer instance
     */
    public SentimentAnalyzer getSentimentAnalyzer() {
        return sentimentAnalyzer;
    }

    /**
     * Shutdown the analytics engine
     */
    public void shutdown() {
        scheduler.shutdown();
        try {
            if (!scheduler.awaitTermination(10, TimeUnit.SECONDS)) {
                scheduler.shutdownNow();
            }
        } catch (InterruptedException e) {
            scheduler.shutdownNow();
            Thread.currentThread().interrupt();
        }
        logger.info("Analytics engine shutdown");
    }

    /**
     * Campaign metrics data class
     */
    public static class CampaignMetrics {
        private final int campaignId;
        private final String campaignName;
        private final String status;
        private final int totalPosts;
        private final int totalEngagement;
        private final double avgSentiment;
        private final int positivePosts;
        private final int negativePosts;

        public CampaignMetrics(int campaignId, String campaignName, String status, 
                              int totalPosts, int totalEngagement, double avgSentiment,
                              int positivePosts, int negativePosts) {
            this.campaignId = campaignId;
            this.campaignName = campaignName;
            this.status = status;
            this.totalPosts = totalPosts;
            this.totalEngagement = totalEngagement;
            this.avgSentiment = avgSentiment;
            this.positivePosts = positivePosts;
            this.negativePosts = negativePosts;
        }

        // Getters
        public int getCampaignId() { return campaignId; }
        public String getCampaignName() { return campaignName; }
        public String getStatus() { return status; }
        public int getTotalPosts() { return totalPosts; }
        public int getTotalEngagement() { return totalEngagement; }
        public double getAvgSentiment() { return avgSentiment; }
        public int getPositivePosts() { return positivePosts; }
        public int getNegativePosts() { return negativePosts; }

        @Override
        public String toString() {
            return String.format("CampaignMetrics{id=%d, name='%s', posts=%d, engagement=%d, sentiment=%.2f}",
                    campaignId, campaignName, totalPosts, totalEngagement, avgSentiment);
        }
    }

    /**
     * User metrics data class
     */
    public static class UserMetrics {
        private final String username;
        private final String email;
        private final String role;
        private final int totalPosts;
        private final int totalEngagement;
        private final double avgSentiment;

        public UserMetrics(String username, String email, String role, 
                          int totalPosts, int totalEngagement, double avgSentiment) {
            this.username = username;
            this.email = email;
            this.role = role;
            this.totalPosts = totalPosts;
            this.totalEngagement = totalEngagement;
            this.avgSentiment = avgSentiment;
        }

        // Getters
        public String getUsername() { return username; }
        public String getEmail() { return email; }
        public String getRole() { return role; }
        public int getTotalPosts() { return totalPosts; }
        public int getTotalEngagement() { return totalEngagement; }
        public double getAvgSentiment() { return avgSentiment; }

        @Override
        public String toString() {
            return String.format("UserMetrics{username='%s', posts=%d, engagement=%d, sentiment=%.2f}",
                    username, totalPosts, totalEngagement, avgSentiment);
        }
    }
}
