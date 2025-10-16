const logger = require('../utils/logger');
const { getAIService } = require('../services/aiService');
const SocialPost = require('../models/SocialPost');
const Campaign = require('../models/Campaign');
const User = require('../models/User');

class SocketHandlers {
  constructor(io) {
    this.io = io;
    this.connectedUsers = new Map();
    this.activeCampaigns = new Set();
    this.aiService = getAIService();
  }

  initializeHandlers() {
    this.io.on('connection', (socket) => {
      logger.info(`User connected: ${socket.id}`);

      // User authentication and room joining
      socket.on('authenticate', (data) => {
        this.handleAuthentication(socket, data);
      });

      // Campaign monitoring
      socket.on('join-campaign', (campaignId) => {
        this.handleJoinCampaign(socket, campaignId);
      });

      socket.on('leave-campaign', (campaignId) => {
        this.handleLeaveCampaign(socket, campaignId);
      });

      // Real-time monitoring
      socket.on('start-monitoring', (data) => {
        this.handleStartMonitoring(socket, data);
      });

      socket.on('stop-monitoring', (data) => {
        this.handleStopMonitoring(socket, data);
      });

      // Crisis management
      socket.on('acknowledge-crisis', (crisisId) => {
        this.handleAcknowledgeCrisis(socket, crisisId);
      });

      // Team collaboration
      socket.on('join-team', (teamId) => {
        this.handleJoinTeam(socket, teamId);
      });

      socket.on('team-message', (data) => {
        this.handleTeamMessage(socket, data);
      });

      // Dashboard updates
      socket.on('subscribe-dashboard', (userId) => {
        this.handleSubscribeDashboard(socket, userId);
      });

      // Disconnection handling
      socket.on('disconnect', () => {
        this.handleDisconnection(socket);
      });

      // Error handling
      socket.on('error', (error) => {
        logger.error(`Socket error for ${socket.id}:`, error);
      });
    });

    // Initialize real-time monitoring
    this.initializeRealTimeMonitoring();
  }

  async handleAuthentication(socket, data) {
    try {
      const { userId, token } = data;
      
      // Verify token (simplified - in production, use proper JWT verification)
      if (!userId || !token) {
        socket.emit('auth-error', { message: 'Invalid credentials' });
        return;
      }

      const user = await User.findById(userId);
      if (!user) {
        socket.emit('auth-error', { message: 'User not found' });
        return;
      }

      // Store user connection
      this.connectedUsers.set(socket.id, {
        userId,
        socket,
        joinedAt: new Date(),
        lastActivity: new Date()
      });

      socket.emit('authenticated', { 
        userId, 
        message: 'Successfully authenticated',
        user: {
          id: user._id,
          name: user.fullName,
          role: user.role
        }
      });

      logger.info(`User ${userId} authenticated on socket ${socket.id}`);
    } catch (error) {
      logger.error('Authentication error:', error);
      socket.emit('auth-error', { message: 'Authentication failed' });
    }
  }

  async handleJoinCampaign(socket, campaignId) {
    try {
      const userConnection = this.connectedUsers.get(socket.id);
      if (!userConnection) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      const campaign = await Campaign.findById(campaignId);
      if (!campaign) {
        socket.emit('error', { message: 'Campaign not found' });
        return;
      }

      // Check if user has access to campaign
      const hasAccess = campaign.userId.toString() === userConnection.userId ||
                       campaign.collaborators.some(c => c.userId.toString() === userConnection.userId);

      if (!hasAccess) {
        socket.emit('error', { message: 'Access denied' });
        return;
      }

      socket.join(`campaign-${campaignId}`);
      this.activeCampaigns.add(campaignId);

      socket.emit('joined-campaign', { 
        campaignId, 
        message: 'Successfully joined campaign',
        campaign: {
          id: campaign._id,
          name: campaign.name,
          status: campaign.status
        }
      });

      // Send current campaign data
      const recentPosts = await SocialPost.find({ campaignId })
        .sort({ createdAt: -1 })
        .limit(50);

      socket.emit('campaign-data', {
        posts: recentPosts,
        metrics: campaign.metrics,
        insights: campaign.insights.slice(-10)
      });

      logger.info(`User ${userConnection.userId} joined campaign ${campaignId}`);
    } catch (error) {
      logger.error('Join campaign error:', error);
      socket.emit('error', { message: 'Failed to join campaign' });
    }
  }

