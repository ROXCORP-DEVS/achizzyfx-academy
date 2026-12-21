FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package.json package-lock.json ./
COPY apps/academy-web/package.json ./apps/academy-web/

# Install dependencies
RUN npm ci

# Copy source
COPY apps/academy-web ./apps/academy-web

# Build academy-web
RUN npm run build --workspace=apps/academy-web

# Production stage
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY apps/academy-web/package.json ./apps/academy-web/

RUN npm ci --omit=dev

COPY --from=builder /app/apps/academy-web/dist ./apps/academy-web/dist
COPY --from=builder /app/apps/academy-web/server.ts ./apps/academy-web/

WORKDIR /app/apps/academy-web

EXPOSE 3000

CMD ["npm", "run", "start"]
