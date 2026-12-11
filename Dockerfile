# syntax=docker/dockerfile:1.7
# Multi-stage build for Project IX.
#   runner   – the production web server (default target)
#   migrator – applies database migrations and seeds sample content, then exits

ARG NODE_IMAGE=node:22-alpine

# ---- Dependencies -----------------------------------------------------------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
# `postinstall` generates the Prisma client, which needs the schema copied above.
RUN npm ci --no-audit --no-fund

# ---- Build ------------------------------------------------------------------
FROM deps AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN npm run build

# ---- Migrations & seed ------------------------------------------------------
FROM deps AS migrator
ENV NODE_ENV=production
COPY . .
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed"]

# ---- Runtime ----------------------------------------------------------------
FROM ${NODE_IMAGE} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
