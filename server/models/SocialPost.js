const mongoose = require('mongoose');

const socialPostSchema = new mongoose.Schema({
  postId: {
    type: String,
    required: true,
    unique: true
  },
  platform: {
    type: String,
    enum: ['facebook', 'instagram', 'twitter', 'tiktok', 'youtube', 'threads'],
    required: true
  },
  campaignId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    default: null
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  author: {
    id: String,
    username: String,
    displayName: String,
    avatar: String,
    verified: { type: Boolean, default: false },
    followers: { type: Number, default: 0 }
  },
  content: {
    text: String,
    media: [{
      type: {
        type: String,
        enum: ['image', 'video', 'audio', 'gif'],
        required: true
      },
      url: String,
      thumbnail: String,
      duration: Number, // for video/audio
      size: Number,
      format: String
    }],
    hashtags: [String],
    mentions: [String],
    links: [String],
    language: String,
    translatedText: String
  },
  engagement: {
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    saves: { type: Number, default: 0 },
    reactions: {
      love: { type: Number, default: 0 },
      laugh: { type: Number, default: 0 },
      angry: { type: Number, default: 0 },
      sad: { type: Number, default: 0 },
      wow: { type: Number, default: 0 }
    }
  },
  sentiment: {
    score: { type: Number, default: 0 }, // -1 to 1
    magnitude: { type: Number, default: 0 }, // 0 to 1
    label: {
      type: String,
      enum: ['positive', 'negative', 'neutral', 'mixed'],
      default: 'neutral'
    },
    emotions: {
      joy: { type: Number, default: 0 },
      sadness: { type: Number, default: 0 },
      anger: { type: Number, default: 0 },
      fear: { type: Number, default: 0 },
      surprise: { type: Number, default: 0 },
      disgust: { type: Number, default: 0 }
    },
    vibe: {
      energetic: { type: Number, default: 0 },
      calm: { type: Number, default: 0 },
      playful: { type: Number, default: 0 },
      serious: { type: Number, default: 0 },
      friendly: { type: Number, default: 0 },
      aggressive: { type: Number, default: 0 }
    },
    confidence: { type: Number, default: 0 },
    analyzedAt: Date
  },
  virality: {
    score: { type: Number, default: 0 },
    isViral: { type: Boolean, default: false },
    viralThreshold: { type: Number, default: 1000 },
    growthRate: { type: Number, default: 0 },
    peakEngagement: { type: Number, default: 0 },
    peakTime: Date,
    trending: { type: Boolean, default: false },
    trendingRank: { type: Number, default: 0 }
  },
  reach: {
    organic: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
    uniqueUsers: { type: Number, default: 0 }
  },
  demographics: {
    ageGroups: {
      '13-17': { type: Number, default: 0 },
      '18-24': { type: Number, default: 0 },
      '25-34': { type: Number, default: 0 },
      '35-44': { type: Number, default: 0 },
      '45-54': { type: Number, default: 0 },
      '55-64': { type: Number, default: 0 },
      '65+': { type: Number, default: 0 }
    },
    genders: {
      male: { type: Number, default: 0 },
      female: { type: Number, default: 0 },
      other: { type: Number, default: 0 }
    },
    locations: [{
      country: String,
      city: String,
      count: Number
    }],
    interests: [{
      category: String,
      count: Number
    }]
  },
  comments: [{
    id: String,
    author: {
      id: String,
      username: String,
      displayName: String,
      avatar: String,
      verified: { type: Boolean, default: false }
    },
    text: String,
    sentiment: {
      score: Number,
      label: String,
      confidence: Number
    },
    engagement: {
      likes: { type: Number, default: 0 },
      replies: { type: Number, default: 0 }
    },
    createdAt: Date,
    isReply: { type: Boolean, default: false },
    parentId: String
  }],
  metadata: {
    originalUrl: String,
    publishedAt: Date,
    updatedAt: Date,
    isPromoted: { type: Boolean, default: false },
    isSponsored: { type: Boolean, default: false },
    contentType: {
      type: String,
      enum: ['text', 'image', 'video', 'carousel', 'story', 'reel', 'live'],
      default: 'text'
    },
    postType: {
      type: String,
      enum: ['original', 'retweet', 'reply', 'quote'],
      default: 'original'
    },
    source: String,
    device: String,
    location: {
      name: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    }
  },
  aiAnalysis: {
    topics: [{
      name: String,
      confidence: Number,
      relevance: Number
    }],
    entities: [{
      name: String,
      type: String,
      confidence: Number
    }],
    keywords: [{
      word: String,
      frequency: Number,
      importance: Number
    }],
    summary: String,
    insights: [String],
    recommendations: [String],
    analyzedAt: Date
  },
  performance: {
    hourly: [{
      hour: String,
      engagement: Number,
      reach: Number,
      sentiment: Number
    }],
    daily: [{
      date: Date,
      engagement: Number,
      reach: Number,
      sentiment: Number
    }]
  },
  alerts: [{
    type: {
      type: String,
      enum: ['mention', 'sentiment', 'viral', 'crisis', 'engagement'],
      required: true
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical'],
      default: 'info'
    },
    message: String,
    triggeredAt: { type: Date, default: Date.now },
    isRead: { type: Boolean, default: false }
  }],
  tags: [String],
  isActive: { type: Boolean, default: true },
  lastUpdated: { type: Date, default: Date.now },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
socialPostSchema.index({ postId: 1 });
socialPostSchema.index({ platform: 1 });
socialPostSchema.index({ campaignId: 1 });
socialPostSchema.index({ userId: 1 });
socialPostSchema.index({ 'metadata.publishedAt': -1 });
socialPostSchema.index({ 'sentiment.score': 1 });
socialPostSchema.index({ 'virality.score': -1 });
socialPostSchema.index({ 'engagement.likes': -1 });
socialPostSchema.index({ 'content.hashtags': 1 });
socialPostSchema.index({ 'content.mentions': 1 });
socialPostSchema.index({ 'virality.isViral': 1 });
socialPostSchema.index({ 'virality.trending': 1 });
socialPostSchema.index({ createdAt: -1 });

// Text search index
socialPostSchema.index({
  'content.text': 'text',
  'content.hashtags': 'text',
  'content.mentions': 'text'
});

// Pre-save middleware
socialPostSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  
  // Calculate total reach
  this.reach.total = this.reach.organic + this.reach.paid;
  
  // Calculate total engagement
  const reactions = Object.values(this.engagement.reactions).reduce((sum, val) => sum + val, 0);
  this.engagement.total = this.engagement.likes + this.engagement.shares + this.engagement.comments + reactions;
  
  next();
});

