FROM node:22-slim AS build

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@11 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN DATABASE_URL=postgres://localhost:5432/build pnpm build \
    && pnpm prune --prod

FROM node:22-slim

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

COPY --from=build /app/build ./build
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

EXPOSE 3000

LABEL org.opencontainers.image.title="sv-tcf3" \
    org.opencontainers.image.description="theCourseForum SvelteKit application" \
    org.opencontainers.image.source="https://github.com/thecourseforum/sv-tcf3"

CMD ["node", "/app/build/index.js"]
