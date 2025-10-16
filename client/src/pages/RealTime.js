import React, { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useQuery } from 'react-query';
import { analyticsAPI } from '../services/api';
import {
  Activity,
  TrendingUp,
  AlertTriangle,
  Eye,
  Heart,
  Share2,
  Users,
  MessageCircle,
  Zap,
  Clock,
  Filter,
  RefreshCw
} from 'lucide-react';

const RealTime = () => {
  const [livePosts, setLivePosts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isLive, setIsLive] = useState(true);
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [filterSentiment, setFilterSentiment] = useState('all');
  
  const { socket } = useSocket();

  const { data: realTimeData, isLoading } = useQuery(
    'real-time-data',
    () => analyticsAPI.getRealTimeData(),
    {
      refetchInterval: 5000,
      enabled: isLive
    }
  );

  useEffect(() => {
    if (socket) {
      socket.on('newPost', (post) => {
        setLivePosts(prev => [post, ...prev.slice(0, 99)]);
      });

      socket.on('alert', (alert) => {
        setAlerts(prev => [alert, ...prev.slice(0, 49)]);
      });

      socket.on('sentimentChange', (data) => {
        // Update sentiment data in real-time
        console.log('Sentiment change:', data);
      });

      return () => {
        socket.off('newPost');
        socket.off('alert');
        socket.off('sentimentChange');
      };
    }
  }, [socket]);

  const filteredPosts = livePosts.filter(post => {
    const platformMatch = filterPlatform === 'all' || post.platform === filterPlatform;
    const sentimentMatch = filterSentiment === 'all' || post.sentiment === filterSentiment;
    return platformMatch && sentimentMatch;
  });

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 dark:text-green-400';
      case 'negative': return 'text-red-600 dark:text-red-400';
      case 'neutral': return 'text-gray-600 dark:text-gray-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😞';
      case 'neutral': return '😐';
      default: return '❓';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'crisis': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      case 'spike': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'trending': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      default: return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Real-Time Monitor
            </h1>
          </div>
          <span className={`ml-4 px-2 py-1 text-xs font-medium rounded-full ${
            isLive ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
          }`}>
            {isLive ? 'LIVE' : 'PAUSED'}
          </span>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <button
            onClick={() => setIsLive(!isLive)}
            className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              isLive 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isLive ? (
              <>
                <Clock className="w-4 h-4 mr-1" />
                Pause
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-1" />
                Resume
              </>
            )}
          </button>

          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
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

          <select
            value={filterSentiment}
            onChange={(e) => setFilterSentiment(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Sentiments</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
          </select>
        </div>
      </div>

      {/* Real-time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Live Posts</p>
              <p className="metric-value">{livePosts.length}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              +{Math.floor(Math.random() * 20)} in last hour
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Active Alerts</p>
              <p className="metric-value">{alerts.length}</p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change neutral">
              {alerts.length > 0 ? 'Monitor closely' : 'All clear'}
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Avg Sentiment</p>
              <p className="metric-value">
                {livePosts.length > 0 
                  ? (livePosts.reduce((sum, post) => sum + (post.sentimentScore || 0), 0) / livePosts.length * 100).toFixed(1) + '%'
                  : '0%'
                }
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Heart className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              Improving
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Engagement Rate</p>
              <p className="metric-value">
                {livePosts.length > 0 
                  ? (livePosts.reduce((sum, post) => sum + (post.engagementRate || 0), 0) / livePosts.length).toFixed(2) + '%'
                  : '0%'
                }
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              +2.1% from yesterday
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Posts Feed */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Live Posts Feed</h3>
              <p className="card-subtitle">
                {filteredPosts.length} posts • {isLive ? 'Live updates' : 'Paused'}
              </p>
            </div>
            <div className="max-h-96 overflow-y-auto space-y-3">
              {filteredPosts.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {isLive ? 'No posts yet. Posts will appear here as they come in.' : 'Feed is paused'}
                  </p>
                </div>
              ) : (
                filteredPosts.map((post, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
                        {post.platform?.charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {post.author}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs ${getSentimentColor(post.sentiment)}`}>
                            {getSentimentIcon(post.sentiment)}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(post.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                        {post.content}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          {post.metrics?.views || 0}
                        </span>
                        <span className="flex items-center">
                          <Heart className="w-3 h-3 mr-1" />
                          {post.metrics?.likes || 0}
                        </span>
                        <span className="flex items-center">
                          <Share2 className="w-3 h-3 mr-1" />
                          {post.metrics?.shares || 0}
                        </span>
                        <span className="flex items-center">
                          <MessageCircle className="w-3 h-3 mr-1" />
                          {post.metrics?.comments || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Alerts and Trends */}
        <div className="space-y-6">
          {/* Alerts */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Active Alerts</h3>
              <p className="card-subtitle">{alerts.length} alerts</p>
            </div>
            <div className="space-y-3">
              {alerts.length === 0 ? (
                <div className="text-center py-4">
                  <AlertTriangle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No active alerts
                  </p>
                </div>
              ) : (
                alerts.slice(0, 5).map((alert, index) => (
                  <div key={index} className={`p-3 rounded-lg ${getAlertColor(alert.type)}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{alert.title}</p>
                        <p className="text-xs mt-1">{alert.message}</p>
                      </div>
                      <span className="text-xs opacity-75">
                        {new Date(alert.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Trending Topics */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Trending Now</h3>
              <p className="card-subtitle">Real-time trends</p>
            </div>
            <div className="space-y-3">
              {realTimeData?.trendingTopics?.slice(0, 5).map((topic, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-2">
                      #{index + 1}
                    </span>
                    <span className="text-sm text-gray-900 dark:text-white">
                      {topic.tag}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {topic.count}
                    </span>
                    <div className="w-16 h-1 bg-gray-200 dark:bg-gray-600 rounded-full mt-1">
                      <div 
                        className="h-1 bg-blue-500 rounded-full" 
                        style={{ width: `${(topic.count / 100) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTime;
