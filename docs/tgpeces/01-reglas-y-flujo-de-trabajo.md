# TGPECES · reglas del dueño y flujo de trabajo

Este archivo recoge **cómo quiere trabajar el dueño del proyecto** y **cómo se modifica y publica el juego**. Leelo antes de tocar nada.

## 1. Reglas fijas del dueño (se repiten en casi todos sus pedidos)

1. **"Avoid unrelated changes."** Casi cada pedido termina con eso. Se cambia solo lo pedido. Nada de "mejoras" colaterales, refactors ni retoques visuales que no se hayan pedido.
2. **El tiempo solo pasa mientras el juego está corriendo.** Abrir el juego no debe avanzar el tiempo del juego: ni el taller, ni los huevos, ni las recompensas, ni la edad, ni las necesidades. Al abrir se "calienta" el mundo (ver `warm()`): se simulan unos minutos para repartir a los peces en sus actividades y habitaciones, pero después se **restauran** los contadores (necesidades, edad, afinidades, taller, tgpesos, etc.). Cualquier sistema nuevo que tenga temporizadores tiene que respetar `WRM` (bandera "estoy calentando") y no avanzar durante `warm()`.
3. **No borrar diálogos.** Si hace falta, se crean. Los diálogos temáticos se desbloquean al conocer el concepto (sistema de conocimiento `kn`, ver el documento de referencia).
4. **Todo el texto del juego va sin tildes ni eñes** (el juego usa la fuente Press Start 2P y siempre escribió "Elige", "habitacion", "Cafeteria"…). Excepción pedida por el dueño: el nombre de la red social, **MÁS ALLÁ DEL VIDRIO**, lleva tildes. En el texto que le escribimos al dueño (chat, notas) sí van las tildes y el español rioplatense.
5. **Respuestas del asistente al dueño:** en español, concisas, con una frase corta al empezar a trabajar ("voy a hacer X"), y al final qué se hizo y qué se probó/no se probó (honestidad: decir qué no se pudo comprobar). Al hablar del artefacto se dice "creé/actualicé el artefacto", **nunca "publiqué"** (suena a compartido con otros).
6. Probar antes de subir. Nunca subir con errores de sintaxis ni con regresiones.

## 2. Qué es el proyecto (en una línea)

TGPECES (TGP LABEL™) es un simulador de acuario 8 bit **en un solo archivo HTML** (canvas + JS sin librerías, fuente Press Start 2P de Google Fonts). Vive en tres lugares que **deben quedar siempre iguales**:

| Lugar | Qué es | Dirección |
|---|---|---|
| Repo (fuente de verdad) | `public/juegos/tgpeces.html` en `srholisco/tgponeleonda-sitio` | https://github.com/srholisco/tgponeleonda-sitio |
| Neocities | se sube solo desde el repo en cada push a `main` (GitHub Actions) | https://tgponeleonda.neocities.org (juego en `juegos/tgpeces.html`) |
| Artefacto de Claude | copia para jugar/compartir dentro de claude.ai | https://claude.ai/artifact/RkqnMVmWTY3YMaPSfvCu9z (título "TGPECES"; el link `claude.ai/code/artifact/c87a5f76-369f-4cda-838d-fef285357f61` es el mismo artefacto) |

## 3. Cómo se actualiza el juego (los tres lugares, siempre juntos)

Cada vez que se cambie el juego:

1. **Editar** `public/juegos/tgpeces.html` (copia de trabajo). El deploy agrega por su cuenta el código de cuentas del sitio a la copia que sube, así que **el archivo del repo se mantiene limpio**: no pegarle nada de `tgp-juego.js`/`tgp-cuentas.js`.
2. **Probar** (sección 4): chequeo de sintaxis + pruebas automáticas en `tests/tgpeces/`.
3. **Artefacto:** actualizar con la herramienta `Artifact` (publish) pasando `url: https://claude.ai/artifact/RkqnMVmWTY3YMaPSfvCu9z`, `file_path` = el HTML del repo y `capabilities: {"downloads": true}` (más un `label` corto, ej. "v43 …"). Detalle importante: la herramienta **rechaza publicar sobre un artefacto que la conversación todavía no leyó**: en una sesión nueva, primero `Artifact` con `action: "read"` sobre esa URL y recién después publicar. Para cambios chicos se puede usar `edits` (pares old_str/new_str).
4. **Repo + Neocities:** `git add public/juegos/tgpeces.html` (y docs si cambiaron), commit descriptivo, `git push` a `main`. El workflow "Deploy a Neocities" corre solo (~30 s). Comprobar con `gh run list --repo srholisco/tgponeleonda-sitio --limit 3` que termine en `success`.
5. **Verificar**: que el artefacto y el repo tengan el mismo HTML (comparar tamaño o hash), y avisar al dueño qué cambió. Si el entorno no puede abrir Neocities (suele pasar: la red de la sesión lo bloquea), decirlo; no afirmar que "se ve bien en Neocities" sin haberlo visto.
6. Mantener al día `docs/tgpeces/` cuando cambie algo del diseño (ver `00-LEEME.md`) y anotar la versión nueva en `02-historia.md`.

Orden recomendado: probar → artefacto → push. Si falla algo después de actualizar el artefacto, corregir y volver a publicar las dos cosas.

## 4. Cómo se prueba

