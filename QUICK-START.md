# Quick Start Guide - Social Media Analytics Platform

## 🚀 Fast Setup (Windows)

### Step 1: Install Prerequisites
Run these scripts in order:

```bash
# 1. Install Java (if not already installed)
# Download from: https://adoptium.net/ (Java 17+)

# 2. Install Maven
install-maven.bat

# 3. Install PostgreSQL
install-postgresql.bat

# 4. Setup the Java application
setup-java-app.bat
```

### Step 2: Run the Application
```bash
run.bat
```

## 📋 Manual Setup (If scripts don't work)

### 1. Install Java 17+
- Download from: https://adoptium.net/
- Install and add to PATH

### 2. Install Maven
- Download from: https://maven.apache.org/download.cgi
- Extract to `C:\maven`
- Add `C:\maven\bin` to PATH

### 3. Install PostgreSQL
- Download from: https://www.postgresql.org/download/windows/
- Install with default settings
- Remember the postgres password

### 4. Create Database
```sql
CREATE DATABASE social_analytics;
CREATE USER social_user WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE social_analytics TO social_user;
```

### 5. Build and Run
```bash
mvn clean compile
mvn javafx:run
```

## 🔧 Troubleshooting

### Maven not found
- Run `install-maven.bat` as administrator
- Restart command prompt after installation

### Java not found
- Install Java 17+ from https://adoptium.net/
- Add Java to PATH environment variable

### PostgreSQL connection failed
- Make sure PostgreSQL service is running
- Check if port 5432 is available
- Verify database credentials

### Build fails
- Check internet connection (needs to download dependencies)
- Ensure Java 17+ is installed
- Try running as administrator

## 📱 Application Features

Once running, you'll have access to:

- **Login Screen** - Black-themed authentication
- **Dashboard** - Key metrics and overview
- **Campaigns** - Create and manage social media campaigns
- **Analytics** - Detailed analytics and trends
- **Real-time** - Live social media monitoring
- **Crisis Management** - Handle negative sentiment alerts
- **Team** - Manage team members
- **Settings** - Configure notifications and integrations

## 🎯 Default Login
- **Username**: admin
- **Password**: admin123

## 📊 Technologies Used
- JavaFX (UI)
- PostgreSQL (Database)
- JGraphT (Graph Algorithms)
- Stanford CoreNLP (Sentiment Analysis)
- Force-directed Visualization

## 🆘 Need Help?
1. Check the logs in `logs/` directory
2. Ensure all prerequisites are installed
3. Run scripts as administrator
4. Check Windows firewall settings
