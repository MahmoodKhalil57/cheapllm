# cheapllm H0a — minimal MIN-tier image.
# SPEC matrix #16: "Docker + iptables → openrouter.ai+search-provider only"
# at MIN. The iptables egress allow-list is set up at deploy time
# (docker-compose or k8s NetworkPolicy), not baked into the image.

FROM oven/bun:1-alpine
WORKDIR /app

# Install deps as a separate layer for cache efficiency.
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile --production || bun install --production

# Source last so changes don't bust the deps layer.
COPY src ./src
COPY tsconfig.json ./

# Non-root user for the runtime (oven/bun's `bun` user is uid 1000).
USER bun

# OpenAI-compat default port. Override with CHEAPLLM_PORT.
EXPOSE 8787

# Healthcheck so docker-compose and k8s can detect a wedged proxy.
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O- "http://127.0.0.1:${CHEAPLLM_PORT:-8787}/health" \
       | grep -q '"ok":true' || exit 1

CMD ["bun", "src/server.ts"]
