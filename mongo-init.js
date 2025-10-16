// MongoDB initialization script
db = db.getSiblingDB('social-analytics');

// Create collections with proper indexes
db.createCollection('users');
db.createCollection('campaigns');
db.createCollection('socialposts');
db.createCollection('teams');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "socialAccounts.platform": 1 });
db.users.createIndex({ "gamification.points": -1 });
db.users.createIndex({ "createdAt": -1 });

db.campaigns.createIndex({ "userId": 1 });
db.campaigns.createIndex({ "teamId": 1 });
db.campaigns.createIndex({ "status": 1 });
db.campaigns.createIndex({ "timeline.startDate": 1, "timeline.endDate": 1 });
db.campaigns.createIndex({ "platforms": 1 });
db.campaigns.createIndex({ "hashtags": 1 });
db.campaigns.createIndex({ "keywords": 1 });
db.campaigns.createIndex({ "createdAt": -1 });

db.socialposts.createIndex({ "postId": 1 }, { unique: true });
db.socialposts.createIndex({ "platform": 1 });
db.socialposts.createIndex({ "campaignId": 1 });
db.socialposts.createIndex({ "userId": 1 });
db.socialposts.createIndex({ "metadata.publishedAt": -1 });
db.socialposts.createIndex({ "sentiment.score": 1 });
db.socialposts.createIndex({ "virality.score": -1 });
db.socialposts.createIndex({ "engagement.likes": -1 });
db.socialposts.createIndex({ "content.hashtags": 1 });
db.socialposts.createIndex({ "content.mentions": 1 });
db.socialposts.createIndex({ "virality.isViral": 1 });
db.socialposts.createIndex({ "virality.trending": 1 });
db.socialposts.createIndex({ "createdAt": -1 });

// Text search index
db.socialposts.createIndex({
  "content.text": "text",
  "content.hashtags": "text",
  "content.mentions": "text"
});

db.teams.createIndex({ "ownerId": 1 });
db.teams.createIndex({ "members.userId": 1 });
db.teams.createIndex({ "name": 1 });
db.teams.createIndex({ "isActive": 1 });
db.teams.createIndex({ "createdAt": -1 });

// Create a default admin user
db.users.insertOne({
  email: "admin@socialanalytics.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4/LewdBPj4", // password: admin123
  firstName: "Admin",
  lastName: "User",
  role: "admin",
  company: "SocialAnalytics",
  preferences: {
    theme: "light",
    notifications: {
      email: true,
      push: true,
      crisis: true
    }
  },
  socialAccounts: [],
  gamification: {
    points: 0,
    level: 1,
    badges: [],
    achievements: [],
    streak: 0,
    lastActive: new Date()
  },
  subscription: {
    plan: "enterprise",
    status: "active",
    startDate: new Date(),
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
    features: ["all"]
  },
  isActive: true,
  lastLogin: new Date(),
  loginCount: 0,
  createdAt: new Date(),
  updatedAt: new Date()
});

print("Database initialized successfully!");
print("Default admin user created: admin@socialanalytics.com / admin123");
