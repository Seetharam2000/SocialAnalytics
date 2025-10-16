const express = require('express');
const { getAIService } = require('../services/aiService');
const SocialPost = require('../models/SocialPost');
const Campaign = require('../models/Campaign');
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

// Analyze sentiment
router.post('/sentiment', authenticateToken, async (req, res) => {
  try {
    const { text, options = {} } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const aiService = getAIService();
    const sentiment = await aiService.analyzeSentiment(text, options);

    res.json({
      success: true,
      sentiment,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Sentiment analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Extract topics
router.post('/topics', authenticateToken, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const aiService = getAIService();
    const topics = await aiService.extractTopics(text);

    res.json({
      success: true,
      topics,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Topic extraction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Extract entities
router.post('/entities', authenticateToken, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const aiService = getAIService();
    const entities = await aiService.extractEntities(text);

    res.json({
      success: true,
      entities,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Entity extraction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate insights
router.post('/insights', authenticateToken, async (req, res) => {
  try {
    const { posts, campaign } = req.body;

    if (!posts || !Array.isArray(posts)) {
      return res.status(400).json({ error: 'Posts array is required' });
    }

    const aiService = getAIService();
    const insights = await aiService.generateInsights(posts, campaign);

    res.json({
      success: true,
      insights,
      generatedAt: new Date()
    });
  } catch (error) {
    logger.error('Insights generation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Predict trends
router.post('/predict-trends', authenticateToken, async (req, res) => {
  try {
    const { historicalData, timeframe = '7d' } = req.body;

    if (!historicalData) {
      return res.status(400).json({ error: 'Historical data is required' });
    }

    const aiService = getAIService();
    const predictions = await aiService.predictTrends(historicalData, timeframe);

    res.json({
      success: true,
      predictions,
      timeframe,
      predictedAt: new Date()
    });
  } catch (error) {
    logger.error('Trend prediction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate content
router.post('/generate-content', authenticateToken, async (req, res) => {
  try {
    const { prompt, platform = 'general', tone = 'professional' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const aiService = getAIService();
    const content = await aiService.generateContent(prompt, platform, tone);

    res.json({
      success: true,
      content,
      platform,
      tone,
      generatedAt: new Date()
    });
  } catch (error) {
    logger.error('Content generation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Analyze multimedia content
router.post('/multimedia', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const aiService = getAIService();
    const analysis = await aiService.analyzeMultimediaContent(content);

    res.json({
      success: true,
      analysis,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Multimedia analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Detect crisis
router.post('/detect-crisis', authenticateToken, async (req, res) => {
  try {
    const { posts, threshold = -0.5 } = req.body;

    if (!posts || !Array.isArray(posts)) {
      return res.status(400).json({ error: 'Posts array is required' });
    }

    const aiService = getAIService();
    const crisisAnalysis = await aiService.detectCrisis(posts, threshold);

    res.json({
      success: true,
      crisisAnalysis,
      threshold,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Crisis detection error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get trend predictions for campaign
router.get('/campaign/:campaignId/trends', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { timeframe = '7d' } = req.query;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get historical data
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    const posts = await SocialPost.find({
      campaignId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: -1 });

    if (posts.length === 0) {
      return res.json({
        success: true,
        predictions: [],
        message: 'No historical data available for trend prediction'
      });
    }

    // Prepare historical data for AI analysis
    const historicalData = posts.map(post => ({
      date: post.createdAt,
      engagement: post.engagement.total,
      sentiment: post.sentiment.score,
      reach: post.reach.total,
      platform: post.platform,
      content: post.content.text,
      hashtags: post.content.hashtags
    }));

    const aiService = getAIService();
    const predictions = await aiService.predictTrends(historicalData, timeframe);

    res.json({
      success: true,
      predictions,
      timeframe,
      dataPoints: posts.length,
      predictedAt: new Date()
    });
  } catch (error) {
    logger.error('Campaign trend prediction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get optimal posting times
router.get('/campaign/:campaignId/optimal-times', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { platform } = req.query;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get posts for analysis
    const query = { campaignId };
    if (platform) query.platform = platform;

    const posts = await SocialPost.find(query).sort({ createdAt: -1 });

    if (posts.length === 0) {
      return res.json({
        success: true,
        optimalTimes: [],
        message: 'No data available for optimal time analysis'
      });
    }

    // Analyze posting times and engagement
    const timeAnalysis = {};
    
    posts.forEach(post => {
      const hour = post.createdAt.getHours();
      const dayOfWeek = post.createdAt.getDay();
      const key = `${dayOfWeek}-${hour}`;
      
      if (!timeAnalysis[key]) {
        timeAnalysis[key] = {
          dayOfWeek,
          hour,
          posts: 0,
          totalEngagement: 0,
          avgSentiment: 0,
          count: 0
        };
      }
      
      timeAnalysis[key].posts += 1;
      timeAnalysis[key].totalEngagement += post.engagement.total;
      timeAnalysis[key].avgSentiment += post.sentiment.score;
      timeAnalysis[key].count += 1;
    });

    // Calculate averages and engagement rates
    const optimalTimes = Object.values(timeAnalysis)
      .map(time => ({
        ...time,
        avgEngagement: time.totalEngagement / time.posts,
        avgSentiment: time.avgSentiment / time.count,
        engagementRate: time.totalEngagement / time.posts
      }))
      .sort((a, b) => b.engagementRate - a.engagementRate)
      .slice(0, 10);

    res.json({
      success: true,
      optimalTimes,
      platform: platform || 'all',
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Optimal times analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get viral content predictions
router.get('/campaign/:campaignId/viral-predictions', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { timeframe = '7d' } = req.query;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get recent posts
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    const posts = await SocialPost.find({
      campaignId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: -1 });

    if (posts.length === 0) {
      return res.json({
        success: true,
        predictions: [],
        message: 'No data available for viral prediction'
      });
    }

    // Analyze viral potential
    const viralPredictions = posts.map(post => {
      const timeSincePost = Date.now() - post.createdAt.getTime();
      const hoursSincePost = timeSincePost / (1000 * 60 * 60);
      
      // Calculate viral score
      const engagementRate = post.engagement.total / Math.max(hoursSincePost, 1);
      const sentimentBoost = Math.max(0, post.sentiment.score) * 0.3;
      const hashtagBoost = post.content.hashtags.length * 0.1;
      
      const viralScore = engagementRate + sentimentBoost + hashtagBoost;
      
      return {
        postId: post._id,
        content: post.content.text.substring(0, 100),
        platform: post.platform,
        viralScore,
        engagement: post.engagement.total,
        sentiment: post.sentiment.score,
        hashtags: post.content.hashtags,
        createdAt: post.createdAt,
        isViral: viralScore > 100
      };
    }).sort((a, b) => b.viralScore - a.viralScore);

    res.json({
      success: true,
      predictions: viralPredictions.slice(0, 20),
      timeframe,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Viral prediction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get audience insights
router.get('/campaign/:campaignId/audience-insights', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { timeframe = '30d' } = req.query;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get posts for analysis
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    const posts = await SocialPost.find({
      campaignId,
      createdAt: { $gte: startDate }
    });

    if (posts.length === 0) {
      return res.json({
        success: true,
        insights: [],
        message: 'No data available for audience analysis'
      });
    }

    // Analyze audience demographics and behavior
    const audienceInsights = {
      totalPosts: posts.length,
      totalEngagement: posts.reduce((sum, post) => sum + post.engagement.total, 0),
      avgSentiment: posts.reduce((sum, post) => sum + post.sentiment.score, 0) / posts.length,
      platformDistribution: {},
      topHashtags: {},
      engagementPatterns: {},
      sentimentTrends: {}
    };

    // Platform distribution
    posts.forEach(post => {
      if (!audienceInsights.platformDistribution[post.platform]) {
        audienceInsights.platformDistribution[post.platform] = 0;
      }
      audienceInsights.platformDistribution[post.platform]++;
    });

    // Top hashtags
    posts.forEach(post => {
      post.content.hashtags.forEach(hashtag => {
        if (!audienceInsights.topHashtags[hashtag]) {
          audienceInsights.topHashtags[hashtag] = 0;
        }
        audienceInsights.topHashtags[hashtag]++;
      });
    });

    // Engagement patterns by hour
    posts.forEach(post => {
      const hour = post.createdAt.getHours();
      if (!audienceInsights.engagementPatterns[hour]) {
        audienceInsights.engagementPatterns[hour] = { posts: 0, engagement: 0 };
      }
      audienceInsights.engagementPatterns[hour].posts++;
      audienceInsights.engagementPatterns[hour].engagement += post.engagement.total;
    });

    // Sort and limit top hashtags
    audienceInsights.topHashtags = Object.entries(audienceInsights.topHashtags)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .reduce((obj, [key, value]) => {
        obj[key] = value;
        return obj;
      }, {});

    res.json({
      success: true,
      insights: audienceInsights,
      timeframe,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Audience insights error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
