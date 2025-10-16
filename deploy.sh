#!/bin/bash

# SocialAnalytics Deployment Script
# This script deploys the SocialAnalytics platform using Docker Compose

set -e

echo "🚀 Starting SocialAnalytics deployment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs
mkdir -p ssl
mkdir -p uploads

# Generate SSL certificates (self-signed for development)
if [ ! -f ssl/cert.pem ] || [ ! -f ssl/key.pem ]; then
    echo "🔐 Generating SSL certificates..."
    openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp env.example .env
    echo "📝 Please update the .env file with your configuration before continuing."
    echo "   Required: JWT_SECRET, OPENAI_API_KEY, and social media API keys"
    read -p "Press Enter to continue after updating .env file..."
fi

# Build and start services
echo "🔨 Building and starting services..."
docker-compose down --remove-orphans
docker-compose build --no-cache
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Check service health
echo "🔍 Checking service health..."

# Check MongoDB
if docker-compose exec -T mongodb mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; then
    echo "✅ MongoDB is healthy"
else
    echo "❌ MongoDB is not responding"
    exit 1
fi

# Check Redis
if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
    echo "✅ Redis is healthy"
else
    echo "❌ Redis is not responding"
    exit 1
fi

# Check Backend
if curl -f http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Backend API is healthy"
else
    echo "❌ Backend API is not responding"
    exit 1
fi

# Check Frontend
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is healthy"
else
    echo "❌ Frontend is not responding"
    exit 1
fi

# Check Nginx
if curl -f http://localhost > /dev/null 2>&1; then
    echo "✅ Nginx is healthy"
else
    echo "❌ Nginx is not responding"
    exit 1
fi

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📋 Service URLs:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   Nginx (HTTPS): https://localhost"
echo ""
echo "👤 Default Admin Credentials:"
echo "   Email: admin@socialanalytics.com"
echo "   Password: admin123"
echo ""
echo "📊 Monitoring:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo ""
echo "🔧 Management Commands:"
echo "   Scale services: docker-compose up -d --scale backend=3"
echo "   Update services: docker-compose pull && docker-compose up -d"
echo "   Backup database: docker-compose exec mongodb mongodump --out /backup"
echo ""
echo "⚠️  Security Notes:"
echo "   - Change default admin password immediately"
echo "   - Update JWT_SECRET in .env file"
echo "   - Configure proper SSL certificates for production"
echo "   - Set up firewall rules and access controls"
echo ""
echo "🚀 SocialAnalytics is now running!"
