# ── Stage 1: Build ──────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# ── Stage 2: Serve ───────────────────────────────────────────────────────────
FROM nginx:stable-alpine AS runner

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx template — nginx entrypoint auto-runs envsubst on /etc/nginx/templates/*.template
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 3000

# envsubst only replaces the app-specific variable; nginx vars like $uri/$host are left intact
CMD ["/bin/sh", "-c", \
  "envsubst '${CONSUMER_API_URL}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf && exec nginx -g 'daemon off;'"]
