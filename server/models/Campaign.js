const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },
  platforms: [{
    type: String,
    enum: ['facebook', 'instagram', 'twitter', 'tiktok', 'youtube', 'threads'],
    required: true
  }],
  hashtags: [String],
  keywords: [String],
  competitors: [String],
  goals: {
    reach: Number,
    engagement: Number,
    conversions: Number,
    sentiment: Number,
    brandAwareness: Number
  },
  budget: {
    amount: Number,
    currency: { type: String, default: 'USD' },
    spent: { type: Number, default: 0 }
  },
  timeline: {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    timezone: { type: String, default: 'UTC' }
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'completed', 'cancelled'],
    default: 'draft'
  },
  settings: {
    monitoring: {
      frequency: { type: String, enum: ['real-time', 'hourly', 'daily'], default: 'hourly' },
      alerts: {
        mentions: { type: Boolean, default: true },
        sentiment: { type: Boolean, default: true },
        viral: { type: Boolean, default: true },
        crisis: { type: Boolean, default: true }
      },
      thresholds: {
        mentionSpike: { type: Number, default: 100 },
        sentimentDrop: { type: Number, default: -0.3 },
        viralThreshold: { type: Number, default: 1000 }
      }
    },
    ai: {
      sentimentAnalysis: { type: Boolean, default: true },
      trendPrediction: { type: Boolean, default: true },
      contentGeneration: { type: Boolean, default: false },
      multilingual: { type: Boolean, default: true }
    },
    privacy: {
      dataRetention: { type: Number, default: 90 }, // days
      anonymizeData: { type: Boolean, default: true },
      gdprCompliant: { type: Boolean, default: true }
    }
  },
  metrics: {
    totalMentions: { type: Number, default: 0 },
    totalEngagement: { type: Number, default: 0 },
    totalReach: { type: Number, default: 0 },
    avgSentiment: { type: Number, default: 0 },
    viralPosts: { type: Number, default: 0 },
    crisisEvents: { type: Number, default: 0 },
    lastUpdated: Date
  },
  performance: {
    daily: [{
      date: Date,
      mentions: Number,
      engagement: Number,
      reach: Number,
      sentiment: Number,
      viral: Number
    }],
    weekly: [{
      week: String,
      mentions: Number,
      engagement: Number,
      reach: Number,
      sentiment: Number,
      viral: Number
    }],
    monthly: [{
      month: String,
      mentions: Number,
      engagement: Number,
      reach: Number,
      sentiment: Number,
      viral: Number
    }]
  },
  insights: [{
    type: {
      type: String,
      enum: ['trend', 'sentiment', 'viral', 'crisis', 'competitor', 'audience'],
      required: true
    },
    title: String,
    description: String,
    confidence: Number,
    impact: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    recommendations: [String],
    data: mongoose.Schema.Types.Mixed,
    createdAt: { type: Date, default: Date.now }
  }],
  alerts: [{
    type: {
      type: String,
      enum: ['mention', 'sentiment', 'viral', 'crisis', 'competitor'],
      required: true
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical'],
      default: 'info'
    },
    message: String,
    data: mongoose.Schema.Types.Mixed,
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  collaborators: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['owner', 'editor', 'viewer'],
      default: 'viewer'
    },
    permissions: [String],
    addedAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  isPublic: { type: Boolean, default: false },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
campaignSchema.index({ userId: 1 });
campaignSchema.index({ teamId: 1 });
campaignSchema.index({ status: 1 });
campaignSchema.index({ 'timeline.startDate': 1, 'timeline.endDate': 1 });
campaignSchema.index({ platforms: 1 });
campaignSchema.index({ hashtags: 1 });
campaignSchema.index({ keywords: 1 });
campaignSchema.index({ createdAt: -1 });

// Pre-save middleware
campaignSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance methods
campaignSchema.methods.addInsight = function(insight) {
  this.insights.push(insight);
  return this.save();
};

campaignSchema.methods.addAlert = function(alert) {
  this.alerts.push(alert);
  return this.save();
};

campaignSchema.methods.updateMetrics = function(metrics) {
  Object.assign(this.metrics, metrics);
  this.metrics.lastUpdated = new Date();
  return this.save();
};

campaignSchema.methods.addCollaborator = function(userId, role = 'viewer', permissions = []) {
  const existingCollaborator = this.collaborators.find(c => c.userId.toString() === userId.toString());
  if (existingCollaborator) {
    existingCollaborator.role = role;
    existingCollaborator.permissions = permissions;
  } else {
    this.collaborators.push({ userId, role, permissions });
  }
  return this.save();
};

campaignSchema.methods.removeCollaborator = function(userId) {
  this.collaborators = this.collaborators.filter(c => c.userId.toString() !== userId.toString());
  return this.save();
};

campaignSchema.methods.isActive = function() {
  const now = new Date();
  return this.status === 'active' && 
         this.timeline.startDate <= now && 
         this.timeline.endDate >= now;
};

campaignSchema.methods.getProgress = function() {
  const now = new Date();
  const total = this.timeline.endDate - this.timeline.startDate;
  const elapsed = now - this.timeline.startDate;
  return Math.min(Math.max(elapsed / total, 0), 1);
};

// Static methods
campaignSchema.statics.findByUser = function(userId) {
  return this.find({ userId }).sort({ createdAt: -1 });
};

campaignSchema.statics.findActive = function() {
  const now = new Date();
  return this.find({
    status: 'active',
    'timeline.startDate': { $lte: now },
    'timeline.endDate': { $gte: now }
  });
};

campaignSchema.statics.findByPlatform = function(platform) {
  return this.find({ platforms: platform, status: 'active' });
};

// Virtual fields
campaignSchema.virtual('duration').get(function() {
  return this.timeline.endDate - this.timeline.startDate;
});

campaignSchema.virtual('isOverdue').get(function() {
  return this.status === 'active' && new Date() > this.timeline.endDate;
});

campaignSchema.virtual('roi').get(function() {
  if (this.budget.amount === 0) return 0;
  return ((this.metrics.totalReach - this.budget.spent) / this.budget.spent) * 100;
});

module.exports = mongoose.model('Campaign', campaignSchema);
