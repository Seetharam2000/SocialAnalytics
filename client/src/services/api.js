import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (currentPassword, newPassword) => 
    api.put('/auth/change-password', { currentPassword, newPassword }),
  addSocialAccount: (accountData) => api.post('/auth/social-account', accountData),
  removeSocialAccount: (platform, accountId) => 
    api.delete(`/auth/social-account/${platform}/${accountId}`),
  refreshToken: () => api.post('/auth/refresh'),
};

// Analytics API
export const analyticsAPI = {
  getDashboard: (params) => api.get('/analytics/dashboard', { params }),
  getCampaignAnalytics: (campaignId, params) => 
    api.get(`/analytics/campaign/${campaignId}`, { params }),
  getRealtimeAnalytics: (params) => api.get('/analytics/realtime', { params }),
  getSentimentAnalysis: (params) => api.get('/analytics/sentiment', { params }),
  getViralContent: (params) => api.get('/analytics/viral', { params }),
};

// Social Media API
export const socialAPI = {
  fetchPosts: (platform, accountId, options) => 
    api.post('/social/fetch-posts', { platform, accountId, options }),
  monitorMentions: (keywords, platforms) => 
    api.post('/social/monitor-mentions', { keywords, platforms }),
  getTrendingTopics: (platform) => api.get(`/social/trending/${platform}`),
  analyzeCompetitor: (competitorHandle, platform) => 
    api.post('/social/analyze-competitor', { competitorHandle, platform }),
  searchPosts: (query, filters) => api.post('/social/search', { query, filters }),
};

// AI API
export const aiAPI = {
  analyzeSentiment: (text, options) => 
    api.post('/ai/sentiment', { text, options }),
  extractTopics: (text) => api.post('/ai/topics', { text }),
  extractEntities: (text) => api.post('/ai/entities', { text }),
  generateInsights: (posts, campaign) => 
    api.post('/ai/insights', { posts, campaign }),
  predictTrends: (historicalData, timeframe) => 
    api.post('/ai/predict-trends', { historicalData, timeframe }),
  generateContent: (prompt, platform, tone) => 
    api.post('/ai/generate-content', { prompt, platform, tone }),
  analyzeMultimedia: (content) => api.post('/ai/multimedia', { content }),
  detectCrisis: (posts, threshold) => 
    api.post('/ai/detect-crisis', { posts, threshold }),
};

// Crisis Management API
export const crisisAPI = {
  getAlerts: (params) => api.get('/crisis/alerts', { params }),
  acknowledgeAlert: (alertId) => api.post(`/crisis/alerts/${alertId}/acknowledge`),
  resolveCrisis: (crisisId, resolution) => 
    api.post(`/crisis/${crisisId}/resolve`, { resolution }),
  getCrisisHistory: (params) => api.get('/crisis/history', { params }),
  createResponse: (crisisId, response) => 
    api.post(`/crisis/${crisisId}/response`, { response }),
};

// Gamification API
export const gamificationAPI = {
  getLeaderboard: (type, params) => api.get(`/gamification/leaderboard/${type}`, { params }),
  getUserAchievements: (userId) => api.get(`/gamification/achievements/${userId}`),
  addPoints: (userId, points, reason) => 
    api.post('/gamification/points', { userId, points, reason }),
  unlockBadge: (userId, badgeId) => 
    api.post('/gamification/badges', { userId, badgeId }),
  getTeamStats: (teamId) => api.get(`/gamification/team/${teamId}`),
  getCampaignStats: (campaignId) => api.get(`/gamification/campaign/${campaignId}`),
};

// Campaign API
export const campaignAPI = {
  getCampaigns: (params) => api.get('/campaigns', { params }),
  getCampaign: (id) => api.get(`/campaigns/${id}`),
  createCampaign: (campaignData) => api.post('/campaigns', campaignData),
  updateCampaign: (id, campaignData) => api.put(`/campaigns/${id}`, campaignData),
  deleteCampaign: (id) => api.delete(`/campaigns/${id}`),
  addCollaborator: (id, collaboratorData) => 
    api.post(`/campaigns/${id}/collaborators`, collaboratorData),
  removeCollaborator: (id, userId) => 
    api.delete(`/campaigns/${id}/collaborators/${userId}`),
  getCampaignPosts: (id, params) => api.get(`/campaigns/${id}/posts`, { params }),
  getCampaignInsights: (id) => api.get(`/campaigns/${id}/insights`),
};

// Team API
export const teamAPI = {
  getTeams: (params) => api.get('/teams', { params }),
  getTeam: (id) => api.get(`/teams/${id}`),
  createTeam: (teamData) => api.post('/teams', teamData),
  updateTeam: (id, teamData) => api.put(`/teams/${id}`, teamData),
  deleteTeam: (id) => api.delete(`/teams/${id}`),
  addMember: (id, memberData) => api.post(`/teams/${id}/members`, memberData),
  removeMember: (id, userId) => api.delete(`/teams/${id}/members/${userId}`),
  updateMemberRole: (id, userId, role) => 
    api.put(`/teams/${id}/members/${userId}`, { role }),
  getTeamCampaigns: (id) => api.get(`/teams/${id}/campaigns`),
  getTeamAnalytics: (id, params) => api.get(`/teams/${id}/analytics`, { params }),
};

// User API
export const userAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getUserCampaigns: (id) => api.get(`/users/${id}/campaigns`),
  getUserAnalytics: (id, params) => api.get(`/users/${id}/analytics`, { params }),
  getUserTeams: (id) => api.get(`/users/${id}/teams`),
};

// Settings API
export const settingsAPI = {
  getSettings: () => api.get('/settings'),
  updateSettings: (settings) => api.put('/settings', settings),
  getNotifications: () => api.get('/settings/notifications'),
  updateNotifications: (notifications) => api.put('/settings/notifications', notifications),
  getIntegrations: () => api.get('/settings/integrations'),
  updateIntegrations: (integrations) => api.put('/settings/integrations', integrations),
  testIntegration: (platform) => api.post(`/settings/integrations/${platform}/test`),
};

// Export default api instance
export default api;
