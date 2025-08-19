FROM oven/bun:1-alpine AS builder
WORKDIR /app

# Copy package files first for better caching
COPY package.json bun.lock* ./

# Install dependencies using Bun
RUN bun install --frozen-lockfile

# Copy TypeScript config and source code
COPY tsconfig.json ./
COPY src ./src

# Build the project using TypeScript compiler and copy templates
# RUN bun run tsc && cp -r src/templates build/ && chmod 755 build/index.js
RUN bun run build

FROM oven/bun:1-alpine AS runner
WORKDIR /app
ENV PORT=3000

# Copy built application and dependencies from builder stage  
COPY --from=builder --chown=bun:bun /app/build ./build
COPY --from=builder --chown=bun:bun /app/node_modules ./node_modules
COPY --from=builder --chown=bun:bun /app/package.json ./package.json

# Switch to non-root user
USER bun

# Expose the port
EXPOSE $PORT

# Run the executable MCP server
# ENTRYPOINT ["./build/index.js"]
ENTRYPOINT ["node", "build/index.js"]
