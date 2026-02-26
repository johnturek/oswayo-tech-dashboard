# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY src/frontend/package*.json ./
RUN npm ci
COPY src/frontend/ ./
RUN npm run build

# Stage 2: Build and run backend
FROM node:20-alpine
WORKDIR /app

# Copy backend
COPY src/backend/package*.json ./
RUN npm install --omit=dev

COPY src/backend/ ./

# Copy frontend build
COPY --from=frontend-builder /app/frontend/dist ./public

# Add jose for Google auth
RUN npm install jose

# Environment
ENV NODE_ENV=production
ENV PORT=3000

# Serve static files from backend
RUN echo 'import { fileURLToPath } from "url"; import { dirname, join } from "path"; import express from "express"; const __dirname = dirname(fileURLToPath(import.meta.url)); app.use(express.static(join(__dirname, "public")));' > /tmp/static-patch.txt

EXPOSE 3000

CMD ["node", "server.js"]
