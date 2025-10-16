package com.socialanalytics.visualization;

import javafx.scene.canvas.Canvas;
import javafx.scene.canvas.GraphicsContext;
import javafx.scene.paint.Color;
import javafx.scene.text.Font;
import javafx.scene.text.TextAlignment;
import com.socialanalytics.analytics.SocialNetworkAnalyzer;
import org.jgrapht.Graph;
import org.jgrapht.graph.DefaultEdge;
import com.socialanalytics.utils.LoggerUtil;
import org.slf4j.Logger;
import java.util.*;
import java.util.List;

/**
 * Force-directed graph visualization for social networks
 */
public class GraphVisualizer {
    private static final Logger logger = LoggerUtil.getLogger(GraphVisualizer.class);
    private Canvas canvas;
    private GraphicsContext gc;
    private Map<String, NodePosition> nodePositions;
    private Map<String, Color> nodeColors;
    private List<Edge> edges;
    private double centerX, centerY;
    private double repulsionForce = 1000.0;
    private double attractionForce = 0.01;
    private double damping = 0.9;
    private boolean isAnimating = false;

    public GraphVisualizer(Canvas canvas) {
        this.canvas = canvas;
        this.gc = canvas.getGraphicsContext2D();
        this.nodePositions = new HashMap<>();
        this.nodeColors = new HashMap<>();
        this.edges = new ArrayList<>();
        
        // Calculate center
        this.centerX = canvas.getWidth() / 2;
        this.centerY = canvas.getHeight() / 2;
        
        logger.info("Graph visualizer initialized with canvas size: {}x{}", canvas.getWidth(), canvas.getHeight());
    }

    /**
     * Load social network data for visualization
     */
    public void loadNetwork(SocialNetworkAnalyzer analyzer) {
        logger.info("Loading network data for visualization");
        
        // Clear existing data
        nodePositions.clear();
        nodeColors.clear();
        edges.clear();
        
        // Get all users and initialize positions
        Set<String> users = analyzer.getAllUsers();
        initializeNodePositions(users);
        
        // Get all relationships and create edges
        Set<DefaultEdge> relationships = analyzer.getAllRelationships();
        Graph<String, DefaultEdge> graph = analyzer.socialGraph;
        
        for (DefaultEdge edge : relationships) {
            String source = graph.getEdgeSource(edge);
            String target = graph.getEdgeTarget(edge);
            edges.add(new Edge(source, target));
        }
        
        // Assign colors based on communities or influence
        assignNodeColors(analyzer);
        
        logger.info("Loaded network with {} nodes and {} edges", users.size(), edges.size());
    }

    /**
     * Initialize node positions in a circular layout
     */
    private void initializeNodePositions(Set<String> users) {
        int userCount = users.size();
        if (userCount == 0) return;
        
        double radius = Math.min(centerX, centerY) * 0.4;
        double angleStep = 2 * Math.PI / userCount;
        
        int index = 0;
        for (String user : users) {
            double angle = index * angleStep;
            double x = centerX + radius * Math.cos(angle);
            double y = centerY + radius * Math.sin(angle);
            
            nodePositions.put(user, new NodePosition(x, y, 0, 0));
            index++;
        }
    }

    /**
     * Assign colors to nodes based on communities or influence
     */
    private void assignNodeColors(SocialNetworkAnalyzer analyzer) {
        // Generate colors for different communities
        Color[] communityColors = {
            Color.RED, Color.BLUE, Color.GREEN, Color.ORANGE, Color.PURPLE,
            Color.CYAN, Color.YELLOW, Color.PINK, Color.LIME, Color.MAGENTA
        };
        
        // For now, assign colors randomly (in a real implementation, use community detection)
        int colorIndex = 0;
        for (String user : nodePositions.keySet()) {
            nodeColors.put(user, communityColors[colorIndex % communityColors.length]);
            colorIndex++;
        }
    }

    /**
     * Start the force-directed layout animation
     */
    public void startAnimation() {
        if (isAnimating) return;
        
        isAnimating = true;
        logger.info("Starting force-directed layout animation");
        
        // Create animation thread
        Thread animationThread = new Thread(() -> {
            while (isAnimating) {
                updateForces();
                render();
                
                try {
                    Thread.sleep(50); // 20 FPS
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        });
        
        animationThread.setDaemon(true);
        animationThread.start();
    }

    /**
     * Stop the animation
     */
    public void stopAnimation() {
        isAnimating = false;
        logger.info("Stopped force-directed layout animation");
    }

    /**
     * Update forces for force-directed layout
     */
    private void updateForces() {
        // Reset forces
        for (NodePosition pos : nodePositions.values()) {
            pos.forceX = 0;
            pos.forceY = 0;
        }
        
        // Calculate repulsion forces between all nodes
        List<String> nodes = new ArrayList<>(nodePositions.keySet());
        for (int i = 0; i < nodes.size(); i++) {
            for (int j = i + 1; j < nodes.size(); j++) {
                String node1 = nodes.get(i);
                String node2 = nodes.get(j);
                
                NodePosition pos1 = nodePositions.get(node1);
                NodePosition pos2 = nodePositions.get(node2);
                
                double dx = pos1.x - pos2.x;
                double dy = pos1.y - pos2.y;
                double distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    double force = repulsionForce / (distance * distance);
                    double fx = (dx / distance) * force;
                    double fy = (dy / distance) * force;
                    
                    pos1.forceX += fx;
                    pos1.forceY += fy;
                    pos2.forceX -= fx;
                    pos2.forceY -= fy;
                }
            }
        }
        
        // Calculate attraction forces for connected nodes
        for (Edge edge : edges) {
            NodePosition pos1 = nodePositions.get(edge.source);
            NodePosition pos2 = nodePositions.get(edge.target);
            
            if (pos1 != null && pos2 != null) {
                double dx = pos2.x - pos1.x;
                double dy = pos2.y - pos1.y;
                double distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    double force = attractionForce * distance;
                    double fx = (dx / distance) * force;
                    double fy = (dy / distance) * force;
                    
                    pos1.forceX += fx;
                    pos1.forceY += fy;
                    pos2.forceX -= fx;
                    pos2.forceY -= fy;
                }
            }
        }
        
        // Apply forces and update positions
        for (NodePosition pos : nodePositions.values()) {
            pos.velocityX = (pos.velocityX + pos.forceX) * damping;
            pos.velocityY = (pos.velocityY + pos.forceY) * damping;
            
            pos.x += pos.velocityX;
            pos.y += pos.velocityY;
            
            // Keep nodes within canvas bounds
            pos.x = Math.max(20, Math.min(canvas.getWidth() - 20, pos.x));
            pos.y = Math.max(20, Math.min(canvas.getHeight() - 20, pos.y));
        }
    }

