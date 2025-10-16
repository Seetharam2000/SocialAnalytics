import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const { user, token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token && user) {
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: {
          token,
          userId: user.id
        },
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        setIsConnected(true);
        setConnectionError(null);
        
        // Authenticate with the server
        newSocket.emit('authenticate', {
          userId: user.id,
          token
        });
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnectionError(error.message);
        setIsConnected(false);
      });

      newSocket.on('authenticated', (data) => {
        console.log('Socket authenticated:', data);
        toast.success('Real-time connection established');
      });

      newSocket.on('auth-error', (error) => {
        console.error('Socket authentication error:', error);
        toast.error('Real-time connection failed');
      });

      // Campaign events
      newSocket.on('joined-campaign', (data) => {
        console.log('Joined campaign:', data);
        toast.success(`Joined campaign: ${data.campaign.name}`);
      });

      newSocket.on('campaign-data', (data) => {
        console.log('Campaign data received:', data);
      });

      newSocket.on('new-posts', (data) => {
        console.log('New posts received:', data);
        toast.success(`${data.posts.length} new posts detected`);
      });

      newSocket.on('viral-posts', (data) => {
        console.log('Viral posts detected:', data);
        toast.success(`🔥 ${data.posts.length} viral posts detected!`);
      });

      // Crisis management events
      newSocket.on('crisis-alert', (data) => {
        console.log('Crisis alert:', data);
        toast.error(`🚨 Crisis detected: ${data.severity} severity`);
      });

      newSocket.on('crisis-acknowledged', (data) => {
        console.log('Crisis acknowledged:', data);
        toast.success('Crisis acknowledged by team member');
      });

      // Team collaboration events
      newSocket.on('team-message', (data) => {
        console.log('Team message received:', data);
        if (data.userId !== user.id) {
          toast.success(`New message from team member`);
        }
      });

      // Dashboard updates
      newSocket.on('dashboard-data', (data) => {
        console.log('Dashboard data received:', data);
      });

      // Error handling
      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
        toast.error(error.message || 'Real-time error occurred');
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [isAuthenticated, token, user]);

  const joinCampaign = (campaignId) => {
    if (socket && isConnected) {
      socket.emit('join-campaign', campaignId);
    }
  };

  const leaveCampaign = (campaignId) => {
    if (socket && isConnected) {
      socket.emit('leave-campaign', campaignId);
    }
  };

  const startMonitoring = (campaignId, keywords, platforms) => {
    if (socket && isConnected) {
      socket.emit('start-monitoring', { campaignId, keywords, platforms });
    }
  };

  const stopMonitoring = (campaignId) => {
    if (socket && isConnected) {
      socket.emit('stop-monitoring', { campaignId });
    }
  };

  const acknowledgeCrisis = (crisisId) => {
    if (socket && isConnected) {
      socket.emit('acknowledge-crisis', crisisId);
    }
  };

  const joinTeam = (teamId) => {
    if (socket && isConnected) {
      socket.emit('join-team', teamId);
    }
  };

  const sendTeamMessage = (teamId, message) => {
    if (socket && isConnected) {
      socket.emit('team-message', { teamId, message });
    }
  };

  const subscribeDashboard = (userId) => {
    if (socket && isConnected) {
      socket.emit('subscribe-dashboard', userId);
    }
  };

  const value = {
    socket,
    isConnected,
    connectionError,
    joinCampaign,
    leaveCampaign,
    startMonitoring,
    stopMonitoring,
    acknowledgeCrisis,
    joinTeam,
    sendTeamMessage,
    subscribeDashboard
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}
