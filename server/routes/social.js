const express = require('express');
const SocialMediaService = require('../services/socialMediaService');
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

// Fetch posts from platform
router.post('/fetch-posts', authenticateToken, async (req, res) => {
  try {
    const { platform, accountId, options = {} } = req.body;
    const userId = req.user.userId;

    if (!platform || !accountId) {
      return res.status(400).json({ error: 'Platform and account ID are required' });
    }

    const socialMediaService = new SocialMediaService();
    const posts = await socialMediaService.fetchPosts(platform, accountId, options);

    // Save posts to database
    const savedPosts = [];
    for (const postData of posts) {
      try {
        const existingPost = await SocialPost.findOne({ postId: postData.postId });
        if (!existingPost) {
          const post = new SocialPost({
            ...postData,
            userId
          });
          await post.save();
          savedPosts.push(post);
        }
      } catch (error) {
        logger.error(`Error saving post ${postData.postId}:`, error);
      }
    }

    res.json({
      success: true,
      posts: savedPosts,
      total: savedPosts.length,
      platform,
      accountId,
      fetchedAt: new Date()
    });
  } catch (error) {
    logger.error('Fetch posts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Monitor mentions
router.post('/monitor-mentions', authenticateToken, async (req, res) => {
  try {
    const { keywords, platforms = ['twitter', 'instagram'] } = req.body;
    const userId = req.user.userId;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return res.status(400).json({ error: 'Keywords array is required' });
    }

    const socialMediaService = new SocialMediaService();
    const mentions = await socialMediaService.monitorMentions(keywords, platforms);

    // Save mentions to database
    const savedMentions = [];
    for (const mentionData of mentions) {
      try {
        const existingPost = await SocialPost.findOne({ postId: mentionData.postId });
        if (!existingPost) {
          const post = new SocialPost({
            ...mentionData,
            userId
          });
          await post.save();
          savedMentions.push(post);
        }
      } catch (error) {
        logger.error(`Error saving mention ${mentionData.postId}:`, error);
      }
    }

    res.json({
      success: true,
      mentions: savedMentions,
      total: savedMentions.length,
      keywords,
      platforms,
      monitoredAt: new Date()
    });
  } catch (error) {
    logger.error('Monitor mentions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get trending topics
router.get('/trending/:platform', authenticateToken, async (req, res) => {
  try {
    const { platform } = req.params;
    const { limit = 20 } = req.query;

    const socialMediaService = new SocialMediaService();
    const trendingTopics = await socialMediaService.getTrendingTopics(platform);

    res.json({
      success: true,
      trendingTopics: trendingTopics.slice(0, parseInt(limit)),
      platform,
      total: trendingTopics.length,
      fetchedAt: new Date()
    });
  } catch (error) {
    logger.error('Get trending topics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Analyze competitor
router.post('/analyze-competitor', authenticateToken, async (req, res) => {
  try {
    const { competitorHandle, platform } = req.body;
    const userId = req.user.userId;

    if (!competitorHandle || !platform) {
      return res.status(400).json({ error: 'Competitor handle and platform are required' });
    }

    const socialMediaService = new SocialMediaService();
    const analysis = await socialMediaService.analyzeCompetitor(competitorHandle, platform);

    res.json({
      success: true,
      analysis,
      competitorHandle,
      platform,
      analyzedAt: new Date()
    });
  } catch (error) {
    logger.error('Analyze competitor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Search posts
router.post('/search', authenticateToken, async (req, res) => {
  try {
    const { query, filters = {} } = req.body;
    const userId = req.user.userId;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    // Build search query
    const searchQuery = {
      userId,
      $text: { $search: query }
    };

    // Apply filters
    if (filters.platform) {
      searchQuery.platform = filters.platform;
    }

    if (filters.dateRange) {
      const { startDate, endDate } = filters.dateRange;
      searchQuery.createdAt = {};
      if (startDate) searchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) searchQuery.createdAt.$lte = new Date(endDate);
    }

    if (filters.sentiment) {
      const { min, max } = filters.sentiment;
      searchQuery['sentiment.score'] = {};
      if (min !== undefined) searchQuery['sentiment.score'].$gte = min;
      if (max !== undefined) searchQuery['sentiment.score'].$lte = max;
    }

    if (filters.minEngagement) {
      searchQuery['engagement.total'] = { $gte: filters.minEngagement };
    }

    // Execute search
    const posts = await SocialPost.find(searchQuery)
      .sort({ score: { $meta: 'textScore' } })
      .limit(filters.limit || 50);

    res.json({
      success: true,
      posts,
      total: posts.length,
      query,
      filters,
      searchedAt: new Date()
    });
  } catch (error) {
    logger.error('Search posts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get platform statistics
router.get('/platform-stats', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    const userId = req.user.userId;

    // Calculate date range
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Get posts for the time period
    const posts = await SocialPost.find({
      userId,
      createdAt: { $gte: startDate }
    });

    // Calculate platform statistics
    const platformStats = {};
    const platforms = ['facebook', 'instagram', 'twitter', 'tiktok', 'youtube', 'threads'];

    platforms.forEach(platform => {
      const platformPosts = posts.filter(post => post.platform === platform);
      
      platformStats[platform] = {
        totalPosts: platformPosts.length,
        totalEngagement: platformPosts.reduce((sum, post) => sum + post.engagement.total, 0),
        totalReach: platformPosts.reduce((sum, post) => sum + post.reach.total, 0),
        avgSentiment: platformPosts.length > 0 
          ? platformPosts.reduce((sum, post) => sum + post.sentiment.score, 0) / platformPosts.length
          : 0,
        viralPosts: platformPosts.filter(post => post.virality.isViral).length,
        topHashtags: {}
      };

      // Calculate top hashtags for this platform
      platformPosts.forEach(post => {
        post.content.hashtags.forEach(hashtag => {
          if (!platformStats[platform].topHashtags[hashtag]) {
            platformStats[platform].topHashtags[hashtag] = 0;
          }
          platformStats[platform].topHashtags[hashtag]++;
        });
      });

      // Sort and limit top hashtags
      platformStats[platform].topHashtags = Object.entries(platformStats[platform].topHashtags)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .reduce((obj, [key, value]) => {
          obj[key] = value;
          return obj;
        }, {});
    });

    res.json({
      success: true,
      platformStats,
      timeframe,
      totalPosts: posts.length,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get platform stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get engagement trends
router.get('/engagement-trends', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d', granularity = 'daily' } = req.query;
    const userId = req.user.userId;

    // Calculate date range
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Get posts for the time period
    const posts = await SocialPost.find({
      userId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: 1 });

    // Group posts by time period
    const trends = {};
    const platforms = ['facebook', 'instagram', 'twitter', 'tiktok', 'youtube', 'threads'];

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

      if (!trends[key]) {
        trends[key] = {
          date: key,
          totalPosts: 0,
          totalEngagement: 0,
          totalReach: 0,
          avgSentiment: 0,
          platforms: {}
        };

        platforms.forEach(platform => {
          trends[key].platforms[platform] = {
            posts: 0,
            engagement: 0,
            reach: 0,
            sentiment: 0
          };
        });
      }

      trends[key].totalPosts++;
      trends[key].totalEngagement += post.engagement.total;
      trends[key].totalReach += post.reach.total;
      trends[key].avgSentiment += post.sentiment.score;

      trends[key].platforms[post.platform].posts++;
      trends[key].platforms[post.platform].engagement += post.engagement.total;
      trends[key].platforms[post.platform].reach += post.reach.total;
      trends[key].platforms[post.platform].sentiment += post.sentiment.score;
    });

    // Calculate averages
    Object.values(trends).forEach(trend => {
      if (trend.totalPosts > 0) {
        trend.avgSentiment = trend.avgSentiment / trend.totalPosts;
      }

      Object.values(trend.platforms).forEach(platform => {
        if (platform.posts > 0) {
          platform.sentiment = platform.sentiment / platform.posts;
        }
      });
    });

    res.json({
      success: true,
      trends: Object.values(trends),
      timeframe,
      granularity,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get engagement trends error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get top performing content
router.get('/top-content', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d', platform, limit = 20 } = req.query;
    const userId = req.user.userId;

    // Calculate date range
    const days = parseInt(timeframe.replace('d', ''));
    const startDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));

    // Build query
    const query = {
      userId,
      createdAt: { $gte: startDate }
    };

    if (platform) {
      query.platform = platform;
    }

    // Get top performing posts
    const posts = await SocialPost.find(query)
      .sort({ 'engagement.total': -1 })
      .limit(parseInt(limit));

    // Get viral posts
    const viralPosts = await SocialPost.find({
      ...query,
      'virality.isViral': true
    })
      .sort({ 'virality.score': -1 })
      .limit(parseInt(limit));

    // Get top hashtags
    const allPosts = await SocialPost.find(query);
    const hashtagCounts = {};
    
    allPosts.forEach(post => {
      post.content.hashtags.forEach(hashtag => {
        if (!hashtagCounts[hashtag]) {
          hashtagCounts[hashtag] = 0;
        }
        hashtagCounts[hashtag]++;
      });
    });

    const topHashtags = Object.entries(hashtagCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .map(([hashtag, count]) => ({ hashtag, count }));

    res.json({
      success: true,
      topPosts: posts.map(post => ({
        id: post._id,
        platform: post.platform,
        content: post.content.text.substring(0, 100),
        engagement: post.engagement.total,
        reach: post.reach.total,
        sentiment: post.sentiment.score,
        createdAt: post.createdAt
      })),
      viralPosts: viralPosts.map(post => ({
        id: post._id,
        platform: post.platform,
        content: post.content.text.substring(0, 100),
        viralityScore: post.virality.score,
        engagement: post.engagement.total,
        createdAt: post.createdAt
      })),
      topHashtags,
      timeframe,
      platform: platform || 'all',
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get top content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get content calendar
router.get('/content-calendar', authenticateToken, async (req, res) => {
  try {
    const { month, year } = req.query;
    const userId = req.user.userId;

    const targetMonth = parseInt(month) || new Date().getMonth() + 1;
    const targetYear = parseInt(year) || new Date().getFullYear();

    // Calculate date range for the month
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    // Get posts for the month
    const posts = await SocialPost.find({
      userId,
      createdAt: { $gte: startDate, $lte: endDate }
    }).sort({ createdAt: 1 });

    // Group posts by date
    const calendar = {};
    for (let day = 1; day <= endDate.getDate(); day++) {
      const date = new Date(targetYear, targetMonth - 1, day);
      const dateKey = date.toISOString().slice(0, 10);
      
      calendar[dateKey] = {
        date: dateKey,
        posts: [],
        totalEngagement: 0,
        totalReach: 0,
        avgSentiment: 0
      };
    }

    // Populate calendar with posts
    posts.forEach(post => {
      const dateKey = post.createdAt.toISOString().slice(0, 10);
      if (calendar[dateKey]) {
        calendar[dateKey].posts.push({
          id: post._id,
          platform: post.platform,
          content: post.content.text.substring(0, 50),
          engagement: post.engagement.total,
          sentiment: post.sentiment.score,
          createdAt: post.createdAt
        });
        calendar[dateKey].totalEngagement += post.engagement.total;
        calendar[dateKey].totalReach += post.reach.total;
        calendar[dateKey].avgSentiment += post.sentiment.score;
      }
    });

    // Calculate averages
    Object.values(calendar).forEach(day => {
      if (day.posts.length > 0) {
        day.avgSentiment = day.avgSentiment / day.posts.length;
      }
    });

    res.json({
      success: true,
      calendar: Object.values(calendar),
      month: targetMonth,
      year: targetYear,
      totalPosts: posts.length,
      lastUpdated: new Date()
    });
  } catch (error) {
    logger.error('Get content calendar error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
