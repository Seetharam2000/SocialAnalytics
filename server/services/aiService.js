const OpenAI = require('openai');
const natural = require('natural');
const Sentiment = require('sentiment');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    
    this.sentiment = new Sentiment();
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
    
    // Initialize NLP tools
    this.initializeNLP();
  }

  async initializeNLP() {
    try {
      // Load sentiment analysis data
      await this.loadSentimentData();
      logger.info('AI Service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize AI Service:', error);
    }
  }

  async loadSentimentData() {
    // Load custom sentiment analysis data for social media
    const customSentimentData = {
      positive: ['amazing', 'love', 'best', 'awesome', 'fantastic', 'great', 'excellent', 'perfect', 'brilliant', 'outstanding'],
      negative: ['hate', 'worst', 'terrible', 'awful', 'horrible', 'disgusting', 'pathetic', 'useless', 'stupid', 'idiot'],
      // Add more social media specific terms
    };
    
    // Extend sentiment analysis with custom data
    this.sentiment.registerLanguage('social', {
      labels: customSentimentData
    });
  }

  async analyzeSentiment(text, options = {}) {
    try {
      const {
        language = 'en',
        includeEmotions = true,
        includeVibe = true,
        confidence = true
      } = options;

      // Basic sentiment analysis
      const basicSentiment = this.sentiment.analyze(text);
      
      // Enhanced sentiment analysis with OpenAI
      let enhancedSentiment = null;
      if (this.openai.apiKey) {
        enhancedSentiment = await this.enhanceSentimentWithAI(text, basicSentiment);
      }

      const result = {
        score: enhancedSentiment?.score || basicSentiment.score,
        magnitude: enhancedSentiment?.magnitude || Math.abs(basicSentiment.score),
        label: this.getSentimentLabel(enhancedSentiment?.score || basicSentiment.score),
        confidence: enhancedSentiment?.confidence || 0.8,
        analyzedAt: new Date()
      };

      // Add emotions if requested
      if (includeEmotions) {
        result.emotions = await this.analyzeEmotions(text);
      }

      // Add vibe analysis if requested
      if (includeVibe) {
        result.vibe = await this.analyzeVibe(text);
      }

      return result;
    } catch (error) {
      logger.error('Sentiment analysis error:', error);
      return {
        score: 0,
        magnitude: 0,
        label: 'neutral',
        confidence: 0,
        analyzedAt: new Date()
      };
    }
  }

  async enhanceSentimentWithAI(text, basicSentiment) {
    try {
      const prompt = `
        Analyze the sentiment of this social media text: "${text}"
        
        Consider:
        - Context and tone
        - Social media language patterns
        - Emojis and symbols
        - Sarcasm and irony
        - Cultural context
        
        Return a JSON response with:
        - score: -1 to 1 (negative to positive)
        - magnitude: 0 to 1 (intensity)
        - confidence: 0 to 1 (certainty)
        - reasoning: brief explanation
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 200
      });

      const aiResult = JSON.parse(response.choices[0].message.content);
      return {
        score: aiResult.score,
        magnitude: aiResult.magnitude,
        confidence: aiResult.confidence,
        reasoning: aiResult.reasoning
      };
    } catch (error) {
      logger.error('AI sentiment enhancement error:', error);
      return null;
    }
  }

  async analyzeEmotions(text) {
    try {
      const prompt = `
        Analyze the emotions in this text: "${text}"
        
        Return a JSON object with emotion scores (0-1) for:
        - joy
        - sadness
        - anger
        - fear
        - surprise
        - disgust
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 150
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      logger.error('Emotion analysis error:', error);
      return {
        joy: 0,
        sadness: 0,
        anger: 0,
        fear: 0,
        surprise: 0,
        disgust: 0
      };
    }
  }

  async analyzeVibe(text) {
    try {
      const prompt = `
        Analyze the "vibe" or mood of this social media text: "${text}"
        
        Return a JSON object with vibe scores (0-1) for:
        - energetic
        - calm
        - playful
        - serious
        - friendly
        - aggressive
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 150
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      logger.error('Vibe analysis error:', error);
      return {
        energetic: 0,
        calm: 0,
        playful: 0,
        serious: 0,
        friendly: 0,
        aggressive: 0
      };
    }
  }

  async extractTopics(text) {
    try {
      const prompt = `
        Extract key topics and themes from this social media text: "${text}"
        
        Return a JSON array of topics with:
        - name: topic name
        - confidence: 0-1
        - relevance: 0-1
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 200
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      logger.error('Topic extraction error:', error);
      return [];
    }
  }

  async extractEntities(text) {
    try {
      const prompt = `
        Extract named entities from this social media text: "${text}"
        
        Return a JSON array of entities with:
        - name: entity name
        - type: PERSON, ORGANIZATION, LOCATION, PRODUCT, etc.
        - confidence: 0-1
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 200
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      logger.error('Entity extraction error:', error);
      return [];
    }
  }

  async generateInsights(posts, campaign) {
    try {
      const prompt = `
        Analyze these social media posts for campaign: "${campaign.name}"
        
        Posts data: ${JSON.stringify(posts.slice(0, 10))} // Limit to avoid token limits
        
        Generate insights including:
        - Key trends and patterns
        - Sentiment analysis summary
        - Audience engagement insights
        - Content performance analysis
        - Recommendations for improvement
        
        Return a JSON object with insights array.
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        max_tokens: 500
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      logger.error('Insight generation error:', error);
      return { insights: [] };
    }
  }

  async predictTrends(historicalData, timeframe = '7d') {
    try {
      const prompt = `
        Based on this historical social media data, predict trends for the next ${timeframe}:
        
        Data: ${JSON.stringify(historicalData)}
        
        Predict:
        - Emerging hashtags
        - Trending topics
        - Sentiment changes
        - Engagement patterns
        - Viral potential
        
        Return a JSON object with predictions.
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.4,
        max_tokens: 400
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      logger.error('Trend prediction error:', error);
      return { predictions: [] };
    }
  }

  async generateContent(prompt, platform, tone = 'professional') {
    try {
      const systemPrompt = `
        You are a social media content creator. Generate engaging content for ${platform} platform.
        Tone: ${tone}
        Keep it authentic, engaging, and platform-appropriate.
      `;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 200
      });

      return response.choices[0].message.content;
    } catch (error) {
      logger.error('Content generation error:', error);
      return null;
    }
  }

  async analyzeMultimediaContent(content) {
    try {
      // This would integrate with video/audio analysis services
      // For now, return a placeholder structure
      return {
        type: content.type,
        duration: content.duration,
        sentiment: await this.analyzeSentiment(content.transcript || ''),
        topics: await this.extractTopics(content.transcript || ''),
        entities: await this.extractEntities(content.transcript || ''),
        analyzedAt: new Date()
      };
    } catch (error) {
      logger.error('Multimedia analysis error:', error);
      return null;
    }
  }

  getSentimentLabel(score) {
    if (score > 0.1) return 'positive';
    if (score < -0.1) return 'negative';
    return 'neutral';
  }

  async detectCrisis(posts, threshold = -0.5) {
    try {
      const recentPosts = posts.filter(post => 
        Date.now() - post.createdAt.getTime() < 24 * 60 * 60 * 1000 // Last 24 hours
      );

      const avgSentiment = recentPosts.reduce((sum, post) => sum + post.sentiment.score, 0) / recentPosts.length;
      const negativePosts = recentPosts.filter(post => post.sentiment.score < threshold);
      const negativeRatio = negativePosts.length / recentPosts.length;

      return {
        isCrisis: avgSentiment < threshold && negativeRatio > 0.3,
        severity: this.calculateCrisisSeverity(avgSentiment, negativeRatio),
        avgSentiment,
        negativeRatio,
        affectedPosts: negativePosts.length,
        recommendations: this.generateCrisisRecommendations(avgSentiment, negativeRatio)
      };
    } catch (error) {
      logger.error('Crisis detection error:', error);
      return { isCrisis: false, severity: 'low' };
    }
  }

  calculateCrisisSeverity(avgSentiment, negativeRatio) {
    if (avgSentiment < -0.7 && negativeRatio > 0.5) return 'critical';
    if (avgSentiment < -0.5 && negativeRatio > 0.3) return 'high';
    if (avgSentiment < -0.3 && negativeRatio > 0.2) return 'medium';
    return 'low';
  }

  generateCrisisRecommendations(avgSentiment, negativeRatio) {
    const recommendations = [];
    
    if (avgSentiment < -0.5) {
      recommendations.push('Monitor sentiment closely and prepare response strategy');
    }
    
    if (negativeRatio > 0.3) {
      recommendations.push('Consider addressing negative feedback publicly');
    }
    
    if (avgSentiment < -0.7) {
      recommendations.push('Activate crisis management protocol');
    }
    
    return recommendations;
  }
}

// Initialize singleton instance
let aiServiceInstance = null;

function initializeAI() {
  if (!aiServiceInstance) {
    aiServiceInstance = new AIService();
  }
  return aiServiceInstance;
}

function getAIService() {
  if (!aiServiceInstance) {
    aiServiceInstance = new AIService();
  }
  return aiServiceInstance;
}

module.exports = {
  AIService,
  initializeAI,
  getAIService
};
