package com.socialanalytics.analytics;

import org.jgrapht.Graph;
import org.jgrapht.graph.DefaultDirectedGraph;
import org.jgrapht.graph.DefaultEdge;
import org.jgrapht.alg.shortestpath.DijkstraShortestPath;
import org.jgrapht.alg.connectivity.ConnectivityInspector;
import org.jgrapht.alg.clustering.GirvanNewmanClustering;
import org.jgrapht.alg.centrality.BetweennessCentrality;
import org.jgrapht.alg.centrality.ClosenessCentrality;
import org.jgrapht.alg.centrality.PageRank;
import com.socialanalytics.utils.LoggerUtil;
import org.slf4j.Logger;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Social network analysis using JGraphT library
 * Implements graph algorithms for analyzing social media networks
 */
public class SocialNetworkAnalyzer {
    private static final Logger logger = LoggerUtil.getLogger(SocialNetworkAnalyzer.class);
    private Graph<String, DefaultEdge> socialGraph;
    private Map<String, Double> userInfluence;
    private Map<String, Set<String>> communities;

    public SocialNetworkAnalyzer() {
        this.socialGraph = new DefaultDirectedGraph<>(DefaultEdge.class);
        this.userInfluence = new HashMap<>();
        this.communities = new HashMap<>();
    }

    /**
     * Add a user to the social network
     */
    public void addUser(String userId) {
        if (!socialGraph.containsVertex(userId)) {
            socialGraph.addVertex(userId);
            logger.debug("Added user: {}", userId);
        }
    }

    /**
     * Add a relationship between two users
     */
    public void addRelationship(String sourceUser, String targetUser, double strength) {
        addUser(sourceUser);
        addUser(targetUser);
        
        if (!socialGraph.containsEdge(sourceUser, targetUser)) {
            socialGraph.addEdge(sourceUser, targetUser);
            logger.debug("Added relationship: {} -> {} (strength: {})", sourceUser, targetUser, strength);
        }
    }

    /**
     * Calculate user influence scores using PageRank algorithm
     */
    public Map<String, Double> calculateUserInfluence() {
        logger.info("Calculating user influence using PageRank");
        
        PageRank<String, DefaultEdge> pageRank = new PageRank<>(socialGraph);
        Map<String, Double> influenceScores = new HashMap<>();
        
        for (String user : socialGraph.vertexSet()) {
            double score = pageRank.getVertexScore(user);
            influenceScores.put(user, score);
            logger.debug("User {} influence score: {}", user, score);
        }
        
        this.userInfluence = influenceScores;
        return influenceScores;
    }

