import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { crisisAPI } from '../services/api';
import {
  AlertTriangle,
  Shield,
  Bell,
  Settings,
  Clock,
  TrendingUp,
  TrendingDown,
  Users,
  MessageCircle,
  Eye,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const CrisisManagement = () => {
  const [selectedCrisis, setSelectedCrisis] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');

  const { data: crisisData, isLoading, error, refetch } = useQuery(
    'crisis-data',
    () => crisisAPI.getCrisisAlerts(),
    {
      refetchInterval: 10000
    }
  );

  const { data: settingsData } = useQuery(
    'crisis-settings',
    () => crisisAPI.getCrisisSettings()
  );

  const crises = crisisData?.data?.crises || [];
  const settings = settingsData?.data?.settings || {};

  const filteredCrises = crises.filter(crisis => {
    const statusMatch = filterStatus === 'all' || crisis.status === filterStatus;
    const severityMatch = filterSeverity === 'all' || crisis.severity === filterSeverity;
    return statusMatch && severityMatch;
  });

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 border-red-200 dark:border-red-700';
      case 'high': return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 border-orange-200 dark:border-orange-700';
      case 'medium': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 border-yellow-200 dark:border-yellow-700';
      case 'low': return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-700';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'resolved': return 'status-inactive';
      case 'monitoring': return 'status-warning';
      default: return 'status-inactive';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Active';
      case 'resolved': return 'Resolved';
      case 'monitoring': return 'Monitoring';
      default: return 'Unknown';
    }
  };

  const handleResolveCrisis = async (crisisId) => {
    try {
      await crisisAPI.resolveCrisis(crisisId);
      refetch();
    } catch (error) {
      console.error('Error resolving crisis:', error);
    }
  };

  const handleAcknowledgeCrisis = async (crisisId) => {
    try {
      await crisisAPI.acknowledgeCrisis(crisisId);
      refetch();
    } catch (error) {
      console.error('Error acknowledging crisis:', error);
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
                <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">Error loading crisis data</div>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Crisis Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Monitor and manage brand reputation crises in real-time
          </p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="monitoring">Monitoring</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <button
            onClick={() => refetch()}
            className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Refresh
          </button>
        </div>
      </div>

      {/* Crisis Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Active Crises</p>
              <p className="metric-value">
                {crises.filter(c => c.status === 'active').length}
              </p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change negative">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              {crises.filter(c => c.status === 'active').length > 0 ? 'Monitor closely' : 'All clear'}
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Critical Alerts</p>
              <p className="metric-value">
                {crises.filter(c => c.severity === 'critical').length}
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
              <AlertCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change neutral">
              Immediate attention required
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Resolved Today</p>
              <p className="metric-value">
                {crises.filter(c => c.status === 'resolved' && 
                  new Date(c.resolvedAt).toDateString() === new Date().toDateString()
                ).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              Good progress
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Avg Response Time</p>
              <p className="metric-value">
                {settings.avgResponseTime || '0'}m
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="metric-change positive">
              <TrendingDown className="w-4 h-4 inline mr-1" />
              Improving
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Crisis List */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Crisis Alerts</h3>
              <p className="card-subtitle">
                {filteredCrises.length} crises • {crises.filter(c => c.status === 'active').length} active
              </p>
            </div>
            <div className="space-y-4">
              {filteredCrises.length === 0 ? (
                <div className="text-center py-8">
                  <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {filterStatus !== 'all' || filterSeverity !== 'all' 
                      ? 'No crises match your filters'
                      : 'No crisis alerts at this time'
                    }
                  </p>
                </div>
              ) : (
                filteredCrises.map((crisis) => (
                  <div key={crisis.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                            {crisis.title}
                          </h4>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(crisis.severity)}`}>
                            {crisis.severity.toUpperCase()}
                          </span>
                          <span className={`status ${getStatusColor(crisis.status)}`}>
                            {getStatusText(crisis.status)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                          {crisis.description}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(crisis.createdAt).toLocaleString()}
                          </span>
                          <span className="flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {crisis.mentions} mentions
                          </span>
                          <span className="flex items-center">
                            <Users className="w-3 h-3 mr-1" />
                            {crisis.affectedUsers} users
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {crisis.status === 'active' && (
                          <>
                            <button
                              onClick={() => handleAcknowledgeCrisis(crisis.id)}
                              className="flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              <Bell className="w-4 h-4 mr-1" />
                              Acknowledge
                            </button>
                            <button
                              onClick={() => handleResolveCrisis(crisis.id)}
                              className="flex items-center px-3 py-1 text-sm text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Resolve
                            </button>
                          </>
                        )}
                        {crisis.status === 'monitoring' && (
                          <button
                            onClick={() => handleResolveCrisis(crisis.id)}
                            className="flex items-center px-3 py-1 text-sm text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Mark Resolved
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() => setSelectedCrisis(crisis)}
                        className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Crisis Details & Settings */}
        <div className="space-y-6">
          {/* Crisis Details */}
          {selectedCrisis && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Crisis Details</h3>
                <button
                  onClick={() => setSelectedCrisis(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    {selectedCrisis.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {selectedCrisis.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Severity</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedCrisis.severity.toUpperCase()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {getStatusText(selectedCrisis.status)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Mentions</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedCrisis.mentions}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Affected Users</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedCrisis.affectedUsers}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(selectedCrisis.createdAt).toLocaleString()}
                  </p>
                </div>

                {selectedCrisis.resolvedAt && (
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Resolved</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(selectedCrisis.resolvedAt).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Crisis Settings */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Crisis Settings</h3>
              <p className="card-subtitle">Alert thresholds</p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Negative Sentiment Threshold
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Alert when negative sentiment exceeds
                  </p>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {settings.negativeSentimentThreshold || 70}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Mention Spike Threshold
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Alert when mentions increase by
                  </p>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {settings.mentionSpikeThreshold || 200}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Response Time Goal
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Target response time
                  </p>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {settings.responseTimeGoal || 30} minutes
                </span>
              </div>

              <button className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                <Settings className="w-4 h-4 mr-2" />
                Configure Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrisisManagement;
