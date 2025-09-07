#!/bin/sh
set -e

# Copy .env.example if .env missing (DX convenience in containers)
if [ ! -f .env ]; then
  cp .env.example .env
fi

# Wait for DB (compose healthcheck ensures this, but kept for local starts)
echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Seeding database (idempotent)..."
npx tsx prisma/seed.ts || true

echo "Starting dev server..."
npx tsx src/server.ts
