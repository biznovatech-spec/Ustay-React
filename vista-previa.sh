#!/bin/sh
# WhatsApp, Facebook y los demas no ejecutan la aplicacion: para la foto y el titulo de un enlace
# leen el html. A esos robots, y solo a ellos, nginx les entrega la tarjeta que arma la API.
# Si algo no sirviera, se retira y la web arranca igual, sin vistas previas: nada aqui detiene el arranque
set -u
dir=${VISTA_PREVIA_DIR:-/tmp/viveaca}
api=${VITE_API_URL:-}
api=${api%/}
rm -rf "$dir"
mkdir -p "$dir" || exit 0

# 40-ustay.sh ya reviso que la direccion sea valida
[ -n "$api" ] || exit 0

dns=$(awk '$1 == "nameserver" { print ($2 ~ /:/) ? "[" $2 "]" : $2 }' "${RESOLV_CONF:-/etc/resolv.conf}" | tr '\n' ' ')
[ -n "$dns" ] || exit 0

cat > "$dir/robots.conf" <<'CONF'
# los archivos (llevan extension) se entregan siempre tal cual
map $uri $viveaca_pagina {
  default 1;
  "~\.[A-Za-z0-9]+$" 0;
}
map "$viveaca_pagina:$http_user_agent" $viveaca_tarjeta {
  default 0;
  "~*^1:.*(whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|linkedinbot|slackbot|discordbot|pinterest|skypeuripreview|embedly)" 1;
}
CONF

cat > "$dir/pagina.conf" <<'CONF'
error_page 418 = @tarjeta;
# si la API falla, @tarjeta vuelve a desviar hacia la aplicacion
recursive_error_pages on;
if ($viveaca_tarjeta) { return 418; }
CONF

cat > "$dir/tarjetas.conf" <<CONF
location @tarjeta {
  # con la direccion en una variable, nginx arranca aunque la API todavia no responda
  resolver ${dns}valid=60s;
  set \$viveaca_api "$api";
  proxy_pass \$viveaca_api/compartir\$request_uri;
  proxy_ssl_server_name on;
  proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
  proxy_connect_timeout 3s;
  proxy_read_timeout 5s;
  proxy_intercept_errors on;
  recursive_error_pages on;
  error_page 400 403 404 429 500 502 503 504 = @aplicacion;
}
location @aplicacion {
  try_files /index.html =404;
}
CONF

if ! ${NGINX:-nginx} -t >/dev/null 2>&1; then
  echo 'La vista previa de los enlaces no se activo: nginx no acepto su configuracion' >&2
  rm -f "$dir"/*.conf
fi
exit 0
