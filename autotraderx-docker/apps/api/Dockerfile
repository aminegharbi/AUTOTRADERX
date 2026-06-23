# ═══════════════════════════════════════════════════════════════
# AutoTradeX API — Dockerfile (Production)
# Multi-stage build → minimal image ~180MB
# ═══════════════════════════════════════════════════════════════

# ── Stage 1: Dependencies ─────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY package*.json ./
# No package-lock.json committed: use `npm install`. Generate prod-only modules first then full install.
RUN npm install --omit=dev --no-audit --no-fund && \
    cp -r node_modules /tmp/prod_node_modules && \
    npm install --no-audit --no-fund

# ── Stage 2: Build ────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ── Stage 3: Production image ─────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

# Security: non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser  --system --uid 1001 nestjs && \
    apk add --no-cache curl wget

ENV NODE_ENV=production

COPY --from=deps     /tmp/prod_node_modules ./node_modules
COPY --from=builder  /app/dist             ./dist
COPY --from=builder  /app/package.json     ./package.json

USER nestjs

EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:4000/health || exit 1

CMD ["node", "dist/main.js"]
