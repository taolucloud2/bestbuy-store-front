# ---- Build stage: type-check and bundle the React app ----
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Runtime stage: serve the static files with nginx ----
FROM nginx:stable-alpine-slim AS runner
ARG APP_VERSION=0.1.0
ENV APP_VERSION=$APP_VERSION
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/nginx.conf.template
# Put the app version into the /health response
RUN envsubst '${APP_VERSION}' < /etc/nginx/conf.d/nginx.conf.template > /etc/nginx/conf.d/default.conf \
    && rm /etc/nginx/conf.d/nginx.conf.template
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]