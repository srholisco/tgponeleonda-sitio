#!/usr/bin/env bash
# Corre todas las pruebas de TGPECES contra el HTML del repo (o contra GAME_HTML=/ruta/al.html).
# Requiere Node y el paquete playwright con Chromium (npm i playwright && npx playwright install chromium).
cd "$(dirname "$0")"
for f in [0-9]*.js; do
  echo "=== $f"
  timeout 300 node "$f" 2>&1 | grep -v '^\[agent-proxy\]' | tail -4 | cut -c1-300
done
