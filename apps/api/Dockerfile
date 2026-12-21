FROM node:20-alpine AS builder

WORKDIR /app

# Copy root monorepo files for workspace resolution
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared-schemas/package.json ./packages/shared-schemas/
COPY apps/api/package.json ./apps/api/

RUN npm ci

COPY packages/shared-schemas ./packages/shared-schemas
COPY apps/api ./apps/api

RUN npm run build --workspace=packages/shared-schemas
RUN npm run build --workspace=apps/api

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