    /**
     * Render the graph
     */
    public void render() {
        // Clear canvas
        gc.clearRect(0, 0, canvas.getWidth(), canvas.getHeight());
        gc.setFill(Color.BLACK);
        gc.fillRect(0, 0, canvas.getWidth(), canvas.getHeight());
        
        // Draw edges first (so they appear behind nodes)
        gc.setStroke(Color.GRAY);
        gc.setLineWidth(1);
        
        for (Edge edge : edges) {
            NodePosition pos1 = nodePositions.get(edge.source);
            NodePosition pos2 = nodePositions.get(edge.target);
            
            if (pos1 != null && pos2 != null) {
                gc.strokeLine(pos1.x, pos1.y, pos2.x, pos2.y);
            }
        }
        
        // Draw nodes
        for (Map.Entry<String, NodePosition> entry : nodePositions.entrySet()) {
            String user = entry.getKey();
            NodePosition pos = entry.getValue();
            Color color = nodeColors.get(user);
            
            // Draw node circle
            gc.setFill(color);
            gc.fillOval(pos.x - 15, pos.y - 15, 30, 30);
            
            // Draw node border
            gc.setStroke(Color.WHITE);
            gc.setLineWidth(2);
            gc.strokeOval(pos.x - 15, pos.y - 15, 30, 30);
            
            // Draw user label
            gc.setFill(Color.WHITE);
            gc.setFont(Font.font("Arial", 10));
            gc.setTextAlign(TextAlignment.CENTER);
            gc.fillText(user, pos.x, pos.y + 25);
        }
        
        // Draw legend
        drawLegend();
    }

    /**
     * Draw legend for the visualization
     */
    private void drawLegend() {
        gc.setFill(Color.WHITE);
        gc.setFont(Font.font("Arial", 12));
        gc.setTextAlign(TextAlignment.LEFT);
        
        int legendX = 20;
        int legendY = 30;
        
        gc.fillText("Social Network Visualization", legendX, legendY);
        gc.fillText("Nodes: " + nodePositions.size(), legendX, legendY + 20);
        gc.fillText("Edges: " + edges.size(), legendX, legendY + 40);
        
        if (isAnimating) {
            gc.setFill(Color.GREEN);
            gc.fillText("Animating...", legendX, legendY + 60);
        }
    }

    /**
     * Handle mouse click to select nodes
     */
    public String getNodeAt(double x, double y) {
        for (Map.Entry<String, NodePosition> entry : nodePositions.entrySet()) {
            NodePosition pos = entry.getValue();
            double distance = Math.sqrt((x - pos.x) * (x - pos.x) + (y - pos.y) * (y - pos.y));
            if (distance <= 15) {
                return entry.getKey();
            }
        }
        return null;
    }

    /**
     * Highlight a specific node
     */
    public void highlightNode(String userId) {
        if (nodePositions.containsKey(userId)) {
            NodePosition pos = nodePositions.get(userId);
            
            // Draw highlight circle
            gc.setStroke(Color.YELLOW);
            gc.setLineWidth(3);
            gc.strokeOval(pos.x - 20, pos.y - 20, 40, 40);
        }
    }

    /**
     * Set animation parameters
     */
    public void setAnimationParameters(double repulsionForce, double attractionForce, double damping) {
        this.repulsionForce = repulsionForce;
        this.attractionForce = attractionForce;
        this.damping = damping;
        logger.info("Updated animation parameters: repulsion={}, attraction={}, damping={}", 
                   repulsionForce, attractionForce, damping);
    }

    /**
     * Node position data class
     */
    private static class NodePosition {
        double x, y;
        double velocityX, velocityY;
        double forceX, forceY;

        NodePosition(double x, double y, double velocityX, double velocityY) {
            this.x = x;
            this.y = y;
            this.velocityX = velocityX;
            this.velocityY = velocityY;
            this.forceX = 0;
            this.forceY = 0;
        }
    }

    /**
     * Edge data class
     */
    private static class Edge {
        final String source;
        final String target;

        Edge(String source, String target) {
            this.source = source;
            this.target = target;
        }
    }

    /**
     * Get current node positions for external use
     */
    public Map<String, NodePosition> getNodePositions() {
        return new HashMap<>(nodePositions);
    }

    /**
     * Check if animation is running
     */
    public boolean isAnimating() {
        return isAnimating;
    }
}
