FROM oven/bun:1-alpine AS builder
WORKDIR /app

# Copy package files
COPY package.json bun.lock* ./

# Install dependencies using Bun
RUN bun install --frozen-lockfile

# Copy source code and TypeScript config
COPY tsconfig.json ./
COPY src ./src

# Build the project using TypeScript compiler
RUN bun run build

FROM oven/bun:1-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Copy built application from builder stage  
COPY --from=builder --chown=bun:bun /app/build ./build
COPY --from=builder --chown=bun:bun /app/node_modules ./node_modules

# Switch to non-root user
USER bun

# Run the MCP server using Bun runtime
ENTRYPOINT ["bun", "run", "build/index.js"]