# syntax=docker/dockerfile:1
# Gamified Life: one image, linux/amd64 + linux/arm64 (ADR 0001 D8).

FROM node:24-bookworm-slim AS deps
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY packages/engine/package.json packages/engine/
RUN npm ci

FROM node:24-bookworm-slim AS build
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /repo/node_modules ./node_modules
COPY . .
# prebuild generates the Prisma client; the seed is bundled to one file for the runner.
RUN npm run build -w @gamified-life/web \
 && npm run db:seed:bundle -w @gamified-life/web

# Prisma CLI for `migrate deploy` only (not part of the standalone output).
FROM node:24-bookworm-slim AS prisma-cli
WORKDIR /opt/prisma
COPY docker/prisma.config.mjs ./
RUN npm init -y >/dev/null && npm install --omit=dev --no-audit --no-fund prisma@7.10.1
COPY apps/web/prisma/schema.prisma ./prisma/
COPY apps/web/prisma/migrations ./prisma/migrations

FROM node:24-bookworm-slim AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    TZ=UTC
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /repo/apps/web/public ./apps/web/public
COPY --from=build --chown=node:node /repo/apps/web/prisma/dist/seed.mjs ./apps/web/prisma/dist/seed.mjs
COPY --from=prisma-cli --chown=node:node /opt/prisma /opt/prisma
COPY --chown=node:node docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh && mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
ENTRYPOINT ["entrypoint.sh"]
