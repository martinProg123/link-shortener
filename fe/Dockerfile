# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime stage – use serve
FROM node:20-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/build /app/build

# Default port
ENV PORT=80
EXPOSE 80

# Serve static files on the port defined by PORT
CMD ["serve", "-s", "build", "--listen", "$PORT"]