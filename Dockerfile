# Imagem única: o backend Express serve a API (/api) e o build do React (demais rotas).

# ---- build ----
FROM node:22-slim AS build
WORKDIR /app

COPY backend/package*.json backend/
COPY frontend/package*.json frontend/
RUN npm ci --prefix backend && npm ci --prefix frontend

COPY backend backend
COPY frontend frontend
RUN npm run build --prefix frontend \
 && npm run build --prefix backend \
 && npm prune --omit=dev --prefix backend

# ---- runtime ----
FROM node:22-slim
ENV NODE_ENV=production \
    PORT=3333 \
    FRONTEND_DIST=/app/frontend/dist \
    DATABASE_FILE=/data/rh-digital.db
WORKDIR /app

COPY --from=build /app/backend/package.json backend/
COPY --from=build /app/backend/node_modules backend/node_modules
COPY --from=build /app/backend/dist backend/dist
COPY --from=build /app/frontend/dist frontend/dist

RUN mkdir -p /data && chown -R node:node /data
USER node
WORKDIR /app/backend
EXPOSE 3333
CMD ["node", "dist/server.js"]
