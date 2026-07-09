#!/bin/bash
# AI Email Assistant - Start Script
# Starts both frontend and backend for production

set -e

echo "🚀 Starting AI Email Assistant..."
echo "================================="

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

# Check npm version
echo -e "${BLUE}Checking dependencies...${NC}"
node_version=$(node --version | cut -d'v' -f2)
echo "Node.js version: $node_version"

# Navigate to backend directory
cd "$(dirname "$0")/backend"

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}Installing backend dependencies...${NC}"
    npm install
fi

# Check environment file
if [ ! -f ".env" ]; then
    echo -e "${BLUE}Creating .env file from template...${NC}"
    cp .env.example .env
    echo "⚠️  Please edit backend/.env to add your Gemini API key"
    echo "   Get API key from: https://makersuite.google.com/app/apikey"
fi

# Check if port 3000 is in use
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${BLUE}Port 3000 is in use, attempting to free it...${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    sleep 2
fi

# Start the server
echo -e "${BLUE}Starting AI Email Assistant server...${NC}"
echo "Server will be available at: ${GREEN}http://localhost:3000${NC}"
echo "API Health check: ${GREEN}http://localhost:3000/api/health${NC}"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start server with proper logging
node main.js 2>&1 | while IFS= read -r line; do
    echo "[$(date '+%H:%M:%S')] $line"
done