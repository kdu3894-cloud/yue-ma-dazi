# ---- Build Stage ----
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Production Stage ----
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/static ./.next/static

# standalone 可能在 .next/standalone 或 .next/standalone/<project-name>/
COPY --from=builder /app/.next/standalone /tmp/standalone
RUN if [ -f /tmp/standalone/server.js ]; then \
      cp -r /tmp/standalone/* /app/; \
    else \
      cp -r /tmp/standalone/*/* /app/; \
    fi && \
    rm -rf /tmp/standalone

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
