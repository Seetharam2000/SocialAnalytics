# SocialAnalytics Platform - Windows Setup Guide

This guide will help you set up and run the SocialAnalytics platform on Windows without Docker.

## Prerequisites

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (local or cloud) - [MongoDB Atlas](https://www.mongodb.com/atlas) (recommended)
- **Git** (optional) - [Download here](https://git-scm.com/)

## Quick Start

### Option 1: Automated Setup (Recommended)

1. **Run the setup script:**
   ```cmd
   setup-windows.bat
   ```

2. **Follow the prompts** to configure your environment

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

### Option 2: Manual Setup

1. **Install dependencies:**
   ```cmd
   npm run install-all
   ```

2. **Configure environment:**
   ```cmd
   copy env.example .env
   notepad .env
   ```

3. **Start the application:**
   ```cmd
   run-local.bat
   ```

## Detailed Setup Instructions

### Step 1: Install Node.js

1. Download Node.js LTS from [nodejs.org](https://nodejs.org/)
2. Run the installer and follow the setup wizard
3. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### Step 2: Set Up Database

#### Option A: MongoDB Atlas (Cloud - Recommended)

1. Sign up at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get your connection string
4. Update `.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/social-analytics
   ```

#### Option B: Local MongoDB

1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install MongoDB
3. Start MongoDB service
4. Update `.env` file:
   ```
   MONGODB_URI=mongodb://localhost:27017/social-analytics
   ```

### Step 3: Configure Environment

1. Copy the environment template:
   ```cmd
   copy env.example .env
   ```

2. Edit `.env` file with your settings:
   ```env
   # Required
   JWT_SECRET=your-super-secret-jwt-key-here
   OPENAI_API_KEY=your-openai-api-key-here
   MONGODB_URI=your-mongodb-connection-string
   
   # Optional (for social media integration)
   FACEBOOK_ACCESS_TOKEN=your-facebook-token
   INSTAGRAM_ACCESS_TOKEN=your-instagram-token
   TWITTER_BEARER_TOKEN=your-twitter-token
   ```

### Step 4: Install Dependencies

```cmd
# Install all dependencies
npm run install-all

# Or install individually
npm install
cd server && npm install
cd ../client && npm install
```

### Step 5: Start the Application

```cmd
# Start both servers
npm run dev

# Or use the batch file
run-local.bat
```

## Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

### Default Admin Credentials

- **Email**: admin@socialanalytics.com
- **Password**: admin123

⚠️ **Important**: Change the default password after first login!

## Development Commands

```cmd
# Start development servers
npm run dev

# Start only backend
cd server && npm run dev

# Start only frontend
cd client && npm start

# Build for production
npm run build

# Run tests
cd server && npm test
cd client && npm test
```

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
```cmd
# Check what's using port 3000 or 5000
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <process_id> /F
```

#### 2. MongoDB Connection Issues
- Check if MongoDB is running
- Verify connection string in `.env`
- Ensure network access (for Atlas)

#### 3. Node.js Version Issues
- Update to Node.js LTS version
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and reinstall

#### 4. Permission Issues
- Run Command Prompt as Administrator
- Check Windows Defender/antivirus settings
- Ensure ports 3000 and 5000 are not blocked

### Getting Help

1. **Check the logs** in the terminal windows
2. **Verify environment variables** in `.env` file
3. **Test API endpoints** using http://localhost:5000/api/health
4. **Check browser console** for frontend errors

## Project Structure

```
social-analytics-platform/
├── server/                 # Backend API
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   └── utils/             # Utilities
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   └── contexts/      # React contexts
├── setup-windows.bat      # Windows setup script
├── run-local.bat          # Start application
└── README-Windows.md      # This file
```

## Features

- ✅ **Real-time Monitoring** - Live social media tracking
- ✅ **AI Sentiment Analysis** - Advanced emotion detection
- ✅ **Crisis Management** - Automated alert system
- ✅ **Team Collaboration** - Multi-user support
- ✅ **Gamification** - Points, badges, leaderboards
- ✅ **Privacy Compliance** - GDPR/CCPA support
- ✅ **Modern UI** - Dark/light themes
- ✅ **Predictive Analytics** - Trend forecasting

## Next Steps

1. **Explore the Dashboard** - Navigate through different sections
2. **Create Campaigns** - Set up monitoring campaigns
3. **Connect Social Accounts** - Add your social media profiles
4. **Configure Alerts** - Set up crisis detection
5. **Invite Team Members** - Collaborate with your team

## Support

For issues and questions:
- Check the main README.md for detailed documentation
- Review the troubleshooting section above
- Ensure all prerequisites are installed correctly

---

**Happy Analyzing!** 🚀
