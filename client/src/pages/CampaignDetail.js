import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { campaignAPI, analyticsAPI } from '../services/api';
import {
  ArrowLeft,
  Calendar,
  TrendingUp,
  Users,
  Eye,
  Heart,
  Share2,
  AlertTriangle,
  BarChart3,
  Settings,
  Play,
  Pause,
  CheckCircle
} from 'lucide-react';

const CampaignDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: campaignData, isLoading: campaignLoading } = useQuery(
    ['campaign', id],
    () => campaignAPI.getCampaign(id),
    { enabled: !!id }
  );

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery(
    ['campaign-analytics', id],
    () => analyticsAPI.getCampaignAnalytics(id),
    { enabled: !!id }
  );

  const campaign = campaignData?.data?.campaign;
  const analytics = analyticsData?.data;

  if (campaignLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            </div>
            <div className="space-y-6">
              <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">Campaign not found</div>
        <Link
          to="/campaigns"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Back to Campaigns
        </Link>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'paused': return 'status-warning';
      case 'completed': return 'status-inactive';
      case 'draft': return 'status-inactive';
      default: return 'status-inactive';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Active';
      case 'paused': return 'Paused';
      case 'completed': return 'Completed';
      case 'draft': return 'Draft';
      default: return 'Unknown';
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'analytics', name: 'Analytics', icon: TrendingUp },
    { id: 'posts', name: 'Posts', icon: Eye },
    { id: 'settings', name: 'Settings', icon: Settings }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Link
            to="/campaigns"
            className="mr-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {campaign.name}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {campaign.description || 'No description'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <span className={`status ${getStatusColor(campaign.status)}`}>
            {getStatusText(campaign.status)}
          </span>
          
          {campaign.status === 'active' && (
            <button className="flex items-center px-3 py-2 text-yellow-600 hover:text-yellow-700 dark:text-yellow-400 dark:hover:text-yellow-300 text-sm font-medium">
              <Pause className="w-4 h-4 mr-1" />
              Pause
            </button>
          )}
          
          {campaign.status === 'paused' && (
            <button className="flex items-center px-3 py-2 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 text-sm font-medium">
              <Play className="w-4 h-4 mr-1" />
              Resume
            </button>
          )}
          
          {campaign.status === 'draft' && (
            <button className="flex items-center px-3 py-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium">
              <CheckCircle className="w-4 h-4 mr-1" />
              Start
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="metric-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="metric-label">Total Mentions</p>
                  <p className="metric-value">{analytics?.metrics?.totalMentions || 0}</p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <Eye className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="metric-label">Total Engagement</p>
                  <p className="metric-value">{analytics?.metrics?.totalEngagement || 0}</p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                  <Heart className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="metric-label">Total Reach</p>
                  <p className="metric-value">{analytics?.metrics?.totalReach || 0}</p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="metric-label">Avg Sentiment</p>
                  <p className="metric-value">
                    {analytics?.metrics?.avgSentiment ? 
                      (analytics.metrics.avgSentiment * 100).toFixed(1) + '%' : 
                      '0%'
                    }
                  </p>
                </div>
                <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Campaign Info */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Campaign Details</h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Status</span>
                  <span className={`status ${getStatusColor(campaign.status)}`}>
                    {getStatusText(campaign.status)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Start Date</span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(campaign.timeline.startDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">End Date</span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(campaign.timeline.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Platforms</span>
                  <span className="text-gray-900 dark:text-white">
                    {campaign.platforms?.length || 0} platforms
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Platform Breakdown</h3>
              </div>
              <div className="space-y-3">
                {campaign.platforms?.map((platform, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-medium mr-3">
                        {platform.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-gray-900 dark:text-white capitalize">
                        {platform}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Analytics Coming Soon
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Detailed analytics and charts will be available here
            </p>
          </div>
        </div>
      )}

      {activeTab === 'posts' && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <Eye className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Posts Coming Soon
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Campaign posts and content will be displayed here
            </p>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Settings Coming Soon
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Campaign settings and configuration will be available here
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignDetail;
