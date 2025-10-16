import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { useSocket } from '../contexts/SocketContext';
import { analyticsAPI } from '../services/api';
import {
  BarChart3,
  TrendingUp,
  Users,
  MessageSquare,
  Heart,
  Share2,
  Eye,
  AlertTriangle,
  Zap,
  Calendar,
  Target,
  Award
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const { subscribeDashboard } = useSocket();
  const [timeframe, setTimeframe] = useState('7d');
  const [selectedPlatform, setSelectedPlatform] = useState('all');

  const { data: dashboardData, isLoading, error, refetch } = useQuery(
    ['dashboard', timeframe, selectedPlatform],
    () => analyticsAPI.getDashboard({ timeframe, platform: selectedPlatform === 'all' ? undefined : selectedPlatform }),
    {
      refetchInterval: 30000, // Refetch every 30 seconds
      onError: (error) => {
        console.error('Dashboard data error:', error);
      }
    }
  );

  useEffect(() => {
    subscribeDashboard('current-user');
  }, [subscribeDashboard]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Error loading dashboard
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {error.message || 'Something went wrong'}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { metrics, campaigns, trendingTopics, sentimentAnalysis, topPosts } = dashboardData?.data || {};

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back! Here's what's happening with your social media campaigns.
          </p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="1d">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Platforms</option>
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
            <option value="twitter">Twitter</option>
            <option value="tiktok">TikTok</option>
            <option value="youtube">YouTube</option>
            <option value="threads">Threads</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Total Posts</p>
              <p className="metric-value">{metrics?.totalPosts?.toLocaleString() || 0}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              +12.5% from last period
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Total Engagement</p>
              <p className="metric-value">{metrics?.totalEngagement?.toLocaleString() || 0}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Heart className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              +8.3% from last period
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Total Reach</p>
              <p className="metric-value">{metrics?.totalReach?.toLocaleString() || 0}</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Eye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              +15.2% from last period
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Viral Posts</p>
              <p className="metric-value">{metrics?.viralPosts || 0}</p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <Zap className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              +3 new viral posts
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Trend */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Engagement Trend</h3>
            <p className="card-subtitle">Posts and engagement over time</p>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sentimentAnalysis?.trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#f9fafb'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="sentiment"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Platform Breakdown</h3>
            <p className="card-subtitle">Engagement by platform</p>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Facebook', value: 35, color: '#1877f2' },
                    { name: 'Instagram', value: 28, color: '#e4405f' },
                    { name: 'Twitter', value: 20, color: '#1da1f2' },
                    { name: 'TikTok', value: 12, color: '#000000' },
                    { name: 'YouTube', value: 5, color: '#ff0000' }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {[
                    { name: 'Facebook', value: 35, color: '#1877f2' },
                    { name: 'Instagram', value: 28, color: '#e4405f' },
                    { name: 'Twitter', value: 20, color: '#1da1f2' },
                    { name: 'TikTok', value: 12, color: '#000000' },
                    { name: 'YouTube', value: 5, color: '#ff0000' }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#f9fafb'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Campaigns */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Active Campaigns</h3>
            <p className="card-subtitle">Your running campaigns</p>
          </div>
          <div className="space-y-4">
            {campaigns?.slice(0, 5).map((campaign) => (
              <div key={campaign.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    {campaign.name}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {campaign.status}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {campaign.metrics?.totalMentions || 0}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    mentions
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trending Topics */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Trending Topics</h3>
            <p className="card-subtitle">What's trending now</p>
          </div>
          <div className="space-y-3">
            {trendingTopics?.hashtags?.slice(0, 5).map((topic, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-2">
                    #{index + 1}
                  </span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {topic.tag}
                  </span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {topic.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Posts */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Top Performing Posts</h3>
            <p className="card-subtitle">Your best content</p>
          </div>
          <div className="space-y-3">
            {topPosts?.slice(0, 5).map((post, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex-1">
                  <p className="text-sm text-gray-900 dark:text-white truncate">
                    {post.content}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {post.platform} • {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {post.engagement?.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    engagement
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
