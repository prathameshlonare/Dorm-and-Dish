# Stage 1: Build the React Application
FROM node:20-alpine AS builder

WORKDIR /app

ENV YARN_CACHE_FOLDER=/root/.yarn-cache

COPY package.json yarn.lock ./

RUN yarn install --frozen-lockfile --prefer-offline --no-audit

COPY . .

RUN yarn build

# Stage 2: Serve with Nginx Alpine
FROM nginx:alpine AS runner

RUN apk add --no-cache curl

COPY Docker/nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/build /usr/share/nginx/html

RUN addgroup -g 1001 -S nginx && \
    adduser -S nginx -u 1001 -G nginx

RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d

USER nginx

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
