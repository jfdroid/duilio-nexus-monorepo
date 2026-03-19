FROM node:20-slim
RUN corepack enable && corepack prepare pnpm@8.15.0 --activate
WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc tsconfig.json ./
COPY packages/ packages/
COPY apps/web-dashboard/ apps/web-dashboard/
COPY apps/api-gateway/package.json apps/api-gateway/
COPY apps/worker-engine/package.json apps/worker-engine/

RUN pnpm install --frozen-lockfile

EXPOSE 3001
ENV NEXT_TELEMETRY_DISABLED=1
CMD ["pnpm", "--filter", "@nexus/web-dashboard", "dev"]
