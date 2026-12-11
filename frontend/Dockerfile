FROM node:26-bookworm-slim AS dependencies
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

FROM dependencies AS development
COPY frontend/ ./
EXPOSE 4200
CMD ["npm", "start", "--", "--host", "0.0.0.0", "--proxy-config", "proxy.container.conf.json"]

FROM dependencies AS build
COPY frontend/ ./
COPY infra/nginx.conf ./nginx.conf
ARG PUBLIC_SITE_URL
ENV PUBLIC_SITE_URL=$PUBLIC_SITE_URL
RUN npm run build

FROM nginx:stable-alpine AS production
COPY --from=build /app/dist/portfolio/nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/portfolio/browser /usr/share/nginx/html
EXPOSE 80
