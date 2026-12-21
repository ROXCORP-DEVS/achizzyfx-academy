FROM node:20-alpine AS builder

WORKDIR /app

# Build shared-schemas first
COPY shared-schemas/package.json shared-schemas/tsconfig.json ./shared-schemas/
COPY shared-schemas/src ./shared-schemas/src
WORKDIR /app/shared-schemas
RUN npm install && npm run build

# Build API
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/shared-schemas/dist ./shared-schemas/dist
COPY --from=builder /app/shared-schemas/package.json ./shared-schemas/
COPY --from=builder /app/package.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000

CMD ["node", "dist/index.js"]
