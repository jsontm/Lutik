# Stage 1: Build @lutik/shared and @lutik/server
FROM node:22-alpine AS builder
WORKDIR /app

# Copy workspace manifests first for optimal Docker layer caching
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/tsconfig.json ./packages/shared/
COPY packages/server/package.json packages/server/tsconfig.json ./packages/server/
COPY packages/client/package.json ./packages/client/

RUN npm ci

COPY packages/shared/src ./packages/shared/src
COPY packages/server/src ./packages/server/src

RUN npm run build -w @lutik/shared && npm run build -w @lutik/server

# Stage 2: Minimal production runtime image
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
ENV PGSSLROOTCERT=/etc/ssl/certs/aws-rds-global-bundle.pem

# Pin official Amazon RDS global TLS root CA bundle for strict PostgreSQL certificate verification
RUN mkdir -p /etc/ssl/certs \
  && wget -qO /etc/ssl/certs/aws-rds-global-bundle.pem https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem \
  && chmod 644 /etc/ssl/certs/aws-rds-global-bundle.pem

COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/server/package.json ./packages/server/
COPY packages/client/package.json ./packages/client/

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/server/dist ./packages/server/dist

RUN mkdir -p /app/packages/server/data/saves && chown -R node:node /app
USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "packages/server/dist/index.js"]
