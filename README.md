# Social Media Analytics Platform

A comprehensive Java-based social media analytics platform built with JavaFX, PostgreSQL, JGraphT, and NLP libraries.

## Features

- **Multi-Platform Integration**: Support for Facebook, Twitter, Instagram, LinkedIn
- **Real-time Monitoring**: Live sentiment analysis and trend detection
- **AI-Powered Analytics**: Advanced sentiment analysis using Stanford CoreNLP
- **Social Network Analysis**: Graph algorithms for influence detection and community analysis
- **Force-Directed Visualization**: Interactive network graphs with real-time animation
- **Crisis Management**: Automated alert system for negative sentiment spikes
- **Team Collaboration**: Multi-user dashboard with role-based access
- **Predictive Analytics**: Trend prediction and growth analysis

## Technologies Used

- **JavaFX**: Modern UI framework for desktop applications
- **PostgreSQL**: Robust relational database with JDBC
- **JGraphT**: Advanced graph algorithms for social network analysis
- **Stanford CoreNLP**: Natural language processing for sentiment analysis
- **Maven**: Dependency management and build automation
- **SLF4J + Logback**: Comprehensive logging system

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- PostgreSQL 12+
- At least 4GB RAM (for NLP models)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd social-media-analytics
   ```

2. **Set up PostgreSQL database**
   ```sql
   CREATE DATABASE social_analytics;
   CREATE USER social_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE social_analytics TO social_user;
   ```

3. **Configure database connection**
   Update the database connection settings in `src/main/java/com/socialanalytics/database/DatabaseManager.java`:
   ```java
   private static final String DB_URL = "jdbc:postgresql://localhost:5432/social_analytics";
   private static final String DB_USER = "social_user";
   private static final String DB_PASSWORD = "your_password";
   ```

4. **Install dependencies**
   ```bash
   mvn clean install
   ```

## Running the Application

### Development Mode
```bash
mvn javafx:run
```

### Production Mode
```bash
mvn clean package
java -jar target/social-media-analytics-1.0.0.jar
```

## Application Structure

```
src/main/java/com/socialanalytics/
├── SocialAnalyticsApp.java          # Main application entry point
├── database/
│   ├── DatabaseManager.java         # PostgreSQL connection and operations
│   └── BCrypt.java                  # Password hashing utility
├── ui/
│   ├── LoginController.java         # Login screen with black theme
│   ├── DashboardController.java     # Main dashboard
│   ├── CampaignsController.java     # Campaign management
│   ├── AnalyticsController.java     # Analytics dashboard
│   ├── RealTimeController.java      # Real-time monitoring
│   ├── CrisisController.java        # Crisis management
│   ├── TeamController.java          # Team management
│   └── SettingsController.java      # Application settings
├── analytics/
│   ├── AnalyticsEngine.java         # Core analytics processing
│   └── SocialNetworkAnalyzer.java   # JGraphT-based network analysis
├── nlp/
│   └── SentimentAnalyzer.java       # Stanford CoreNLP sentiment analysis
├── visualization/
│   └── GraphVisualizer.java         # Force-directed graph visualization
└── utils/
    └── LoggerUtil.java              # Logging utilities
```

## Key Features

### 1. Social Network Analysis
- **Influence Detection**: PageRank algorithm to identify key influencers
- **Community Detection**: Girvan-Newman clustering for community analysis
- **Centrality Measures**: Betweenness and closeness centrality calculations
- **Network Statistics**: Density, connectivity, and growth metrics

### 2. Sentiment Analysis
- **Real-time Processing**: Continuous sentiment analysis of social media posts
- **Multi-level Analysis**: Sentence and document-level sentiment scoring
- **Emotional Keywords**: Detection of positive/negative emotional indicators
- **Trend Analysis**: Sentiment trend tracking over time

### 3. Force-Directed Visualization
- **Interactive Graphs**: Click-to-select nodes and highlight connections
- **Real-time Animation**: Smooth force-directed layout updates
- **Community Coloring**: Visual distinction of detected communities
- **Customizable Parameters**: Adjustable force and damping settings

### 4. Crisis Management
- **Automated Alerts**: Real-time detection of negative sentiment spikes
- **Response Tracking**: Crisis resolution time and satisfaction metrics
- **Escalation Management**: Automated escalation for high-severity issues
- **Historical Analysis**: Crisis pattern recognition and prevention

## Configuration

### Database Schema
The application automatically creates the following tables:
- `users`: User accounts and authentication
- `campaigns`: Marketing campaigns and their metadata
- `posts`: Social media posts with sentiment scores
- `analytics`: Campaign and user metrics
- `social_graph`: User relationships and network data

### Analytics Processing
- **Sentiment Analysis**: Runs every 5 minutes for new posts
- **Network Analysis**: Updates every 15 minutes
- **Metrics Cache**: Refreshes every 10 minutes
- **Crisis Monitoring**: Continuous real-time monitoring

## Usage

1. **Login**: Use the black-themed login screen to authenticate
2. **Dashboard**: View key metrics and recent activity
3. **Campaigns**: Create and manage social media campaigns
4. **Analytics**: Explore detailed analytics and trends
5. **Real-time**: Monitor live social media activity
6. **Crisis Management**: Handle negative sentiment alerts
7. **Team**: Manage team members and collaboration
8. **Settings**: Configure notifications and integrations

## Performance Considerations

- **NLP Models**: Stanford CoreNLP models require significant memory (2-3GB)
- **Database**: PostgreSQL should have adequate memory for analytics queries
- **Graph Processing**: Large networks may require increased heap size
- **Real-time Processing**: Consider scaling for high-volume social media data

## Troubleshooting

### Common Issues

1. **Out of Memory Error**
   ```bash
   java -Xmx4g -jar target/social-media-analytics-1.0.0.jar
   ```

2. **Database Connection Issues**
   - Verify PostgreSQL is running
   - Check connection credentials
   - Ensure database exists

3. **NLP Model Loading Errors**
   - Verify Stanford CoreNLP models are downloaded
   - Check available memory
   - Review log files for specific errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the troubleshooting section
- Review log files in the `logs/` directory
- Create an issue in the repository