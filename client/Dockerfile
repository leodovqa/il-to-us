FROM node:22-alpine AS dev

WORKDIR /app/client

COPY client/package.json client/package-lock.json ./
RUN npm ci

COPY client ./

EXPOSE 5178

CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "5178"]

FROM dev AS builder
RUN npm run build

FROM nginx:alpine AS prod

COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/client/dist /usr/share/nginx/html

EXPOSE 5178

CMD ["nginx", "-g", "daemon off;"]
