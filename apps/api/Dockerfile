FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package.json package-lock.json ./
COPY packages/shared-schemas/package.json ./packages/shared-schemas/
COPY apps/api/package.json ./apps/api/

# Install dependencies
RUN npm ci

# Copy source
COPY packages/shared-schemas ./packages/shared-schemas
COPY apps/api ./apps/api

# Build shared schemas first
RUN npm run build --workspace=packages/shared-schemas

# Build API
RUN npm run build --workspace=apps/api

# Production stage
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/shared-schemas/package.json ./packages/shared-schemas/
COPY apps/api/package.json ./apps/api/

RUN npm ci --omit=dev

COPY --from=builder /app/packages/shared-schemas/dist ./packages/shared-schemas/dist
COPY --from=builder /app/apps/api/dist ./apps/api/dist

WORKDIR /app/apps/api

EXPOSE 3000

CMD ["node", "dist/index.js"]
