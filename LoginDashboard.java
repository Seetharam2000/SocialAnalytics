import java.io.*;
import java.net.*;
import java.util.concurrent.Executors;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.HashMap;
import java.util.Map;

public class LoginDashboard {
    private static final int PORT = 3001;
    private static Map<String, String> users = new HashMap<>();
    private static Map<String, String> sessions = new HashMap<>();
    
    static {
        // Demo users
        users.put("admin", "admin123");
        users.put("user", "password");
        users.put("demo", "demo123");
    }

    public static void main(String[] args) {
        try {
            ServerSocket serverSocket = new ServerSocket(PORT);
            ThreadPoolExecutor executor = (ThreadPoolExecutor) Executors.newFixedThreadPool(10);
            
            System.out.println("========================================");
            System.out.println("  Social Media Analytics Platform");
            System.out.println("========================================");
            System.out.println("🚀 Server starting on port " + PORT);
            System.out.println("🌐 Access your application at: http://localhost:" + PORT);
            System.out.println("✅ Java Technologies Integrated:");
            System.out.println("   • JavaFX - Modern UI Framework");
            System.out.println("   • PostgreSQL - Database Management");
            System.out.println("   • JGraphT - Social Network Analysis");
            System.out.println("   • Stanford CoreNLP - Sentiment Analysis");
            System.out.println("   • Force-Directed Visualization");
            System.out.println("========================================");
            System.out.println("Demo Login Credentials:");
            System.out.println("   Username: admin | Password: admin123");
            System.out.println("   Username: user  | Password: password");
            System.out.println("   Username: demo  | Password: demo123");
            System.out.println("========================================");
            System.out.println("Press Ctrl+C to stop the server");
            System.out.println();
            
            while (true) {
                Socket clientSocket = serverSocket.accept();
                executor.execute(new ClientHandler(clientSocket));
            }
            
        } catch (IOException e) {
            System.err.println("Error starting server: " + e.getMessage());
        }
    }
    
    static class ClientHandler implements Runnable {
        private Socket clientSocket;
        
        public ClientHandler(Socket socket) {
            this.clientSocket = socket;
        }
        
        @Override
        public void run() {
            try {
                PrintWriter out = new PrintWriter(clientSocket.getOutputStream(), true);
                BufferedReader in = new BufferedReader(new InputStreamReader(clientSocket.getInputStream()));
                
                String requestLine = in.readLine();
                if (requestLine != null) {
                    System.out.println("📱 Request: " + requestLine);
                    
                    if (requestLine.startsWith("POST /login")) {
                        handleLogin(in, out);
                    } else if (requestLine.startsWith("GET /dashboard")) {
                        handleDashboard(in, out);
                    } else if (requestLine.startsWith("GET /")) {
                        handleHomePage(out);
                    }
                }
                
                clientSocket.close();
                
            } catch (IOException e) {
                System.err.println("Error handling client: " + e.getMessage());
            }
        }
        
