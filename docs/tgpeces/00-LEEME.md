# TGPECES · paquete de transición a Claude Code

Este paquete lo dejó armado la conversación de claude.ai (diciembre 2026, juego en **v42**) para continuar el desarrollo en Claude Code sin perder nada.

## Qué hay y en qué orden leerlo

| Archivo | Para qué |
|---|---|
| `00-LEEME.md` | este índice + visión general del juego |
| `01-reglas-y-flujo-de-trabajo.md` | **leer primero**: reglas del dueño, los 3 lugares donde vive el juego, cómo actualizar y probar, checklist para sumar una sala, trampas conocidas |
| `02-historia.md` | cómo se llegó hasta v42, qué se decidió y por qué |
| `03-pendiente-amigos-y-visitas.md` | la función "amigos / VISITAR ACUARIO" (cancelada, no construida): spec completa y fases acordadas |
| `04-dudas-rarezas-y-bugs.md` | bugs y rarezas detectados al documentar (NO corregidos: el dueño pidió no tocar nada sin pedirlo) |
| `PROMPT-INICIO-CODE.md` | texto para pegar en la primera sesión de Code |
| `referencia/R1…R6` | descripción exhaustiva del código, por zonas (ver abajo) |
| `../../tests/tgpeces/` | pruebas automáticas (ver su README) |
| `../../public/juegos/tgpeces.html` | el juego (v42), fuente de verdad |

## Cómo navegar la referencia (R1–R6)

**Los números de línea de R1–R6 son líneas del SCRIPT** (el `<script>` principal empieza en la línea 128 del HTML). Línea del HTML = línea del script + 127. Las líneas son larguísimas (el script pesa ~270 KB en ~1260 líneas): para buscar usar `grep -o` con contexto, no `sed -n`.

- **R1** (script 1–200 + cabecera HTML): modelo del pez, interfaz, creador, IA, sistema de pensamientos.
- **R2** (201–420): chat, juegos de mesa, huevos, necesidades, cafetería, centro comercial, biblioteca, volcado de diálogos.
- **R3** (421–669): minijuegos (Hooked Up, Pez-Race, Batalla Naval, Blackjack), arcade, casino, dormir, árboles genealógicos, creador, botones.
- **R4** (670–836): habitaciones, mapa, reorganizar, sonidos, formato de partida completa, laboratorio.
- **R5** (837–1010): ciber y red social, menús de compra, tgpesos, taller, juguetes, mundos por habitación.
- **R6** (1011–1262): tablas de diálogos, juguetes, taller, Pong, anguila, cine, persistencia, calentamiento (`warm`).

Cobertura comprobada con una auditoría automática: 367 funciones, todas documentadas; de ~221 variables globales y 191 ids del DOM solo faltaban `wsI` (intervalo que refresca el menú del taller, `wsOpen/wsClose`) y `r0..r3` (los 4 botones de respuesta del minijuego de preguntas/cuentas, `#rb`/`#rq`; `r1`,`r2` son opciones como `r0`). Las 7 claves de `localStorage` están documentadas.

## Visión general del juego

Simulador de acuario 8 bit en un solo HTML (canvas + JS, sin librerías; fuente Press Start 2P). Todo el texto va sin tildes ni eñes (excepción: **MÁS ALLÁ DEL VIDRIO**).

**Mundo.** Una cuadrícula de habitaciones (`RM`) comprables y vendibles (se vende por RP/3). Tipos: -1 cafetería, 0 acuario, 1 biblioteca, 2 centro comercial, 3 arcade, 4 colchonería, 5 casino, 6 cine, 7 laboratorio, 8 ciber. Precios `RP={0:1000,1:1200,-1:1500,2:2000,3:2000,4:1500,5:3000,6:5000,7:8000,8:6000}`. Cada habitación tiene su propio mundo simulado (`worlds/tick/BAG/CTX`) aunque no se la mire; `ri` es la que se ve.

**Peces.** Cada pez tiene genes/aspecto del creador, edad, necesidades (hambre, sueño, diversión…), personalidad, memoria de conocimiento (`kn`), pareja, hijos (árbol genealógico), pensamientos y charla. Se reproducen (huevos), duermen, juegan entre sí (juegos de mesa y minijuegos) y opinan.

**Economía.** Moneda: tgpesos (`tgp`). Primer pez 500$. Se gana jugando/trabajando (taller, juguetes, casino, arcade, recompensas). Se gasta en peces, salas, comida, escáner (2000$, 120 s), incubadora (4000$, 80 s), etc. Código secreto `aguantetgp` (+2000, ilimitado) existe en el HTML público.

**Conocimiento ↔ diálogo.** Los peces aprenden conceptos (`TPN`, ~29 temas: música, juegos, laboratorio, ciber…) al vivir cosas (`learnTick`); los diálogos temáticos solo aparecen si el pez conoce el concepto; los que no lo conocen dicen deseos o "Dicen que…". Nunca se borran diálogos: se crean.

**Tiempo.** Solo corre con el juego abierto y activo. Al cargar, `warm()` simula 720 pasos de 0,25 s y restaura necesidades/edad/taller sin avanzar relojes (bandera `WRM`). Las físicas se limitan a 60 pasos/s.

**Guardado.** `localStorage`: `acuario8` (partida), `acuario8c` (colores recientes), `acuario8v` (volumen y música), `acuario8t` (tema), `acuario8w` (tgp, taller, juguetes fabricados), `acuario8x` (posiciones temporales), `acuario8n` (posts de la red social). Hay exportar/importar partida completa (formato en R4).

**Laboratorio.** Escáner (marca peces `kn.escaneado`) e incubadora (crea huevos); desbloqueos `LAB={sh,pt,sz,co}` para el creador; estado por habitación `LBG`, procesos continúan entre recargas.

**Ciber.** 10 PCs; peces se sientan (`pc`), navegan y publican en la red social **MÁS ALLÁ DEL VIDRIO** (posts con imagen pixel 96×64, likes ~.28, comentarios ~.15, 5 estilos de voz por `id%5`); el jugador puede comentar y dar like; persiste en `acuario8n`.

**Música.** Procedural y configurable: tempo (BPM) con luz parpadeante, densidad de melodía, escala (nota base + menor/mayor), botón PRESET por variable; en `acuario8v`.

## Reglas de oro para quien continúe
1. Cambiar solo lo pedido. 2. Probar (`tests/tgpeces/run-all.sh`) antes de publicar. 3. Actualizar los 3 lugares (repo, Neocities por deploy, artefacto). 4. Decir con honestidad qué se probó y qué no. 5. El repo es público: nada de claves ni datos personales.
