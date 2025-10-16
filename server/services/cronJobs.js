const cron = require('node-cron');
const logger = require('../utils/logger');
const SocialPost = require('../models/SocialPost');
const Campaign = require('../models/Campaign');
const User = require('../models/User');
const { getAIService } = require('./aiService');
const SocialMediaService = require('./socialMediaService');

class CronJobService {
  constructor() {
    this.aiService = getAIService();
    this.socialMediaService = new SocialMediaService();
    this.isRunning = false;
  }

  initializeJobs() {
    if (this.isRunning) {
      logger.warn('Cron jobs already initialized');
      return;
    }

    this.isRunning = true;
    logger.info('Initializing cron jobs...');

    // Fetch new posts every 5 minutes
    this.schedulePostFetching();

    // Analyze sentiment every 10 minutes
    this.scheduleSentimentAnalysis();

    // Detect crises every 15 minutes
    this.scheduleCrisisDetection();

    // Update campaign metrics every 30 minutes
    this.scheduleCampaignMetricsUpdate();

    // Clean up old data daily at midnight
    this.scheduleDataCleanup();

    // Update user gamification daily at 6 AM
    this.scheduleGamificationUpdate();

    // Generate insights weekly on Sundays at 2 AM
    this.scheduleWeeklyInsights();

    logger.info('All cron jobs initialized successfully');
  }

  schedulePostFetching() {
    cron.schedule('*/5 * * * *', async () => {
      try {
        logger.info('Starting scheduled post fetching...');
        await this.fetchNewPosts();
        logger.info('Post fetching completed successfully');
      } catch (error) {
        logger.error('Error in scheduled post fetching:', error);
      }
    });
  }

  scheduleSentimentAnalysis() {
    cron.schedule('*/10 * * * *', async () => {
      try {
        logger.info('Starting scheduled sentiment analysis...');
        await this.analyzeUnprocessedPosts();
        logger.info('Sentiment analysis completed successfully');
      } catch (error) {
        logger.error('Error in scheduled sentiment analysis:', error);
      }
    });
  }

  scheduleCrisisDetection() {
    cron.schedule('*/15 * * * *', async () => {
      try {
        logger.info('Starting scheduled crisis detection...');
        await this.detectCrises();
        logger.info('Crisis detection completed successfully');
      } catch (error) {
        logger.error('Error in scheduled crisis detection:', error);
      }
    });
  }

  scheduleCampaignMetricsUpdate() {
    cron.schedule('*/30 * * * *', async () => {
      try {
        logger.info('Starting scheduled campaign metrics update...');
        await this.updateCampaignMetrics();
        logger.info('Campaign metrics update completed successfully');
      } catch (error) {
        logger.error('Error in scheduled campaign metrics update:', error);
      }
    });
  }

  scheduleDataCleanup() {
    cron.schedule('0 0 * * *', async () => {
      try {
        logger.info('Starting scheduled data cleanup...');
        await this.cleanupOldData();
        logger.info('Data cleanup completed successfully');
      } catch (error) {
        logger.error('Error in scheduled data cleanup:', error);
      }
    });
  }

  scheduleGamificationUpdate() {
    cron.schedule('0 6 * * *', async () => {
      try {
        logger.info('Starting scheduled gamification update...');
        await this.updateUserGamification();
        logger.info('Gamification update completed successfully');
      } catch (error) {
        logger.error('Error in scheduled gamification update:', error);
      }
    });
  }

  scheduleWeeklyInsights() {
    cron.schedule('0 2 * * 0', async () => {
      try {
        logger.info('Starting scheduled weekly insights generation...');
        await this.generateWeeklyInsights();
        logger.info('Weekly insights generation completed successfully');
      } catch (error) {
        logger.error('Error in scheduled weekly insights generation:', error);
      }
    });
  }