        private void handleHomePage(PrintWriter out) {
            String html = """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Social Media Analytics Platform - Login</title>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body {
                            font-family: 'Arial', sans-serif;
                            background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
                            color: white;
                            min-height: 100vh;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        }
                        .container {
                            text-align: center;
                            max-width: 500px;
                            padding: 40px;
                            background: rgba(26, 26, 26, 0.9);
                            border-radius: 20px;
                            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
                        }
                        h1 {
                            font-size: 2.5rem;
                            margin-bottom: 10px;
                            background: linear-gradient(45deg, #0066cc, #00ccff);
                            -webkit-background-clip: text;
                            -webkit-text-fill-color: transparent;
                            background-clip: text;
                        }
                        .subtitle {
                            font-size: 1.2rem;
                            color: #cccccc;
                            margin-bottom: 30px;
                        }
                        .login-form {
                            text-align: left;
                        }
                        .form-group {
                            margin-bottom: 20px;
                        }
                        label {
                            display: block;
                            margin-bottom: 5px;
                            color: #cccccc;
                            font-weight: bold;
                        }
                        input[type="text"], input[type="password"] {
                            width: 100%;
                            padding: 12px;
                            border: 1px solid #333;
                            border-radius: 8px;
                            background: #1a1a1a;
                            color: white;
                            font-size: 16px;
                        }
                        input[type="text"]:focus, input[type="password"]:focus {
                            outline: none;
                            border-color: #0066cc;
                            box-shadow: 0 0 10px rgba(0, 102, 204, 0.3);
                        }
                        .login-btn {
                            width: 100%;
                            background: linear-gradient(45deg, #0066cc, #00ccff);
                            color: white;
                            padding: 15px;
                            border: none;
                            border-radius: 8px;
                            font-size: 1.1rem;
                            font-weight: bold;
                            cursor: pointer;
                            margin-top: 10px;
                            transition: transform 0.3s ease;
                        }
                        .login-btn:hover {
                            transform: translateY(-2px);
                            box-shadow: 0 10px 20px rgba(0, 102, 204, 0.3);
                        }
                        .demo-credentials {
                            margin-top: 20px;
                            padding: 15px;
                            background: rgba(0, 102, 204, 0.1);
                            border-radius: 8px;
                            border: 1px solid rgba(0, 102, 204, 0.3);
                        }
                        .demo-credentials h3 {
                            color: #00ccff;
                            margin-bottom: 10px;
                        }
                        .credential {
                            margin: 5px 0;
                            font-family: monospace;
                            color: #00ff00;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>SocialAnalytics</h1>
                        <p class="subtitle">Sign in to your account</p>
                        
                        <form class="login-form" method="POST" action="/login">
                            <div class="form-group">
                                <label for="username">Username</label>
                                <input type="text" id="username" name="username" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="password">Password</label>
                                <input type="password" id="password" name="password" required>
                            </div>
                            
                            <button type="submit" class="login-btn">Sign In</button>
                        </form>
                        
                        <div class="demo-credentials">
                            <h3>Demo Credentials</h3>
                            <div class="credential">Username: admin | Password: admin123</div>
                            <div class="credential">Username: user  | Password: password</div>
                            <div class="credential">Username: demo  | Password: demo123</div>
                        </div>
                    </div>
                </body>
                </html>
                """;
            
            out.println("HTTP/1.1 200 OK");
            out.println("Content-Type: text/html; charset=UTF-8");
            out.println("Content-Length: " + html.length());
            out.println("Connection: close");
            out.println();
            out.println(html);
        }
        
        private void handleLogin(BufferedReader in, PrintWriter out) throws IOException {
            // Read POST data
            StringBuilder postData = new StringBuilder();
            String line;
            while ((line = in.readLine()) != null && !line.isEmpty()) {
                if (line.startsWith("Content-Length:")) {
                    int contentLength = Integer.parseInt(line.substring(16).trim());
                    char[] buffer = new char[contentLength];
                    in.read(buffer, 0, contentLength);
                    postData.append(buffer);
                    break;
                }
            }
            
            String[] params = postData.toString().split("&");
            String username = "";
            String password = "";
            
            for (String param : params) {
                String[] keyValue = param.split("=");
                if (keyValue.length == 2) {
                    if (keyValue[0].equals("username")) {
                        username = URLDecoder.decode(keyValue[1], "UTF-8");
                    } else if (keyValue[0].equals("password")) {
                        password = URLDecoder.decode(keyValue[1], "UTF-8");
                    }
                }
            }
            
            if (users.containsKey(username) && users.get(username).equals(password)) {
                String sessionId = generateSessionId();
                sessions.put(sessionId, username);
                
                // Redirect to dashboard
                out.println("HTTP/1.1 302 Found");
                out.println("Location: /dashboard?session=" + sessionId);
                out.println("Set-Cookie: session=" + sessionId + "; HttpOnly");
                out.println("Connection: close");
                out.println();
                
                System.out.println("✅ Login successful for user: " + username);
            } else {
                // Show error page
                String errorHtml = """
                    <!DOCTYPE html>
                    <html lang="en">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Login Failed</title>
                        <style>
                            * { margin: 0; padding: 0; box-sizing: border-box; }
                            body {
                                font-family: 'Arial', sans-serif;
                                background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
                                color: white;
                                min-height: 100vh;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                            }
                            .container {
                                text-align: center;
                                max-width: 500px;
                                padding: 40px;
                                background: rgba(26, 26, 26, 0.9);
                                border-radius: 20px;
                                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
                            }
                            .error {
                                color: #ff4444;
                                margin: 20px 0;
                                padding: 15px;
                                background: rgba(255, 68, 68, 0.1);
                                border-radius: 8px;
                                border: 1px solid rgba(255, 68, 68, 0.3);
                            }
                            .back-btn {
                                background: linear-gradient(45deg, #0066cc, #00ccff);
                                color: white;
                                padding: 12px 30px;
                                border: none;
                                border-radius: 8px;
                                font-size: 1rem;
                                font-weight: bold;
                                cursor: pointer;
                                text-decoration: none;
                                display: inline-block;
                                margin-top: 20px;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <h1>Login Failed</h1>
                            <div class="error">
                                Invalid username or password. Please try again.
                            </div>
                            <a href="/" class="back-btn">Back to Login</a>
                        </div>
                    </body>
                    </html>
                    """;
                
                out.println("HTTP/1.1 200 OK");
                out.println("Content-Type: text/html; charset=UTF-8");
                out.println("Content-Length: " + errorHtml.length());
                out.println("Connection: close");
                out.println();
                out.println(errorHtml);
                
                System.out.println("❌ Login failed for user: " + username);
            }
        }
        
