FROM node:20-slim
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@8.15.0 --activate
WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc tsconfig.json ./
COPY packages/ packages/
COPY apps/api-gateway/ apps/api-gateway/
COPY apps/worker-engine/package.json apps/worker-engine/
COPY apps/web-dashboard/package.json apps/web-dashboard/

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @nexus/db db:generate

EXPOSE 3000
CMD ["pnpm", "--filter", "@nexus/api-gateway", "dev"]
