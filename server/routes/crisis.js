const express = require('express');
const Campaign = require('../models/Campaign');
const SocialPost = require('../models/SocialPost');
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

// Get crisis alerts
router.get('/alerts', authenticateToken, async (req, res) => {
  try {
    const { severity, status, timeframe = '7d' } = req.query;
    const userId = req.user.userId;

    // Calculate date range
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Build query
    const query = { userId };
    if (severity) query['alerts.severity'] = severity;
    if (status) query['alerts.isRead'] = status === 'read';

    const campaigns = await Campaign.find(query);

    // Extract alerts
    let alerts = [];
    campaigns.forEach(campaign => {
      campaign.alerts.forEach(alert => {
        if (alert.createdAt >= startDate) {
          alerts.push({
            id: alert._id,
            campaignId: campaign._id,
            campaignName: campaign.name,
            type: alert.type,
            severity: alert.severity,
            message: alert.message,
            data: alert.data,
            isRead: alert.isRead,
            createdAt: alert.createdAt
          });
        }
      });
    });

    // Sort by severity and date
    alerts.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
      if (severityDiff !== 0) return severityDiff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.json({
      success: true,
      alerts,
      total: alerts.length,
      unread: alerts.filter(alert => !alert.isRead).length,
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get crisis alerts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Acknowledge crisis alert
router.post('/alerts/:alertId/acknowledge', authenticateToken, async (req, res) => {
  try {
    const { alertId } = req.params;
    const userId = req.user.userId;

    // Find campaign with this alert
    const campaign = await Campaign.findOne({
      userId,
      'alerts._id': alertId
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    // Update alert status
    const alert = campaign.alerts.id(alertId);
    if (alert) {
      alert.isRead = true;
      await campaign.save();
    }

    res.json({
      success: true,
      message: 'Alert acknowledged successfully',
      alertId,
      acknowledgedAt: new Date()
    });
  } catch (error) {
    logger.error('Acknowledge alert error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Resolve crisis
router.post('/:crisisId/resolve', authenticateToken, async (req, res) => {
  try {
    const { crisisId } = req.params;
    const { resolution } = req.body;
    const userId = req.user.userId;

    if (!resolution) {
      return res.status(400).json({ error: 'Resolution details are required' });
    }

    // Find campaign
    const campaign = await Campaign.findOne({
      _id: crisisId,
      userId
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // Add resolution to campaign
    campaign.alerts.push({
      type: 'crisis',
      severity: 'info',
      message: `Crisis resolved: ${resolution}`,
      data: { resolution, resolvedBy: userId },
      isRead: true
    });

    await campaign.save();

    res.json({
      success: true,
      message: 'Crisis resolved successfully',
      crisisId,
      resolution,
      resolvedAt: new Date()
    });
  } catch (error) {
    logger.error('Resolve crisis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get crisis history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d', severity } = req.query;
    const userId = req.user.userId;

    // Calculate date range
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Build query
    const query = { userId };
    if (severity) query['alerts.severity'] = severity;

    const campaigns = await Campaign.find(query);

    // Extract crisis history
    let crisisHistory = [];
    campaigns.forEach(campaign => {
      campaign.alerts.forEach(alert => {
        if (alert.type === 'crisis' && alert.createdAt >= startDate) {
          crisisHistory.push({
            id: alert._id,
            campaignId: campaign._id,
            campaignName: campaign.name,
            severity: alert.severity,
            message: alert.message,
            data: alert.data,
            isRead: alert.isRead,
            createdAt: alert.createdAt
          });
        }
      });
    });

    // Sort by date
    crisisHistory.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Calculate crisis statistics
    const stats = {
      total: crisisHistory.length,
      critical: crisisHistory.filter(c => c.severity === 'critical').length,
      high: crisisHistory.filter(c => c.severity === 'high').length,
      medium: crisisHistory.filter(c => c.severity === 'medium').length,
      low: crisisHistory.filter(c => c.severity === 'low').length,
      resolved: crisisHistory.filter(c => c.isRead).length,
      unresolved: crisisHistory.filter(c => !c.isRead).length
    };

    res.json({
      success: true,
      history: crisisHistory,
      stats,
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get crisis history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create crisis response
router.post('/:crisisId/response', authenticateToken, async (req, res) => {
  try {
    const { crisisId } = req.params;
    const { response } = req.body;
    const userId = req.user.userId;

    if (!response) {
      return res.status(400).json({ error: 'Response content is required' });
    }

    // Find campaign
    const campaign = await Campaign.findOne({
      _id: crisisId,
      userId
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // Add response to campaign
    campaign.alerts.push({
      type: 'crisis',
      severity: 'info',
      message: `Crisis response created: ${response}`,
      data: { response, createdBy: userId },
      isRead: true
    });

    await campaign.save();

    res.json({
      success: true,
      message: 'Crisis response created successfully',
      crisisId,
      response,
      createdAt: new Date()
    });
  } catch (error) {
    logger.error('Create crisis response error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get crisis dashboard
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get active campaigns
    const campaigns = await Campaign.find({ userId, status: 'active' });

    // Get recent posts for crisis analysis
    const recentPosts = await SocialPost.find({
      userId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    });

    // Calculate crisis metrics
    const crisisMetrics = {
      totalCampaigns: campaigns.length,
      activeCrises: 0,
      criticalAlerts: 0,
      highAlerts: 0,
      mediumAlerts: 0,
      lowAlerts: 0,
      totalPosts: recentPosts.length,
      negativePosts: recentPosts.filter(post => post.sentiment.score < -0.3).length,
      avgSentiment: recentPosts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(recentPosts.length, 1)
    };

    // Count alerts by severity
    campaigns.forEach(campaign => {
      campaign.alerts.forEach(alert => {
        if (alert.type === 'crisis' && !alert.isRead) {
          crisisMetrics.activeCrises++;
          crisisMetrics[`${alert.severity}Alerts`]++;
        }
      });
    });

    // Get recent crisis alerts
    let recentAlerts = [];
    campaigns.forEach(campaign => {
      campaign.alerts.forEach(alert => {
        if (alert.type === 'crisis' && alert.createdAt >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) {
          recentAlerts.push({
            id: alert._id,
            campaignId: campaign._id,
            campaignName: campaign.name,
            severity: alert.severity,
            message: alert.message,
            isRead: alert.isRead,
            createdAt: alert.createdAt
          });
        }
      });
    });

    // Sort by severity and date
    recentAlerts.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
      if (severityDiff !== 0) return severityDiff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    // Get sentiment trends
    const sentimentTrends = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
      const dayPosts = recentPosts.filter(post => 
        post.createdAt.toDateString() === date.toDateString()
      );
      
      const avgSentiment = dayPosts.length > 0 
        ? dayPosts.reduce((sum, post) => sum + post.sentiment.score, 0) / dayPosts.length
        : 0;
      
      sentimentTrends.push({
        date: date.toISOString().split('T')[0],
        sentiment: avgSentiment,
        posts: dayPosts.length
      });
    }

    res.json({
      success: true,
      metrics: crisisMetrics,
      recentAlerts: recentAlerts.slice(0, 10),
      sentimentTrends,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get crisis dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Detect crisis for specific campaign
router.post('/detect/:campaignId', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { threshold = -0.5 } = req.body;
    const userId = req.user.userId;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get recent posts
    const recentPosts = await SocialPost.find({
      campaignId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    });

    if (recentPosts.length === 0) {
      return res.json({
        success: true,
        crisisDetected: false,
        message: 'No recent posts to analyze'
      });
    }

    // Analyze crisis
    const aiService = getAIService();
    const crisisAnalysis = await aiService.detectCrisis(recentPosts, threshold);

    // Add alert if crisis detected
    if (crisisAnalysis.isCrisis) {
      await campaign.addAlert({
        type: 'crisis',
        severity: crisisAnalysis.severity,
        message: `Crisis detected: ${crisisAnalysis.avgSentiment} sentiment, ${crisisAnalysis.negativeRatio} negative ratio`,
        data: crisisAnalysis
      });
    }

    res.json({
      success: true,
      crisisDetected: crisisAnalysis.isCrisis,
      analysis: crisisAnalysis,
      threshold,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Detect crisis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get crisis recommendations
router.get('/recommendations/:campaignId', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const userId = req.user.userId;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get recent posts
    const recentPosts = await SocialPost.find({
      campaignId,
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
    });

    if (recentPosts.length === 0) {
      return res.json({
        success: true,
        recommendations: [],
        message: 'No recent posts to analyze'
      });
    }

    // Generate recommendations based on crisis analysis
    const aiService = getAIService();
    const crisisAnalysis = await aiService.detectCrisis(recentPosts);

    const recommendations = [];

    if (crisisAnalysis.isCrisis) {
      recommendations.push({
        type: 'immediate',
        priority: 'high',
        title: 'Address Negative Sentiment',
        description: 'Negative sentiment detected. Consider responding to negative comments and addressing concerns.',
        actions: [
          'Monitor mentions closely',
          'Prepare response strategy',
          'Consider pausing scheduled posts',
          'Engage with concerned customers'
        ]
      });

      if (crisisAnalysis.severity === 'critical') {
        recommendations.push({
          type: 'escalation',
          priority: 'critical',
          title: 'Activate Crisis Management Protocol',
          description: 'Critical crisis detected. Immediate action required.',
          actions: [
            'Notify senior management',
            'Prepare official statement',
            'Monitor all channels',
            'Consider external PR support'
          ]
        });
      }
    } else {
      recommendations.push({
        type: 'prevention',
        priority: 'medium',
        title: 'Maintain Positive Sentiment',
        description: 'Current sentiment is positive. Continue monitoring and maintain engagement.',
        actions: [
          'Continue regular monitoring',
          'Maintain engagement levels',
          'Watch for early warning signs',
          'Keep response team ready'
        ]
      });
    }

    // Add general recommendations
    recommendations.push({
      type: 'general',
      priority: 'low',
      title: 'Regular Monitoring',
      description: 'Set up regular monitoring to catch issues early.',
      actions: [
        'Set up automated alerts',
        'Schedule regular reviews',
        'Train team on crisis response',
        'Update crisis management plan'
      ]
    });

    res.json({
      success: true,
      recommendations,
      crisisAnalysis,
      generatedAt: new Date()
    });
  } catch (error) {
    logger.error('Get crisis recommendations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
