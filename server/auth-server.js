const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// Mock user data
const users = [
  {
    id: 1,
    email: 'admin@socialanalytics.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: admin123
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    company: 'SocialAnalytics Inc'
  }
];

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        company: user.company
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, company } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        success: false, 
        message: 'All required fields must be provided' 
      });
    }

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: users.length + 1,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: 'member',
      company: company || ''
    };

    users.push(newUser);

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: newUser.id, 
        email: newUser.email, 
        role: newUser.role 
      },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role,
        company: newUser.company
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Auth server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'Auth server test endpoint working' });
});

// Dashboard endpoints
app.get('/api/analytics/dashboard', (req, res) => {
  res.json({
    success: true,
    data: {
      metrics: {
        totalPosts: 1247,
        totalEngagement: 45632,
        totalReach: 234567,
        viralPosts: 23,
        avgSentiment: 0.75,
        growthRate: 12.5,
        successRate: 85.2
      },
      campaigns: [
        { id: 1, name: 'Summer Campaign', status: 'active', mentions: 234 },
        { id: 2, name: 'Product Launch', status: 'completed', mentions: 567 },
        { id: 3, name: 'Brand Awareness', status: 'active', mentions: 123 }
      ],
      trendingTopics: [
        { tag: 'socialmedia', count: 89 },
        { tag: 'marketing', count: 67 },
        { tag: 'analytics', count: 45 }
      ],
      topPosts: [
        { content: 'Amazing product launch!', platform: 'twitter', engagement: 1234 },
        { content: 'Check out our new features', platform: 'facebook', engagement: 987 },
        { content: 'Behind the scenes', platform: 'instagram', engagement: 756 }
      ]
    }
  });
});

// Campaigns endpoints
app.get('/api/campaigns', (req, res) => {
  res.json({
    success: true,
    data: {
      campaigns: [
        {
          _id: '1',
          name: 'Summer Campaign 2024',
          description: 'Promoting summer products',
          status: 'active',
          platforms: ['facebook', 'instagram', 'twitter'],
          timeline: {
            startDate: '2024-06-01',
            endDate: '2024-08-31'
          },
          metrics: {
            totalMentions: 1234,
            totalEngagement: 5678
          },
          collaborators: ['admin', 'manager1']
        },
        {
          _id: '2',
          name: 'Product Launch',
          description: 'New product announcement',
          status: 'completed',
          platforms: ['facebook', 'twitter', 'linkedin'],
          timeline: {
            startDate: '2024-05-01',
            endDate: '2024-05-31'
          },
          metrics: {
            totalMentions: 2345,
            totalEngagement: 8901
          },
          collaborators: ['admin']
        }
      ]
    }
  });
});

app.get('/api/campaigns/:id', (req, res) => {
  const campaignId = req.params.id;
  res.json({
    success: true,
    data: {
      campaign: {
        _id: campaignId,
        name: 'Campaign Details',
        description: 'Detailed campaign information',
        status: 'active',
        platforms: ['facebook', 'instagram', 'twitter'],
        timeline: {
          startDate: '2024-06-01',
          endDate: '2024-08-31'
        },
        metrics: {
          totalMentions: 1234,
          totalEngagement: 5678,
          totalReach: 23456,
          avgSentiment: 0.78
        },
        collaborators: ['admin', 'manager1']
      }
    }
  });
});

// Analytics endpoints
app.get('/api/analytics', (req, res) => {
  res.json({
    success: true,
    data: {
      metrics: {
        totalPosts: 1247,
        totalEngagement: 45632,
        totalReach: 234567,
        viralPosts: 23
      },
      topPosts: [
        { content: 'Amazing product launch!', platform: 'twitter', engagement: 1234 },
        { content: 'Check out our new features', platform: 'facebook', engagement: 987 }
      ],
      trendingTopics: {
        hashtags: [
          { tag: 'socialmedia', count: 89 },
          { tag: 'marketing', count: 67 }
        ]
      },
      campaigns: [
        { id: 1, name: 'Summer Campaign', metrics: { totalMentions: 234 } },
        { id: 2, name: 'Product Launch', metrics: { totalMentions: 567 } }
      ]
    }
  });
});

// Crisis management endpoints
app.get('/api/crisis/alerts', (req, res) => {
  res.json({
    success: true,
    data: {
      crises: [
        {
          id: '1',
          title: 'Negative Sentiment Spike',
          description: 'Sudden increase in negative mentions',
          status: 'active',
          severity: 'medium',
          mentions: 45,
          affectedUsers: 123,
          createdAt: new Date().toISOString(),
          resolvedAt: null
        },
        {
          id: '2',
          title: 'Brand Mention Crisis',
          description: 'Major brand reputation issue detected',
          status: 'resolved',
          severity: 'high',
          mentions: 89,
          affectedUsers: 456,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          resolvedAt: new Date().toISOString()
        }
      ],
      settings: {
        negativeSentimentThreshold: 70,
        mentionSpikeThreshold: 200,
        responseTimeGoal: 30,
        avgResponseTime: 25
      }
    }
  });
});

// Team management endpoints
app.get('/api/team/members', (req, res) => {
  res.json({
    success: true,
    data: {
      members: [
        {
          id: '1',
          name: 'Admin User',
          email: 'admin@socialanalytics.com',
          role: 'admin',
          status: 'active',
          joinedAt: '2024-01-01',
          lastActiveAt: new Date().toISOString(),
          campaigns: ['1', '2'],
          points: 1250
        },
        {
          id: '2',
          name: 'Manager One',
          email: 'manager@socialanalytics.com',
          role: 'manager',
          status: 'active',
          joinedAt: '2024-02-01',
          lastActiveAt: new Date(Date.now() - 3600000).toISOString(),
          campaigns: ['1'],
          points: 890
        }
      ]
    }
  });
});

app.get('/api/team/stats', (req, res) => {
  res.json({
    success: true,
    data: {
      newMembersThisMonth: 2,
      pendingInvites: 1
    }
  });
});

// Real-time data endpoint
app.get('/api/analytics/realtime', (req, res) => {
  res.json({
    success: true,
    data: {
      trendingTopics: [
        { tag: 'socialmedia', count: 89 },
        { tag: 'marketing', count: 67 },
        { tag: 'analytics', count: 45 }
      ]
    }
  });
});

// User stats endpoint
app.get('/api/analytics/user-stats/:userId', (req, res) => {
  res.json({
    success: true,
    data: {
      totalCampaigns: 5,
      totalPosts: 234,
      totalEngagement: 12345,
      growthRate: 15.2,
      successRate: 88.5,
      viralPosts: 12
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Auth Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔐 Login endpoint: http://localhost:${PORT}/api/auth/login`);
  console.log(`👤 Register endpoint: http://localhost:${PORT}/api/auth/register`);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