  async fetchNewPosts() {
    try {
      const activeCampaigns = await Campaign.findActive();
      
      for (const campaign of activeCampaigns) {
        try {
          // Fetch posts for each platform
          for (const platform of campaign.platforms) {
            const posts = await this.socialMediaService.fetchPosts(platform, campaign.userId, {
              limit: 50,
              since: new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
            });

            // Save posts to database
            for (const postData of posts) {
              const existingPost = await SocialPost.findOne({ postId: postData.postId });
              if (!existingPost) {
                const post = new SocialPost({
                  ...postData,
                  campaignId: campaign._id,
                  userId: campaign.userId
                });
                await post.save();
                logger.info(`New post saved: ${postData.postId} from ${platform}`);
              }
            }
          }
        } catch (error) {
          logger.error(`Error fetching posts for campaign ${campaign._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in fetchNewPosts:', error);
    }
  }

  async analyzeUnprocessedPosts() {
    try {
      const unprocessedPosts = await SocialPost.find({
        'sentiment.analyzedAt': { $exists: false },
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
      }).limit(100);

      for (const post of unprocessedPosts) {
        try {
          const sentiment = await this.aiService.analyzeSentiment(post.content.text);
          await post.updateSentiment(sentiment);

          // Extract topics and entities
          const topics = await this.aiService.extractTopics(post.content.text);
          const entities = await this.aiService.extractEntities(post.content.text);

          post.aiAnalysis = {
            topics,
            entities,
            analyzedAt: new Date()
          };
          await post.save();

          logger.info(`Post analyzed: ${post._id}`);
        } catch (error) {
          logger.error(`Error analyzing post ${post._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in analyzeUnprocessedPosts:', error);
    }
  }

  async detectCrises() {
    try {
      const activeCampaigns = await Campaign.findActive();

      for (const campaign of activeCampaigns) {
        try {
          const recentPosts = await SocialPost.find({
            campaignId: campaign._id,
            createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
          });

          if (recentPosts.length > 0) {
            const crisisAnalysis = await this.aiService.detectCrisis(recentPosts);
            
            if (crisisAnalysis.isCrisis) {
              // Add crisis alert to campaign
              await campaign.addAlert({
                type: 'crisis',
                severity: crisisAnalysis.severity,
                message: `Crisis detected: ${crisisAnalysis.avgSentiment} sentiment, ${crisisAnalysis.negativeRatio} negative ratio`,
                data: crisisAnalysis
              });

              logger.warn(`Crisis detected for campaign ${campaign._id}: ${crisisAnalysis.severity} severity`);
            }
          }
        } catch (error) {
          logger.error(`Error detecting crisis for campaign ${campaign._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in detectCrises:', error);
    }
  }

  async updateCampaignMetrics() {
    try {
      const activeCampaigns = await Campaign.findActive();

      for (const campaign of activeCampaigns) {
        try {
          const posts = await SocialPost.find({ campaignId: campaign._id });
          
          const metrics = {
            totalMentions: posts.length,
            totalEngagement: posts.reduce((sum, post) => sum + post.engagement.total, 0),
            totalReach: posts.reduce((sum, post) => sum + post.reach.total, 0),
            avgSentiment: posts.reduce((sum, post) => sum + post.sentiment.score, 0) / Math.max(posts.length, 1),
            viralPosts: posts.filter(post => post.virality.isViral).length,
            lastUpdated: new Date()
          };

          await campaign.updateMetrics(metrics);
          logger.info(`Campaign metrics updated: ${campaign._id}`);
        } catch (error) {
          logger.error(`Error updating metrics for campaign ${campaign._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in updateCampaignMetrics:', error);
    }
  }

  async cleanupOldData() {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      // Clean up old posts (keep only last 30 days)
      const deletedPosts = await SocialPost.deleteMany({
        createdAt: { $lt: thirtyDaysAgo }
      });

      // Clean up old alerts
      const deletedAlerts = await Campaign.updateMany(
        {},
        {
          $pull: {
            alerts: {
              createdAt: { $lt: thirtyDaysAgo }
            }
          }
        }
      );

      logger.info(`Data cleanup completed: ${deletedPosts.deletedCount} posts deleted`);
    } catch (error) {
      logger.error('Error in cleanupOldData:', error);
    }
  }

  async updateUserGamification() {
    try {
      const users = await User.find({ isActive: true });

      for (const user of users) {
        try {
          // Update user streak
          await user.updateStreak();

          // Add points for daily activity
          await user.addPoints(10, 'daily_login');

          // Check for new achievements
          const campaigns = await Campaign.find({ userId: user._id });
          if (campaigns.length >= 5 && !user.gamification.badges.includes('campaign_master')) {
            await user.addBadge('campaign_master');
          }

          logger.info(`Gamification updated for user: ${user._id}`);
        } catch (error) {
          logger.error(`Error updating gamification for user ${user._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in updateUserGamification:', error);
    }
  }

  async generateWeeklyInsights() {
    try {
      const campaigns = await Campaign.find({ status: 'active' });

      for (const campaign of campaigns) {
        try {
          const posts = await SocialPost.find({
            campaignId: campaign._id,
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
          });

          if (posts.length > 0) {
            const insights = await this.aiService.generateInsights(posts, campaign);
            
            for (const insight of insights.insights || []) {
              await campaign.addInsight({
                type: 'weekly',
                title: insight.title,
                description: insight.description,
                confidence: insight.confidence || 0.8,
                impact: insight.impact || 'medium',
                recommendations: insight.recommendations || [],
                data: insight.data || {}
              });
            }

            logger.info(`Weekly insights generated for campaign: ${campaign._id}`);
          }
        } catch (error) {
          logger.error(`Error generating insights for campaign ${campaign._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in generateWeeklyInsights:', error);
    }
  }

  stopJobs() {
    if (this.isRunning) {
      cron.getTasks().forEach(task => task.destroy());
      this.isRunning = false;
      logger.info('All cron jobs stopped');
    }
  }
}

// Initialize singleton instance
let cronJobInstance = null;

function initializeCronJobs() {
  if (!cronJobInstance) {
    cronJobInstance = new CronJobService();
    cronJobInstance.initializeJobs();
  }
  return cronJobInstance;
}

function getCronJobService() {
  if (!cronJobInstance) {
    cronJobInstance = new CronJobService();
  }
  return cronJobInstance;
}

module.exports = {
  CronJobService,
  initializeCronJobs,
  getCronJobService
};
