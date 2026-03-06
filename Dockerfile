# syntax=docker/dockerfile:1

# --- Build stage ---
FROM oven/bun:1 AS build

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

# --- Runtime stage ---
FROM oven/bun:1-slim

WORKDIR /app

COPY --from=build /app/.output ./.output

ENV NODE_ENV=production
ENV PORT=80
EXPOSE 80

CMD ["bun", "run", ".output/server/index.mjs"]
