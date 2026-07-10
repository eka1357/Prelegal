# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Build backend and serve
FROM ghcr.io/astral-sh/uv:python3.12-bookworm-slim
WORKDIR /app

# Copy backend files
COPY backend/ ./backend/
COPY catalog.json ./
COPY templates/ ./templates/

# Install dependencies
RUN cd backend && uv sync

# Copy frontend static build
COPY --from=frontend-builder /app/frontend/out /app/frontend/out

WORKDIR /app/backend
EXPOSE 8000
CMD ["uv", "run", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
