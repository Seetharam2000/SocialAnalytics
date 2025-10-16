const express = require('express');
const User = require('../models/User');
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

// Get leaderboard
router.get('/leaderboard/:type', authenticateToken, async (req, res) => {
  try {
    const { type } = req.params;
    const { timeframe = '30d', limit = 10 } = req.query;

    let leaderboard = [];

    switch (type) {
      case 'users':
        leaderboard = await User.getLeaderboard(parseInt(limit));
        break;
      case 'campaigns':
        // Calculate campaign leaderboard based on engagement
        const days = parseInt(timeframe.replace('d', ''));
        const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

        const campaigns = await Campaign.find({
          status: 'active',
          createdAt: { $gte: startDate }
        });

        const campaignStats = await Promise.all(
          campaigns.map(async (campaign) => {
            const posts = await SocialPost.find({
              campaignId: campaign._id,
              createdAt: { $gte: startDate }
            });

            const totalEngagement = posts.reduce((sum, post) => sum + post.engagement.total, 0);
            const totalReach = posts.reduce((sum, post) => sum + post.reach.total, 0);
            const avgSentiment = posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(posts.length, 1);

            return {
              id: campaign._id,
              name: campaign.name,
              userId: campaign.userId,
              totalEngagement,
              totalReach,
              avgSentiment,
              posts: posts.length,
              score: totalEngagement + (avgSentiment * 1000) // Combined score
            };
          })
        );

        leaderboard = campaignStats
          .sort((a, b) => b.score - a.score)
          .slice(0, parseInt(limit));
        break;
      case 'posts':
        // Calculate post leaderboard based on virality
        const days2 = parseInt(timeframe.replace('d', ''));
        const startDate2 = new Date(Date.now() - (days2 * 24 * 60 * 60 * 1000));

        const posts = await SocialPost.find({
          createdAt: { $gte: startDate2 },
          'virality.isViral': true
        })
          .sort({ 'virality.score': -1 })
          .limit(parseInt(limit))
          .populate('campaignId', 'name userId');

        leaderboard = posts.map(post => ({
          id: post._id,
          content: post.content.text.substring(0, 100),
          platform: post.platform,
          viralityScore: post.virality.score,
          engagement: post.engagement.total,
          sentiment: post.sentiment.score,
          campaignName: post.campaignId?.name,
          userId: post.userId,
          createdAt: post.createdAt
        }));
        break;
      default:
        return res.status(400).json({ error: 'Invalid leaderboard type' });
    }

    res.json({
      success: true,
      leaderboard,
      type,
      timeframe,
      limit: parseInt(limit),
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user achievements
router.get('/achievements/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const requestingUserId = req.user.userId;

    // Check if user can view achievements
    if (userId !== requestingUserId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get all possible achievements
    const allAchievements = [
      {
        id: 'first_campaign',
        name: 'First Campaign',
        description: 'Create your first campaign',
        icon: '🎯',
        points: 50,
        unlocked: user.gamification.badges.includes('first_campaign')
      },
      {
        id: 'campaign_master',
        name: 'Campaign Master',
        description: 'Create 5 or more campaigns',
        icon: '🏆',
        points: 200,
        unlocked: user.gamification.badges.includes('campaign_master')
      },
      {
        id: 'viral_post',
        name: 'Viral Post',
        description: 'Get your first viral post',
        icon: '🔥',
        points: 300,
        unlocked: user.gamification.badges.includes('viral_post')
      },
      {
        id: 'sentiment_expert',
        name: 'Sentiment Expert',
        description: 'Achieve 80% positive sentiment',
        icon: '😊',
        points: 150,
        unlocked: user.gamification.badges.includes('sentiment_expert')
      },
      {
        id: 'crisis_manager',
        name: 'Crisis Manager',
        description: 'Successfully resolve a crisis',
        icon: '🛡️',
        points: 400,
        unlocked: user.gamification.badges.includes('crisis_manager')
      },
      {
        id: 'team_player',
        name: 'Team Player',
        description: 'Join a team',
        icon: '👥',
        points: 100,
        unlocked: user.gamification.badges.includes('team_player')
      },
      {
        id: 'analytics_pro',
        name: 'Analytics Pro',
        description: 'Generate 10 insights',
        icon: '📊',
        points: 250,
        unlocked: user.gamification.badges.includes('analytics_pro')
      },
      {
        id: 'social_butterfly',
        name: 'Social Butterfly',
        description: 'Connect 3 social media accounts',
        icon: '🦋',
        points: 200,
        unlocked: user.gamification.badges.includes('social_butterfly')
      }
    ];

    // Check for new achievements
    const newAchievements = [];
    
    // Check first campaign
    const campaigns = await Campaign.find({ userId });
    if (campaigns.length >= 1 && !user.gamification.badges.includes('first_campaign')) {
      newAchievements.push('first_campaign');
    }
    
    // Check campaign master
    if (campaigns.length >= 5 && !user.gamification.badges.includes('campaign_master')) {
      newAchievements.push('campaign_master');
    }
    
    // Check viral post
    const viralPosts = await SocialPost.find({
      userId,
      'virality.isViral': true
    });
    if (viralPosts.length >= 1 && !user.gamification.badges.includes('viral_post')) {
      newAchievements.push('viral_post');
    }
    
    // Check sentiment expert
    const recentPosts = await SocialPost.find({
      userId,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });
    if (recentPosts.length > 0) {
      const positivePosts = recentPosts.filter(post => post.sentiment.score > 0.1);
      const positiveRatio = positivePosts.length / recentPosts.length;
      if (positiveRatio >= 0.8 && !user.gamification.badges.includes('sentiment_expert')) {
        newAchievements.push('sentiment_expert');
      }
    }
    
    // Check social butterfly
    if (user.socialAccounts.length >= 3 && !user.gamification.badges.includes('social_butterfly')) {
      newAchievements.push('social_butterfly');
    }

    // Unlock new achievements
    for (const achievementId of newAchievements) {
      await user.addBadge(achievementId);
    }

    // Update achievements list
    const updatedAchievements = allAchievements.map(achievement => ({
      ...achievement,
      unlocked: user.gamification.badges.includes(achievement.id)
    }));

    res.json({
      success: true,
      achievements: updatedAchievements,
      newAchievements,
      totalPoints: user.gamification.points,
      level: user.gamification.level,
      badges: user.gamification.badges,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get achievements error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add points to user
router.post('/points', authenticateToken, async (req, res) => {
  try {
    const { userId, points, reason } = req.body;
    const requestingUserId = req.user.userId;

    // Check if user can add points
    if (userId !== requestingUserId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.addPoints(points, reason);

    res.json({
      success: true,
      message: 'Points added successfully',
      points,
      reason,
      totalPoints: user.gamification.points,
      level: user.gamification.level,
      addedAt: new Date()
    });
  } catch (error) {
    logger.error('Add points error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Unlock badge
router.post('/badges', authenticateToken, async (req, res) => {
  try {
    const { userId, badgeId } = req.body;
    const requestingUserId = req.user.userId;

    // Check if user can unlock badge
    if (userId !== requestingUserId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.addBadge(badgeId);

    res.json({
      success: true,
      message: 'Badge unlocked successfully',
      badgeId,
      badges: user.gamification.badges,
      unlockedAt: new Date()
    });
  } catch (error) {
    logger.error('Unlock badge error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get team stats
router.get('/team/:teamId', authenticateToken, async (req, res) => {
  try {
    const { teamId } = req.params;
    const { timeframe = '30d' } = req.query;

    // Verify team access (simplified - in production, check team membership)
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Get team campaigns
    const campaigns = await Campaign.find({
      teamId,
      createdAt: { $gte: startDate }
    });

    // Get team posts
    const posts = await SocialPost.find({
      campaignId: { $in: campaigns.map(c => c._id) },
      createdAt: { $gte: startDate }
    });

    // Calculate team stats
    const teamStats = {
      totalCampaigns: campaigns.length,
      totalPosts: posts.length,
      totalEngagement: posts.reduce((sum, post) => sum + post.engagement.total, 0),
      totalReach: posts.reduce((sum, post) => sum + post.reach.total, 0),
      avgSentiment: posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(posts.length, 1),
      viralPosts: posts.filter(post => post.virality.isViral).length,
      teamPoints: 0, // Would be calculated from team achievements
      teamLevel: 1, // Would be calculated from team points
      achievements: []
    };

    // Calculate team points based on performance
    teamStats.teamPoints = Math.floor(
      teamStats.totalEngagement * 0.1 +
      teamStats.totalReach * 0.05 +
      teamStats.viralPosts * 100 +
      teamStats.totalCampaigns * 50
    );

    // Calculate team level
    teamStats.teamLevel = Math.floor(teamStats.teamPoints / 1000) + 1;

    res.json({
      success: true,
      teamStats,
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get team stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get campaign stats
router.get('/campaign/:campaignId', authenticateToken, async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { timeframe = '30d' } = req.query;
    const userId = req.user.userId;

    // Verify campaign access
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Get campaign posts
    const posts = await SocialPost.find({
      campaignId,
      createdAt: { $gte: startDate }
    });

    // Calculate campaign stats
    const campaignStats = {
      totalPosts: posts.length,
      totalEngagement: posts.reduce((sum, post) => sum + post.engagement.total, 0),
      totalReach: posts.reduce((sum, post) => sum + post.reach.total, 0),
      avgSentiment: posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(posts.length, 1),
      viralPosts: posts.filter(post => post.virality.isViral).length,
      campaignPoints: 0,
      campaignLevel: 1,
      achievements: []
    };

    // Calculate campaign points
    campaignStats.campaignPoints = Math.floor(
      campaignStats.totalEngagement * 0.1 +
      campaignStats.totalReach * 0.05 +
      campaignStats.viralPosts * 100 +
      campaignStats.totalPosts * 10
    );

    // Calculate campaign level
    campaignStats.campaignLevel = Math.floor(campaignStats.campaignPoints / 500) + 1;

    // Check for campaign achievements
    if (campaignStats.viralPosts >= 1) {
      campaignStats.achievements.push('viral_campaign');
    }
    if (campaignStats.avgSentiment >= 0.5) {
      campaignStats.achievements.push('positive_campaign');
    }
    if (campaignStats.totalEngagement >= 10000) {
      campaignStats.achievements.push('high_engagement');
    }

    res.json({
      success: true,
      campaignStats,
      timeframe,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get campaign stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user gamification dashboard
router.get('/dashboard/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const requestingUserId = req.user.userId;

    // Check if user can view dashboard
    if (userId !== requestingUserId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user's campaigns
    const campaigns = await Campaign.find({ userId });

    // Get user's posts
    const posts = await SocialPost.find({ userId });

    // Calculate user stats
    const userStats = {
      totalCampaigns: campaigns.length,
      totalPosts: posts.length,
      totalEngagement: posts.reduce((sum, post) => sum + post.engagement.total, 0),
      totalReach: posts.reduce((sum, post) => sum + post.reach.total, 0),
      viralPosts: posts.filter(post => post.virality.isViral).length,
      points: user.gamification.points,
      level: user.gamification.level,
      badges: user.gamification.badges,
      streak: user.gamification.streak,
      lastActive: user.gamification.lastActive
    };

    // Get recent achievements
    const recentAchievements = user.gamification.achievements
      .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
      .slice(0, 5);

    // Calculate progress to next level
    const currentLevelPoints = (user.gamification.level - 1) * 1000;
    const nextLevelPoints = user.gamification.level * 1000;
    const progressToNextLevel = ((user.gamification.points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;

    res.json({
      success: true,
      userStats,
      recentAchievements,
      progressToNextLevel,
      nextLevelPoints,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get gamification dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
