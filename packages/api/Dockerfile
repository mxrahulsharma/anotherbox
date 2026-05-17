FROM node:20-alpine
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@9.1.4

# Copy workspace manifests so pnpm can resolve all workspace deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./

# All workspace package manifests (pnpm needs them even if we don't build those apps)
COPY packages/api/package.json       ./packages/api/package.json
COPY packages/db/package.json        ./packages/db/package.json
COPY packages/config/package.json    ./packages/config/package.json
COPY packages/ui/package.json        ./packages/ui/package.json
COPY packages/ui-native/package.json ./packages/ui-native/package.json

# App manifests (needed for pnpm workspace resolution)
COPY apps/web/package.json      ./apps/web/package.json
COPY apps/admin/package.json    ./apps/admin/package.json
COPY apps/supplier/package.json ./apps/supplier/package.json
COPY apps/customer/package.json ./apps/customer/package.json
COPY apps/rider/package.json    ./apps/rider/package.json

# Install all workspace deps (frozen to match lockfile exactly)
RUN pnpm install --frozen-lockfile

# Copy API and DB source (the only runtime packages needed)
COPY packages/api     ./packages/api
COPY packages/db      ./packages/db
COPY packages/config  ./packages/config

# Install OpenSSL so Prisma can detect the correct version (Alpine doesn't include it by default)
RUN apk add --no-cache openssl

# Generate Prisma client using the project's installed version (v5), not npx global
RUN pnpm --filter @anotherbox/db exec prisma generate

EXPOSE 4000

# Run via tsx — use pnpm exec so it finds tsx in packages/api/node_modules/.bin/
CMD ["pnpm", "--filter", "@anotherbox/api", "exec", "tsx", "src/index.ts"]
