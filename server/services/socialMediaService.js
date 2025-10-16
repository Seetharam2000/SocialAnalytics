const axios = require('axios');
const logger = require('../utils/logger');
const { getAIService } = require('./aiService');
const SocialPost = require('../models/SocialPost');

class SocialMediaService {
  constructor() {
    this.platforms = {
      facebook: new FacebookAPI(),
      instagram: new InstagramAPI(),
      twitter: new TwitterAPI(),
      tiktok: new TikTokAPI(),
      youtube: new YouTubeAPI(),
      threads: new ThreadsAPI()
    };
    
    this.aiService = getAIService();
  }

  async fetchPosts(platform, accountId, options = {}) {
    try {
      const platformAPI = this.platforms[platform];
      if (!platformAPI) {
        throw new Error(`Unsupported platform: ${platform}`);
      }

      const posts = await platformAPI.fetchPosts(accountId, options);
      
      // Process and analyze posts
      const processedPosts = await Promise.all(
        posts.map(post => this.processPost(post, platform))
      );

      return processedPosts;
    } catch (error) {
      logger.error(`Error fetching posts from ${platform}:`, error);
      throw error;
    }
  }

  async processPost(postData, platform) {
    try {
      // Analyze sentiment
      const sentiment = await this.aiService.analyzeSentiment(postData.content.text);
      
      // Extract topics and entities
      const topics = await this.aiService.extractTopics(postData.content.text);
      const entities = await this.aiService.extractEntities(postData.content.text);

      // Calculate virality score
      const viralityScore = this.calculateViralityScore(postData);

      const processedPost = {
        postId: postData.id,
        platform,
        author: postData.author,
        content: {
          text: postData.content.text,
          media: postData.content.media || [],
          hashtags: this.extractHashtags(postData.content.text),
          mentions: this.extractMentions(postData.content.text),
          links: this.extractLinks(postData.content.text),
          language: await this.detectLanguage(postData.content.text)
        },
        engagement: postData.engagement,
        sentiment,
        virality: {
          score: viralityScore,
          isViral: viralityScore > 1000,
          viralThreshold: 1000
        },
        reach: postData.reach,
        metadata: {
          originalUrl: postData.url,
          publishedAt: new Date(postData.created_at),
          contentType: postData.type,
          source: platform
        },
        aiAnalysis: {
          topics,
          entities,
          summary: await this.generateSummary(postData.content.text)
        }
      };

      return processedPost;
    } catch (error) {
      logger.error('Error processing post:', error);
      return postData;
    }
  }

  calculateViralityScore(postData) {
    const engagement = postData.engagement.total || 0;
    const reach = postData.reach.total || 0;
    const timeSincePost = Date.now() - new Date(postData.created_at).getTime();
    const hoursSincePost = timeSincePost / (1000 * 60 * 60);
    
    return (engagement * reach) / Math.max(hoursSincePost, 1);
  }

  extractHashtags(text) {
    const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
    return text.match(hashtagRegex) || [];
  }

  extractMentions(text) {
    const mentionRegex = /@[\w\u0590-\u05ff]+/g;
    return text.match(mentionRegex) || [];
  }

  extractLinks(text) {
    const linkRegex = /https?:\/\/[^\s]+/g;
    return text.match(linkRegex) || [];
  }

  async detectLanguage(text) {
    try {
      // Simple language detection - in production, use a proper library
      const englishWords = ['the', 'and', 'is', 'in', 'to', 'of', 'a', 'that', 'it', 'with'];
      const words = text.toLowerCase().split(' ');
      const englishCount = words.filter(word => englishWords.includes(word)).length;
      
      return englishCount > words.length * 0.1 ? 'en' : 'other';
    } catch (error) {
      return 'en';
    }
  }

  async generateSummary(text) {
    try {
      return await this.aiService.generateContent(
        `Summarize this social media post in one sentence: ${text}`,
        'general',
        'concise'
      );
    } catch (error) {
      return text.substring(0, 100) + '...';
    }
  }

  async monitorMentions(keywords, platforms = ['twitter', 'instagram']) {
    try {
      const mentions = [];
      
      for (const platform of platforms) {
        const platformAPI = this.platforms[platform];
        if (platformAPI) {
          const platformMentions = await platformAPI.searchMentions(keywords);
          mentions.push(...platformMentions);
        }
      }

      return mentions;
    } catch (error) {
      logger.error('Error monitoring mentions:', error);
      throw error;
    }
  }

  async getTrendingTopics(platform) {
    try {
      const platformAPI = this.platforms[platform];
      if (!platformAPI) {
        throw new Error(`Unsupported platform: ${platform}`);
      }

      return await platformAPI.getTrendingTopics();
    } catch (error) {
      logger.error(`Error getting trending topics for ${platform}:`, error);
      throw error;
    }
  }

