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
RUN pnpm run build

# la imagen sin privilegios escucha en 8080 y no necesita root
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html
COPY --chmod=755 vista-previa.sh /docker-entrypoint.d/50-vista-previa.sh
COPY --chmod=755 <<'EOF' /docker-entrypoint.d/40-ustay.sh
#!/bin/sh
set -eu
url=${VITE_API_URL:-}
file=/usr/share/nginx/html/runtime-config.js
if [ -z "$url" ]; then
  echo 'globalThis.USTAY_API_URL = "";' > "$file"
elif [ "$(printf '%s' "$url" | tr -cd 'A-Za-z0-9./:_-')" = "$url" ] && printf '%s' "$url" | grep -Eq '^https?://[A-Za-z0-9.-]+(:[0-9]+)?(/.*)?$'; then
  printf 'globalThis.USTAY_API_URL = "%s";\n' "${url%/}" > "$file"
else
  echo 'VITE_API_URL debe ser una URL HTTP o HTTPS válida' >&2
  exit 1
fi
EOF
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:8080/salud || exit 1
