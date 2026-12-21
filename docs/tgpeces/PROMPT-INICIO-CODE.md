# Prompt para la primera sesión de Claude Code

Pegá esto al empezar:

> Vamos a seguir desarrollando TGPECES (juego en `public/juegos/tgpeces.html` de este repo). Antes de tocar nada leé `docs/tgpeces/00-LEEME.md` y `docs/tgpeces/01-reglas-y-flujo-de-trabajo.md`; consultá `docs/tgpeces/referencia/` cuando necesites detalle de una zona del código. Respondeme en español rioplatense, conciso. Cambiá solo lo que te pido. Cuando termines un cambio: probalo (`tests/tgpeces/run-all.sh` + `node .github/scripts/revisar.js public`), actualizá el artefacto de Claude (`https://claude.ai/artifact/RkqnMVmWTY3YMaPSfvCu9z`, leyéndolo primero con Artifact read y publicando con el mismo `url`, `capabilities {downloads:true}`), subí a `main` y comprobá el deploy a Neocities con `gh run list`. Decime qué probaste y qué no. Los bugs listados en `docs/tgpeces/04-dudas-rarezas-y-bugs.md` no los arregles salvo que te lo pida.