    /**
     * Find the most influential users
     */
    public List<String> getMostInfluentialUsers(int topN) {
        if (userInfluence.isEmpty()) {
            calculateUserInfluence();
        }
        
        return userInfluence.entrySet().stream()
                .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                .limit(topN)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    /**
     * Calculate betweenness centrality for all users
     */
    public Map<String, Double> calculateBetweennessCentrality() {
        logger.info("Calculating betweenness centrality");
        
        BetweennessCentrality<String, DefaultEdge> betweenness = new BetweennessCentrality<>(socialGraph);
        Map<String, Double> centralityScores = new HashMap<>();
        
        for (String user : socialGraph.vertexSet()) {
            double score = betweenness.getVertexScore(user);
            centralityScores.put(user, score);
            logger.debug("User {} betweenness centrality: {}", user, score);
        }
        
        return centralityScores;
    }

    /**
     * Calculate closeness centrality for all users
     */
    public Map<String, Double> calculateClosenessCentrality() {
        logger.info("Calculating closeness centrality");
        
        ClosenessCentrality<String, DefaultEdge> closeness = new ClosenessCentrality<>(socialGraph);
        Map<String, Double> centralityScores = new HashMap<>();
        
        for (String user : socialGraph.vertexSet()) {
            double score = closeness.getVertexScore(user);
            centralityScores.put(user, score);
            logger.debug("User {} closeness centrality: {}", user, score);
        }
        
        return centralityScores;
    }

    /**
     * Detect communities using Girvan-Newman algorithm
     */
    public Map<String, Set<String>> detectCommunities() {
        logger.info("Detecting communities using Girvan-Newman algorithm");
        
        try {
            GirvanNewmanClustering<String, DefaultEdge> clustering = new GirvanNewmanClustering<>(socialGraph);
            List<Set<String>> clusters = clustering.getClustering().getClusters();
            
            Map<String, Set<String>> communities = new HashMap<>();
            for (int i = 0; i < clusters.size(); i++) {
                Set<String> community = clusters.get(i);
                String communityId = "Community_" + (i + 1);
                communities.put(communityId, community);
                logger.debug("Community {}: {} users", communityId, community.size());
            }
            
            this.communities = communities;
            return communities;
        } catch (Exception e) {
            logger.error("Error detecting communities", e);
            return new HashMap<>();
        }
    }

    /**
     * Find shortest path between two users
     */
    public List<String> findShortestPath(String sourceUser, String targetUser) {
        if (!socialGraph.containsVertex(sourceUser) || !socialGraph.containsVertex(targetUser)) {
            logger.warn("One or both users not found in graph: {} -> {}", sourceUser, targetUser);
            return new ArrayList<>();
        }
        
        DijkstraShortestPath<String, DefaultEdge> shortestPath = new DijkstraShortestPath<>(socialGraph);
        try {
            var path = shortestPath.getPath(sourceUser, targetUser);
            if (path != null) {
                List<String> pathVertices = new ArrayList<>();
                pathVertices.add(sourceUser);
                for (DefaultEdge edge : path.getEdgeList()) {
                    String target = socialGraph.getEdgeTarget(edge);
                    pathVertices.add(target);
                }
                logger.debug("Shortest path from {} to {}: {}", sourceUser, targetUser, pathVertices);
                return pathVertices;
            }
        } catch (Exception e) {
            logger.error("Error finding shortest path", e);
        }
        
        return new ArrayList<>();
    }

    /**
     * Check if the network is connected
     */
    public boolean isNetworkConnected() {
        ConnectivityInspector<String, DefaultEdge> connectivity = new ConnectivityInspector<>(socialGraph);
        boolean connected = connectivity.isConnected();
        logger.info("Network connectivity: {}", connected);
        return connected;
    }

    /**
     * Get network statistics
     */
    public NetworkStatistics getNetworkStatistics() {
        int vertexCount = socialGraph.vertexSet().size();
        int edgeCount = socialGraph.edgeSet().size();
        double density = (double) edgeCount / (vertexCount * (vertexCount - 1));
        
        // Calculate average degree
        double avgDegree = 0.0;
        if (vertexCount > 0) {
            int totalDegree = 0;
            for (String user : socialGraph.vertexSet()) {
                totalDegree += socialGraph.outDegreeOf(user);
            }
            avgDegree = (double) totalDegree / vertexCount;
        }
        
        NetworkStatistics stats = new NetworkStatistics(vertexCount, edgeCount, density, avgDegree);
        logger.info("Network statistics: {}", stats);
        return stats;
    }

    /**
     * Find users with high connectivity (hubs)
     */
    public List<String> findHubUsers(int topN) {
        Map<String, Integer> degreeMap = new HashMap<>();
        
        for (String user : socialGraph.vertexSet()) {
            int outDegree = socialGraph.outDegreeOf(user);
            int inDegree = socialGraph.inDegreeOf(user);
            degreeMap.put(user, outDegree + inDegree);
        }
        
        return degreeMap.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(topN)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    /**
     * Analyze network growth over time
     */
    public void analyzeNetworkGrowth(List<SocialNetworkSnapshot> snapshots) {
        logger.info("Analyzing network growth over {} snapshots", snapshots.size());
        
        for (SocialNetworkSnapshot snapshot : snapshots) {
            logger.info("Snapshot at {}: {} users, {} connections", 
                       snapshot.getTimestamp(), snapshot.getUserCount(), snapshot.getConnectionCount());
        }
    }

    /**
     * Get all users in the network
     */
    public Set<String> getAllUsers() {
        return new HashSet<>(socialGraph.vertexSet());
    }

    /**
     * Get all relationships in the network
     */
    public Set<DefaultEdge> getAllRelationships() {
        return new HashSet<>(socialGraph.edgeSet());
    }

    /**
     * Clear the network
     */
    public void clearNetwork() {
        socialGraph = new DefaultDirectedGraph<>(DefaultEdge.class);
        userInfluence.clear();
        communities.clear();
        logger.info("Network cleared");
    }

    /**
     * Network statistics data class
     */
    public static class NetworkStatistics {
        private final int userCount;
        private final int connectionCount;
        private final double density;
        private final double averageDegree;

        public NetworkStatistics(int userCount, int connectionCount, double density, double averageDegree) {
            this.userCount = userCount;
            this.connectionCount = connectionCount;
            this.density = density;
            this.averageDegree = averageDegree;
        }

        public int getUserCount() { return userCount; }
        public int getConnectionCount() { return connectionCount; }
        public double getDensity() { return density; }
        public double getAverageDegree() { return averageDegree; }

        @Override
        public String toString() {
            return String.format("NetworkStatistics{users=%d, connections=%d, density=%.4f, avgDegree=%.2f}",
                    userCount, connectionCount, density, averageDegree);
        }
    }

    /**
     * Social network snapshot for growth analysis
     */
    public static class SocialNetworkSnapshot {
        private final Date timestamp;
        private final int userCount;
        private final int connectionCount;

        public SocialNetworkSnapshot(Date timestamp, int userCount, int connectionCount) {
            this.timestamp = timestamp;
            this.userCount = userCount;
            this.connectionCount = connectionCount;
        }

        public Date getTimestamp() { return timestamp; }
        public int getUserCount() { return userCount; }
        public int getConnectionCount() { return connectionCount; }
    }
}
