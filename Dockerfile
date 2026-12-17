# The website as one container: DigitalOcean App Platform builds it from this file (see .do/app.yaml).

# Stage 1: Build
FROM node:22-alpine AS builder

# the pnpm the lockfile was written with (package.json "packageManager")
RUN corepack enable && corepack prepare pnpm@10.34.9 --activate

WORKDIR /app

RUN apk add --no-cache libc6-compat openssl

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

RUN pnpm install --frozen-lockfile

RUN pnpm prisma generate

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# NEXT_PUBLIC_* values must be present at build time: Next.js writes them into the pages.
# Everything else (DATABASE_URL, BETTER_AUTH_SECRET, TURNSTILE_SECRET_KEY, S3_*, SMTP_*) is read when the server runs:
# pass it through the platform's settings, never through this file.
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_CLOUDFLARE_R2_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_CLOUDFLARE_R2_URL=$NEXT_PUBLIC_CLOUDFLARE_R2_URL
ENV NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY

RUN pnpm run build

# Stage 2: Runner
FROM node:22-alpine AS runner

WORKDIR /app

RUN apk add --no-cache openssl

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# The whole built app, its source included, owned by an unprivileged user. The release job runs the database
# migrations from it (node_modules/.bin/prisma migrate deploy), and the one-off back office scripts run from a
# console: node_modules/.bin/tsx scripts/content-seed.ts, node_modules/.bin/tsx scripts/desk-user.ts.
COPY --from=builder --chown=node:node /app ./

USER node

EXPOSE 3000

CMD ["node_modules/.bin/next", "start"]
