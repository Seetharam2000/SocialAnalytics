package com.socialanalytics.database;

import java.sql.*;
import java.util.Properties;
import org.slf4j.Logger;
import com.socialanalytics.utils.LoggerUtil;

/**
 * Database manager for PostgreSQL connections and operations
 */
public class DatabaseManager {
    private static final Logger logger = LoggerUtil.getLogger(DatabaseManager.class);
    private static DatabaseManager instance;
    private Connection connection;
    private static final String DB_URL = "jdbc:postgresql://localhost:5432/social_analytics";
    private static final String DB_USER = "postgres";
    private static final String DB_PASSWORD = "password";

    private DatabaseManager() {}

    public static synchronized DatabaseManager getInstance() {
        if (instance == null) {
            instance = new DatabaseManager();
        }
        return instance;
    }

    public void initializeDatabase() throws SQLException {
        try {
            // Load PostgreSQL JDBC driver
            Class.forName("org.postgresql.Driver");
            
            Properties props = new Properties();
            props.setProperty("user", DB_USER);
            props.setProperty("password", DB_PASSWORD);
            props.setProperty("ssl", "false");
            
            connection = DriverManager.getConnection(DB_URL, props);
            logger.info("Connected to PostgreSQL database");
            
            // Create tables if they don't exist
            createTables();
            
        } catch (ClassNotFoundException e) {
            logger.error("PostgreSQL JDBC driver not found", e);
            throw new SQLException("Database driver not found", e);
        }
    }

    private void createTables() throws SQLException {
        String createUsersTable = """
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role VARCHAR(20) DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_login TIMESTAMP
            )
            """;

        String createCampaignsTable = """
            CREATE TABLE IF NOT EXISTS campaigns (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                status VARCHAR(20) DEFAULT 'active',
                platforms TEXT[],
                start_date DATE,
                end_date DATE,
                created_by INTEGER REFERENCES users(id),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """;

        String createPostsTable = """
            CREATE TABLE IF NOT EXISTS posts (
                id SERIAL PRIMARY KEY,
                content TEXT NOT NULL,
                platform VARCHAR(50) NOT NULL,
                author VARCHAR(100),
                engagement_count INTEGER DEFAULT 0,
                sentiment_score DECIMAL(3,2),
                campaign_id INTEGER REFERENCES campaigns(id),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """;

        String createAnalyticsTable = """
            CREATE TABLE IF NOT EXISTS analytics (
                id SERIAL PRIMARY KEY,
                campaign_id INTEGER REFERENCES campaigns(id),
                metric_name VARCHAR(50) NOT NULL,
                metric_value DECIMAL(15,2) NOT NULL,
                recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """;

        String createSocialGraphTable = """
            CREATE TABLE IF NOT EXISTS social_graph (
                id SERIAL PRIMARY KEY,
                source_user VARCHAR(100) NOT NULL,
                target_user VARCHAR(100) NOT NULL,
                relationship_type VARCHAR(50),
                strength DECIMAL(3,2) DEFAULT 1.0,
                platform VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """;

        try (Statement stmt = connection.createStatement()) {
            stmt.execute(createUsersTable);
            stmt.execute(createCampaignsTable);
            stmt.execute(createPostsTable);
            stmt.execute(createAnalyticsTable);
            stmt.execute(createSocialGraphTable);
            logger.info("Database tables created successfully");
        }
    }

    public Connection getConnection() throws SQLException {
        if (connection == null || connection.isClosed()) {
            initializeDatabase();
        }
        return connection;
    }

    public void close() {
        try {
            if (connection != null && !connection.isClosed()) {
                connection.close();
                logger.info("Database connection closed");
            }
        } catch (SQLException e) {
            logger.error("Error closing database connection", e);
        }
    }

    // User management methods
    public boolean authenticateUser(String username, String password) throws SQLException {
        String sql = "SELECT password_hash FROM users WHERE username = ? OR email = ?";
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setString(1, username);
            pstmt.setString(2, username);
            
            try (ResultSet rs = pstmt.executeQuery()) {
                if (rs.next()) {
                    String storedHash = rs.getString("password_hash");
                    return BCrypt.checkpw(password, storedHash);
                }
            }
        }
        return false;
    }

    public boolean createUser(String username, String email, String password) throws SQLException {
        String sql = "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)";
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setString(1, username);
            pstmt.setString(2, email);
            pstmt.setString(3, BCrypt.hashpw(password, BCrypt.gensalt()));
            
            int result = pstmt.executeUpdate();
            return result > 0;
        }
    }

    // Campaign management methods
    public ResultSet getCampaigns() throws SQLException {
        String sql = """
            SELECT c.*, u.username as created_by_name 
            FROM campaigns c 
            LEFT JOIN users u ON c.created_by = u.id 
            ORDER BY c.created_at DESC
            """;
        return connection.createStatement().executeQuery(sql);
    }

    public boolean createCampaign(String name, String description, String[] platforms, 
                                 Date startDate, Date endDate, int createdBy) throws SQLException {
        String sql = """
            INSERT INTO campaigns (name, description, platforms, start_date, end_date, created_by) 
            VALUES (?, ?, ?, ?, ?, ?)
            """;
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setString(1, name);
            pstmt.setString(2, description);
            pstmt.setArray(3, connection.createArrayOf("varchar", platforms));
            pstmt.setDate(4, startDate);
            pstmt.setDate(5, endDate);
            pstmt.setInt(6, createdBy);
            
            return pstmt.executeUpdate() > 0;
        }
    }

    // Analytics methods
    public ResultSet getAnalyticsData(int campaignId) throws SQLException {
        String sql = """
            SELECT metric_name, metric_value, recorded_at 
            FROM analytics 
            WHERE campaign_id = ? 
            ORDER BY recorded_at DESC
            """;
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setInt(1, campaignId);
            return pstmt.executeQuery();
        }
    }

    public void insertAnalyticsData(int campaignId, String metricName, double metricValue) throws SQLException {
        String sql = "INSERT INTO analytics (campaign_id, metric_name, metric_value) VALUES (?, ?, ?)";
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setInt(1, campaignId);
            pstmt.setString(2, metricName);
            pstmt.setDouble(3, metricValue);
            pstmt.executeUpdate();
        }
    }
}
