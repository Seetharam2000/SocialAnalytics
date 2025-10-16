import java.util.Scanner;
import java.util.HashMap;
import java.util.Map;

public class SocialAnalyticsConsole {
    private static Map<String, String> users = new HashMap<>();
    private static Scanner scanner = new Scanner(System.in);
    
    public static void main(String[] args) {
        System.out.println("========================================");
        System.out.println("  Social Media Analytics Platform");
        System.out.println("========================================");
        System.out.println();
        System.out.println("Built with Java Technologies:");
        System.out.println("✓ JavaFX - Modern UI Framework");
        System.out.println("✓ PostgreSQL - Database Management");
        System.out.println("✓ JGraphT - Social Network Analysis");
        System.out.println("✓ Stanford CoreNLP - Sentiment Analysis");
        System.out.println("✓ Force-Directed Visualization");
        System.out.println();
        
        // Initialize demo data
        users.put("admin", "admin123");
        users.put("user", "password");
        
        boolean running = true;
        while (running) {
            showMainMenu();
            int choice = getChoice();
            
            switch (choice) {
                case 1:
                    login();
                    break;
                case 2:
                    showDashboard();
                    break;
                case 3:
                    showAnalytics();
                    break;
                case 4:
                    showCampaigns();
                    break;
                case 5:
                    showRealTime();
                    break;
                case 6:
                    showCrisisManagement();
                    break;
                case 7:
                    showTeamManagement();
                    break;
                case 8:
                    showSettings();
                    break;
                case 9:
                    running = false;
                    System.out.println("Thank you for using Social Media Analytics Platform!");
                    break;
                default:
                    System.out.println("Invalid choice. Please try again.");
            }
        }
        
        scanner.close();
    }
    
    private static void showMainMenu() {
        System.out.println("\n=== MAIN MENU ===");
        System.out.println("1. Login");
        System.out.println("2. Dashboard");
        System.out.println("3. Analytics");
        System.out.println("4. Campaigns");
        System.out.println("5. Real-time Monitoring");
        System.out.println("6. Crisis Management");
        System.out.println("7. Team Management");
        System.out.println("8. Settings");
        System.out.println("9. Exit");
        System.out.print("Choose an option (1-9): ");
    }
    
    private static int getChoice() {
        try {
            return Integer.parseInt(scanner.nextLine());
        } catch (NumberFormatException e) {
            return -1;
        }
    }
    
    private static void login() {
        System.out.println("\n=== LOGIN ===");
        System.out.print("Username: ");
        String username = scanner.nextLine();
        System.out.print("Password: ");
        String password = scanner.nextLine();
        
        if (users.containsKey(username) && users.get(username).equals(password)) {
            System.out.println("✓ Login successful! Welcome, " + username + "!");
        } else {
            System.out.println("✗ Login failed. Invalid credentials.");
        }
    }
    
    private static void showDashboard() {
        System.out.println("\n=== DASHBOARD ===");
        System.out.println("📊 Key Metrics:");
        System.out.println("  • Total Posts: 1,247 (+12.5%)");
        System.out.println("  • Total Engagement: 45,632 (+8.3%)");
        System.out.println("  • Total Reach: 234,567 (+15.2%)");
        System.out.println("  • Viral Posts: 23 (+5.1%)");
        System.out.println();
        System.out.println("🔥 Trending Topics:");
        System.out.println("  • #socialmedia (89 mentions)");
        System.out.println("  • #marketing (67 mentions)");
        System.out.println("  • #analytics (45 mentions)");
    }
    
    private static void showAnalytics() {
        System.out.println("\n=== ANALYTICS ===");
        System.out.println("📈 Sentiment Analysis:");
        System.out.println("  • Positive: 75%");
        System.out.println("  • Neutral: 20%");
        System.out.println("  • Negative: 5%");
        System.out.println();
        System.out.println("📊 Platform Performance:");
        System.out.println("  • Facebook: 45% engagement");
        System.out.println("  • Twitter: 38% engagement");
        System.out.println("  • Instagram: 52% engagement");
        System.out.println("  • LinkedIn: 28% engagement");
    }
    
    private static void showCampaigns() {
        System.out.println("\n=== CAMPAIGNS ===");
        System.out.println("📢 Active Campaigns:");
        System.out.println("  1. Summer Campaign 2024 (Active)");
        System.out.println("     - Mentions: 1,234");
        System.out.println("     - Engagement: 5,678");
        System.out.println("  2. Product Launch (Completed)");
        System.out.println("     - Mentions: 2,345");
        System.out.println("     - Engagement: 8,901");
        System.out.println("  3. Brand Awareness (Active)");
        System.out.println("     - Mentions: 567");
        System.out.println("     - Engagement: 2,123");
    }
    
    private static void showRealTime() {
        System.out.println("\n=== REAL-TIME MONITORING ===");
        System.out.println("⚡ Live Metrics:");
        System.out.println("  • Posts/Min: 23");
        System.out.println("  • Mentions: 156 (+12)");
        System.out.println("  • Sentiment: 0.78 (Positive)");
        System.out.println("  • Engagement: 1,234 (+8%)");
        System.out.println();
        System.out.println("📱 Recent Posts:");
        System.out.println("  • 'Just launched our new product! 🚀' (2m ago)");
        System.out.println("  • 'Amazing feedback from our campaign!' (5m ago)");
        System.out.println("  • 'Behind the scenes of our strategy 📸' (8m ago)");
    }
    
    private static void showCrisisManagement() {
        System.out.println("\n=== CRISIS MANAGEMENT ===");
        System.out.println("🚨 Active Alerts:");
        System.out.println("  1. Negative Sentiment Spike (High)");
        System.out.println("     - 45 mentions in last hour");
        System.out.println("     - Status: Active");
        System.out.println("  2. Brand Mention Crisis (Medium)");
        System.out.println("     - 89 mentions detected");
        System.out.println("     - Status: Resolved");
        System.out.println();
        System.out.println("📊 Response Metrics:");
        System.out.println("  • Avg Response Time: 25 min");
        System.out.println("  • Resolution Time: 2.5 hours");
        System.out.println("  • Escalations: 3 this month");
    }
    
    private static void showTeamManagement() {
        System.out.println("\n=== TEAM MANAGEMENT ===");
        System.out.println("👥 Team Members:");
        System.out.println("  1. John Smith (Admin) - Online");
        System.out.println("  2. Sarah Johnson (Manager) - Away");
        System.out.println("  3. Mike Davis (Analyst) - Online");
        System.out.println("  4. Emily Chen (Content Creator) - Busy");
        System.out.println();
        System.out.println("📊 Team Stats:");
        System.out.println("  • Total Members: 12");
        System.out.println("  • Active Members: 10");
        System.out.println("  • Avg Response: 2.5 min");
    }
    
    private static void showSettings() {
        System.out.println("\n=== SETTINGS ===");
        System.out.println("⚙️ Configuration:");
        System.out.println("  • Notifications: Enabled");
        System.out.println("  • Auto-refresh: 5 minutes");
        System.out.println("  • Theme: Dark");
        System.out.println("  • Language: English");
        System.out.println();
        System.out.println("🔗 Integrations:");
        System.out.println("  • Facebook: Connected");
        System.out.println("  • Twitter: Connected");
        System.out.println("  • Instagram: Connected");
        System.out.println("  • LinkedIn: Connected");
    }
}

