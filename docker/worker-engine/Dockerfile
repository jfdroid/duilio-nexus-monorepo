FROM node:20-slim
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@8.15.0 --activate
WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc tsconfig.json ./
COPY packages/ packages/
COPY apps/worker-engine/ apps/worker-engine/
COPY apps/api-gateway/package.json apps/api-gateway/
COPY apps/web-dashboard/package.json apps/web-dashboard/

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @nexus/db db:generate

CMD ["pnpm", "--filter", "@nexus/worker-engine", "dev"]
