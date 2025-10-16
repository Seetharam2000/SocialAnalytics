const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['admin', 'manager', 'analyst', 'viewer'],
    default: 'analyst'
  },
  company: {
    type: String,
    trim: true
  },
  avatar: {
    type: String,
    default: null
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'auto'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      crisis: { type: Boolean, default: true }
    },
    dashboard: {
      widgets: [{
        type: String,
        position: { x: Number, y: Number },
        size: { width: Number, height: Number }
      }]
    }
  },
  socialAccounts: [{
    platform: {
      type: String,
      enum: ['facebook', 'instagram', 'twitter', 'tiktok', 'youtube', 'threads'],
      required: true
    },
    accountId: String,
    username: String,
    accessToken: String,
    refreshToken: String,
    isActive: { type: Boolean, default: true },
    lastSync: Date,
    permissions: [String]
  }],
  gamification: {
    points: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    badges: [String],
    achievements: [{
      id: String,
      unlockedAt: Date,
      progress: Number
    }],
    streak: { type: Number, default: 0 },
    lastActive: Date
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'cancelled', 'expired'],
      default: 'active'
    },
    startDate: Date,
    endDate: Date,
    features: [String]
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  loginCount: { type: Number, default: 0 },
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
userSchema.index({ email: 1 });
userSchema.index({ 'socialAccounts.platform': 1 });
userSchema.index({ 'gamification.points': -1 });
userSchema.index({ createdAt: -1 });

// Pre-save middleware
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance methods
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.addPoints = function(points) {
  this.gamification.points += points;
  
  // Level up logic
  const newLevel = Math.floor(this.gamification.points / 1000) + 1;
  if (newLevel > this.gamification.level) {
    this.gamification.level = newLevel;
  }
  
  return this.save();
};

userSchema.methods.addBadge = function(badgeId) {
  if (!this.gamification.badges.includes(badgeId)) {
    this.gamification.badges.push(badgeId);
    return this.save();
  }
  return Promise.resolve(this);
};

userSchema.methods.updateStreak = function() {
  const now = new Date();
  const lastActive = this.gamification.lastActive;
  
  if (!lastActive) {
    this.gamification.streak = 1;
  } else {
    const daysDiff = Math.floor((now - lastActive) / (1000 * 60 * 60 * 24));
    if (daysDiff === 1) {
      this.gamification.streak += 1;
    } else if (daysDiff > 1) {
      this.gamification.streak = 1;
    }
  }
  
  this.gamification.lastActive = now;
  return this.save();
};

// Static methods
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

userSchema.statics.getLeaderboard = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ 'gamification.points': -1 })
    .limit(limit)
    .select('firstName lastName gamification.points gamification.level gamification.badges');
};

// Virtual fields
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.virtual('isPremium').get(function() {
  return ['premium', 'enterprise'].includes(this.subscription.plan);
});

// JSON transformation
userSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('User', userSchema);