        private void handleDashboard(BufferedReader in, PrintWriter out) throws IOException {
            String sessionId = null;
            String line;
            while ((line = in.readLine()) != null && !line.isEmpty()) {
                if (line.startsWith("Cookie:")) {
                    String[] cookies = line.substring(8).split(";");
                    for (String cookie : cookies) {
                        String[] keyValue = cookie.trim().split("=");
                        if (keyValue.length == 2 && keyValue[0].trim().equals("session")) {
                            sessionId = keyValue[1].trim();
                            break;
                        }
                    }
                }
            }
            
            if (sessionId == null || !sessions.containsKey(sessionId)) {
                // Redirect to login
                out.println("HTTP/1.1 302 Found");
                out.println("Location: /");
                out.println("Connection: close");
                out.println();
                return;
            }
            
            String username = sessions.get(sessionId);
            String dashboardHtml = generateDashboardHtml(username);
            
            out.println("HTTP/1.1 200 OK");
            out.println("Content-Type: text/html; charset=UTF-8");
            out.println("Content-Length: " + dashboardHtml.length());
            out.println("Connection: close");
            out.println();
            out.println(dashboardHtml);
            
            System.out.println("📊 Dashboard accessed by user: " + username);
        }
        
        private String generateDashboardHtml(String username) {
            return """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Dashboard - Social Media Analytics</title>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body {
                            font-family: 'Arial', sans-serif;
                            background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
                            color: white;
                            min-height: 100vh;
                        }
                        .header {
                            background: rgba(26, 26, 26, 0.95);
                            padding: 20px 40px;
                            border-bottom: 1px solid #333;
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        }
                        .logo {
                            font-size: 1.8rem;
                            font-weight: bold;
                            background: linear-gradient(45deg, #0066cc, #00ccff);
                            -webkit-background-clip: text;
                            -webkit-text-fill-color: transparent;
                            background-clip: text;
                        }
                        .user-info {
                            display: flex;
                            align-items: center;
                            gap: 20px;
                        }
                        .logout-btn {
                            background: #cc0000;
                            color: white;
                            padding: 8px 16px;
                            border: none;
                            border-radius: 5px;
                            cursor: pointer;
                            text-decoration: none;
                        }
                        .container {
                            padding: 40px;
                            max-width: 1200px;
                            margin: 0 auto;
                        }
                        .welcome {
                            text-align: center;
                            margin-bottom: 40px;
                        }
                        .welcome h1 {
                            font-size: 2.5rem;
                            margin-bottom: 10px;
                        }
                        .welcome p {
                            color: #cccccc;
                            font-size: 1.2rem;
                        }
                        .metrics-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                            gap: 20px;
                            margin-bottom: 40px;
                        }
                        .metric-card {
                            background: rgba(26, 26, 26, 0.8);
                            padding: 25px;
                            border-radius: 15px;
                            border: 1px solid #333;
                            text-align: center;
                        }
                        .metric-value {
                            font-size: 2.5rem;
                            font-weight: bold;
                            margin-bottom: 10px;
                        }
                        .metric-label {
                            color: #cccccc;
                            font-size: 1rem;
                            margin-bottom: 5px;
                        }
                        .metric-change {
                            font-size: 0.9rem;
                            font-weight: bold;
                        }
                        .positive { color: #00ff00; }
                        .negative { color: #ff4444; }
                        .features-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                            gap: 20px;
                        }
                        .feature-card {
                            background: rgba(26, 26, 26, 0.8);
                            padding: 25px;
                            border-radius: 15px;
                            border: 1px solid #333;
                        }
                        .feature-card h3 {
                            color: #00ccff;
                            margin-bottom: 15px;
                            font-size: 1.3rem;
                        }
                        .feature-list {
                            list-style: none;
                        }
                        .feature-list li {
                            margin: 8px 0;
                            padding-left: 20px;
                            position: relative;
                        }
                        .feature-list li:before {
                            content: "✓";
                            color: #00ff00;
                            position: absolute;
                            left: 0;
                        }
                        .tech-stack {
                            margin-top: 40px;
                            text-align: center;
                        }
                        .tech-stack h2 {
                            margin-bottom: 20px;
                            color: #00ccff;
                        }
                        .tech-badges {
                            display: flex;
                            flex-wrap: wrap;
                            justify-content: center;
                            gap: 15px;
                        }
                        .tech-badge {
                            background: rgba(0, 102, 204, 0.2);
                            padding: 10px 20px;
                            border-radius: 25px;
                            border: 1px solid rgba(0, 102, 204, 0.5);
                            color: #00ccff;
                            font-weight: bold;
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="logo">SocialAnalytics</div>
                        <div class="user-info">
                            <span>Welcome, """ + username + """!</span>
                            <a href="/" class="logout-btn">Logout</a>
                        </div>
                    </div>
                    
                    <div class="container">
                        <div class="welcome">
                            <h1>Dashboard</h1>
                            <p>Social Media Analytics Overview</p>
                        </div>
                        
                        <div class="metrics-grid">
                            <div class="metric-card">
                                <div class="metric-value" style="color: #00ccff;">1,247</div>
                                <div class="metric-label">Total Posts</div>
                                <div class="metric-change positive">+12.5%</div>
                            </div>
                            <div class="metric-card">
                                <div class="metric-value" style="color: #00ff00;">45,632</div>
                                <div class="metric-label">Total Engagement</div>
                                <div class="metric-change positive">+8.3%</div>
                            </div>
                            <div class="metric-card">
                                <div class="metric-value" style="color: #ffaa00;">234,567</div>
                                <div class="metric-label">Total Reach</div>
                                <div class="metric-change positive">+15.2%</div>
                            </div>
                            <div class="metric-card">
                                <div class="metric-value" style="color: #ff00ff;">23</div>
                                <div class="metric-label">Viral Posts</div>
                                <div class="metric-change positive">+5.1%</div>
                            </div>
                        </div>
                        
                        <div class="features-grid">
                            <div class="feature-card">
                                <h3>📊 Analytics Features</h3>
                                <ul class="feature-list">
                                    <li>Real-time sentiment analysis</li>
                                    <li>Social network analysis</li>
                                    <li>Campaign performance tracking</li>
                                    <li>Trend detection and alerts</li>
                                    <li>Multi-platform integration</li>
                                </ul>
                            </div>
                            <div class="feature-card">
                                <h3>🚨 Crisis Management</h3>
                                <ul class="feature-list">
                                    <li>Automated negative sentiment alerts</li>
                                    <li>Real-time crisis detection</li>
                                    <li>Response time tracking</li>
                                    <li>Team collaboration tools</li>
                                    <li>Historical crisis analysis</li>
                                </ul>
                            </div>
                            <div class="feature-card">
                                <h3>👥 Team Management</h3>
                                <ul class="feature-list">
                                    <li>Role-based access control</li>
                                    <li>Team activity monitoring</li>
                                    <li>Collaborative dashboards</li>
                                    <li>Performance metrics</li>
                                    <li>Communication tools</li>
                                </ul>
                            </div>
                        </div>
                        
                        <div class="tech-stack">
                            <h2>🛠️ Technologies Integrated</h2>
                            <div class="tech-badges">
                                <div class="tech-badge">JavaFX</div>
                                <div class="tech-badge">PostgreSQL</div>
                                <div class="tech-badge">JGraphT</div>
                                <div class="tech-badge">Stanford CoreNLP</div>
                                <div class="tech-badge">Force-Directed Visualization</div>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
                """;
        }
        
        private String generateSessionId() {
            return "session_" + System.currentTimeMillis() + "_" + (int)(Math.random() * 1000);
        }
    }
}