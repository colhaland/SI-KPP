FROM node:22-alpine AS dependencies
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build pnpm build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV TZ=Asia/Jakarta
RUN corepack enable
RUN addgroup -S si-kpp && adduser -S si-kpp -G si-kpp
RUN mkdir -p /var/lib/si-kpp/files && chown si-kpp:si-kpp /var/lib/si-kpp/files
COPY --from=build --chown=si-kpp:si-kpp /app/public ./public
COPY --from=build --chown=si-kpp:si-kpp /app/.next ./.next
COPY --from=build --chown=si-kpp:si-kpp /app/package.json ./package.json
COPY --from=build --chown=si-kpp:si-kpp /app/node_modules ./node_modules
COPY --from=build --chown=si-kpp:si-kpp /app/drizzle ./drizzle
COPY --from=build --chown=si-kpp:si-kpp /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=build --chown=si-kpp:si-kpp /app/modules ./modules
COPY --from=build --chown=si-kpp:si-kpp /app/server ./server
COPY --from=build --chown=si-kpp:si-kpp /app/worker ./worker
USER si-kpp
EXPOSE 3000
CMD ["./node_modules/.bin/next", "start"]
