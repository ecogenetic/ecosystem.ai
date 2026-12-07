### Use a multi-stage build for a smaller final image
# Build stage
FROM node:25-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
# npm ci runs prepare, which applies the Nextra patch. Copy that script first;
# the rest of the source is not in the image yet, and .git is not in the build context.
COPY scripts/patch-nextra-layout-schema.mjs scripts/patch-nextra-layout-schema.mjs

RUN npm ci

COPY . .

RUN npm run build

# Production stage
FROM node:25-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3333

CMD ["npx", "next", "start", "-p", "3333", "--hostname", "0.0.0.0"]
