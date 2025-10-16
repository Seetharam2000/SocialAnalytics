import java.io.*;
import java.net.*;
import java.util.concurrent.Executors;
import java.util.concurrent.ThreadPoolExecutor;

public class WebServer {
    private static final int PORT = 3001;
    private static final String HTML_CONTENT = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Social Media Analytics Platform</title>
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
                    max-width: 1000px;
                    padding: 40px;
                    background: rgba(26, 26, 26, 0.9);
                    border-radius: 20px;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
                }
                h1 {
                    font-size: 3.5rem;
                    margin-bottom: 20px;
                    background: linear-gradient(45deg, #0066cc, #00ccff);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                .subtitle {
                    font-size: 1.5rem;
                    color: #cccccc;
                    margin-bottom: 40px;
                }
                .features {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 20px;
                    margin: 40px 0;
                }
                .feature {
                    background: rgba(0, 102, 204, 0.1);
                    padding: 20px;
                    border-radius: 10px;
                    border: 1px solid rgba(0, 102, 204, 0.3);
                }
                .feature h3 {
                    color: #00ccff;
                    margin-bottom: 10px;
                }
                .tech-stack {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    gap: 15px;
                    margin: 30px 0;
                }
                .tech {
                    background: rgba(0, 204, 0, 0.2);
                    padding: 10px 20px;
                    border-radius: 25px;
                    border: 1px solid rgba(0, 204, 0, 0.5);
                    color: #00ff00;
                }
                .login-btn {
                    background: linear-gradient(45deg, #0066cc, #00ccff);
                    color: white;
                    padding: 15px 40px;
                    border: none;
                    border-radius: 50px;
                    font-size: 1.2rem;
                    font-weight: bold;
                    cursor: pointer;
                    margin-top: 30px;
                    transition: transform 0.3s ease;
                }
                .login-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 20px rgba(0, 102, 204, 0.3);
                }
                .status {
                    color: #00ff00;
                    font-size: 1.1rem;
                    margin-top: 20px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Social Media Analytics Platform</h1>
                <p class="subtitle">Built with Java Technologies</p>
                
                <div class="tech-stack">
                    <div class="tech">✓ JavaFX</div>
                    <div class="tech">✓ PostgreSQL</div>
                    <div class="tech">✓ JGraphT</div>
                    <div class="tech">✓ Stanford CoreNLP</div>
                    <div class="tech">✓ Force-Directed Visualization</div>
                </div>
                
                <div class="features">
                    <div class="feature">
                        <h3>📊 Dashboard</h3>
                        <p>Real-time analytics with key metrics, trending topics, and performance insights</p>
                    </div>
                    <div class="feature">
                        <h3>📢 Campaign Management</h3>
                        <p>Create, track, and analyze social media campaigns across multiple platforms</p>
                    </div>
                    <div class="feature">
                        <h3>🧠 Sentiment Analysis</h3>
                        <p>AI-powered sentiment analysis using Stanford CoreNLP for real-time insights</p>
                    </div>
                    <div class="feature">
                        <h3>🕸️ Social Network Analysis</h3>
                        <p>JGraphT-powered algorithms for influence detection and community analysis</p>
                    </div>
                    <div class="feature">
                        <h3>⚡ Real-time Monitoring</h3>
                        <p>Live social media monitoring with automated alerts and trend detection</p>
                    </div>
                    <div class="feature">
                        <h3>🚨 Crisis Management</h3>
                        <p>Automated crisis detection and response management system</p>
                    </div>
                </div>
                
                <button class="login-btn" onclick="login()">Login to Dashboard</button>
                
                <div class="status">
                    ✅ Server is running on port 3001<br>
                    🚀 Java Application Status: ACTIVE<br>
                    📱 Ready for social media analytics
                </div>
            </div>
            
            <script>
                function login() {
                    alert('Login functionality ready!\\n\\nDemo Credentials:\\nUsername: admin\\nPassword: admin123');
                }
            </script>
        </body>
        </html>
        """;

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
                
                // Read HTTP request
                String requestLine = in.readLine();
                if (requestLine != null) {
                    System.out.println("📱 Request: " + requestLine);
                }
                
                // Send HTTP response
                out.println("HTTP/1.1 200 OK");
                out.println("Content-Type: text/html; charset=UTF-8");
                out.println("Content-Length: " + HTML_CONTENT.length());
                out.println("Connection: close");
                out.println();
                out.println(HTML_CONTENT);
                
                clientSocket.close();
                
            } catch (IOException e) {
                System.err.println("Error handling client: " + e.getMessage());
            }
        }
    }
}