- **Sintaxis:** extraer el `<script>` más grande del HTML y correr `node --check` sobre él. (`tests/tgpeces/extract.js` ya hace la extracción.)
- **Pruebas automáticas:** `tests/tgpeces/` (ver su `README.md`). Se corren con Node + Playwright/Chromium contra el HTML del repo. Imprimen resultados para mirar (no son aserciones estrictas); el README lista los resultados esperados.
- **Humo manual rápido:** abrir el HTML en el navegador, comprar el primer pez (500$), abrir Ajustes, abrir una habitación.
- Es normal ver un error de red de `fonts.googleapis.com` en entornos sin internet: no afecta.
- Los tests acceden a las variables globales del juego (`fish`, `RM`, `tgp`, `NET`, `LAB`…) con `page.evaluate`, porque el script no está en un módulo.

## 5. Método de edición que se usó siempre (para no romper el archivo)

El HTML tiene líneas de más de 3000 caracteres, así que **no se edita a mano**: se hace con un script Python de parcheo que reemplaza cadenas exactas y **verifica que cada cadena aparezca exactamente N veces** (`assert s.count(a)==n`). Si el conteo no es el esperado, el parche se cancela. Después se extrae el script y se corre `node --check`. (Con la herramienta Edit también sirve mientras `old_string` sea único.) Nunca reconstruir el archivo a partir de una lectura truncada.

## 6. Checklist: cómo se agrega una habitación nueva (lo que se tocó para Laboratorio y Ciber)

Cada habitación es un **tipo** (`t`) y puede haber varias instancias en `RM=[{id,t,gx,gy}]`. Tipos actuales: `-1` cafetería, `0` acuario, `1` biblioteca, `2` centro comercial, `3` arcade, `4` colchonería, `5` casino, `6` cine, `7` laboratorio, `8` ciber. Para sumar el tipo N hay que tocar, en este orden (buscar `U9`/`labTick`/`cybTick` para ver ejemplos):

1. Variable de existencia (`U9` para el tipo 7, `U10` para el tipo 8; es decir `U(N+2)`) en el `let` del principio; en `syncU()` se asigna `U9=h(7);U10=h(8)` (`h(tipo)` dice si hay alguna instancia de ese tipo); se guarda en el arreglo `ul` del guardado (`U9?1:0,U10?1:0` en las posiciones 8 y 9, o sea posición = tipo+1) y se lee al cargar (`d.ul[8]`, `d.ul[9]`).
2. Estado por instancia (si lo hay): `newBag()`, `bagSave()`, `ctxSet()` y, si se guarda, su serializador (ej. `labSave()`) y la restauración tardía antes de `warm()`.
3. `tick(dt)`: llamar al `xxxTick(dt)` de la habitación si `RI(CTX).t==N`. Todo `xxxTick` debe empezar con `if(WRM)return;`.
4. IA de los peces: destino aleatorio `f.dest=N` (condición con `UN`), rama `else if(f.rm==N){…}` (merodear / irse cuando `f.mt<=0`), sobreescritura de posición si usan una máquina/asiento (`fo=false; f.tx/f.ty=…`), validez del viaje (`f.trip==N&&f.rm!=N&&!UN`), tiempo de estadía `f.mt` al llegar.
5. Si hay trabajos en la sala: `f.job` y el mapeo job→habitación (`f.job=='scan'?7:…`).
6. Dibujo: paleta (`const B=room==N?…`), llamada a `xxxDraw()` en `dr()`, paleta en `phC()` (retratos), `roomPrev()` (ícono de la tienda/mapa/reorganizar), título de la habitación (arreglo `['…','CINE','LABORATORIO','CIBER'][room+1]`).
7. Constantes: `RNm`, `RFn`, `RCo`, `RP` (precio; se vende a 1/3), lista `buyRooms`.
8. Conocimiento: `KRM[N]=['concepto']`, regex en `KTG` para etiquetar diálogos, opinión del concepto en `TPN`/opiniones (`rop`/`opFix`), pensamientos en `thk`, `deep`, `capt`.
9. Entrada: hook en `cv.onpointerdown` (`if(room==N&&xxxClick(p))return;`).
10. Estado: texto de estado del pez (`En la red`, `Escaneandose`…).
11. Pruebas nuevas en `tests/tgpeces/` y entrada en `02-historia.md`.

## 7. Cosas conocidas / ojo

- Hay dos `function dlg` declaradas; gana la última (`dlg(v0)`). La primera es código muerto: no tocar sin necesidad.
- El nombre `LB` es la paleta de la biblioteca; el estado de laboratorio por instancia se llama `LBG` (se renombró para evitar el choque). `labOf(id)` devuelve el estado de la instancia `id`.
- Dentro de `up()/tick()` el contexto de instancia es `CTX`; en dibujo/clics la sala visible es `ri` (y su tipo `room`). Por eso el código de dibujo/menú usa `labOf(ri)` y el de simulación usa `LBG`/`CTX`.
- Las pruebas de partida completa (`04-…`) tienen una comparación frágil (`tx` = posición del primer juguete, que se mueve solo); puede dar `false` sin que haya error.
- Los peces de partidas viejas se consideran que "conocen todo" (`kn.leg`), por eso no se les filtra la conversación.
- Las posiciones de los peces al abrir el juego **no se guardan**: se vuelven a simular con `warm()`.
- Los juguetes: las posiciones solo van en el archivo de partida completa (`extra`), no en el guardado automático.
