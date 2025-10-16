const express = require('express');
const Campaign = require('../models/Campaign');
const SocialPost = require('../models/SocialPost');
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

// Get all campaigns
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;
    const userId = req.user.userId;

    // Build query
    const query = { userId };
    if (status) query.status = status;

    const campaigns = await Campaign.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    const total = await Campaign.countDocuments(query);

    res.json({
      success: true,
      campaigns,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get campaigns error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single campaign
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      success: true,
      campaign,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new campaign
router.post('/', authenticateToken, async (req, res) => {
  try {
    const campaignData = req.body;
    const userId = req.user.userId;

    // Validate required fields
    const { name, platforms, timeline } = campaignData;
    if (!name || !platforms || !timeline) {
      return res.status(400).json({ error: 'Name, platforms, and timeline are required' });
    }

    // Create campaign
    const campaign = new Campaign({
      ...campaignData,
      userId
    });

    await campaign.save();

    res.status(201).json({
      success: true,
      campaign,
      message: 'Campaign created successfully',
      createdAt: new Date()
    });
  } catch (error) {
    logger.error('Create campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update campaign
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const userId = req.user.userId;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update campaign
    Object.assign(campaign, updateData);
    await campaign.save();

    res.json({
      success: true,
      campaign,
      message: 'Campaign updated successfully',
      updatedAt: new Date()
    });
  } catch (error) {
    logger.error('Update campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete campaign
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete associated posts
    await SocialPost.deleteMany({ campaignId: id });

    // Delete campaign
    await Campaign.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Campaign deleted successfully',
      deletedAt: new Date()
    });
  } catch (error) {
    logger.error('Delete campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add collaborator to campaign
router.post('/:id/collaborators', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { userId: collaboratorId, role = 'viewer', permissions = [] } = req.body;
    const userId = req.user.userId;

    if (!collaboratorId) {
      return res.status(400).json({ error: 'Collaborator user ID is required' });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await campaign.addCollaborator(collaboratorId, role, permissions);

    res.json({
      success: true,
      message: 'Collaborator added successfully',
      collaboratorId,
      role,
      permissions,
      addedAt: new Date()
    });
  } catch (error) {
    logger.error('Add collaborator error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove collaborator from campaign
router.delete('/:id/collaborators/:userId', authenticateToken, async (req, res) => {
  try {
    const { id, userId: collaboratorId } = req.params;
    const userId = req.user.userId;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await campaign.removeCollaborator(collaboratorId);

    res.json({
      success: true,
      message: 'Collaborator removed successfully',
      collaboratorId,
      removedAt: new Date()
    });
  } catch (error) {
    logger.error('Remove collaborator error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get campaign posts
router.get('/:id/posts', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 50, offset = 0, platform, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const userId = req.user.userId;

    // Verify campaign access
    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Build query
    const query = { campaignId: id };
    if (platform) query.platform = platform;

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const posts = await SocialPost.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    const total = await SocialPost.countDocuments(query);

    res.json({
      success: true,
      posts,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
      campaignId: id,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get campaign posts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get campaign insights
router.get('/:id/insights', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { timeframe = '30d' } = req.query;
    const userId = req.user.userId;

    // Verify campaign access
    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Calculate date range
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Get posts for the time period
    const posts = await SocialPost.find({
      campaignId: id,
      createdAt: { $gte: startDate }
    });

    // Calculate insights
    const insights = {
      totalPosts: posts.length,
      totalEngagement: posts.reduce((sum, post) => sum + post.engagement.total, 0),
      totalReach: posts.reduce((sum, post) => sum + post.reach.total, 0),
      avgSentiment: posts.length > 0 
        ? posts.reduce((sum, post) => sum + post.sentiment.score, 0) / posts.length
        : 0,
      viralPosts: posts.filter(post => post.virality.isViral).length,
      platformBreakdown: {},
      topHashtags: {},
      sentimentTrends: [],
      engagementTrends: []
    };

    // Platform breakdown
    campaign.platforms.forEach(platform => {
      const platformPosts = posts.filter(post => post.platform === platform);
      insights.platformBreakdown[platform] = {
        posts: platformPosts.length,
        engagement: platformPosts.reduce((sum, post) => sum + post.engagement.total, 0),
        reach: platformPosts.reduce((sum, post) => sum + post.reach.total, 0),
        avgSentiment: platformPosts.length > 0 
          ? platformPosts.reduce((sum, post) => sum + post.sentiment.score, 0) / platformPosts.length
          : 0
      };
    });

    // Top hashtags
    posts.forEach(post => {
      post.content.hashtags.forEach(hashtag => {
        if (!insights.topHashtags[hashtag]) {
          insights.topHashtags[hashtag] = 0;
        }
        insights.topHashtags[hashtag]++;
      });
    });

    // Sort and limit top hashtags
    insights.topHashtags = Object.entries(insights.topHashtags)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .reduce((obj, [key, value]) => {
        obj[key] = value;
        return obj;
      }, {});

    // Sentiment trends (daily)
    const sentimentTrends = {};
    posts.forEach(post => {
      const date = post.createdAt.toISOString().slice(0, 10);
      if (!sentimentTrends[date]) {
        sentimentTrends[date] = { sentiment: 0, count: 0 };
      }
      sentimentTrends[date].sentiment += post.sentiment.score;
      sentimentTrends[date].count++;
    });

    insights.sentimentTrends = Object.entries(sentimentTrends).map(([date, data]) => ({
      date,
      sentiment: data.sentiment / data.count,
      count: data.count
    }));

    // Engagement trends (daily)
    const engagementTrends = {};
    posts.forEach(post => {
      const date = post.createdAt.toISOString().slice(0, 10);
      if (!engagementTrends[date]) {
        engagementTrends[date] = { engagement: 0, count: 0 };
      }
      engagementTrends[date].engagement += post.engagement.total;
      engagementTrends[date].count++;
    });

    insights.engagementTrends = Object.entries(engagementTrends).map(([date, data]) => ({
      date,
      engagement: data.engagement,
      count: data.count
    }));

    res.json({
      success: true,
      insights,
      campaignId: id,
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get campaign insights error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start campaign
router.post('/:id/start', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (campaign.status !== 'draft') {
      return res.status(400).json({ error: 'Campaign is not in draft status' });
    }

    campaign.status = 'active';
    await campaign.save();

    res.json({
      success: true,
      message: 'Campaign started successfully',
      campaign,
      startedAt: new Date()
    });
  } catch (error) {
    logger.error('Start campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Pause campaign
router.post('/:id/pause', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (campaign.status !== 'active') {
      return res.status(400).json({ error: 'Campaign is not active' });
    }

    campaign.status = 'paused';
    await campaign.save();

    res.json({
      success: true,
      message: 'Campaign paused successfully',
      campaign,
      pausedAt: new Date()
    });
  } catch (error) {
    logger.error('Pause campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Complete campaign
router.post('/:id/complete', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!['active', 'paused'].includes(campaign.status)) {
      return res.status(400).json({ error: 'Campaign is not active or paused' });
    }

    campaign.status = 'completed';
    await campaign.save();

    res.json({
      success: true,
      message: 'Campaign completed successfully',
      campaign,
      completedAt: new Date()
    });
  } catch (error) {
    logger.error('Complete campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
