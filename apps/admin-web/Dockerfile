FROM node:20-alpine AS builder

WORKDIR /app

COPY apps/admin-web/package.json apps/admin-web/tsconfig.json ./
COPY apps/admin-web/vite.config.ts ./
COPY apps/admin-web/index.html ./
COPY apps/admin-web/src ./src
COPY apps/admin-web/public ./public
RUN npm install

RUN npm run build

FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/package.json ./package.json

EXPOSE 3001

CMD ["node", "server.ts"]