FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# VITE_* se incrusta en el bundle al compilar: aqui va la URL publica de la API
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
ARG VITE_CLOUDINARY_CLOUD_NAME
ENV VITE_CLOUDINARY_CLOUD_NAME=$VITE_CLOUDINARY_CLOUD_NAME
ARG VITE_CLOUDINARY_UPLOAD_PRESET
ENV VITE_CLOUDINARY_UPLOAD_PRESET=$VITE_CLOUDINARY_UPLOAD_PRESET
RUN test -n "$VITE_API_URL" || (echo "Falta VITE_API_URL en Build Args" >&2; exit 1)
RUN pnpm run build

# la imagen sin privilegios escucha en 8080 y no necesita root
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:8080/salud || exit 1
