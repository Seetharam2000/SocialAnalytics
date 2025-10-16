const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'manager', 'analyst', 'viewer'],
      default: 'analyst'
    },
    permissions: [String],
    joinedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }
  }],
  settings: {
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      slack: { type: Boolean, default: false },
      webhook: { type: Boolean, default: false }
    },
    collaboration: {
      realTimeUpdates: { type: Boolean, default: true },
      sharedDashboards: { type: Boolean, default: true },
      commentNotifications: { type: Boolean, default: true }
    },
    privacy: {
      isPublic: { type: Boolean, default: false },
      allowInvites: { type: Boolean, default: true },
      requireApproval: { type: Boolean, default: false }
    }
  },
  campaigns: [{
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true
    },
    accessLevel: {
      type: String,
      enum: ['full', 'limited', 'view-only'],
      default: 'full'
    },
    addedAt: { type: Date, default: Date.now }
  }],
  analytics: {
    totalCampaigns: { type: Number, default: 0 },
    totalPosts: { type: Number, default: 0 },
    totalEngagement: { type: Number, default: 0 },
    totalReach: { type: Number, default: 0 },
    avgSentiment: { type: Number, default: 0 },
    lastUpdated: Date
  },
  integrations: [{
    platform: {
      type: String,
      enum: ['slack', 'discord', 'teams', 'webhook'],
      required: true
    },
    config: mongoose.Schema.Types.Mixed,
    isActive: { type: Boolean, default: true },
    connectedAt: Date
  }],
  gamification: {
    teamPoints: { type: Number, default: 0 },
    teamLevel: { type: Number, default: 1 },
    achievements: [{
      id: String,
      name: String,
      description: String,
      unlockedAt: Date,
      progress: Number
    }],
    leaderboard: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      points: Number,
      rank: Number
    }]
  },
  isActive: {
    type: Boolean,
    default: true
  },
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
teamSchema.index({ ownerId: 1 });
teamSchema.index({ 'members.userId': 1 });
teamSchema.index({ name: 1 });
teamSchema.index({ isActive: 1 });
teamSchema.index({ createdAt: -1 });

// Pre-save middleware
teamSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance methods
teamSchema.methods.addMember = function(userId, role = 'analyst', permissions = []) {
  const existingMember = this.members.find(m => m.userId.toString() === userId.toString());
  if (existingMember) {
    existingMember.role = role;
    existingMember.permissions = permissions;
    existingMember.isActive = true;
  } else {
    this.members.push({ userId, role, permissions });
  }
  return this.save();
};

teamSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(m => m.userId.toString() !== userId.toString());
  return this.save();
};

teamSchema.methods.updateMemberRole = function(userId, role, permissions = []) {
  const member = this.members.find(m => m.userId.toString() === userId.toString());
  if (member) {
    member.role = role;
    member.permissions = permissions;
    return this.save();
  }
  return Promise.resolve(this);
};

teamSchema.methods.addCampaign = function(campaignId, accessLevel = 'full') {
  const existingCampaign = this.campaigns.find(c => c.campaignId.toString() === campaignId.toString());
  if (existingCampaign) {
    existingCampaign.accessLevel = accessLevel;
  } else {
    this.campaigns.push({ campaignId, accessLevel });
  }
  return this.save();
};

teamSchema.methods.removeCampaign = function(campaignId) {
  this.campaigns = this.campaigns.filter(c => c.campaignId.toString() !== campaignId.toString());
  return this.save();
};

teamSchema.methods.updateAnalytics = function(analytics) {
  Object.assign(this.analytics, analytics);
  this.analytics.lastUpdated = new Date();
  return this.save();
};

teamSchema.methods.addAchievement = function(achievement) {
  const existingAchievement = this.gamification.achievements.find(a => a.id === achievement.id);
  if (existingAchievement) {
    existingAchievement.progress = achievement.progress;
  } else {
    this.gamification.achievements.push(achievement);
  }
  return this.save();
};

teamSchema.methods.updateLeaderboard = function() {
  // This would typically be called by a background job
  // to update team leaderboard based on member performance
  return this.save();
};

teamSchema.methods.isMember = function(userId) {
  return this.members.some(m => m.userId.toString() === userId.toString() && m.isActive);
};

teamSchema.methods.getMemberRole = function(userId) {
  const member = this.members.find(m => m.userId.toString() === userId.toString() && m.isActive);
  return member ? member.role : null;
};

teamSchema.methods.hasPermission = function(userId, permission) {
  const member = this.members.find(m => m.userId.toString() === userId.toString() && m.isActive);
  if (!member) return false;
  
  if (member.role === 'admin') return true;
  if (member.role === 'manager' && ['view', 'edit', 'create'].includes(permission)) return true;
  if (member.role === 'analyst' && ['view', 'edit'].includes(permission)) return true;
  if (member.role === 'viewer' && permission === 'view') return true;
  
  return member.permissions.includes(permission);
};

// Static methods
teamSchema.statics.findByOwner = function(ownerId) {
  return this.find({ ownerId }).sort({ createdAt: -1 });
};

teamSchema.statics.findByMember = function(userId) {
  return this.find({ 'members.userId': userId, 'members.isActive': true }).sort({ createdAt: -1 });
};

teamSchema.statics.findPublic = function() {
  return this.find({ 'settings.privacy.isPublic': true, isActive: true }).sort({ createdAt: -1 });
};

// Virtual fields
teamSchema.virtual('memberCount').get(function() {
  return this.members.filter(m => m.isActive).length;
});

teamSchema.virtual('campaignCount').get(function() {
  return this.campaigns.length;
});

teamSchema.virtual('isOwner').get(function() {
  return this.ownerId.toString();
});

module.exports = mongoose.model('Team', teamSchema);
