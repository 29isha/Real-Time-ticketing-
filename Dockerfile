# 1) Build frontend
FROM node:20 AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# 2) Build backend
FROM node:20 AS backend-build
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/ ./backend
# copy frontend build into backend static dir
COPY --from=frontend-build /app/frontend/build ./frontend/build
ENV NODE_ENV=production
WORKDIR /app/backend
EXPOSE 4000
CMD ["node", "src/server.js"]
