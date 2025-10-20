# Stage 1: Builder
FROM node:20-alpine AS builder

WORKDIR /app

# Install required system dependencies (for node-gyp builds if any)
RUN apk add --no-cache libc6-compat

# Copy package files and install all dependencies
COPY package*.json ./
RUN npm install

# Copy rest of the application
COPY . .

# Build Next.js app
RUN npm run build

# Remove cache folder to reduce size
RUN rm -rf .next/cache

# Stage 2: Runner
FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs
# Use production environment
ENV NODE_ENV=production
ENV PORT=3035

EXPOSE 3035

CMD ["npm", "start"]

