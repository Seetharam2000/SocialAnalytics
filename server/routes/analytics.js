const express = require('express');
const SocialPost = require('../models/SocialPost');
const Campaign = require('../models/Campaign');
const User = require('../models/User');
const { getAIService } = require('../services/aiService');
const logger = require('../utils/logger');

const router = express.Router();

// Middleware for authentication
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  const jwt = require('jsonwebtoken');
  jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Get dashboard analytics
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { timeframe = '7d', platform } = req.query;

    // Calculate date range
    const now = new Date();
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));

    // Build query
    const query = { userId, createdAt: { $gte: startDate } };
    if (platform) query.platform = platform;

    // Get campaigns
    const campaigns = await Campaign.find({ userId }).limit(10);
    
    // Get posts
    const posts = await SocialPost.find(query).sort({ createdAt: -1 });

    // Calculate metrics
    const metrics = calculateDashboardMetrics(posts, campaigns);

    // Get trending topics
    const trendingTopics = await getTrendingTopics(posts);

    // Get sentiment analysis
    const sentimentAnalysis = await analyzeSentimentTrends(posts);

    // Get top performing posts
    const topPosts = posts
      .sort((a, b) => b.engagement.total - a.engagement.total)
      .slice(0, 10);

    res.json({
      metrics,
      campaigns: campaigns.map(c => ({
        id: c._id,
        name: c.name,
        status: c.status,
        metrics: c.metrics,
        progress: c.getProgress()
      })),
      trendingTopics,
      sentimentAnalysis,
      topPosts: topPosts.map(p => ({
        id: p._id,
        platform: p.platform,
        content: p.content.text.substring(0, 100),
        engagement: p.engagement.total,
        sentiment: p.sentiment.score,
        createdAt: p.createdAt
      })),
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Dashboard analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get campaign analytics
router.get('/campaign/:campaignId', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { timeframe = '30d', granularity = 'daily' } = req.query;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Calculate date range
    const now = new Date();
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));

    // Get posts for this campaign
    const posts = await SocialPost.find({
      campaignId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: -1 });

    // Calculate campaign metrics
    const metrics = calculateCampaignMetrics(posts, campaign);

    // Get performance over time
    const performanceOverTime = calculatePerformanceOverTime(posts, granularity);

    // Get platform breakdown
    const platformBreakdown = calculatePlatformBreakdown(posts);

    // Get sentiment trends
    const sentimentTrends = calculateSentimentTrends(posts, granularity);

    // Get top hashtags
    const topHashtags = calculateTopHashtags(posts);

    // Get competitor analysis
    const competitorAnalysis = await analyzeCompetitors(campaign);

    // Get AI insights
    const aiInsights = await generateAIInsights(posts, campaign);

    res.json({
      campaign: {
        id: campaign._id,
        name: campaign.name,
        status: campaign.status,
        timeline: campaign.timeline,
        goals: campaign.goals
      },
      metrics,
      performanceOverTime,
      platformBreakdown,
      sentimentTrends,
      topHashtags,
      competitorAnalysis,
      aiInsights,
      posts: posts.slice(0, 50).map(p => ({
        id: p._id,
        platform: p.platform,
        content: p.content.text,
        engagement: p.engagement,
        sentiment: p.sentiment,
        virality: p.virality,
        createdAt: p.createdAt
      })),
      timeframe,
      granularity,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Campaign analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get real-time analytics
router.get('/realtime', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { campaignId } = req.query;

    let query = { userId };
    if (campaignId) query.campaignId = campaignId;

    // Get posts from last hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    query.createdAt = { $gte: oneHourAgo };

    const posts = await SocialPost.find(query).sort({ createdAt: -1 });

    // Calculate real-time metrics
    const realtimeMetrics = calculateRealtimeMetrics(posts);

    // Get live mentions
    const liveMentions = posts.filter(p => p.createdAt > new Date(Date.now() - 5 * 60 * 1000));

    // Get viral posts
    const viralPosts = posts.filter(p => p.virality.isViral);

    // Get sentiment alerts
    const sentimentAlerts = posts.filter(p => p.sentiment.score < -0.5);

    res.json({
      metrics: realtimeMetrics,
      liveMentions: liveMentions.map(p => ({
        id: p._id,
        platform: p.platform,
        content: p.content.text.substring(0, 100),
        sentiment: p.sentiment.score,
        engagement: p.engagement.total,
        createdAt: p.createdAt
      })),
      viralPosts: viralPosts.map(p => ({
        id: p._id,
        platform: p.platform,
        content: p.content.text.substring(0, 100),
        viralityScore: p.virality.score,
        engagement: p.engagement.total,
        createdAt: p.createdAt
      })),
      sentimentAlerts: sentimentAlerts.map(p => ({
        id: p._id,
        platform: p.platform,
        content: p.content.text.substring(0, 100),
        sentiment: p.sentiment.score,
        createdAt: p.createdAt
      })),
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Real-time analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get sentiment analysis
router.get('/sentiment', authenticateToken, async (req, res) => {
  try {
    const { campaignId, timeframe = '7d', platform } = req.query;

    // Calculate date range
    const now = new Date();
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));

    // Build query
    const query = { createdAt: { $gte: startDate } };
    if (campaignId) query.campaignId = campaignId;
    if (platform) query.platform = platform;

    const posts = await SocialPost.find(query);

    // Calculate sentiment metrics
    const sentimentMetrics = calculateSentimentMetrics(posts);

    // Get sentiment over time
    const sentimentOverTime = calculateSentimentOverTime(posts);

    // Get emotion analysis
    const emotionAnalysis = calculateEmotionAnalysis(posts);

    // Get vibe analysis
    const vibeAnalysis = calculateVibeAnalysis(posts);

    res.json({
      metrics: sentimentMetrics,
      overTime: sentimentOverTime,
      emotions: emotionAnalysis,
      vibe: vibeAnalysis,
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Sentiment analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get viral content analysis
router.get('/viral', authenticateToken, async (req, res) => {
  try {
    const { campaignId, timeframe = '7d', threshold = 1000 } = req.query;

    // Calculate date range
    const now = new Date();
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));

    // Build query
    const query = { 
      createdAt: { $gte: startDate },
      'virality.isViral': true,
      'virality.score': { $gte: threshold }
    };
    if (campaignId) query.campaignId = campaignId;

    const viralPosts = await SocialPost.find(query).sort({ 'virality.score': -1 });

    // Analyze viral content
    const viralAnalysis = analyzeViralContent(viralPosts);

    res.json({
      posts: viralPosts.map(p => ({
        id: p._id,
        platform: p.platform,
        content: p.content.text,
        viralityScore: p.virality.score,
        engagement: p.engagement,
        sentiment: p.sentiment,
        reach: p.reach,
        createdAt: p.createdAt
      })),
      analysis: viralAnalysis,
      threshold,
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Viral content analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper functions
function calculateDashboardMetrics(posts, campaigns) {
  const totalPosts = posts.length;
  const totalEngagement = posts.reduce((sum, post) => sum + post.engagement.total, 0);
  const totalReach = posts.reduce((sum, post) => sum + post.reach.total, 0);
  const avgSentiment = posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(totalPosts, 1);
  const viralPosts = posts.filter(p => p.virality.isViral).length;
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;

  return {
    totalPosts,
    totalEngagement,
    totalReach,
    avgSentiment,
    viralPosts,
    activeCampaigns,
    engagementRate: totalReach > 0 ? (totalEngagement / totalReach) * 100 : 0
  };
}

function calculateCampaignMetrics(posts, campaign) {
  const totalPosts = posts.length;
  const totalEngagement = posts.reduce((sum, post) => sum + post.engagement.total, 0);
  const totalReach = posts.reduce((sum, post) => sum + post.reach.total, 0);
  const avgSentiment = posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(totalPosts, 1);
  const viralPosts = posts.filter(p => p.virality.isViral).length;

  // Calculate goal progress
  const goalProgress = {
    reach: campaign.goals.reach ? (totalReach / campaign.goals.reach) * 100 : 0,
    engagement: campaign.goals.engagement ? (totalEngagement / campaign.goals.engagement) * 100 : 0,
    sentiment: campaign.goals.sentiment ? ((avgSentiment + 1) / 2) * 100 : 0
  };

  return {
    totalPosts,
    totalEngagement,
    totalReach,
    avgSentiment,
    viralPosts,
    goalProgress,
    engagementRate: totalReach > 0 ? (totalEngagement / totalReach) * 100 : 0
  };
}

function calculatePerformanceOverTime(posts, granularity) {
  const grouped = {};
  
  posts.forEach(post => {
    let key;
    if (granularity === 'hourly') {
      key = post.createdAt.toISOString().slice(0, 13) + ':00:00.000Z';
    } else if (granularity === 'daily') {
      key = post.createdAt.toISOString().slice(0, 10);
    } else if (granularity === 'weekly') {
      const week = Math.ceil(post.createdAt.getDate() / 7);
      key = `${post.createdAt.getFullYear()}-W${week}`;
    }
    
    if (!grouped[key]) {
      grouped[key] = { engagement: 0, reach: 0, sentiment: 0, count: 0 };
    }
    
    grouped[key].engagement += post.engagement.total;
    grouped[key].reach += post.reach.total;
    grouped[key].sentiment += post.sentiment.score;
    grouped[key].count += 1;
  });

  return Object.entries(grouped).map(([date, data]) => ({
    date,
    engagement: data.engagement,
    reach: data.reach,
    sentiment: data.sentiment / data.count,
    posts: data.count
  }));
}

function calculatePlatformBreakdown(posts) {
  const breakdown = {};
  
  posts.forEach(post => {
    if (!breakdown[post.platform]) {
      breakdown[post.platform] = { posts: 0, engagement: 0, reach: 0 };
    }
    
    breakdown[post.platform].posts += 1;
    breakdown[post.platform].engagement += post.engagement.total;
    breakdown[post.platform].reach += post.reach.total;
  });

  return Object.entries(breakdown).map(([platform, data]) => ({
    platform,
    posts: data.posts,
    engagement: data.engagement,
    reach: data.reach,
    engagementRate: data.reach > 0 ? (data.engagement / data.reach) * 100 : 0
  }));
}

function calculateSentimentTrends(posts, granularity) {
  const grouped = {};
  
  posts.forEach(post => {
    let key;
    if (granularity === 'hourly') {
      key = post.createdAt.toISOString().slice(0, 13) + ':00:00.000Z';
    } else if (granularity === 'daily') {
      key = post.createdAt.toISOString().slice(0, 10);
    }
    
    if (!grouped[key]) {
      grouped[key] = { positive: 0, negative: 0, neutral: 0, total: 0 };
    }
    
    if (post.sentiment.score > 0.1) grouped[key].positive++;
    else if (post.sentiment.score < -0.1) grouped[key].negative++;
    else grouped[key].neutral++;
    
    grouped[key].total++;
  });

  return Object.entries(grouped).map(([date, data]) => ({
    date,
    positive: (data.positive / data.total) * 100,
    negative: (data.negative / data.total) * 100,
    neutral: (data.neutral / data.total) * 100
  }));
}

function calculateTopHashtags(posts) {
  const hashtags = {};
  
  posts.forEach(post => {
    post.content.hashtags.forEach(tag => {
      hashtags[tag] = (hashtags[tag] || 0) + 1;
    });
  });

  return Object.entries(hashtags)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 20)
    .map(([tag, count]) => ({ tag, count }));
}

async function analyzeCompetitors(campaign) {
  // This would integrate with competitor analysis
  return {
    topCompetitors: [],
    marketShare: {},
    competitiveInsights: []
  };
}

async function generateAIInsights(posts, campaign) {
  try {
    const aiService = getAIService();
    return await aiService.generateInsights(posts, campaign);
  } catch (error) {
    logger.error('AI insights generation error:', error);
    return { insights: [] };
  }
}

function calculateRealtimeMetrics(posts) {
  const totalPosts = posts.length;
  const totalEngagement = posts.reduce((sum, post) => sum + post.engagement.total, 0);
  const avgSentiment = posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(totalPosts, 1);
  const viralPosts = posts.filter(p => p.virality.isViral).length;

  return {
    totalPosts,
    totalEngagement,
    avgSentiment,
    viralPosts,
    postsPerMinute: totalPosts / 60
  };
}

function calculateSentimentMetrics(posts) {
  const totalPosts = posts.length;
  const positivePosts = posts.filter(p => p.sentiment.score > 0.1).length;
  const negativePosts = posts.filter(p => p.sentiment.score < -0.1).length;
  const neutralPosts = posts.filter(p => Math.abs(p.sentiment.score) <= 0.1).length;
  
  const avgSentiment = posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(totalPosts, 1);
  const sentimentDistribution = {
    positive: (positivePosts / totalPosts) * 100,
    negative: (negativePosts / totalPosts) * 100,
    neutral: (neutralPosts / totalPosts) * 100
  };

  return {
    totalPosts,
    avgSentiment,
    sentimentDistribution,
    positivePosts,
    negativePosts,
    neutralPosts
  };
}

function calculateSentimentOverTime(posts) {
  const grouped = {};
  
  posts.forEach(post => {
    const date = post.createdAt.toISOString().slice(0, 10);
    if (!grouped[date]) {
      grouped[date] = { sentiment: 0, count: 0 };
    }
    grouped[date].sentiment += post.sentiment.score;
    grouped[date].count += 1;
  });

  return Object.entries(grouped).map(([date, data]) => ({
    date,
    sentiment: data.sentiment / data.count,
    count: data.count
  }));
}

function calculateEmotionAnalysis(posts) {
  const emotions = {
    joy: 0,
    sadness: 0,
    anger: 0,
    fear: 0,
    surprise: 0,
    disgust: 0
  };

  posts.forEach(post => {
    if (post.sentiment.emotions) {
      Object.keys(emotions).forEach(emotion => {
        emotions[emotion] += post.sentiment.emotions[emotion] || 0;
      });
    }
  });

  const total = posts.length;
  Object.keys(emotions).forEach(emotion => {
    emotions[emotion] = total > 0 ? emotions[emotion] / total : 0;
  });

  return emotions;
}

function calculateVibeAnalysis(posts) {
  const vibes = {
    energetic: 0,
    calm: 0,
    playful: 0,
    serious: 0,
    friendly: 0,
    aggressive: 0
  };

  posts.forEach(post => {
    if (post.sentiment.vibe) {
      Object.keys(vibes).forEach(vibe => {
        vibes[vibe] += post.sentiment.vibe[vibe] || 0;
      });
    }
  });

  const total = posts.length;
  Object.keys(vibes).forEach(vibe => {
    vibes[vibe] = total > 0 ? vibes[vibe] / total : 0;
  });

  return vibes;
}

function analyzeViralContent(posts) {
  const totalViralPosts = posts.length;
  const totalEngagement = posts.reduce((sum, post) => sum + post.engagement.total, 0);
  const avgViralityScore = posts.reduce((sum, post) => sum + post.virality.score, 0) / Math.max(totalViralPosts, 1);
  
  const platformBreakdown = {};
  posts.forEach(post => {
    if (!platformBreakdown[post.platform]) {
      platformBreakdown[post.platform] = 0;
    }
    platformBreakdown[post.platform]++;
  });

  return {
    totalViralPosts,
    totalEngagement,
    avgViralityScore,
    platformBreakdown,
    topPerformingPlatform: Object.entries(platformBreakdown)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'
  };
}

async function getTrendingTopics(posts) {
  const hashtags = {};
  const topics = {};
  
  posts.forEach(post => {
    post.content.hashtags.forEach(tag => {
      hashtags[tag] = (hashtags[tag] || 0) + 1;
    });
    
    if (post.aiAnalysis?.topics) {
      post.aiAnalysis.topics.forEach(topic => {
        topics[topic.name] = (topics[topic.name] || 0) + 1;
      });
    }
  });

  return {
    hashtags: Object.entries(hashtags)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10),
    topics: Object.entries(topics)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
  };
}

async function analyzeSentimentTrends(posts) {
  const sentimentTrends = calculateSentimentOverTime(posts);
  const emotionAnalysis = calculateEmotionAnalysis(posts);
  const vibeAnalysis = calculateVibeAnalysis(posts);

  return {
    trends: sentimentTrends,
    emotions: emotionAnalysis,
    vibe: vibeAnalysis
  };
}

module.exports = router;