  async analyzeCompetitor(competitorHandle, platform) {
    try {
      const platformAPI = this.platforms[platform];
      if (!platformAPI) {
        throw new Error(`Unsupported platform: ${platform}`);
      }

      const posts = await platformAPI.fetchUserPosts(competitorHandle);
      const analysis = await this.analyzeCompetitorPosts(posts);

      return analysis;
    } catch (error) {
      logger.error(`Error analyzing competitor ${competitorHandle}:`, error);
      throw error;
    }
  }

  async analyzeCompetitorPosts(posts) {
    try {
      const totalPosts = posts.length;
      const totalEngagement = posts.reduce((sum, post) => sum + post.engagement.total, 0);
      const avgSentiment = posts.reduce((sum, post) => sum + post.sentiment.score, 0) / totalPosts;
      
      const hashtags = {};
      const topics = {};
      
      posts.forEach(post => {
        post.content.hashtags.forEach(tag => {
          hashtags[tag] = (hashtags[tag] || 0) + 1;
        });
        
        post.aiAnalysis.topics.forEach(topic => {
          topics[topic.name] = (topics[topic.name] || 0) + 1;
        });
      });

      return {
        totalPosts,
        totalEngagement,
        avgSentiment,
        topHashtags: Object.entries(hashtags)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 10),
        topTopics: Object.entries(topics)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 10),
        engagementRate: totalEngagement / totalPosts,
        sentimentDistribution: this.calculateSentimentDistribution(posts)
      };
    } catch (error) {
      logger.error('Error analyzing competitor posts:', error);
      throw error;
    }
  }

  calculateSentimentDistribution(posts) {
    const distribution = { positive: 0, negative: 0, neutral: 0 };
    
    posts.forEach(post => {
      if (post.sentiment.score > 0.1) distribution.positive++;
      else if (post.sentiment.score < -0.1) distribution.negative++;
      else distribution.neutral++;
    });

    return distribution;
  }
}

// Platform-specific API classes
class FacebookAPI {
  constructor() {
    this.baseURL = 'https://graph.facebook.com/v18.0';
    this.accessToken = process.env.FACEBOOK_ACCESS_TOKEN;
  }

  async fetchPosts(pageId, options = {}) {
    try {
      const response = await axios.get(`${this.baseURL}/${pageId}/posts`, {
        params: {
          access_token: this.accessToken,
          fields: 'id,message,created_time,likes.summary(true),comments.summary(true),shares',
          limit: options.limit || 25
        }
      });

      return response.data.data.map(post => this.formatPost(post));
    } catch (error) {
      logger.error('Facebook API error:', error);
      throw error;
    }
  }

  formatPost(post) {
    return {
      id: post.id,
      content: { text: post.message || '' },
      engagement: {
        likes: post.likes?.summary?.total_count || 0,
        comments: post.comments?.summary?.total_count || 0,
        shares: post.shares?.count || 0,
        total: (post.likes?.summary?.total_count || 0) + 
               (post.comments?.summary?.total_count || 0) + 
               (post.shares?.count || 0)
      },
      reach: { total: 0 }, // Facebook doesn't provide reach in basic API
      created_at: post.created_time,
      url: `https://facebook.com/${post.id}`,
      type: 'post'
    };
  }

  async searchMentions(keywords) {
    // Facebook doesn't have a public search API for mentions
    // This would require Facebook Marketing API or third-party services
    return [];
  }

  async getTrendingTopics() {
    // Facebook doesn't provide trending topics API
    return [];
  }
}

class InstagramAPI {
  constructor() {
    this.baseURL = 'https://graph.instagram.com/v18.0';
    this.accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  }

  async fetchPosts(accountId, options = {}) {
    try {
      const response = await axios.get(`${this.baseURL}/${accountId}/media`, {
        params: {
          access_token: this.accessToken,
          fields: 'id,caption,media_type,media_url,thumbnail_url,timestamp,like_count,comments_count',
          limit: options.limit || 25
        }
      });

      return response.data.data.map(post => this.formatPost(post));
    } catch (error) {
      logger.error('Instagram API error:', error);
      throw error;
    }
  }

  formatPost(post) {
    return {
      id: post.id,
      content: { 
        text: post.caption || '',
        media: [{
          type: post.media_type,
          url: post.media_url,
          thumbnail: post.thumbnail_url
        }]
      },
      engagement: {
        likes: post.like_count || 0,
        comments: post.comments_count || 0,
        total: (post.like_count || 0) + (post.comments_count || 0)
      },
      reach: { total: 0 },
      created_at: post.timestamp,
      url: `https://instagram.com/p/${post.id}`,
      type: post.media_type
    };
  }

  async searchMentions(keywords) {
    // Instagram doesn't have a public search API
    return [];
  }

  async getTrendingTopics() {
    // Instagram doesn't provide trending topics API
    return [];
  }
}

class TwitterAPI {
  constructor() {
    this.baseURL = 'https://api.twitter.com/2';
    this.bearerToken = process.env.TWITTER_BEARER_TOKEN;
  }