  async handleLeaveCampaign(socket, campaignId) {
    socket.leave(`campaign-${campaignId}`);
    socket.emit('left-campaign', { campaignId, message: 'Left campaign' });
    
    // Check if any users are still monitoring this campaign
    const campaignRoom = this.io.sockets.adapter.rooms.get(`campaign-${campaignId}`);
    if (!campaignRoom || campaignRoom.size === 0) {
      this.activeCampaigns.delete(campaignId);
    }
  }

  async handleStartMonitoring(socket, data) {
    try {
      const { campaignId, keywords, platforms } = data;
      const userConnection = this.connectedUsers.get(socket.id);
      
      if (!userConnection) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      // Start monitoring for this campaign
      this.startCampaignMonitoring(campaignId, keywords, platforms);
      
      socket.emit('monitoring-started', { 
        campaignId, 
        message: 'Real-time monitoring started' 
      });

      logger.info(`Started monitoring for campaign ${campaignId}`);
    } catch (error) {
      logger.error('Start monitoring error:', error);
      socket.emit('error', { message: 'Failed to start monitoring' });
    }
  }

  async handleStopMonitoring(socket, data) {
    const { campaignId } = data;
    
    // Stop monitoring for this campaign
    this.stopCampaignMonitoring(campaignId);
    
    socket.emit('monitoring-stopped', { 
      campaignId, 
      message: 'Real-time monitoring stopped' 
    });
  }

  async handleAcknowledgeCrisis(socket, crisisId) {
    try {
      const userConnection = this.connectedUsers.get(socket.id);
      if (!userConnection) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      // Update crisis status
      const campaign = await Campaign.findById(crisisId);
      if (campaign) {
        campaign.alerts.push({
          type: 'crisis',
          severity: 'info',
          message: `Crisis acknowledged by ${userConnection.userId}`,
          isRead: true
        });
        await campaign.save();
      }

      // Notify team members
      this.io.to(`campaign-${crisisId}`).emit('crisis-acknowledged', {
        crisisId,
        acknowledgedBy: userConnection.userId,
        timestamp: new Date()
      });

      logger.info(`Crisis ${crisisId} acknowledged by user ${userConnection.userId}`);
    } catch (error) {
      logger.error('Acknowledge crisis error:', error);
      socket.emit('error', { message: 'Failed to acknowledge crisis' });
    }
  }

  async handleJoinTeam(socket, teamId) {
    try {
      const userConnection = this.connectedUsers.get(socket.id);
      if (!userConnection) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      socket.join(`team-${teamId}`);
      socket.emit('joined-team', { teamId, message: 'Successfully joined team' });

      logger.info(`User ${userConnection.userId} joined team ${teamId}`);
    } catch (error) {
      logger.error('Join team error:', error);
      socket.emit('error', { message: 'Failed to join team' });
    }
  }

  async handleTeamMessage(socket, data) {
    try {
      const { teamId, message } = data;
      const userConnection = this.connectedUsers.get(socket.id);
      
      if (!userConnection) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      const messageData = {
        id: Date.now().toString(),
        userId: userConnection.userId,
        message,
        timestamp: new Date(),
        type: 'team-message'
      };

      // Broadcast to team
      this.io.to(`team-${teamId}`).emit('team-message', messageData);

      logger.info(`Team message from ${userConnection.userId} in team ${teamId}`);
    } catch (error) {
      logger.error('Team message error:', error);
      socket.emit('error', { message: 'Failed to send team message' });
    }
  }

  async handleSubscribeDashboard(socket, userId) {
    try {
      const userConnection = this.connectedUsers.get(socket.id);
      if (!userConnection || userConnection.userId !== userId) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      socket.join(`dashboard-${userId}`);
      
      // Send initial dashboard data
      const user = await User.findById(userId);
      const campaigns = await Campaign.find({ userId }).limit(10);
      
      socket.emit('dashboard-data', {
        user: {
          id: user._id,
          name: user.fullName,
          points: user.gamification.points,
          level: user.gamification.level
        },
        campaigns: campaigns.map(c => ({
          id: c._id,
          name: c.name,
          status: c.status,
          metrics: c.metrics
        }))
      });

      logger.info(`User ${userId} subscribed to dashboard updates`);
    } catch (error) {
      logger.error('Subscribe dashboard error:', error);
      socket.emit('error', { message: 'Failed to subscribe to dashboard' });
    }
  }

