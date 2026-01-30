#!/bin/bash

# Script para iniciar todos os serviços

set -e

echo "🚀 Starting Nexus Automate Platform..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start Docker services
echo "📦 Starting Docker services (PostgreSQL, Redis, Ollama)..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 5

# Check database
echo "🗄️  Checking database connection..."
cd apps/api-gateway
if [ ! -f .env ]; then
    echo "⚠️  Creating .env file..."
    cp ../.env.example .env 2>/dev/null || echo "Please create .env file manually"
fi
cd ../..

# Generate Prisma Client if needed
if [ ! -d "packages/db/src/generated" ]; then
    echo "🔧 Generating Prisma Client..."
    pnpm db:generate
fi

echo ""
echo "✅ Infrastructure ready!"
echo ""
echo "📝 Next steps:"
echo "   Terminal 1: pnpm --filter @nexus/api-gateway dev"
echo "   Terminal 2: pnpm --filter @nexus/worker-engine dev"
echo "   Terminal 3: pnpm --filter @nexus/web-dashboard dev"
echo ""
echo "🧪 To test backend: pnpm test:backend"
echo ""