// Instance methods
socialPostSchema.methods.updateSentiment = function(sentimentData) {
  Object.assign(this.sentiment, sentimentData);
  this.sentiment.analyzedAt = new Date();
  return this.save();
};

socialPostSchema.methods.updateEngagement = function(engagementData) {
  Object.assign(this.engagement, engagementData);
  return this.save();
};

socialPostSchema.methods.addComment = function(comment) {
  this.comments.push(comment);
  return this.save();
};

socialPostSchema.methods.addAlert = function(alert) {
  this.alerts.push(alert);
  return this.save();
};

socialPostSchema.methods.markViral = function(threshold = 1000) {
  this.virality.isViral = this.engagement.total >= threshold;
  this.virality.viralThreshold = threshold;
  return this.save();
};

socialPostSchema.methods.calculateViralityScore = function() {
  const engagement = this.engagement.total;
  const reach = this.reach.total;
  const timeSincePost = Date.now() - this.metadata.publishedAt.getTime();
  const hoursSincePost = timeSincePost / (1000 * 60 * 60);
  
  // Simple virality score calculation
  const score = (engagement * reach) / Math.max(hoursSincePost, 1);
  this.virality.score = score;
  
  return score;
};

// Static methods
socialPostSchema.statics.findByCampaign = function(campaignId) {
  return this.find({ campaignId }).sort({ 'metadata.publishedAt': -1 });
};

socialPostSchema.statics.findViral = function(threshold = 1000) {
  return this.find({ 'virality.isViral': true }).sort({ 'virality.score': -1 });
};

socialPostSchema.statics.findTrending = function() {
  return this.find({ 'virality.trending': true }).sort({ 'virality.trendingRank': 1 });
};

socialPostSchema.statics.findBySentiment = function(label) {
  return this.find({ 'sentiment.label': label }).sort({ 'sentiment.score': -1 });
};

socialPostSchema.statics.searchPosts = function(query) {
  return this.find({ $text: { $search: query } }).sort({ score: { $meta: 'textScore' } });
};

// Virtual fields
socialPostSchema.virtual('engagementRate').get(function() {
  if (this.reach.total === 0) return 0;
  return (this.engagement.total / this.reach.total) * 100;
});

socialPostSchema.virtual('sentimentStrength').get(function() {
  return Math.abs(this.sentiment.score);
});

socialPostSchema.virtual('age').get(function() {
  return Date.now() - this.metadata.publishedAt.getTime();
});

module.exports = mongoose.model('SocialPost', socialPostSchema);