  async fetchPosts(userId, options = {}) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${userId}/tweets`, {
        headers: {
          'Authorization': `Bearer ${this.bearerToken}`
        },
        params: {
          'tweet.fields': 'created_at,public_metrics,context_annotations',
          'user.fields': 'username,name,verified',
          'max_results': options.limit || 25
        }
      });

      return response.data.data.map(tweet => this.formatPost(tweet));
    } catch (error) {
      logger.error('Twitter API error:', error);
      throw error;
    }
  }

  formatPost(tweet) {
    return {
      id: tweet.id,
      content: { text: tweet.text },
      engagement: {
        likes: tweet.public_metrics?.like_count || 0,
        retweets: tweet.public_metrics?.retweet_count || 0,
        replies: tweet.public_metrics?.reply_count || 0,
        total: (tweet.public_metrics?.like_count || 0) + 
               (tweet.public_metrics?.retweet_count || 0) + 
               (tweet.public_metrics?.reply_count || 0)
      },
      reach: { total: tweet.public_metrics?.impression_count || 0 },
      created_at: tweet.created_at,
      url: `https://twitter.com/i/web/status/${tweet.id}`,
      type: 'tweet'
    };
  }

  async searchMentions(keywords) {
    try {
      const query = keywords.join(' OR ');
      const response = await axios.get(`${this.baseURL}/tweets/search/recent`, {
        headers: {
          'Authorization': `Bearer ${this.bearerToken}`
        },
        params: {
          query,
          'tweet.fields': 'created_at,public_metrics,context_annotations',
          'max_results': 100
        }
      });

      return response.data.data.map(tweet => this.formatPost(tweet));
    } catch (error) {
      logger.error('Twitter search error:', error);
      return [];
    }
  }

  async getTrendingTopics() {
    try {
      const response = await axios.get(`${this.baseURL}/trends/by/woeid/1`, {
        headers: {
          'Authorization': `Bearer ${this.bearerToken}`
        }
      });

      return response.data[0].trends.map(trend => ({
        name: trend.name,
        volume: trend.tweet_volume,
        url: trend.url
      }));
    } catch (error) {
      logger.error('Twitter trending error:', error);
      return [];
    }
  }
}

class TikTokAPI {
  constructor() {
    this.baseURL = 'https://open-api.tiktok.com';
    this.accessToken = process.env.TIKTOK_ACCESS_TOKEN;
  }

  async fetchPosts(userId, options = {}) {
    try {
      const response = await axios.get(`${this.baseURL}/v2/user/info/`, {
        params: {
          access_token: this.accessToken,
          fields: 'open_id,union_id,avatar_url,display_name'
        }
      });

      // TikTok API is complex and requires different endpoints for posts
      // This is a simplified implementation
      return [];
    } catch (error) {
      logger.error('TikTok API error:', error);
      return [];
    }
  }

  async searchMentions(keywords) {
    return [];
  }

  async getTrendingTopics() {
    return [];
  }
}

class YouTubeAPI {
  constructor() {
    this.baseURL = 'https://www.googleapis.com/youtube/v3';
    this.apiKey = process.env.YOUTUBE_API_KEY;
  }

  async fetchPosts(channelId, options = {}) {
    try {
      const response = await axios.get(`${this.baseURL}/search`, {
        params: {
          key: this.apiKey,
          channelId,
          part: 'snippet',
          type: 'video',
          maxResults: options.limit || 25,
          order: 'date'
        }
      });

      return response.data.items.map(video => this.formatPost(video));
    } catch (error) {
      logger.error('YouTube API error:', error);
      throw error;
    }
  }

  formatPost(video) {
    return {
      id: video.id.videoId,
      content: { text: video.snippet.description },
      engagement: {
        views: 0, // Would need additional API call
        likes: 0,
        comments: 0,
        total: 0
      },
      reach: { total: 0 },
      created_at: video.snippet.publishedAt,
      url: `https://youtube.com/watch?v=${video.id.videoId}`,
      type: 'video'
    };
  }

  async searchMentions(keywords) {
    try {
      const query = keywords.join(' ');
      const response = await axios.get(`${this.baseURL}/search`, {
        params: {
          key: this.apiKey,
          q: query,
          part: 'snippet',
          type: 'video',
          maxResults: 50
        }
      });

      return response.data.items.map(video => this.formatPost(video));
    } catch (error) {
      logger.error('YouTube search error:', error);
      return [];
    }
  }

  async getTrendingTopics() {
    try {
      const response = await axios.get(`${this.baseURL}/videos`, {
        params: {
          key: this.apiKey,
          part: 'snippet',
          chart: 'mostPopular',
          maxResults: 50
        }
      });

      return response.data.items.map(video => ({
        name: video.snippet.title,
        volume: video.statistics?.viewCount || 0,
        url: `https://youtube.com/watch?v=${video.id}`
      }));
    } catch (error) {
      logger.error('YouTube trending error:', error);
      return [];
    }
  }
}

class ThreadsAPI {
  constructor() {
    // Threads API is not publicly available yet
    // This is a placeholder for future implementation
  }

  async fetchPosts(userId, options = {}) {
    return [];
  }

  async searchMentions(keywords) {
    return [];
  }

  async getTrendingTopics() {
    return [];
  }
}

module.exports = SocialMediaService;