  handleDisconnection(socket) {
    const userConnection = this.connectedUsers.get(socket.id);
    if (userConnection) {
      logger.info(`User ${userConnection.userId} disconnected`);
      this.connectedUsers.delete(socket.id);
    }
  }

  initializeRealTimeMonitoring() {
    // Set up periodic monitoring for active campaigns
    setInterval(async () => {
      await this.monitorActiveCampaigns();
    }, 30000); // Check every 30 seconds

    // Set up crisis detection
    setInterval(async () => {
      await this.detectCrises();
    }, 60000); // Check every minute
  }

  async monitorActiveCampaigns() {
    try {
      for (const campaignId of this.activeCampaigns) {
        await this.checkCampaignUpdates(campaignId);
      }
    } catch (error) {
      logger.error('Campaign monitoring error:', error);
    }
  }

  async checkCampaignUpdates(campaignId) {
    try {
      const campaign = await Campaign.findById(campaignId);
      if (!campaign || !campaign.isActive()) {
        this.activeCampaigns.delete(campaignId);
        return;
      }

      // Check for new posts
      const recentPosts = await SocialPost.find({
        campaignId,
        createdAt: { $gte: new Date(Date.now() - 30000) } // Last 30 seconds
      });

      if (recentPosts.length > 0) {
        // Send new posts to campaign room
        this.io.to(`campaign-${campaignId}`).emit('new-posts', {
          posts: recentPosts,
          timestamp: new Date()
        });

        // Update campaign metrics
        const totalMentions = campaign.metrics.totalMentions + recentPosts.length;
        const totalEngagement = campaign.metrics.totalEngagement + 
          recentPosts.reduce((sum, post) => sum + post.engagement.total, 0);

        await campaign.updateMetrics({
          totalMentions,
          totalEngagement,
          lastUpdated: new Date()
        });
      }

      // Check for viral posts
      const viralPosts = recentPosts.filter(post => post.virality.isViral);
      if (viralPosts.length > 0) {
        this.io.to(`campaign-${campaignId}`).emit('viral-posts', {
          posts: viralPosts,
          timestamp: new Date()
        });
      }

    } catch (error) {
      logger.error(`Campaign update error for ${campaignId}:`, error);
    }
  }

  async detectCrises() {
    try {
      for (const campaignId of this.activeCampaigns) {
        const campaign = await Campaign.findById(campaignId);
        if (!campaign) continue;

        const recentPosts = await SocialPost.find({
          campaignId,
          createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
        });

        if (recentPosts.length > 0) {
          const crisisAnalysis = await this.aiService.detectCrisis(recentPosts);
          
          if (crisisAnalysis.isCrisis) {
            // Send crisis alert
            this.io.to(`campaign-${campaignId}`).emit('crisis-alert', {
              campaignId,
              severity: crisisAnalysis.severity,
              analysis: crisisAnalysis,
              timestamp: new Date()
            });

            // Add crisis alert to campaign
            await campaign.addAlert({
              type: 'crisis',
              severity: crisisAnalysis.severity,
              message: `Crisis detected: ${crisisAnalysis.avgSentiment} sentiment, ${crisisAnalysis.negativeRatio} negative ratio`,
              data: crisisAnalysis
            });
          }
        }
      }
    } catch (error) {
      logger.error('Crisis detection error:', error);
    }
  }

  startCampaignMonitoring(campaignId, keywords, platforms) {
    // This would integrate with the social media service
    // to start real-time monitoring for specific keywords and platforms
    logger.info(`Starting monitoring for campaign ${campaignId}`);
  }

  stopCampaignMonitoring(campaignId) {
    // Stop monitoring for this campaign
    logger.info(`Stopping monitoring for campaign ${campaignId}`);
  }

  // Public methods for external use
  emitToCampaign(campaignId, event, data) {
    this.io.to(`campaign-${campaignId}`).emit(event, data);
  }

  emitToUser(userId, event, data) {
    this.io.to(`dashboard-${userId}`).emit(event, data);
  }

  emitToTeam(teamId, event, data) {
    this.io.to(`team-${teamId}`).emit(event, data);
  }

  getConnectedUsers() {
    return Array.from(this.connectedUsers.values());
  }

  getActiveCampaigns() {
    return Array.from(this.activeCampaigns);
  }
}

function initializeSocketHandlers(io) {
  const handlers = new SocketHandlers(io);
  handlers.initializeHandlers();
  return handlers;
}

module.exports = { initializeSocketHandlers, SocketHandlers };
