const express = require('express');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const SocialPost = require('../models/SocialPost');
const { getPrivacyMiddleware } = require('../middleware/privacy');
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

// Get privacy settings
router.get('/settings', authenticateToken, (req, res) => {
  try {
    const privacyMiddleware = getPrivacyMiddleware();
    const settings = privacyMiddleware.getPrivacySettings();

    res.json({
      success: true,
      settings,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get privacy settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update privacy settings (admin only)
router.put('/settings', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);
    
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const privacyMiddleware = getPrivacyMiddleware();
    privacyMiddleware.updatePrivacySettings(req.body);

    res.json({
      success: true,
      message: 'Privacy settings updated successfully',
      settings: privacyMiddleware.getPrivacySettings(),
      updatedAt: new Date()
    });
  } catch (error) {
    logger.error('Update privacy settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's data
router.get('/my-data', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get user data
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user's campaigns
    const campaigns = await Campaign.find({ userId });

    // Get user's posts
    const posts = await SocialPost.find({ userId });

    // Get user's teams
    const teams = await User.findById(userId).populate('teams');

    const userData = {
      profile: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        company: user.company,
        preferences: user.preferences,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      },
      campaigns: campaigns.map(campaign => ({
        id: campaign._id,
        name: campaign.name,
        status: campaign.status,
        platforms: campaign.platforms,
        createdAt: campaign.createdAt,
        updatedAt: campaign.updatedAt
      })),
      posts: posts.map(post => ({
        id: post._id,
        platform: post.platform,
        content: post.content.text,
        engagement: post.engagement,
        sentiment: post.sentiment,
        createdAt: post.createdAt
      })),
      teams: teams.teams || [],
      gamification: user.gamification,
      socialAccounts: user.socialAccounts.map(account => ({
        platform: account.platform,
        username: account.username,
        isActive: account.isActive,
        lastSync: account.lastSync
      }))
    };

    res.json({
      success: true,
      data: userData,
      exportedAt: new Date(),
      format: 'JSON',
      size: JSON.stringify(userData).length
    });
  } catch (error) {
    logger.error('Get user data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Export user data
router.post('/export-data', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { format = 'json' } = req.body;

    // Get user data
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user's campaigns
    const campaigns = await Campaign.find({ userId });

    // Get user's posts
    const posts = await SocialPost.find({ userId });

    const exportData = {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        company: user.company,
        preferences: user.preferences,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      },
      campaigns: campaigns.map(campaign => ({
        id: campaign._id,
        name: campaign.name,
        status: campaign.status,
        platforms: campaign.platforms,
        goals: campaign.goals,
        metrics: campaign.metrics,
        createdAt: campaign.createdAt,
        updatedAt: campaign.updatedAt
      })),
      posts: posts.map(post => ({
        id: post._id,
        platform: post.platform,
        content: post.content,
        engagement: post.engagement,
        sentiment: post.sentiment,
        virality: post.virality,
        reach: post.reach,
        createdAt: post.createdAt
      })),
      gamification: user.gamification,
      socialAccounts: user.socialAccounts,
      exportMetadata: {
        exportedAt: new Date(),
        format,
        totalCampaigns: campaigns.length,
        totalPosts: posts.length,
        dataRetentionPolicy: '90 days',
        gdprCompliant: true
      }
    };

    // Log data export
    logger.info('User data exported', {
      userId,
      format,
      campaignsCount: campaigns.length,
      postsCount: posts.length,
      timestamp: new Date()
    });

    res.json({
      success: true,
      data: exportData,
      exportedAt: new Date(),
      format,
      size: JSON.stringify(exportData).length
    });
  } catch (error) {
    logger.error('Export user data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete user data
router.delete('/my-data', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { confirmDeletion } = req.body;

    if (!confirmDeletion) {
      return res.status(400).json({ 
        error: 'Deletion confirmation required',
        message: 'You must confirm deletion by setting confirmDeletion to true'
      });
    }

    // Delete user's posts
    await SocialPost.deleteMany({ userId });

    // Delete user's campaigns
    await Campaign.deleteMany({ userId });

    // Delete user account
    await User.findByIdAndDelete(userId);

    // Log data deletion
    logger.info('User data deleted', {
      userId,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'All user data has been deleted successfully',
      deletedAt: new Date()
    });
  } catch (error) {
    logger.error('Delete user data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update consent
router.post('/consent', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { consentType, granted, preferences = {} } = req.body;

    if (!consentType || typeof granted !== 'boolean') {
      return res.status(400).json({ error: 'Consent type and granted status are required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user preferences
    user.preferences = {
      ...user.preferences,
      ...preferences,
      consent: {
        ...user.preferences.consent,
        [consentType]: {
          granted,
          grantedAt: new Date(),
          ip: req.ip,
          userAgent: req.get('User-Agent')
        }
      }
    };

    await user.save();

    // Log consent update
    logger.info('User consent updated', {
      userId,
      consentType,
      granted,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Consent updated successfully',
      consentType,
      granted,
      updatedAt: new Date()
    });
  } catch (error) {
    logger.error('Update consent error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get consent status
router.get('/consent', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const consentStatus = {
      general: user.preferences.consent?.general || { granted: false },
      analytics: user.preferences.consent?.analytics || { granted: false },
      marketing: user.preferences.consent?.marketing || { granted: false },
      cookies: user.preferences.consent?.cookies || { granted: false }
    };

    res.json({
      success: true,
      consent: consentStatus,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get consent status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Data portability request
router.post('/portability-request', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { requestType, format = 'json' } = req.body;

    if (!requestType) {
      return res.status(400).json({ error: 'Request type is required' });
    }

    // Log portability request
    logger.info('Data portability request received', {
      userId,
      requestType,
      format,
      timestamp: new Date()
    });

    // Generate portability token (in production, this would be a secure token)
    const portabilityToken = `port_${Date.now()}_${userId}`;

    res.json({
      success: true,
      message: 'Data portability request received',
      requestType,
      format,
      portabilityToken,
      estimatedProcessingTime: '24-48 hours',
      requestedAt: new Date()
    });
  } catch (error) {
    logger.error('Data portability request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Privacy audit log
router.get('/audit-log', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { limit = 50, offset = 0 } = req.query;

    // In a real implementation, this would query an audit log database
    // For now, return mock audit log data
    const auditLog = [
      {
        id: 'audit_1',
        action: 'data_export',
        userId,
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        ip: '192.168.1.1',
        userAgent: 'Mozilla/5.0...',
        details: 'User exported personal data'
      },
      {
        id: 'audit_2',
        action: 'consent_update',
        userId,
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
        ip: '192.168.1.1',
        userAgent: 'Mozilla/5.0...',
        details: 'User updated marketing consent'
      }
    ];

    res.json({
      success: true,
      auditLog: auditLog.slice(parseInt(offset), parseInt(offset) + parseInt(limit)),
      total: auditLog.length,
      limit: parseInt(limit),
      offset: parseInt(offset),
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get audit log error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Privacy policy
router.get('/policy', (req, res) => {
  try {
    const privacyPolicy = {
      version: '1.0',
      lastUpdated: new Date(),
      sections: {
        dataCollection: {
          title: 'Data Collection',
          content: 'We collect data to provide our social media analytics services...'
        },
        dataUsage: {
          title: 'Data Usage',
          content: 'Your data is used to generate insights and analytics...'
        },
        dataSharing: {
          title: 'Data Sharing',
          content: 'We do not sell your personal data to third parties...'
        },
        dataRetention: {
          title: 'Data Retention',
          content: 'We retain your data for 90 days unless you request deletion...'
        },
        userRights: {
          title: 'Your Rights',
          content: 'You have the right to access, modify, or delete your data...'
        },
        cookies: {
          title: 'Cookies',
          content: 'We use cookies to improve your experience...'
        },
        contact: {
          title: 'Contact',
          content: 'For privacy concerns, contact us at privacy@example.com'
        }
      },
      gdprCompliant: true,
      ccpaCompliant: true
    };

    res.json({
      success: true,
      policy: privacyPolicy,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get privacy policy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
