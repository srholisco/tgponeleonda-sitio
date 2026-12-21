# TGPECES — Parte 1: `game.js` líneas 1–200 + `head.html` (DOM, CSS, temas)

> Fuente: `/tmp/claude-0/s/846271878705/scratchpad/doc/game.js` (1262 líneas) y `head.html` (128 líneas). Solo lectura.
> Los números de línea son los de `game.js` (salvo que diga `head.html:N`). Las líneas muy largas (23, 27, 48, 52, 59, 182…) tienen mucho dentro: el número remite a la línea física.
> Todo el texto del juego está **sin tildes ni ñ** (ej. "Se desbloqueo", "pequeno", "sueno"), salvo "MÁS ALLÁ DEL VIDRIO" (con tilde, líneas 180, 217, 352, 840, 891, 902, 931, 1260) y unos pocos textos de UI en `head.html` ("Ángel", "Patrón", "QUITAR ÚLTIMO PEZ", "Más amigo de"…). La tilde de MÁS ALLÁ DEL VIDRIO ya está puesta en todas las apariciones de título; la frase "Y si hay peces mas alla del vidrio?" (182) es otra frase, en minúscula y sin tilde a propósito.
> El código usa un estilo minificado a mano: variables globales de 1–3 letras. Léase junto al glosario del §2.

---

## 0. Mapa rápido de lo que hay en las líneas 1–200

| Líneas | Qué contiene |
|---|---|
| 2–5 | Canvas `#c`, contexto `x`, `SAND=40`, tamaño `W,H`, `D` (devicePixelRatio ≤3), `rs()` |
| 6–10 | `SH`: las 6 formas de pez (matrices de texto) |
| 11–14 | `TP`: 4 plantillas de pez (Payaso, Azulito, Globo, Neón) |
| 15–22 | `spr(s)`: genera el sprite (canvas) de un pez desde `{sh,pt,sz,b,f,p}` |
| 23 | **Estado global** (todas las variables `let`) |
| 24 | `BG`: 4 fondos del acuario principal |
| 25–26 | `cans` (2 latas de comida), `peb` (26 piedritas), `bub` (9 burbujas) |
| 27 | **`mk()`**: crea un pez (modelo de datos completo) |
| 28 | **`save()`**: guardado principal en `localStorage['acuario8']` |
| 29 | **Carga** inicial (IIFE de try/catch) |
| 31 | Sincroniza clases `.on` de `#bn`/`#bd` |
| 32–64 | **`up(dt)`**: update por frame (latas, comida, juguetes, afinidad, **IA de movimiento de cada pez**, comer) |
| 65 | `CAN`/`CC`: sprite de la lata |
| 66–94 | **`dr()`**: render por frame (fondo, decoración, peces, globos de texto, corazones, latas) |
| 95–97 | Bucle `fr(n)` con `requestAnimationFrame` |
| 98–111 | Entrada de puntero del canvas (`onpointerdown/move/up`) |
| 112–118 | Handlers de `#bf #bd #bc #kx #kn #ks #bn` y `setInterval(save,20000)` |
| 119–161 | **Audio**: AudioContext, SFX, motor musical (5 géneros), panel de configuración musical `mcf()` |
| 162–166 | `deco()` decoraciones (3 tipos) |
| 167–169 | `TG` juguetes base (6) y `toys`, `toysDraw()` |
| 170–174 | `brk`, `setMate`, `autoPair`, `rd` (baile), `ak`/`af` (afinidad) |
| 175 | `TH`: frases de cada juguete |
| 176–182 | **`thk(f)`**: pensamientos "Está pensando" (usa `deep(f)` de la línea 379) |
| 183–185 | **`card(f)`**: abre la carta (ficha) del pez |
| 186–188 | `TN`, `rt()`, `fav(f)` |
| 189 | `bubble()`: dibuja el globo de diálogo |
| 190–200 (sigue hasta 223) | **`rp(f,s)`**: respuestas de los peces al chat del humano |

Funciones llamadas pero definidas fuera de 1–200 (otros agentes las documentan): `ctxSet`(954), `opFix`(1231), `rop`(287), `ser`(378), `FAL`(951), `savew`(1243), `labSave`(801), `knows`(292), `learnTick`(294), `deep`(379), `pk2`(239), `opn`(299), `TPN`(283), `hatG`(377), `HTG`(369), `WM`(671), `frameWall`(680), `nbr`(673), `RI`(672), `dorI`(677), `hopF`(676), `goTrip`(304), `pickAu`(303), `cafeJoin`(326), `cafeT`(325), `cfAny`(956), `mallPick`(386), `arcPick`(437), `vendGo`(599), `cinPick`(1148), `atBed`(447), `bedPos`(446), `yl`(323), `bars`(282), `shp`(280), `fg`(289), `worlds`(969), `netTick`(912), `syncU`(674), `labOf`(799), `labClick`(824), `cybClick`(860), `labDraw`(809), `cybDraw`(850), `labFront`(816), `cybPc`(848), `mOk`(434), `chal`(441), `spec`(272), `gOn`(959), `padOn`(563), `bjOpen`(588), `wsOpen`(1069), `WSX/WSY`(1049), `pickToy`(302), `SEAT2`(372), `cvXY`(1146), `cnSeat`(1144), `vendXY`(598), `labPos`(800), `pad`(266), `dg2`(268), `ball`(603), `arw5`(442), `eggDraw`(269), `zzDraw`(270), `mzDraw`(744), `mgSnd`(699), `TH2`(374), `HN`(368), `NT`(982), `NMT`(983), `wsSay`(1079), `FMS/FM`(1131/1140), `needs2`(451), `slp`(449), `sat`(244), `layEgg`(245), `hatch`(246), `mix`(243), `dlg2`(312), `cline`(338), `capt`(356), `misc`(352).

---

## 1. `head.html`: estructura del DOM, CSS y temas

### 1.1 Cabecera
- `<html lang="es">`, `<meta viewport width=device-width,initial-scale=1,viewport-fit=cover>`, `<title>TGPECES</title>`.
- Fuente: Google Fonts **Press Start 2P** (con `preconnect`). Todo el texto del canvas usa `8px "Press Start 2P",monospace` (línea 80) y `7px` en el arcade (440).
- `html,body{height:100%;overflow:hidden;touch-action:none;font-family:"Press Start 2P",monospace;background:var(--ink);color:var(--paper)}`. El `body` es `display:flex;flex-direction:column`.
- `:root` define también `color-scheme:dark`, `box-sizing:border-box` y `padding-top/bottom: env(safe-area-inset-*)`.

### 1.2 Variables CSS (temas de interfaz)
| Variable | Por defecto | Etiqueta en Ajustes (`TV`, línea 645) |
|---|---|---|
| `--ink` | `#081530` | Fondo |
| `--sea` | `#1d3f7a` | Botones |
| `--paper` | `#f4f0dc` | Texto |
| `--gold` | `#ffd35a` | Acento |
| `--coral` | `#ff5d4d` | Activo (botón `.b.on`) |
- `thm()` (646) aplica `document.documentElement.style.setProperty(k, tcx[k]||default)`. `thu()` (647) genera 5 `<input type=color>` en `#th`. Se guardan en `localStorage['acuario8t']` (objeto `{ '--ink':'#...', ...}`), `#thr` (RESTABLECER, 648) borra la clave y restaura.
- Colores fijos que **no** son temables (hardcodeados en CSS): `#0c2147` (inputs/cajas), `#9fc3ff` (labels azul claro), `#cfe0ff`, `#17346b`, fondos modales `rgba(4,10,28,.94)`/`.85`/`.82`/`.72`.

### 1.3 Layout principal (de arriba a abajo)
1. `#tt` — título "TGPECES" (11px, dorado, letter-spacing 2px).
2. `#w` (flex:1, relative) con:
   - `<canvas id="c">` (absolute, `image-rendering:pixelated`).
   - `#ti` — botón "Vista de mesa" (40×40, abajo-izq, opacidad .55) con mini-canvas `#tic` 16×16. Handler `setMZ(!MZ)` (722).
   - `#tg` — contador de TGPESOS (abajo, left:52px): `<canvas id="tgc" 16×16 (22px)>` + `<span id="tgn">0</span>`. `pointer-events:none`.
   - `#lgp` — panel del REGISTRO (log), absolute abajo, max-height 55%, oculto por defecto.
3. `#cb` — barra de chat: `<input id="tx" maxlength=60 placeholder="Habla con los peces...">`, botón `#lg` REGISTRO (650), botón `#sd` ENVIAR (`send`, 224/632; Enter también envía).
4. `#bar` — grilla de **4 columnas × 3 filas** (12 botones):
   | Fila | Botones (id → texto) |
   |---|---|
   | 1 | `#bf` COMIDA · `#bd` DEDO · `#bn` NOMBRES (arranca con `.on`) · `#bm` + PEZ |
   | 2 | `#bp` FIESTA · `#bs` AJUSTES · `#bc` CARTAS · `#bv` COFRE |
   | 3 | `#br` RANKING · `#bj` JUGUETES · `#bph` FOTOS · `#bls` PECES |
5. `#tbar` (3 col; solo en vista MESA): `#vb1` COMPRAR PEZ · `#vb2` HABITACIONES · `#vb3` REORGANIZAR. `#rbar` (2 col; en modo reorganizar): `#vq1` CONFIRMAR · `#vq2` DESHACER. Ambas `display:none` por defecto.

Estilo de botones `.b`: borde 3px `--paper`, fondo `--sea`, sombra `0 4px 0 #000`, `:active` baja 3px. `.b.on` → fondo `--coral`, texto blanco. `.nd` = "no debounce/no sonido" (los botones con clase `nd` quedan excluidos del handler global de click, línea 669: `.b:not(.nd)`).

### 1.4 Modales y overlays (todos `position:fixed; inset:0`)
Los modales de pantalla completa `#m,#mv,#mi,#mr,#mf,#ml,#mh,#mx,#mt,#mj,#mk,#mq` comparten CSS: fondo `rgba(4,10,28,.94)`, `display:none`, `overflow:auto`, `touch-action:pan-y`, padding `calc(14px + safe-area-top) 14px 24px`, `h2` 13px dorado.

| id | Contenido | Botones/ids internos | Handlers (línea) |
|---|---|---|---|
| `#m` | Contenedor **doble**: `#mc` (creador "Nuevo pez") y `#ms` (Ajustes). Se alterna con `style.display` (`#bs` oculta `#mc`, muestra `#ms`, 625) | Creador: `#pv` canvas 160×100, `#tp` plantillas, `#nm` nombre (maxlength 12), `#cl` selector de capa de color (Cuerpo/Aletas/Patrón), `#pal` paleta, `#cx` input color oculto, `#og` opciones (forma/patrón/tamaño), `#dd` 🎲 DADO, `#ad` AGREGAR, `#cn` CERRAR, `#rm` QUITAR ÚLTIMO PEZ. Ajustes: `#vm` música (0–100), `#vs` efectos (0–100), `#gn` género, `#mcf` tempo/tono/melodía, `#bg` fondo, `#dc` decoración, `#ex` DESCARGAR peces / `#ld` CARGAR (+ `#fi` file oculto), `#ea` GUARDAR PARTIDA / `#la` CARGAR PARTIDA (+ `#fa`), `#th` colores de interfaz + `#thr`, `#cs` CERRAR, créditos, `#sk` SECRETITOS | 620–630, 636–639, 648, 794 |
| `#mv` | **Cofre**: `#sq2` buscador, `#cl2` lista, `#zc` CERRAR | `cofre()` (225), 633 |
| `#mi` | **Cargar peces** (importar): `#il` lista, `#is` SUMAR ELEGIDOS, `#ic` CERRAR | 638 |
| `#mx` | **Desafiar** (`#xt` título, `#xl` lista de peces, `#xc` CERRAR) | `chal()` 441; 657 |
| `#mt` | **Árboles familiares** (`#tl`, `#tc` VOLVER) | 664 |
| `#tv` | **Vista MESA** (z-index 8, flex columna): botones `#tz1` (−) `#tz2` (+) `#tz0` AJUSTAR, texto `#tvt`, `#tvx` CERRAR, canvas `#tvc` | 663 |
| `#mh` | **Sombreros** (`#hl`, `#hc2` CERRAR) | `hats()` 384, 654 |
| `#qa` | Confirmación SI/NO (z-index 9): `#qk`, `#qt` texto, `#qy` SI, `#qn` NO | `ask(msg,fn)` 383, 655 |
| `#mj` | **Juguetes**: `#jg` GUARDAR TODOS, `#jl` LIBERAR TODOS, `#jlst`, `#jx` CERRAR | 1045–1047 |
| `#mk` | **Taller**: `#zt`, barra `#zbw/#zbf`, `#zpc #zwk #zpw #zrc`, `#zpz` PAUSAR, `#zcl` CERRAR | 1070 |
| `#mq` | **Secretitos**: input `#qi` (maxlength 24), `#qm` mensaje (rojo), `#qs` INTRODUCIR, `#qv` VOLVER | 1240–1241 |
| `#mf` | **Fotos** (`#fl`, `#fc`) | 651 |
| `#ml` | **Peces** (lista): `#bt` ARBOLES, `#sq1` buscador, `#ll`, `#lc` CERRAR | 652, 664 |
| `#mr` | **Ranking** (título inicial "Ranking 4 en línea"): pestañas `#rt1` 4 EN LINEA · `#rt2` TA TE TI · `#rt3` HOOKED UP · `#rt4` PEZ-RACE · `#rt5` NAVAL · `#rt6` BLACKJACK · `#rt7` PONG · `#rt8` ANGUILA; texto "J = jugadas, G = ganadas"; `#rl` lista; `#rc` CERRAR | `rank()` 273; 640, 644 (`rt1`,`rt2` solo en 644; el resto de pestañas se re-ata dentro de `rank()` o más abajo) |
| `#gv` | **Overlay de juego** (`#gk` caja, max-width 320px): `#gc` canvas 252×216, textos `#gs #g1 #g2`, botones táctiles: `#ha` ATACAR, `#hd` DEFENDER, `#rb` bloque de pregunta (`#rq`, `#r0..#r3`) para PEZ-RACE, `#pgb` (`#pgl` `<`, `#pgr` `>`) para PONG, `#anb` cruceta (`#anu #anl #and #anr`) para ANGUILA, `#bnb` (`#bn1` ALEATORIO, `#bn2` CONFIRMAR) para BATALLA NAVAL, `#jb` (`#jh` PEDIR, `#js` PLANTARSE) y `#jj` SENTARSE para BLACKJACK, `#gr` REVANCHA, `#gx` CERRAR | 642–643, 653, 657, 665–666 |
| `#kd` | **Carta del pez** (flex centrado, fondo `.82`): caja `#kk` (grid 2 col, max-width 350px) | ver §1.5 |
| `#mp` | Panel de **habitaciones/mapa** (z-index 7) con `.gr` grilla 2 col y `.cd` tarjetas (`.cd.on` borde dorado), `.rw` filas | 1038 (`#vb1/#vb2`) |
| `#cf` | Diálogo genérico (z-index 9, flex centrado, fondo `.72`) con `.bx`, `h2`, `p`, `.r`; se arma dinámicamente con `dlg({lines,btns})` (ej. 792) | — |

### 1.5 La carta `#kd` / `#kk` (se rellena en `card(f)`, líneas 183–185)
Grilla 2 columnas. Elementos por orden:
1. `#kc` canvas 160×72 (preview del pez con fondo `BG[bgi].w[1..4]` en 4 bandas de 18px y arena abajo 12px; escala entera `s=floor(min(w*.7/cw, h*.7/ch))`).
2. `#kn` input del nombre (maxlength 12; `oninput` cambia `cf.name` en vivo, 115).
3. **Novio/a**: `<select id="ks">` (opción 0 "Sin pareja" + todos los demás peces de `fish`, value = id) y botón `#he` **HUEVO** (habilitado solo si el pez tiene pareja y ambos `sat()` y ninguno `eg>0`; `bars()` línea 282). `#ks.onchange` → `setMate(cf, o||null)`, `save()`, `sfx('add')`, `card(cf)` (116).
4. **Más amigo de** `#kf`: los 2 peces (de `fish`, excluyéndose) con mayor `af(f,o)`; si no hay: "Aun no tiene amigos".
5. **Hijo de** `#kh`: `f.par ? 'Hijo de '+f.par : 'Pez fundador (sin padres)'` (nótese que antepone "Hijo de" y el `<span>` ya dice "Hijo de": el texto queda "Hijo de Hijo de A y B"? No: el `<span>` título es "Hijo de" y el `<p>` pone `'Hijo de '+par` → se muestra duplicado. Ver Dudas).
6. **Estado** `#ke`: lista separada por comas (ver `bars`, 282): "Lleva <sombrero>", trabajo ("Cocinando"/"Repartiendo"/"Inventando"/"Escaneandose"/"Sirviendo"), "Comiendo"/"En la fila", "Leyendo" (rm==1 y rd>0), "En la red" (rm==8 y pc!=null), "Viendo una pelicula", "Durmiendo", "Bebido" (fv>0), "Enharinado" (fh>0), "Jugando <juego>"; si ninguna: "Normal".
7. **Necesidades (0 vacío, 100 lleno)**: 3 barras `.br`: 🍖 `#b1`/`#n1` (color `#a0692f`) = `hu`; 🌙 `#b2`/`#n2` (`#3a8dff`) = `sq`; 😄 `#b3`/`#n3` (`#4cd964`) = `fu`. Ancho % = valor; número = `Math.round`.
8. **Tiempo** `#ka`: `'Edad: '+agt(ag)+'\nTrabajo: '+agt(wk)+'\nLectura: '+agt(rt)` (`white-space:pre-line`). `agt(s)`: `<60`→"N seg"; `<3600`→"N min"; si no "H h M min" (288).
9. **Juego favorito** `#kq`: `knows(f,fg(f)) ? GNM[fg(f)] : 'Todavia no conoce juegos'`.
10. **Autor favorito** `#ku`: `fa(f)` (autor con más tiempo de lectura `ac`, solo si `rt>=20`) o "Todavia no leyo tanto".
11. **Juguete favorito** `#kj`: `fav(f)` → `TN[...]` o "Ninguno todavia".
12. **Está pensando** `#kt`: `thk(f)` (una frase al azar **al abrir/refrescar la carta**; no se actualiza por frame).
13. Botones: `#kg` JUGAR 4 EN LINEA, `#kt3` JUGAR TA TE TI (641: `hg('c4')`/`hg('ttt')`, arma `HG` partida humano-vs-pez y `spec(HG)`), `#kh2` SOMBREROS (654), `#kv` MANDAR AL COFRE (634), fila `#kl` `<` / `#kx` CERRAR / `#kr` `>` (115, 635; navegan por `fish` circularmente).
Mientras la carta está abierta, `up()` llama `bars(cf)` cada frame (259) para refrescar barras/estado.
Layout CSS especial (head.html:28): `#kk>.g:nth-child(7)` ocupa col 2 filas 1–3 (necesidades), `#kk>.g:nth-child(12)` ocupa ambas columnas, etc.

### 1.6 Otros detalles CSS
- Botones del grupo `.g .b`: `flex:none; inline-block; margin 0 6px 8px 0; padding 9px 8px`.
- `.sw` swatches de color 30×30 con borde (`.sw.on` borde dorado + outline negro); `.nw` el botón "+" para color personalizado.
- `.cx` oculta inputs (opacity 0, 1×1px) — usados por `#cx`, `#fi`, `#fa`.
- `.tri` triángulos CSS de la cruceta de ANGUILA.
- `#lgp b{color:gold}` (en el registro, el nombre del pez va en `<b>`).
- `#ti`/`#tg`: opacidad .55, z-index 2.

---

## 2. Glosario de variables globales (línea 23 y alrededores)

| Var | Valor inicial | Significado |
|---|---|---|
| `fish` | `[]` | peces vivos del contexto actual (ver `FAL()`/`WA`) |
| `food` | `[]` | pedacitos de comida `{x,y,v,vx,l[,b]}` |
| `hearts` | `[]` | corazones/estrellas flotantes `{x,y,t,r?,ri?,s?}` (`s` = estrella dorada) |
| `fm` | false | modo DEDO activo |
| `nm` | true | mostrar NOMBRES |
| `pt` | `{on:false,x,y}` | puntero (dedo) |
| `dg` | null | lata arrastrada `{c,ox,oy}` |
| `mv` | 0 | contador de movimiento del arrastre (si `<4` al soltar = toque) |
| `T` | 0 | tiempo total en segundos (suma de `dt`) |
| `party` | false | modo FIESTA |
| `pp` | 0 | 0..1 suavizado de la fiesta (`pp += ((party?1:0)-pp)*min(1,dt*1.5)`) |
| `dt2` | 0 | temporizador de "rd()" durante fiesta (cada 6 s) |
| `bgi`/`dci` | 0/0 | índice de fondo / de decoración |
| `ls` | 0 | último `T` de sfx 'eat' |
| `idc` | 0 | contador de ids de peces |
| `cm` | false | modo CARTAS (tocar pez abre carta) |
| `cf` | null | pez cuya carta está abierta |
| `AF` | `{}` | afinidades `'idMenor-idMayor' → número` |
| `td` | null | juguete arrastrado `{o,ox,oy}` |
| `cof` | `[]` | cofre (peces guardados) |
| `rq` | `[]` | cola de réplicas diferidas `{f,t,d[,act]}` |
| `chat` | null | último mensaje del humano `{t,l}` |
| `ptc` | `[]` | partículas `{x,y,vx,vy,l,r,ri}` |
| `eggs`,`zz` | `[]` | huevos / "zzz" del sueño (por contexto, `BAG`) |
| `emt` | 150 | cuenta atrás para poner huevo |
| `slt` | 20 | (declarado, sin uso visible en 1–200; ver Dudas) |
| `gmt` | 40 | cuenta atrás de partida espontánea entre peces (262: reset `60+rand*60`) |
| `dlt` | 30 | cuenta atrás de diálogo entre peces (259: reset `12+rand*10`, llama `dlg2()`) |
| `rk` | `'c4'` | pestaña de ranking actual |
| `me` | `{c4:[0,0],ttt:[0,0]}` | récord del humano vs peces `[jugadas,ganadas]` |
| `lbt` | 0 | último click de botón/cambio de sala (anti-doble toque 400 ms) |
| `room` | 0 | **tipo** de sala que se está mirando (0 acuario, 1 biblioteca, 2 centro comercial, 3 arcade, 4 colchonería, 5 casino, 6 cine, 7 laboratorio, 8 ciber, −1 cafetería) |
| `ri` | 1 | **id** de la sala mirada (puede haber varias del mismo tipo) |
| `box` | false | modo JUGUETES guardados en la caja |
| `PHT` | `[]` | fotos |
| `ML`,`MS`,`mlt` | | cosas del centro comercial (`mlt` timer de charla `5+rand*4`) |
| `hf` | null | pez de la ventana de sombreros |
| `qf` | null | callback de `ask()` |
| `U1..U10` | false | **habitaciones desbloqueadas**: U1 cafetería (t −1), U2 centro comercial (t 2), U3 arcade (t 3), U4 colchonería (t 4), U5 máquina PEZ-RACE (≥20 peces), U6 máquina BATALLA NAVAL (≥26 peces), U7 casino (t 5), U8 cine (t 6), U9 laboratorio (t 7), U10 ciber (t 8). `syncU()` (674) recalcula U1,U2,U3,U4,U7,U8,U9,U10 desde `RM` (si existe una sala de ese tipo con `gx!=null`). U5/U6 se guardan en `ul`. |
| `LBG` | `{sc:null,eg:null}` | (lab/ciber, por contexto) |
| `RM` | `[{id:1,t:0,gx:0,gy:0}]` | lista de habitaciones: `{id,t(tipo),gx,gy(coords grilla)}` |
| `rid`,`ri` | 1,1 | último id de sala usado / sala vista |
| `MZ` | false | vista MESA activa |
| `TM`,`chalT`,`GA`,`GAS`,`PDS`,`PD`,`G`,`HG`,`OV` | | partidas: `G` partida espontánea principal, `GAS` array de más partidas simultáneas (arcade), `HG` humano vs pez, `OV` partida en overlay del humano, `PDS` pares de peces en cola de juego `pd` |
| `ann` | null | cartel central `{t,l}` |
| `gmtA`,`alt` | 30, 7 | timers: partida arcade (reset `10+rand*10`, `startA()`), charla arcade/casino/cine (reset `6+rand*5`) |
| `CTX`,`BAG`,`WA`,`WF`,`SG`,`UIOV` | línea 950 | **contexto de habitación**: `ctxSet(id)` (954) guarda/restaura en `BAG[CTX]` las variables por-sala (`CF,BJ,MS,GAS,eggs,zz,alt,mlt,emt,dlt,gmt,gmtA,LBG`). `WA` = peces de un "mundo" alterno (`FAL()=WA||fish`). |
| `SAVEOFF` | false (línea 2) | si es true no se guarda nada (usado al cargar partida completa / mundos) |
| `LABD`,`LAB`,`LABM`,`LIC` | | laboratorio: datos guardados, desbloqueos del creador, modo creador desde lab, costo `LIC=4000` TGPESOS (797) |
| `tgp` | 1000 (500 si no existe `acuario8`/`acuario8w`) | TGPESOS (moneda) — línea 979 |

---

## 3. Canvas, tamaño y bucle principal

- `SAND=40`: alto (px lógicos) de la franja de arena inferior. El área nadable es `y ∈ [WM+h/2, H-SAND-h/2+8]`, `x ∈ [WM+w/2, W-WM-w/2]` (58) con `WM=10` (borde de la sala, 671).
- `W,H` = tamaño CSS del `#w`; `rs()` (4) fija `cv.width=W*D`, `cv.height=H*D`, con `D=min(devicePixelRatio,3)`. `dr()` empieza con `x.setTransform(D,0,0,D,0,0)` (67), así todo se dibuja en px lógicos.
- `fr(n)` (96): `dt=min(.05,(n-last)/1000)` → máximo 50 ms por frame; `T+=dt; up(dt); mgSnd(); dr(); requestAnimationFrame(fr)`.
- Cada sala es un "contexto": `ctxSet(f.ri)` al inicio de cada pez en `up()` (45) y `ctxSet(ri)` en `dr()` (68); mientras se procesa un pez, `CTX` = su sala (variables por-sala apuntan al `BAG` de esa sala).

---

## 4. Modelo de datos del PEZ

### 4.1 `mk(s, name, o={})` (línea 27) — constructor
Parámetros:
- `s` = especificación visual `{sh,pt,sz,b,f,p}` (ver §5), `name` = nombre.
- `o` (todas opcionales; es el formato guardado/importado `ser`): `i` id, `m` id de pareja, `v` velocidad, `t` tiempo con juguetes, `p` texto de padres, `pi`/`pa` ids de los padres (array), `g`..`g8` `[jugadas, ganadas]` por juego, `h` `[hu,sq,fu]`, `a` `[ag,rt,ac,gf,op,wk,hats,hat]`, `kn` conocimiento.

Propiedades (todas):

| Prop | Inicial | Significado / rango / quién lo usa |
|---|---|---|
| `s` | spec | `{sh:0-5, pt:0-9, sz:2|3|4, b,f,p:'#rrggbb'}` |
| `name` | | nombre (máx. 12 chars en UI) |
| `c` | `spr(s)` | canvas sprite (con borde de 1px) |
| `id` | `o.i||++idc` | id único numérico (si `o.i`, `idc=max(idc,o.i)`) |
| `mid` | `o.m` | id de la pareja guardado; el enlace `f.mate` se resuelve después de cargar |
| `mate` | (no inicializada en `mk`; se asigna con `setMate`) | objeto pez pareja o null/undefined |
| `spd` | `o.v||.65+rand*.85` | multiplicador de velocidad (0.65–1.5) |
| `tc` | `o.t||{}` | segundos de contacto con cada juguete `{hueso:..,pelota:..}`; base de `fav()` y de `knows()` de juguetes |
| `fxt`,`fx` | 0,null | (reservado; sin uso visible) |
| `fh` | 0 | segundos restantes de efecto **harina** (enharinado: velocidad ×1.9 + partículas) |
| `fv` | 0 | segundos restantes de efecto **alcohol** (vodka/whisky: velocidad ×.45, balanceo, rotación, volteos) |
| `say` | null | globo actual `{t,l}` (l = segundos restantes) |
| `lsay` | null | último `say` ya registrado en el log |
| `par` | `o.p||''` | texto "A y B" con los nombres de los padres |
| `pa` | `o.pi||o.pa||null` | `[idPadre,idMadre]` para árboles genealógicos |
| `gp,gw` | 0,0 | 4 en línea: jugadas, ganadas |
| `tp,tw` | | Ta te ti |
| `kp,kw` | | Hooked Up |
| `rp,rw` | | Pez-Race |
| `np,nw` | | Batalla Naval |
| `jp,jw` | | Blackjack |
| `xp,xw` | | Pong |
| `yp,yw` | | Anguila |
| `kn` | `o.kn || (o.i ? {leg:1} : {})` | **conocimiento**: objeto `clave→1`. Pez cargado con id y sin `kn` ⇒ `{leg:1}` (legado: lo sabe todo según desbloqueos). Pez nuevo ⇒ `{}` |
| `hu` | `o.h?o.h[0]:60+rand*40` | hambre/saciedad 0–100 (100 = lleno) |
| `sq` | `o.h?o.h[1]:60+rand*40` | sueño/energía 0–100 (100 = descansado) |
| `fu` | `o.h?o.h[2]:50+rand*50` | diversión 0–100 |
| `slot` | null | puesto en cola/mesa |
| `sr`,`sri` | 0 | sala (tipo) y sala (id) donde duerme/dormirá (0 = cama del acuario) |
| `sl` | 0 | `>0` durmiendo |
| `rm` | 0 | **tipo** de sala donde está |
| `ri` | 1 | **id** de sala donde está |
| `ti` | null | id de la sala siguiente en un viaje |
| `trip` | null | tipo de sala destino de un viaje en curso |
| `dest` | null | tipo de sala a la que quiere ir (se convierte en `trip` vía `hopF`) |
| `dri` | | id de sala preferida para `dest` |
| `cn`,`cnt` | null,0 | actividad de cola ("fila"): `'sq'`, `'eat'`, `'q'`… |
| `eg` | 0 | cuenta atrás del huevo (misc la decrementa; `>0` bloquea botón HUEVO) |
| `pd` | 0 | `1` si está en cola para una partida arcade (PDS) |
| `rd` | 0 | segundos restantes de lectura en la biblioteca (reset 12+rand*14 al elegir libro) |
| `au` | null | autor del libro actual (de `QT`) |
| `wk` | `o.a[5]||0` | segundos trabajados (trabajos) |
| `rt` | `o.a[1]||0` | segundos leídos |
| `ac` | `o.a[2]||{}` | segundos leídos por autor `{Platon:12.3,...}` |
| `ag` | `o.a[0]||0` | edad en segundos (suma de `dt` de `up`, línea 258; **no hay muerte ni etapas**) |
| `gf` | `o.a[3]` o azar de `['c4','ttt','hk','pr','bn','bj','pg','an']` | juego favorito "de nacimiento" (+1.5 al ranking para `fg`) |
| `op` | `o.a[4]||rop()` | opiniones: objeto `tema→-1|0|1` (27 temas); luego `opFix` (1231) completa los que falten |
| `hats` | `o.a[6]||[]` | ids de sombreros que posee (0–14, índices de `HN`/`HTG`) |
| `hat` | `o.a[7]` o null | sombrero puesto |
| `hn` | 200+rand*400 | cuenta atrás "ganas de ir de compras" (cuando ≤0 la prob. de ir al centro comercial sube de .006 a .02) |
| `hc` | 120+rand*300 | cuenta atrás para cambiar de sombrero (misc: reset 180+rand*420) |
| `pn` | 240+rand*720 | cuenta atrás para sacar una foto `snap(f)` si `fu>=70` y no duerme ni juega |
| `ma`,`mt`,`ms`,`mb` | null,0,0,0 | acción en centro comercial/otras salas: `ma` ('eat','vs','ve','cs','mw','mv','shop'…), `mt` = segundos que se queda en la sala (se asigna al entrar: ver §8.4), `ms` índice de tienda, `mb` bandera comprar |
| `seat2`,`cs2` | 0 | asiento del comedor del centro comercial / (cs2 reservado) |
| `keep` | 0 | segundos durante los que "se queda" en la biblioteca (decrementa en misc) |
| `ct` | null | estado de cafetería ('q' fila, 'eat' comiendo, 'sq'…) |
| `job` | null | trabajo: `'cook'`, `'serve'` (cafetería), `'deal'` (crupier casino, sala 5), `'inv'` (inventor, taller del acuario), `'scan'` (escaneo, lab sala 7) |
| `seat`,`cs` | null,0 | asiento/cola de cafetería |
| `cv` | null | (cine/reservado) |
| `ec` | 0 | cooldown de comer (0.35 s tras cada bocado) |
| `cx` | 0 | cooldown anti-puerta (2 s tras cruzar una compuerta) |
| `dz` | 0 | duración restante del baile por fiesta/click |
| `dn` | rand 0–3 | estilo de baile (ver §9) |
| `ph` | rand*9 | fase aleatoria para animaciones sinusoidales |
| `x,y` | x ∈ [0,W], y ∈ [.2H,.6H] | posición |
| `vx,vy` | 0 | velocidad |
| `d` | 1 | dirección (1 derecha, −1 izquierda) |
| `tx,ty` | 0 | objetivo de movimiento |
| `t` | 0 | cuenta atrás para elegir nuevo objetivo |
| `e` | 0 | segundos de "huida" (velocidad 150) tras un click |
| `w,h` | `c.width*sz`, `c.height*sz` | tamaño en pantalla (px lógicos) |

Propiedades añadidas dinámicamente (no están en `mk`): `mate`, `pl` (juguete que persigue) y `plt` (tiempo restante de ese interés), `gm` (partida en curso `g0`) y `gs` (posición de su sitio de juego `{x,y}`), `lrm` (última sala vista por `learnTick`), `ev` (eventos del ciber, `cybEv` 862), `pc` (PC del ciber), `sn` (cine: snacks), `cs3` (butaca cine), `rcw` (cuenta atrás "reciente en sala": 45 s tras llegar a cafetería o casino; en `up` se decrementa), `jri`, `sri`, `dri` (ids de sala preferidas).
`opFix(f)` (1231): garantiza que `f.op` tenga `pg,an,cine,macc,mrom,mpol,mcom,mter,laboratorio,ciber` (valor `(rand*3|0)-1`); `mk` lo llama al final: `opFix(f); fish.push(f); return f`.

### 4.2 Serialización: `ser(f)` (378)
```
{ s:f.s, n:f.name, i:f.id, v:f.spd, t:f.tc, p:f.par, pi:f.pa||null,
  g:[gp,gw], g2:[tp,tw], g3:[kp,kw], g4:[rp,rw], g5:[np,nw], g6:[jp,jw], g7:[xp,xw], g8:[yp,yw],
  h:[hu,sq,fu],
  a:[ag, rt, ac, gf, op, wk, hats, hat],
  m: f.mate ? f.mate.id : 0,
  kn: f.kn }
```
**NO se guardan**: posición, sala (`rm`,`ri` → al cargar todos vuelven a `rm=0, ri=1`), `sl`, `job`, `fh`, `fv`, timers (`hn`,`hc`,`pn`,`keep`,`eg`), `say`, `ev`, etc. Al recargar, los timers se vuelven a sortear.
Mapeo guardado→`mk`: `o.m` → `mid`; `o.pi||o.pa` → `pa`.

### 4.3 Estado global guardado — `save()` (28) → `localStorage['acuario8']`
```
{ f: FAL().map(ser),      // peces del acuario (WA||fish)
  c: cof.map(ser),        // cofre
  nm, fm, bgi, dci,       // NOMBRES, DEDO, fondo, decoración
  me,                     // {c4:[j,g], ttt:[j,g]} récord humano
  ph: PHT,                // fotos
  ul:[U2,U3,U1,U4,U5,U6,U7,U8,U9,U10].map(v=>v?1:0),   // ¡ORDEN: 2,3,1,4,5,6,7,8,9,10!
  lab: labSave(),         // {u:LAB, ins:[{id,sc:{id,t}|null,eg:{spec,name,t}|null}]}
  af: AF,                 // afinidades
  rms: RM, rid }          // habitaciones y último id
```
- `save()` empieza con `if(SAVEOFF)return; savew();` (`savew` guarda 'acuario8w': `{t:tgp,rec,job,paused,pend,own,oh}` del taller/TGPESOS, línea 1243). Todo envuelto en try/catch.
- Auto-guardado: `setInterval(save,20000)` (117) más `save()` en muchas acciones (agregar pez, cambiar pareja, cerrar carta, mandar al cofre, etc.).
- NO se guardan: huevos puestos (`eggs`, solo el huevo del laboratorio vía `labSave`), partidas en curso, volumen (clave aparte), temas (clave aparte).

### 4.4 Carga (línea 29)
Orden exacto, todo en un `try{...}catch(e){}`:
1. `d=JSON.parse(localStorage.getItem('acuario8')||'null')`; si hay `d`:
2. `d.f.forEach(o=>mk(o.s,o.n,o))` (los peces se crean con sus ids).
3. `fish.forEach(f=>{f.mate=fish.find(z=>z.id==f.mid)||null})`.
4. Si **ningún** pez guardado tiene `i` (partida vieja) → `autoPair()` (parejas al azar).
5. `AF=d.af||{}`; `if(d.me)me=d.me`; `if(d.ph)PHT=d.ph`.
6. `ul`: `U2=ul[0],U3=ul[1],U1=ul[2],U4=ul[3],U5=ul[4],U6=ul[5],U7=ul[6],U8=ul[7],U9=ul[8],U10=ul[9]`.
7. `LABD=d.lab||null`.
8. Habitaciones: si `d.rms` y no vacío → `RM=d.rms; rid=d.rid||max id`. Si no (partida vieja): `RM=[{1,t0,gx0,gy0},{2,t1,gx1,gy0}]` (sala 2 = biblioteca) y se agregan según `U`: U1→cafetería `(-1,gx-1,gy0)`, U2→centro comercial `(2,0,-1)`, U3→arcade `(3,1,-1)`, U4→colchonería `(4,-1,-1)`, U7→casino `(5,2,-1)`.
9. `syncU()`.
10. Cofre: `(d.c||[]).forEach(o=>{mk(o.s,o.n,o);cof.push(fish.pop())})` (se crea con `mk` y se saca de `fish`; las parejas del cofre no se re-enlazan).
11. `nm=d.nm!==false; fm=!!d.fm; bgi=d.bgi||0; dci=d.dci||0`.
Línea 31 actualiza clases `.on` de `#bn` y `#bd`.

### 4.5 Otras claves de `localStorage`
| Clave | Línea | Contenido |
|---|---|---|
| `acuario8` | 28/29 | partida principal (arriba) |
| `acuario8w` | 979, 1243 | TGPESOS + taller (`savew`) |
| `acuario8v` | 121–122 | volumen/música: `{m:.5,s:.7,g,bp,md,tn,va,hd:{jazz:1,...}}` (se borran `tr`,`iv` viejos) |
| `acuario8c` | 611, 619 | últimos 8 colores personalizados del creador |
| `acuario8t` | 645–648 | temas de interfaz |
| `acuario8n` | 843–844 | red social del ciber (NET) |
| `acuario8x` | 792, 1245 | datos extra al cargar partida completa |
| `GUARDAR/CARGAR PARTIDA` | 792/794 | exporta/importa todas las claves que empiezan con `acuario8` (reemplaza toda la partida) |

---

## 5. Creador de peces (lógica en líneas 6–22 y 604–640; UI `#m`/`#mc`)

### 5.1 Formas `SH` (6)
Matrices de texto; caracteres: `B` cuerpo, `F` aleta, `T` cola, `E` ojo, `.` vacío. Todas las filas de cada forma tienen igual largo.
| `sh` | Nombre UI | Ancho×Alto (celdas) |
|---|---|---|
| 0 | Ovalada | 13×8 |
| 1 | Larga | 15×5 |
| 2 | Globo | 10×9 |
| 3 | Ángel | 11×11 |
| 4 | Tiburón | 17×7 |
| 5 | Manta | 15×7 |
(forma 0–2 definidas en líneas 7–9, 3–5 agregadas con `SH.push` en 10.)

### 5.2 Patrones `pt` (10) — `spr()` línea 20
Para cada celda `B` en `(i,j)` (índices de columna y fila), se usa el color de patrón `p` si la condición es verdadera, si no el cuerpo `b`:
| `pt` | Nombre UI | Condición |
|---|---|---|
| 0 | Liso | nunca (`0`) |
| 1 | Rayas | `i%4==3` |
| 2 | Puntos | `(i+j*2)%5==0` |
| 3 | Vientre | `j>=h-3 && j<h-1` |
| 4 | Diagonal | `(i+j)%4==0` |
| 5 | Cuadros | `((i>>1)+(j>>1))%2==1` |
| 6 | Lomo | `j<h/3` |
| 7 | Cabeza | `i>=w*.65` (la cabeza está a la derecha; el pez mira a la derecha por defecto con `d=1`) |
| 8 | Corazon | `shp(8,i,j,w,h)` (función implícita de corazón, línea 280) |
| 9 | Estrella | `shp(9,i,j,w,h)` (estrella de 5 puntas) |
Colores por carácter: `E` → `#0a1020` (ojo); `F` y `T` → `s.f` (aletas y cola); `B` → `s.b` o `s.p` según patrón.
Contorno: celdas vacías vecinas (4-vecindad) de alguna celda llena se pintan `#0a1020`. El canvas del sprite es `(w+2)×(h+2)`. Se dibuja ampliado `sz` veces (`w=c.width*sz`).

### 5.3 Tamaños
`sz ∈ {2,3,4}` = Chico, Medio, Grande (`opts` línea 606: el valor guardado es `i+2`). Las plantillas usan `sz:3` y `2`. El DADO usa `2+R(3)` = 2..4.

### 5.4 Colores
- Tres colores independientes: `b` (Cuerpo), `f` (Aletas, también cola), `p` (Patrón). Se elige la capa con el selector `#cl` (variable `fl`: 'b'|'f'|'p', 614) y el color de `#pal`.
- Paleta fija `BC` (610): `#ff4d4d #ff8a1f #ffe14d #4cd964 #2f7bff #b266ff #ff4fa3 #ffffff`.
- Fila de "recientes" `rc` (hasta 8, `acuario8c`) + botón `+` que abre `<input type=color id=cx>`; `oninput` cambia el color en vivo; `onchange` lo agrega a recientes (619).
- Si `LABM!=null` (creador abierto desde el laboratorio) en lugar de recientes se muestran las filas de `LAB.co` (colores desbloqueados por escaneos), de a 8.
- **Restricciones del laboratorio**: en modo lab (`LABM!=null`), cada opción de forma/patrón/tamaño solo está disponible si `LAB[k].includes(v)`; si no el botón muestra `???` y está deshabilitado. `LAB` inicial `{sh:[0,1,2],pt:[0,1,2,3],sz:[2,3],co:[]}` (798) y crece con escaneos.

### 5.5 Plantillas `TP` (11–14) (botones en `#tp`, handler 617)
| Nombre | b | f | p | pt | sh | sz |
|---|---|---|---|---|---|---|
| Payaso | `#ff8a1f` | `#ff8a1f` | `#ffffff` | 1 | 0 | 3 |
| Azulito | `#2f7bff` | `#ffd23f` | `#1a3fa8` | 3 | 1 | 3 |
| Globo | `#ffe14d` | `#ff9a3d` | `#d9772b` | 2 | 2 | 3 |
| Neón | `#3df5c8` | `#ff4fa3` | `#ff4fa3` | 1 | 1 | 2 |
Al elegir plantilla: `cur={...t}`, el nombre del input se pone al de la plantilla y se llama `sync()`.

### 5.6 Flujo del creador
- `let cur={...TP[0]}` (605). `sync()` = `og(); pal(); pv()`.
- `pv()` dibuja la vista previa en `#pv` (fondo `#165595`, escala entera máxima).
- **Botón `#bm` (+ PEZ)** (620): está atenuado (opacity .4, grayscale) y su click solo muestra el cartel "Los peces personalizados se crean en el laboratorio" (`ann`, 4 s). Es decir: **los peces nuevos de usuario solo se crean desde el laboratorio** (sala 7), vía `LABM`. (La rama no-lab de `#ad` sigue existiendo en el código, línea 622.)
- `#ad` AGREGAR (622): **modo laboratorio** (`LABM!=null`): si ya hay huevo incubándose (`L.eg`) cierra; si `tgp<LIC` (4000) → cartel "Faltan TGPESOS (4000$)"; si no `addT(-LIC)` y `L.eg={spec:{...cur}, name:(nombre||'Pececito').slice(0,12), t:80}` (incubadora 80 s), `sfx('add')`, `save()`, cierra. **Modo normal**: `mk({...cur}, nombre||'Pececito')`; entre los peces sin pareja (`!z.mate`, excluyendo al nuevo) con prob. .7 elige uno al azar como pareja (`setMate`); `sfx('add')`, `save()`, cierra `#m`.
- `#rm` QUITAR ÚLTIMO PEZ: `brk(fish[last]); fish.pop(); save()`.
- `#dd` 🎲 DADO (639): modo normal: `sh=R(6)` (usa `SH.length`), `pt=R(10)`, `sz=2+R(3)`, tres colores `'#'+rgb` con cada canal `40+R(200)` (hex). Modo lab: `sh,pt,sz` = `pk2(LAB.sh/pt/sz)` y colores de `[...BC,...LAB.co]`. Nombre: `A[R(18)] + B[R(6)]` con `A=['Burbu','Chispa','Nemo','Coral','Mora','Luna','Pipo','Tito','Gota','Kiwi','Fresa','Lola','Rufo','Mango','Perla','Zafiro','Neon','Bruno']`, `B=['','','ita','in','ote','ito']`, `.slice(0,12)`.
- `closeCreator()` (838): `LABM=null`, oculta `#m`, restaura título "Nuevo pez", botón "AGREGAR" y muestra `#rm`.
- Pez hijo (reproducción): `mix(a.s,b.s)` (243): `sh`,`pt`,`sz` de un padre al azar (cada uno independiente, 50/50), cada color `b,f,p`: con prob. .5 hereda el color **exacto** de un padre (25% c/u) y con prob. .5 el **promedio RGB** (`(u+v)>>1` por canal).

---

## 6. Necesidades y su dinámica (implementadas en 258 y 60; documentar aquí porque `thk`/UI las leen)
Tres necesidades 0–100: `hu` (🍖 hambre/saciedad), `sq` (🌙 sueño/energía), `fu` (😄 diversión). `sat(f)` (244) = las tres `>=50`. Iniciales: `hu` 60–100, `sq` 60–100, `fu` 50–100.

Línea 258 (por pez, cada frame, `z=f.sl>0` dormido):
- `needs2(f,dt)` (451) primero (maneja trabajadores con necesidades `<11`: pide relevo, `CF.rc/BJ.rc/WS.rc=25`).
- `f.ag += dt` siempre.
- **Lectura en biblioteca** (`rm==1 && rd>0`): `rd-=dt; fu += 1.2*dt (tope 100); sq -= dt*.35/1.4 (=.25/s extra); rt += dt; ac[au] += dt`.
- **Hambre**: `hu = max(0, hu - dt*K/1.3)` con `K = 0` si `ct=='eat'||ma=='eat'||ma=='ve'` (comiendo); `.23` si `job`; `.06` si duerme; `.2` en otro caso. En por-segundo: normal **0.1538/s** (100→0 en ≈650 s), trabajando 0.1769/s, durmiendo 0.0462/s.
- **Sueño**: si duerme: `sq = min(100, sq + (atBed(f) && distancia a bedPos < 50 ? dt : 0))` → recupera **+1/s** solo si está en la cama (si no, queda igual). Si está despierto: `sq = max(0, sq - dt*(job?.253:.22)/1.4)` → normal **0.1571/s** (≈636 s de 100 a 0), trabajando 0.1807/s.
- **Diversión**: `fu = max(0, fu - dt*.18)` (0.18/s ≈ 556 s de 100 a 0).
- **Dormirse**: `!z && !f.gm && !f.job && sq<22 && (!f.cn || f.cn=='sq') && slp(f)` → `sl=1` (449: `slp` limita a 8 peces durmiendo en la cama principal `sr===0`; si hay colchonería `U4` puede elegir `slpStore`).
- **Despertar**: `z && (sq>=96 || (sq>=78 && !f.rm && food.length && hu<70))` → `sl=0` (despierta antes si hay comida y tiene hambre, solo en el acuario principal).
- Si `f.sl>0` se anula `f.dest` (52).

Otras fuentes de cambio de necesidades:
- **Comida** (62): mordida: `hu = min(100, hu+14)`, la pieza `o.b=(o.b||2)-1` (2 bocados por pieza), `ec=.35` s de cooldown, `sfx('eat')`, 40% suelta corazón. Solo en `rm==0`, si no cede (`yl(f)`).
- **Cede la comida** `yl(f)` (323): `hu>=95 && existe otro pez (en rm 0, despierto) con hu<95` → el pez muy lleno deja comer a otros y no persigue comida.
- **Juguetes** (60): mientras el pez toca un juguete y está despierto: `fu += dt*6 (tope 100)`, `sq -= dt*.7/1.4 (=.5/s)`, `tc[o.k] += dt`; **harina** → `fh=10` (si `fh<=0`); **vodka/whisky** → `fv=10`.
- **Toque en el pez** (109): `fu = min(100, fu+12)`; `e=.6`; huye a ±140 px; corazón.
- **Fiesta** (`misc`, 352): `fu += dt*.68` a todos mientras `party`.
- **Hambre/sueño trabajando**: ver arriba (más rápido); `needs2` → si trabajador con alguna necesidad `<11` se solicita relevo.

Estados derivados:
- `sat()` se usa para el botón HUEVO y para `layEgg`.
- `bars(f)` muestra valores; las barras no tienen umbrales de color.

---

## 7. IA de movimiento y decisiones (`up(dt)`, líneas 44–62)

### 7.1 Por pez, cada frame
1. `ctxSet(f.ri)`; decrementos de timers: `rcw`, `t`, `e`, `fh`, `fv`, `ec`, `cx`, `dz`, `say.l`. `ch=false` (ch = "persigue algo").
2. **Modo DEDO** (46): si `fm && pt.on && f.rm==room && f.ri==ri` → objetivo = puntero, `ch=true`.
3. Si no: **comida** (47): si `!f.rm && !yl(f)` busca la pieza de `food` más cercana (radio `bd=W*1.2`) → objetivo = pieza, `ch=true`.
4. Si no hay objetivo y `f.t<=0` (48) → **elige nuevo objetivo**: `tx=30+rand*(W-60)`, `ty=H*.1+rand*(H-SAND-H*.15)`, `t=2+rand*4` (s). Y, salvo que ya tenga `dest`, `pd`, o (`cn && rm==0`), decide además (cadena `else if`, **solo una** acción por sorteo):
   - **En biblioteca (`rm==1`)**: `rd=12+rand*14` (lee ese rato), `au=pickAu(f)`; se va a sala 0 (`goTrip(f,0)`) si `((hu<30||sq<30)&&!cn)` o `(!(keep>0)&&!cn&&rand<.03)`; si no, con `U2&&!(keep>0)&&rand<.012&&sq>35` → `dest = (U3&&rand<.5)?3:2`.
   - **Cafetería (`rm==-1`)**: si no `job`, no `ct`, `rcw<=0`, `dest==null` → `goTrip(f,0)` (vuelve a casa).
   - **Centro comercial (`rm==2`)**: `if(dest==null && ma!='eat') mallPick(f)`.
   - **Arcade (`rm==3`)**: `if(dest==null) arcPick(f)`.
   - **Casino (`rm==5`)**: si `dest==null && !job && !gm && ma!='vs' && ma!='ve'`: si `mt<=0` → `dest=3`; si `hu<70 && rand<.4` → `vendGo(f)` (máquina expendedora); si no, con `rand<.25` y hay juguete de la sala 5 (whisky) → `pl=wh, plt=8`; si no deambula (`ty=H*(.25+rand*.55)`, `t=3+rand*4`).
   - **Cine (`rm==6`)**: `if(dest==null && !job && !gm && !ma && !(sl>0)) cinPick(f)`.
   - **Ciber (`rm==8`)**: si `dest==null && !job && !gm && !(sl>0) && pc==null`: si `mt<=0` → `dest=0`; si no deambula (`ty=H*(.3+rand*.55)`).
   - **Laboratorio (`rm==7`)**: si `dest==null && !job && !gm && !(sl>0)`: si `mt<=0` → `dest=0`; si no deambula (`ty=H*(.25+rand*.55)`).
   - **Colchonería (`rm==4`)**: si `dest==null && !(sl>0)`: si `mt<=0` → `dest = (U3&&rand<.5)?3:0`; si no deambula (`ty=H*(.2+rand*.55)`).
   - **Acuario principal (otras salas)**, en este orden de prioridad (todas exigen no `gm`, no dormir, no `party`, no `job` salvo la 1ª y toys):
     1. `cfAny() && hu<50 && rand<.5 && !gm && !(sl>0) && !job && !party` → `goTrip(f,-1)` (a la cafetería).
     2. `rand < (.04 + (fu<60?.05:0)) && sq>35 && ...` → `goTrip(f,1)` (biblioteca).
     3. `U2 && rand < (hn<=0 ? .02 : .006) && sq>35` → `dest=2` (centro comercial).
     4. `U3 && rand<.03 && sq>35` → `dest=3` (arcade).
     5. `U7 && rand<.025 && sq>35` → `dest=5` (casino).
     6. `U8 && rand<.03 && sq>35` → `dest=6` (cine).
     7. `U9 && rand<.02 && sq>35` → `dest=7` (laboratorio).
     8. `U10 && rand<.025 && sq>35` → `dest=8` (ciber).
     9. Jugar con un juguete: `!party && existen juguetes visibles del acuario && rand<(.07+(fu<40?.1:0)) && sq>25` → `o=pickToy(f)` (302: peso `(tc[k]+.4)^1.5 / (1 + 2*número de peces ya interesados)`), `f.pl=o; f.plt=10`; además recluta a la pareja y, con prob. .6, a su mejor amigo (mayor `af`): `z.pl=o; z.plt=10`.
   - Los porcentajes son **por cada re-sorteo de objetivo** (cada 2–6 s por pez), no por segundo.
5. `plt -= dt`; si `pl && fu>=100 && rand<dt*.4` suelta el juguete (49).
6. **Seguir juguete** (50): `if(!ch && pl && plt>0)` objetivo = juguete (`ty = pl.y-6`); si no `pl=null` y, **si tiene pareja y su id es mayor** (`f.id>f.mate.id`), entra en modo seguimiento `fo=true`: objetivo = a la izquierda/derecha de la pareja (`mate.x - mate.d*w*.9`, `mate.y+6`). (La pareja de id menor "lidera".)
7. **En partida** (51): si `f.gm` → `fo=false`, objetivo = su asiento `gs`. **Durmiendo** y su cama es de acuario (`atBed`): objetivo = `bedPos(f)`.
8. **Viajes (línea 52)**: ver §8.
9. **Posiciones de trabajo/actividad** (53) (sobrescriben el objetivo y desactivan `fo`): cafetería con `job`/`ct` → `cafeT(f)`; centro comercial comiendo → `SEAT2[seat2]`; `job=='inv'` en sala 0 → `WSX(),WSY()` (taller); ciber con `pc!=null` → posición de PC `cybPc`; lab `job=='scan'` → escáner `labPos().sc`; casino `job=='deal'` → `(W*.5, H*.3)`; casino vendiendo/comiendo → `vendXY()`; cine `cs/mw/mv` → `cvXY()`/butaca `cnSeat(cs3)`.

### 7.2 Velocidad y física del pez (54–58)
```
dx,dy = objetivo - pos ; d = hypot (||1)
sp = (ch ? 75 : party ? 18 : 30) * f.spd
if (fo)  sp = min(110, d*3) * (party ? .7 : 1)       // modo seguidor
if (f.e>0) sp = 150                                   // huida tras click
sp *= (fh>0 ? 1.9 : 1) * (fv>0 ? .45 : 1) * (job ? 2 : 1)
if (d < (fo ? 4 : 12)) sp = 0                         // llegó
k = min(1, dt*2.5)
vx += (dx/d*sp - vx)*k ; vy igual
si fv>0: vx += sin(T*2.7+ph)*dt*70 ; vy += cos(T*2.1+ph)*dt*70      // tambaleo alcohol
x += vx*dt ; y += vy*dt + sin(T*3+ph)*.12                           // flotar suave
x ∈ [WM+w/2, W-WM-w/2] ; y ∈ [WM+h/2, H-SAND-h/2+8]
si |vx|>6 → d = vx>0 ? 1 : -1
si fh>0: partículas de polvo a razón 30/s
```
### 7.3 Interacciones por frame (59–62)
- **Juguetes** (60): colisión AABB pez–juguete (misma sala y `ri`, `!hid`, `!(fl>0)`): empuja `vx += sign*dt*260 + f.vx*dt*3`, `vy += (o.y<60 ? dt*200 : -dt*90)`, clamp `|vx|≤230`; efectos de §6.
- **Corazones de pareja** (61): si `mate && id>mate.id && distancia<w*2 && rand<dt*.15` → corazón entre ambos.
- **Comida** (62): ver §6.
- **Afinidad** (37): para **todo par** de peces en `fish` (sin importar sala; solo si `!WRM`): si `hypot<70` → `AF[ak(a,b)] = af(a,b) + dt*2`. `af()` inicializa a `rand*30`. Sin tope visible.

### 7.4 Resto de `up()` (líneas 33–43)
- Latas (33): `pr` (tiempo de vertido, 3 s al tocar/COMIDA) decrece; mientras `pr>0`, cada `.07` s sueltan 2 pedacitos `{x:c.x+4+rand*8, y:c.y+30, v:18+rand*14, vx:(rand-.5)*70, l:7}`.
- Fiesta (34, 38): `pp` se acerca a 1; mientras `party`, cada 6 s `rd()` reparte nuevos estilos de baile.
- Partículas/pedidos diferidos (35): `rq` (réplicas): `r.d-=dt`, al llegar a 0 si el pez existe: `say={t,l:4.5}`, `act(f)` y `sfx('touch')`. Llama también a `worlds(dt)` y `netTick(dt)`.
- Juguetes (36): gravedad (45 pelota / 34 resto), `vy` máx 120, `vx *= 1-dt*.8`, rebote (pelota .7, resto .05) en el piso `H-SAND+8-h/2`; techo y paredes.
- Comida (39–40): cae `v` px/s; en el suelo (`y>=H-SAND-2`) dura `l` segundos (7) y desaparece.
- Burbujas (41): suben `.12*dt` (fracción de pantalla) y reaparecen abajo.
- Corazones (42–43): `t-=dt`, suben 22 px/s.
- Después del bucle (líneas 255–264, otro agente): ticks de taller/mall/misc/lab/ciber, **huevos** (`emt`), diálogos (`dlt`), partidas (`gmt`,`gmtA`).

---

## 8. Salas, viajes y puertas

### 8.1 Tipos de sala (`RM[i].t`) y dibujo
| t | Sala | Fondo (`B`) en `dr()` (70) | Función de dibujo |
|---|---|---|---|
| 0 | Acuario principal | `BG[bgi]` | `deco(); bedDraw(); wsDraw(); toysDraw()` |
| 1 | Biblioteca | `LB` (marrón, línea 286) | `libDraw()` |
| 2 | Centro comercial | `MB` | `mallDraw()` |
| 3 | Arcade | `AB` | `arcDraw()` |
| 4 | Colchonería | `SB` | `storeDraw()` |
| 5 | Casino | `CSN` | `casinoDraw(); toysDraw()` |
| 6 | Cine | `CIB` | `cineDraw()` |
| 7 | Laboratorio | `CLB` | `labDraw()` (+ `labFront()` al final) |
| 8 | Ciber | `CYB` | `cybDraw()` |
| −1 | Cafetería | `CB` (beige, 322) | `cafeDraw()` |
Cada fondo: 6 bandas horizontales (`w[0..5]`) con alto `(H-SAND)/6`, arena `s` de alto `SAND` y borde `t` de 4 px; piedritas (`peb`: 26, color `#f0d08c`/`#9a7036`). Burbujas y comida solo en `!room`.

### 8.2 Fondos del acuario principal `BG` (24)
| bgi | Nombre | Agua (6 bandas) | Arena `s` | Borde `t` | Plantas `g` |
|---|---|---|---|---|---|
| 0 | Mar | `#1f6fb0 #1a62a3 #165595 #124880 #0f3c6c #0c3159` | `#d9ad66` | `#b98a47` | `#2fbf5a,#238f45` |
| 1 | Atardecer | `#ff9a62 #e8708a #b4579f #7c4aa0 #4b3d8f #2d2a6b` | `#e9b88a` | `#c98c66` | `#47b59a,#2d8a78` |
| 2 | Noche | `#16346b #122c5c #0e244b #0b1c3a #08152e #050e20` | `#8a7a63` | `#6d604d` | `#2aa88a,#1d7a66` |
| 3 | Laguna | `#58c9a8 #43b596 #339f84 #278872 #1d715f #155a4c` | `#e6d29a` | `#c1ad74` | `#8be04e,#5fb82e` |

### 8.3 Decoración `deco()` (163–166) — `dci`
- `0` (algas): 4 grupos en `x=[.1,.38,.66,.9]*W`, altura `n=6+i%3*2` bloques 8×8, color alternado `g[0]/g[1]`, onda `sin(T*1.5+s*.6+i)*s*.9`.
- `1` (coral): 3 columnas en `x=[.12,.5,.85]*W` (alineadas a 8 px), altura `5+i`, colores `#ff6f91/#ff9671` con ramas y remate `#ffd1dc`.
- `2` (castillo): torre gris `#8a8fa3` 64×44 con 4 almenas, puerta `#6b7088` y ventanas, en `x=W*.7`.

### 8.4 Viajes entre salas (líneas 52, 59, 671–677)
- Las salas forman una **grilla** `RM[{id,t,gx,gy}]`; los vecinos son `RM.find(gx±1 / gy±1)`. `nbr(id,d)` con `d∈L,R,U,D`.
- `rtI(f,d,pref)` (675): BFS en la grilla desde la sala del pez hasta una sala de tipo `d` (con `cfOk` si es cafetería); devuelve **la primera sala del camino**. `hopF(f,d,pref)` guarda `f.ti=` ese id y devuelve su tipo. `dorI(f)` da la dirección de puerta (L/R/U/D) hacia `f.ti`.
- Un pez con `dest` (tipo) y sin `trip` → `f.trip=hopF(f,dest,dri)`; si no hay camino, `dest=null`. Cancelaciones (52): `trip` es cancelado si el tipo de sala ya no está desbloqueado (2: `!U2` o la sala 2 llena con ≥20 peces; 3: `!U3`; −1: `!U1`; 4: `!U4`; 5: `!U7`; 6: `!U8`; 7: `!U9`; 8: `!U10`); si `trip===rm && ti==null`, `trip=null`.
- **Trabajos**: `job` fuerza viaje a su sala: `scan`→7, `deal`→5, `inv`→0, resto (cook/serve)→−1.
- **Seguir a la pareja**: si `mate.rm!=rm`, `trip==null`, no jugando/dormido/trabajando/`ct`/comiendo, `f.id>mate.id` y la sala de la pareja no es 2/3 bloqueada → `trip=hopF(f,mate.rm)`.
- **Dormir en otra sala**: si `sl>0 && !atBed(f) && trip==null` → `trip=hopF(f,sr,sri)`.
- Con `trip!=null` (y no en partida): `fo=false`; objetivo = **la puerta**: L→`(WM+6, H*.5)`, R→`(W-WM-6, H*.5)`, U→`(W*.5, WM+4)`, D→`(W*.5, H-SAND+4)`.
- **Cruce de puerta** (59): se cumple cuando está dentro de la zona de la puerta (L: `x<WM+w/2+8 && |y-H*.5|<H*.12`; R análogo; U: `y<WM+h/2+8 && |x-W*.5|<30`; D: `y>H-SAND-h/2+3 && |x-W*.5|<30`) y `cx<=0`. Entonces: reaparece en el lado opuesto de la sala siguiente (L→`x=W-WM-w/2-30`; R→`x=WM+w/2+30`; U→`y=H-SAND-h/2-30`; D→`y=WM+h/2+30`), `rm=RI(ti).t; ri=ti; ctxSet(ri)`, `rcw = (rm==-1||rm==5)?45:0`, `slot=null, ti=null, trip=null, cx=2, v=0, ct=null, ma=null`; `rd=0` si sala 1; en cafetería sin trabajo → `cafeJoin(f)`.
- **Tiempo de estadía `mt`** (segundos, al entrar en salas 2–8): sala 8 (ciber) `160+rand*160`; 7 (lab) `80+rand*120`; 2 (centro comercial) `55+rand*90`; 6 (cine) `200+rand*220`; 3 y 5 (arcade, casino) `140+rand*200`; 4 (colchonería) `100+rand*160`. `ma=null`.
- Interfaz de puertas: botones/zonas de toque en el canvas (99): zona `hz=|y-H*.5|<30`; L: `hz && x<WM+40`; R: `hz && x>W-WM-40`; U: `|x-W*.5|<30 && y<WM+46`; D: `|x-W*.5|<30 && y>H-SAND-62 && y<H-SAND-14`; si hay `nbr(ri,d)` → `ri=nb.id; room=nb.t; lbt=now; sfx('touch')`. Las puertas y flechas se dibujan en `frameWall()` (680) y `arw5()` (442; muestra el número de peces de la sala vecina, y `/20` si es centro comercial).
- Límite de peces del centro comercial: 20.

---

## 9. Baile, fiesta y animaciones de render (66–94)

- `rd()` (173): asigna `f.dn=rand*4|0` a todos; las parejas comparten `dn` y `ph` (el de id mayor copia al otro).
- Fiesta (78): se oscurece pantalla `rgba(6,4,30,.45*pp)`, 6 haces de luz de colores (`hsl(hue,90%,60%)`) desde `(W/2, -45+125*pp)` con ángulo `1.57+sin(T*1.1+k*1.9)`, ancho ±.08 rad, alpha `.2*pp`; velo cromático `.07*pp`.
- Baile cuando `pp>.5 || f.dz>0` (82): `a=T*(dn==2?3:5)+ph`; `dn==0` saltito (`oy=-|sin a|*14`); `dn==1` temblor (`ox=sin(T*14+ph)*4`, `rt=sin(T*9)*.25`); `dn==2` giro circular (`ox=cos a*20, oy=sin a*14`); `dn==3` voltea cada ~`sin(T*7)` (`sx=±1`).
- Borracho (`fv>0`, 83): `ox+=sin(T*3+ph)*8; oy+=cos(T*2.3+ph)*6; rt+=sin(T*2+ph)*.35;` volteo ocasional (`sin(T*1.7+ph*3)>.6`).
- Sprite (84): `translate(round(x+ox), round(y+oy)); rotate(rt); scale(sx,1); drawImage(f.c, -w/2|0, -h/2|0, w, h)`. **Sombrero**: `px=max(2,sz)`; `hatG(x, hat, w*.12-4.5*px, -h/2-(n-1)*px, px)` con `n` = alto de la matriz del sombrero (los sombreros son matrices `HTG[id]`, 15 sombreros, 9 columnas).
- Marcador de lectura (85): libro rojo/blanco `10×7` al lado del pez si `rd>0 && rm`.
- Marcadores de trabajo (86): `cook` rectángulo blanco 12×8 sobre la cabeza; `deal` verde `#2fbf5a` 12×8; `serve` rojo `#e8412f` 12×5; `scan` `#4dffb8` 12×6; `inv` marrón `#7a4a1e` 12×6 + base `#5a3414` 16×2.
- Nombres (87): si `nm`: `strokeText + fillText` con contorno 3px `#081530`, color `#f4f0dc`, x acotada a `[40,W-40]`, `y = f.y-h/2-6`.
- Partículas (89): cuadrados 3×3 blancos con alpha = vida.
- **Globos de diálogo** (89): `bubble(t, x, y)` para cada pez con `say.l>0` en `y = f.y-f.h/2-24`; además `'Tu: '+chat.t` en `(W/2,70)` y `ann.t` en `(W/2,120)`.
- `bubble()` (189): corta el texto en líneas de máx **16 caracteres** (por palabras), ancho `maxLenLinea*8+12`, alto `líneas*12+8`; caja `#f4f0dc` con borde `#081530` y colita; texto `#081530`; clamp horizontal `[4, W-bw-4]` y `y0>=2`.
- Corazones (90): rojos `#ff4d6d` (patrón 9×8) o estrellas doradas `#ffe14d` si `h.s`.
- Latas (91–92): 2 latas `cans` (`CAN` 10×6 de celdas 4×4; color rojo `#e8412f` y azul `#3a8dff`; se inclinan `-.5` rad al verter).
- Cartel inicial (93): durante `T<8` s: "Toca la lata para dar comida" (dorado `#ffd35a`) en `H-SAND-14`.
- Al final de `dr()`: `ball(); arw5();`.

---

## 10. Entrada del canvas (98–111)

`P(e)`: coordenadas del puntero en px lógicos (`(clientX-left)*(W/ancho)`).
`onpointerdown` (99–109), en orden de prioridad:
1. Si `MZ` (vista mesa) → `mzDown`. `au()` (activa AudioContext), `setPointerCapture`, `mv=0`.
2. Zonas de puerta (ver §8.4).
3. `room==7 && labClick(p)`; `room==8 && cybClick(p)`.
4. `room==3` (arcade): 10 gabinetes (`m<5` fila superior `y0=H*.1`, `m>=5` inferior `y0=H*.58`), x central `W*(.1+(m%5)*.2)` ±28, y `y0-4 … y0+H*.24`; si el gabinete tiene `k`: si `!mOk(k)` → cartel `'Se desbloquea con '+th+' peces ('+(fish.length+cof.length)+'/'+th+')'` (`th=20` para `pr`, `26` para el resto) 4 s; si no `chal(m)` (modal Desafiar).
5. Acuario (`!room`): toque en el banco de trabajo (`WSX()±40, H-SAND-48…H-SAND+8`, sin pez ni juguete debajo) → `wsOpen()`.
6. Latas: arrastre (`dg`), `ox/oy` offset.
7. Juguetes de la sala: arrastre (`td`), `held=true`.
8. Peces jugando (`g.loc===room`, `gOn(g)`, `padOn(g)`, clic cerca de `(g.mx, g.my-48)`) → `spec(g)` (espectar la partida).
9. Casino (`room==5`, mesa verde: `|x-W*.5|<W*.42`, `|y-H*.55|<H*.2`, sin pez debajo) → `bjOpen()`.
10. Modo DEDO (`fm`) → `pt={on:true,x,y}`.
11. Toque a un pez (caja `w/2+6`, `h/2+6`): si `cm` (CARTAS) → `card(f)`; si no: `fu+=12` (tope 100), `e=.6`, objetivo `x±140` (`t=1.5`), corazón.
`onpointermove` (110): arrastra juguete (con velocidad `lvx/lvy` al `*25`), lata (`dg`, `mv++`) o dedo.
`onpointerup/cancel` (111): si `dg && mv<4` → alterna vertido `pr=pr>0?0:3`, `sfx('pour')`; suelta juguete con velocidad acotada ±150.

Botones (112–118): `#bf` COMIDA → `cans.forEach(c=>c.pr=3); sfx('pour')`. `#bd` DEDO alterna `fm` (apaga `cm`), `save()`. `#bc` CARTAS alterna `cm` (apaga `fm`). `#bn` NOMBRES alterna `nm`, `save()`. `#kx` cierra la carta (si el nombre está vacío → 'Pececito'; guarda). `#bp` FIESTA (624) alterna `party`, si se activa `rd()` + `sfx('party')`.
Global (669): cualquier `.b:not(.nd)` o `select` clickeado: si pasaron `<400 ms` desde el último → se cancela el click; si no `lbt=now; au(); sfx('click')`.

---

## 11. Audio (119–161)

### 11.1 Estructura
- `AC` AudioContext (se crea en el primer toque, `au()`), `mg` ganancia música (`vol.m*.6`), `sg` ganancia efectos (`vol.s`, ×.6 si hay overlay `OV`), `lp` filtro paso-bajo (20000 Hz, Q .5) sobre `sg`, `gg` ganancia de efectos de juego (`vol.s`, sin filtro). `vol` inicial `{m:.5, s:.7}` + lo que haya en `acuario8v`.
- `sfx(k)` (127–128): notas MIDI cuadradas (`'square'`, vol .2, duración .09 s, separación .065 s): `click` [84 de .05 s]; `eat` [76,83] (con antirrebote de .12 s: `T-ls<.12` retorna); `touch` [72,79,84]; `pour` 60→52 deslizado .2 s; `add` [72,76,79,84]; `party` [67,72,76,79,84,79,76,72]. Usa `gg` en lugar de `sg` si `OV&&(SG===OV||UIOV)`.
- `mf(m)=440*2**((m-69)/12)` (MIDI→Hz). `tn(f,t,d,ty,v,o,g)`: oscilador con envolvente (ataque .015 s, decaimiento exponencial a .001 en `d`), glissando opcional a `o`.
- `nz()` ruido blanco (buffer .3 s) con filtro pasa-altos; `dm('k'|'s'|'h', t)`: bombo (seno 130→45 Hz, .14 s, vol .8), caja (ruido .12 s, vol .3, HP 1800), hi-hat (ruido .04 s, vol .1, HP 6000).

### 11.2 Motor musical
- `mus()` (161): `setInterval` cada 50 ms que programa notas hasta `AC.currentTime+.25`. Paso `st` en corcheas; `nt += e*(g.sw ? (st&1 ? .8 : 1.2) : 1)` (swing), `e = 60/bpm/(party?1.5:1)/2`. `st=(st+1) % (g.p.length*8)`.
- `note(s,t)` (146–149): `bar=(s>>3)%g.p.length`, `i=s&7`. Registra el pulso (`BTS`, últimos 16) en pasos pares para el parpadeo `#bl`. **Bajo** (triángulo, vol .55, dur `e*g.bl`) si `g.bs[i]!=null`, nota `c.r+g.bs[i]`. **Acorde** (cuadrada, vol `g.cv`, dur `e*g.cl`) si `g.cp.includes(i)`, notas `c.c`. **Batería** `g.dr[i]` si no es '.'. **Melodía**: prob. `i&1 ? md*.55 : md` (`md`=`vol.md` o `g.m`): `S=sc[bar%4==3 && sc[1] ? 1 : 0]`, `mi = clamp(mi + (rand*5|0) - 2, 0, S.length-1)`, cuadrada vol .06 dur `e*3`.
- `ad(n)` (143): transposición/modo: si `va=='M'` (mayor) sube `+1` las notas cuyo `((n-9)%12)` es 3, 8 o 10; luego suma `X=(tono-9)` normalizado a `[-6,5]`. Tono por defecto 9 (La); 12 tonos `Do…Si`.
- Géneros (`GN`, 132–136; `GK=['jazz','rock','pop','tango','lofi']`, el elegido `gn=GK[vol.g|0]||'jazz'`):
  | Clave | Nombre UI | BPM | swing | Acordes (`p`) | Bajo `bs` (8 pasos) | `cp` pasos de acorde | `cl` | `cv` | `bl` | batería `dr` | densidad melodía `m` | escalas |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|
  | jazz | Jazz | 66 | sí | `CH` (8 acordes) | 0,·,7,·,10,·,7,· | 0,5 | 3 | .04 | 3 | — | .36 | `SC`,`SE` |
  | rock | Rock | 84 | no | `K(45,'P'),K(43),K(41),K(43)` (quintas) | 0×8 | 0,2,4,6 | 1.6 | .05 | 1.1 | `khshkhsh` | .3 | `SC` |
  | pop | Pop | 92 | no | `K(45,'m'),K(41,'M'),K(48,'M'),K(43,'M')` | 0,·,0,·,7,·,0,· | 0,3,4,7 | 1.8 | .04 | 1.8 | `k.hhskh.` | .34 | `SC` |
  | tango | Tango | 72 | no | `K(45,'m'),K(38,'m'),K(40,'d7'),K(45,'m')` | 0,·,·,7,·,·,0,· | 0,3,6 | .9 | .05 | 1.4 | `k..k..k.` | .34 | `[69,71,72,74,76,77,80,81]` |
  | lofi | Hip-hop lofi | 76 | sí | `m9,M7,m9,d9` | 0,·,·,·,·,0,·,· | 0,4 | 3.5 | .035 | 3 | `k.h.skh.` | .22 | `SC` |
  Escalas: `SC=[69,72,74,76,79,81]` (pentatónica menor de La), `SE=[68,71,74,76,80,83]`. `Q` define tipos de acordes (`m,M,P,m9,M7,d9,d7`); `K(r,q)` arma el acorde plegándolo al rango 60–77.
- `mcf()` (150–159): panel `#mcf` con sliders+input numérico y botón PRESET: TEMPO (BPM) 40–160, DENSIDAD DE MELODIA (%) 0–100, ESCALA (tono + Menor/Mayor). Guardan en `vol.bp`, `vol.md`, `vol.tn`, `vol.va` (null = preset del género). Un LED `#bl` parpadea con el pulso (160).
- `vol.hd` (294) marca géneros ya escuchados (`jazz`, `rock`, `tango` cuentan como conocimiento de los peces).

---

## 12. Juguetes (167–169, 175, 186–188)
- `TG` base (6): `hueso` (blanco), `tronco` (marrón), `pelota` (rojo/blanco/azul), `harina` (bolsa celeste "Ziploc de harina"), `vodka` (verde agua), `whisky` (ámbar). Cada uno como matriz de caracteres con paleta; cada celda 3×3 px. Tamaño `w = ancho*3`, `h = alto*3`.
- `toys` (168): uno por clave; `rm` = 5 para whisky (casino) y 0 para el resto; `x = W*(.15+i*.17)` (whisky `W*.85`), `y=H-SAND-20`.
- Efectos: harina → `fh=10` s (×1.9 velocidad); vodka/whisky → `fv=10` s (×.45 + tambaleo). Juguetes `cr` = creados en el taller (`NT`: cangrejo, sonajero, aro, barco, medusa, cd, zapa, cometa, tambor, redpez, faro, rpelota, molino, robot, pulpo; `NMT` nombres; `TH` ampliado en 1001).
- `TH` (175): frases: hueso "Este hueso es mio, mio"; tronco "Este tronco es mi casita"; pelota "Pelota! Pelota!"; harina "Eso es harina? Muy sospechoso..."; vodka "Eso no es agua, verdad?"; whisky "Un buen whisky, sin hielo".
- `TN` (186): nombres: Hueso, Tronco, Pelota, Ziploc de harina, Botella de vodka, Botella de whisky.
- `rt()` (187): tiempos iniciales aleatorios `tc` para 5 juguetes (`rand*3`) (helper, no usado en 1–200).
- `fav(f)` (188): clave de `f.tc` con mayor tiempo, excluyendo juguetes del taller (`NT`) que no existan actualmente como juguete creado (`toys.some(o=>o.cr&&o.k==k)`).
- Modo `box` (JUGUETES `#bj`, 649): oculta todos los juguetes fuera del casino guardando `sx,sy`; los peces sueltan `pl`.

---

## 13. Parejas y afinidad (170–174)
- `brk(f)`: rompe la pareja en ambos sentidos. `setMate(a,b)`: `brk(a);brk(b); a.mate=b; b.mate=a` (si `b` es null solo rompe).
- `autoPair()`: mezcla los peces sin pareja y los empareja de a 2 (usado solo al cargar partidas viejas sin ids).
- Pareja inicial al agregar un pez (622): prob. .7 con un pez soltero al azar.
- `ak(a,b)` = clave `'menor-mayor'`; `af(a,b)` = `AF[k] ?? (AF[k] = rand*30)`.
- `AF` crece +2 por segundo mientras están a <70 px. Se usa para: "Más amigo de", amigos que reclutan para jugar con juguete (60%), `cline`, `thk` (`bf` mejor amigo → "Me cae bien X").
- Pareja: los peces con mayor id siguen a su pareja (§7.1.6), sueltan corazones (`rand<dt*.15` si están a `<2w`), comparten estilo de baile (`rd`), la pareja de id mayor sigue entre salas, huevos (`layEgg`, solo parejas con ambos en sala 0), etc.

---

## 14. Sistema de PENSAMIENTOS: `thk(f)` (176–182) y `deep(f)` (379–381)

`thk(f)` construye una lista `L` de frases según el estado del pez y devuelve **una al azar** (`L[rand*L.length|0]`). Se usa en: carta `#kt` (185, una vez al abrir/refrescar la carta), `cline()` (338: conversaciones: 35% opinión `opn`, 20% `thk`, 15% diálogo `DL`, 8% cita si `rt>8`, resto frases genéricas), `capt()` (356: leyenda de fotos; elige al azar entre `thk(f)`, una opinión y frases de sala). **No** hay un bucle que haga hablar al pez solo con `thk`; la charla espontánea sale de `dlg2`, `arcTalk`, `mallTalk`, etc.

Variables: `m=f.mate`; `bf` = el pez (≠f) con mayor `af` (mejor amigo); `knows(f,k)` = el pez conoce el concepto `k` (ver §15).

Orden y condiciones de las frases agregadas (línea → condición → frases):
1. **177** `f.rm==7` (laboratorio): "Aca se crean peces nuevos, increible", "Huele a ciencia por aqui"; si `f.job=='scan'`: "Quieto... me estan escaneando", "Siento cosquillas en las escamas"; si `labOf(f.ri).eg` (hay huevo en incubadora): "Hay un huevo incubando, que emocion".
2. **178** `f.rm==8` (ciber): "Voy a subir algo a la red", "Cuantos likes tendre hoy?".
3. **179** `knows(f,'laboratorio') && U9`: "Con el escaner se descubren colores nuevos"; si `f.kn.escaneado`: "Me escanearon y ahora mis rasgos sirven para crear peces", "Hay un poquito de mi en cada pez nuevo".
4. **180** `knows(f,'ciber') && U10`: `mp` = último post suyo en `NET.p` (filtro `q.a==f.id`, `.pop()`). Si existe: "Mi ultimo post tiene N like(s)" (singular si 1); si tiene likes "Me estoy haciendo famoso" si no "Nadie le dio like a mi post..."; si tiene comentarios "Me comentaron el post, glub" si no "Nadie comento mi post"; si `mp.lk.includes('yo')` "El humano le dio like a mi post!"; si `mp.cm.some(c=>c.a==0)` "El humano comento mi post!". Si no tiene posts: "Todavia no publique nada en la red". Siempre (en esta rama): "Hay cada post en MÁS ALLÁ DEL VIDRIO", "Hoy me pase horas en la red".
5. **181** con prob. **.4**: si `U9 && !knows(f,'laboratorio')` → "Dicen que hay un laboratorio donde crean peces"; si `U10 && !knows(f,'ciber')` → "Dicen que hay un ciber con una red social". (Rumores previos a conocer la sala.)
6. **182** (línea larga) siempre/condicional:
   - Siempre: "Me gustaria que me escaneen un dia", "Me gustaria ser famoso en la red del vidrio" (aunque el lab/ciber no estén desbloqueados).
   - `party`: "Esta musica esta buenisima!", "Mira como bailo!".
   - `food.length`: "Eso es comida? Voy!", "Tengo un hambre...".
   - `f.pl` (juguete que persigue): `TH[f.pl.k]` ×2.
   - Con pareja `m`: si distancia `< w*2.5`: "Que lindo estar con <m>" si no "Donde andara <m>?"; más "Pienso en <m> todo el dia". Sin pareja: "Me siento un poco solito...", "Quien me querra?".
   - `f.rm==1`: "Esta biblioteca es muy tranquila", "Leyendo aprendo mucho".
   - `f.ct=='eat'`: "Esta comida esta riquisima", "Que buen cocinero tenemos".
   - `f.job`: `inv` → "Inventar con basura del mar es genial", otro → "Trabajar en la cafeteria cansa pero me gusta". Si `job=='inv'`: "Este taller es mi lugar favorito", "A ver que receta sale hoy"; si no, si `rm==0 && WS.job && WS.w`: "Alguien esta inventando en el taller", "Que estaran fabricando alli?".
   - `WS.rec.length && knows(f,'taller')`: "Ya hay N recetas descubiertas".
   - Juguetes del taller (`o.cr`) con los que jugó (`tc>0`): "Me encanta el <nombre>", "Los juguetes de basura reciclada son geniales" (se elige uno al azar `pk2(ow)`).
   - `f.rm==6` (cine): "Esta pelicula esta buenisima", "Estoy viendo <FMS[FM.i].n>"; si `ma=='mv'`: "Shh, estoy viendo la pelicula", "Una de <género> me tiene atrapado". Si no está en el cine y `U8`: si `knows(f,'cine')`: "Quiero ir al cine a comer pochoclos", "Viste la ultima pelicula del cine?"; si no conoce y `rand<.15`: "Dicen que hay un cine con pochoclos". Gusto por género: si `U8` y existe película `q` de `FMS` con `f.op['m'+id]>0 && knows(f,'m'+id)`: "Adoro las peliculas de <género>".
   - Juegos: `gm.k=='pg'` "Pong! Puro reflejo"; `gm.k=='an'` "Mi anguila crece y crece"; favorito `gk=fg(f)`: si `knows(f,gk)` y es `pg` "Mi juego favorito es el Pong" / `an` "Las anguilas son lo mio".
   - `fh>0`: "Estoy enharinado! Soy un rayo!", "Tengo polvo en las aletas"; `fv>0`: "Todo gira... jiji", "Hip! Quien movio el acuario?".
   - `bf`: "Me cae bien <bf.name>". `fav(f)`: "Mi juguete favorito: <TN>".
   - `f.rm==0`: si `knows 'biblioteca'` "Tengo ganas de leer otro libro"; `'cafeteria'` "Ya quiero ir a comer a la cafeteria"; `'cine'&&U8` "Extraño el cine".
   - 20 frases fijas: "Glub glub...", "Y si nado en circulos?", "Hoy es buen dia para flotar", "Vi una burbuja gigante", "El agua esta tibia hoy", "Alguien me estara mirando?", "Quiero ser mas grande", "Esa planta me saluda", "Me pica una aleta", "Cuantas burbujas habra en el mar?", "Soy un pez muy elegante", "Hoy me siento aventurero", "Por que no puedo volar?", "Alguien movio mi piedra", "Ojala llueva comida", "Me gusta la luz de arriba", "Soy veloz como el rayo (casi)", "Tengo sueno... glub", "Ese humano nos observa", "Y si hay peces mas alla del vidrio?".
   - **3 frases de `TH2`** al azar (`pk2(TH2)` ×3, pueden repetirse) — `TH2` (374) tiene 19 frases filosóficas ("Que es un acuario sino un pequeno universo?", "Si nado en circulos, avanzo o regreso?", … "Hay mas preguntas que burbujas").
   - `...deep(f)` — lista de pensamientos "profundos" (ver abajo).
   - Todas con **peso uniforme**: cada frase de `L` tiene la misma probabilidad (las que se agregan varias veces pesan más: `TH[pl.k]` ×2, `TH2` ×3).

`deep(f)` (379–381) devuelve una lista adicional (`L` local) con:
- Lab (380): si `knows(f,'laboratorio')`: si `f.kn.escaneado` → "Fui escaneado: mis colores ahora viven en otros peces", "Si me copian, sigo siendo yo?"; si no → "Un pez creado en una incubadora, tiene alma?", "La ciencia me da curiosidad y un poco de miedo".
- Ciber (381): si `knows(f,'ciber')`: `n`=posts propios; "La red es un espejo: cada like es un reflejo", "Publicar es dejar una huella en el agua"; si `n>3`: "Ya publique N veces, parece que tengo algo que decir".
- Sombrero: si lleva (`hat!=null`): "Mi <HN[hat]> dice mucho de mi", "Un buen sombrero cambia el humor"; si no y `rm==2`: "Necesito un sombrero...".
- Si `par`: "Mis padres son <par>, de ellos heredé mis colores" (el código reemplaza 'é' por 'e': `.replace('é','e')` aplicado solo al sufijo).
- `wk>300`: "Llevo <agt(wk)> trabajando, cada minuto cuenta"; `rt>20`: "He leido <agt(rt)> y siento que se poco"; `fa(f)`: "Releo a <autor> cuando dudo"; con pareja: "Con <m> el agua se siente tibia", "A veces pienso en que sera de <m> y de mi".
- "Mi edad es <agt(ag)>, el tiempo fluye como la corriente".
- `gp+tp>3`: "He jugado N partidas, ganar no lo es todo"; `fav(f)`: "El <juguete en minúscula> me hace sentir vivo"; `rp>0`: "He corrido N carreras de calculo, el mental sirve"; `np>0`: "He librado N batallas navales, la estrategia lo es todo"; `jp>0`: "He jugado N manos de blackjack, hay que saber plantarse".
- Necesidades: `fu<35`: "Me falta algo... quizas jugar", "El aburrimiento tambien es un maestro"; `hu<30`: "Pensar con hambre es dificil"; `sq<30`: "Los suenos son la otra mitad de la vida".
(La parte del cuerpo de `deep` fuera de 380–381 es de otro agente; lo anterior se leyó completo.)

---

## 15. Conocimiento (`knows`/`learnTick`/`kn`), opiniones (`op`) y afinidad — lo que toca mi rango
- `f.kn`: diccionario de conceptos aprendidos `{clave:1}`. Claves: salas (`laboratorio`,`ciber`,`biblioteca`,`centro`,`colchoneria`,`cafeteria`,`cine`), juegos (`c4 ttt hk pr bn bj pg an`), juguetes (`hueso tronco pelota harina vodka whisky`), actividades (`dormir`,`leer`,`fiesta`,`huevos`,`taller`), películas (`m<id>`), `humano`, y flags especiales (`escaneado`, `leg`).
- `knows(f,k)` (292–293): `true` si `kn[k]` o `k=='humano'`; si `kn.leg` (pez legado): `pr→U5`, `bn→U6`, `bj→U7`, `cine`/`m(acc|rom|pol|com|ter)`→`U8`, todo lo demás `true`. Si no: `jazz/rock/tango` → `vol.hd[k]` (género ya escuchado); juguetes (`harina vodka pelota hueso tronco whisky`) → `tc[k]>0`; juegos (`KGS`) → partidas jugadas `>0`; `leer` → `rt>0`; `dormir` → `sl>0`; si no `false`.
- `learnTick(f)` (294), llamado cada frame desde `misc` (352): al cambiar de tipo de sala (`f.lrm!==f.rm`) aprende las claves de `KRM[rm]` (`7:['laboratorio']`, `3:KAR`=hk,c4,ttt,pg,bn,pr,an, `5:['bj','whisky']`, `6:['cine']`, `1:['biblioteca']`, `2:['centro']`, `4:['colchoneria']`, `-1:['cafeteria']`); si duerme `dormir`; si `rt>0` `leer`; si `party` `fiesta`; huevos (`eggs.length && rm==0` o `eg>0`); taller (`rm==0 && WS.job && WS.w` o `job=='inv'`); si está viendo una película (`rm==6 && ma=='mv'`) `m<FM.id>`; marca género musical actual como oído (`vol.hd[gn]=1`); llama `cybEv(f)`.
- Efecto en diálogos: `pkD(P,a,b)` (298) filtra diálogos `d[2]` (tags de conceptos, generados por `tagAll()` 297 con la lista `KTG`) a los que **ambos** peces conocen.
- `tpnF(a,b)` (295): temas de `TPN` conocidos por ambos (si ninguno: solo `humano`).
- **Opiniones `op`**: 27 temas = claves de `rop()` (287): `jazz rock tango harina vodka dormir leer fiesta huevos c4 ttt pelota humano hk pr bn bj pg an cine macc mrom mpol mcom mter laboratorio ciber`; valor `(rand*3|0)-1` ∈ {−1,0,1} (no le gusta / indiferente / le gusta). `opn(f,t)` (299): `>0` "Me encanta <tema>", `<0` "No soporto <tema>", `0` "No tengo opinion sobre <tema>". `opx(a,b)` (300): conversación de opiniones entre dos peces (comparten tema conocido; acuerdo/desacuerdo; 60% de réplica extra si discrepan).
- `TPN` (283): 27 entradas `[nombre natural, clave, patrón]` (ej. `['el laboratorio','laboratorio','laborat|escaner|incubadora']`, `['el ciber y la red social','ciber','ciber|red social|vidrio']`, …, `['las peliculas de terror','mter','terror']`).

---

## 16. Chat humano → peces: `rp(f,s)` (190–223) y `send()` (224)
`send()`: normaliza (minúsculas, sin tildes), muestra "Tu: …" (`chat`, 4.5 s) y lo registra; elige destinatarios: peces cuyo nombre aparece como palabra completa (`wb`); si no, por prefijo/inclusión de tokens `>=3` letras (excluyendo `STOPW`); si `cmd(s, R)` interpreta un comando, termina; si no hay destinatario toma 2–4 peces al azar; responde a lo sumo **4** peces con retardos `d = .9 + i*1.7 + rand*.8` s (`rq`).
`rp(f,s)` (con `has(...)` = el texto contiene alguna de las subcadenas) en orden de prioridad:
1. Tema de `TPN` (por `s.includes(q[2])`, cadena literal) + palabras `opin|piensas|parece|gusta|odias|amas|que te` → `opn`. **Rareza**: las entradas lab/ciber tienen `|` en `q[2]`, que nunca coincide con `includes`.
2. hola/buenas/hey/buen dia · comida/hambre/comer/come · fiesta/baila/musica · amor/novi/pareja/beso (según tenga pareja `m`) · gracias · harina · vodka/alcohol/tomar · **taller/invent/receta/fabric/reciclad/basura → `wsSay(f)`** · juguetes del taller por nombre · juguete/pelota/hueso/tronco/jugar → "Mi favorito es: <TN>" · nombre/llamas/quien · como estas/que tal/como andas · sueno/dormir/cama/descans (si `sq<60` y puede, se duerme `sl=1`) · hambr/comiste/aliment (según `hu`: `<35` "Tengo muchisima hambre!", `<70` "Un poquito de hambre", si no "Estoy lleno, gracias") · divert/aburr/feliz/contento (según `fu`: `<35`, `<70`, si no) · lindo/bonito/hermos/guap/bello · chiste · adios/chau/hasta luego · te quiero/te amo/te adoro · huevo/bebe/hijo · blackjack/casino/whisky/dealer/cartas · pong · anguila · cine/pelicula · naval/barco/hundir · carrera/race/matemat/suma/… · **laborat/escaner/incubadora** ("El laboratorio me da curiosidad y un poco de miedo", "Si me escanean, que no me cambien los colores", "Quiero ver nacer a un pez de la incubadora") · **ciber/red social/vidrio/posteo/likes** ("MÁS ALLÁ DEL VIDRIO es mi red favorita", "Subi un post hoy, fijate cuantos likes tiene", "En la red todos opinan, hasta yo") · hooked/pelea/luch · 4 en linea/ta te ti · triste/mal/llor · quien eres/sos · amigo · si nada coincide: "Glub glub?", "No entiendo pero me caes bien", "Interesante... glub", "Eso se come?".

---

## 17. Carta (`card(f)`, 183–185) — qué hace al abrir
`cf=f; lbt=now;` dibuja preview; rellena `#kn`, `#ks`, `#kf`, `#kh`, `#kj`, `#kt` (nuevo `thk(f)`), llama `bars(f)` (que rellena `#he`, `#ka`, `#kq`, `#ku`, barras, `#ke`) y muestra `#kd` (`display:flex`).
Modo CARTAS (`#bc`): al tocar un pez en el canvas abre su carta.

---

## 18. Sombreros (parte visible aquí)
- `f.hats` array de ids 0–14; `f.hat` puesto (null = ninguno). `HN` (368): Boina, Copa, Gorra, Fedora, Paja, Corona, Gorro de lana, Fiesta, Vaquero, Pirata, Chef, Bruja, Mago, Panama, Casco. Cada uno una matriz en `HTG` (369) con su paleta. `hatG(ctx,id,x0,y0,px)` dibuja.
- Render (84): `px=max(2,s.sz)`; posición `x = f.w*.12 - 4.5*px`, `y = -f.h/2 - (n-1)*px` donde `n` = filas del sombrero; se escala y espeja junto al pez.
- UI: `#kh2` SOMBREROS → ventana `#mh` con la lista (`hats()` 384): "Sin sombrero" + los que posee; botón PONER/PUESTO; pide confirmación (`ask`). Sin sombreros: "<nombre> todavia no tiene sombreros. Puede conseguirlos en el centro comercial o recibirlos de regalo."
- Cambia solo: `hc` (misc 352): cada `180+rand*420` s, 80% de probabilidad si tiene sombreros: elige al azar entre `[null,...hats]`; si cambia y es un sombrero real, 60% dice "Hoy me pongo mi <sombrero>".
- `gift(a,b)` (382): regalo de sombrero de `a` a `b` (uno que `b` no tenga); 70% que `b` se lo ponga; diálogo "Te regalo mi <sombrero>, <b>" + respuesta de agradecimiento.
- Compra en el centro comercial: `shop(f,i,br)` (385) y tiendas `ST`.

---

## 19. Huevos, herencia y árboles familiares (resumen de lo conectado a mi rango)
- `layEgg()` (245, cada `emt`: inicial 150 s; reinicio `120+rand*180` s; si falla `emt=14`): parejas con `f.id>f.mate.id`, ambas despiertas, fuera de partida, **en sala 0**; "ok" si ambos `sat()`; si ninguna está `ok`: solo con 30% se usa una pareja cualquiera (`cp`). **Tope 60 peces** (`fish.length>=60` → no pone). Huevo `{x,y,vy:0,t:40,a,b}`, 40 s para eclosionar.
- `hatch(e)` (246): hijo `mk(mix(a.s,b.s),'Bebe',{v:(a.spd+b.spd)/2*(.85+rand*.3), p:'A y B', pa:[a.id,b.id]})` en la posición del huevo; 8 partículas y corazón dorado; `save()`; abre su carta (el nombre 'Bebe' se edita en la carta). El hijo no hereda `op`, `kn`, `gf` (se sortean).
- El botón **HUEVO** `#he` de la carta (658) provoca un huevo de esa pareja si ambos `sat()` y `eg<=0`.
- Árboles genealógicos: usan `f.pa` (ids) y `f.par` (texto); `#mt`, `#bt` ARBOLES en el listado de peces (664).
- Texto `Hijo de` en carta: ver Dudas.
- Nacimientos del laboratorio: el huevo del lab (`L.eg`, 80 s) se crea con la spec elegida (`LIC` 4000 TGPESOS) — `labTick` (otro agente).

---

## 20. Lista de funciones principales (rango 1–200 + las que lo rodean)

| Función | Línea | Qué hace |
|---|---|---|
| `rs()` | 4 | ajusta canvas al contenedor `#w` |
| `spr(s)` | 15 | genera el canvas-sprite del pez desde `{sh,pt,sz,b,f,p}` |
| `mk(s,name,o)` | 27 | crea y registra un pez (modelo completo) |
| `save()` | 28 | guarda `acuario8` (+ `savew`) |
| `up(dt)` | 32–64 (continúa 255–264) | lógica por frame |
| `dr()` | 66–94 | dibuja la escena de la sala `room/ri` |
| `fr(n)` | 96 | bucle `requestAnimationFrame` (dt máx .05) |
| `P(e)` | 98 | coordenadas del puntero en px lógicos |
| `sv()`, `setV()` | 122–123 | guarda volumen; aplica ganancias |
| `au()` | 124 | crea/reanuda AudioContext y arranca la música |
| `mf`, `tn`, `nz`, `dm` | 125,126,138,139 | MIDI→Hz, oscilador con envolvente, ruido, batería |
| `sfx(k)` | 127 | efectos de sonido (click, eat, touch, pour, add, party) |
| `K(r,q)` | 131 | construye acorde plegado a 60–77 |
| `mbp,mtn,mva,mmd,ad` | 140–144 | BPM/tono/modo/densidad efectivos; transposición |
| `note(s,t)` | 146 | programa bajo/acorde/batería/melodía de un paso |
| `mcf()` | 150 | panel de tempo, densidad, escala |
| `mus()` | 161 | planificador de música (setInterval 50 ms) |
| `deco()` | 163 | dibuja algas/coral/castillo |
| `toysDraw()` | 169 | dibuja juguetes y la caja |
| `brk`, `setMate`, `autoPair` | 170–172 | parejas |
| `rd()` | 173 | reparte estilos de baile |
| `ak`, `af` | 174 | clave y valor de afinidad |
| `thk(f)` | 176 | pensamiento aleatorio ("Está pensando") |
| `card(f)` | 183 | abre la ficha del pez |
| `rt()` | 187 | tiempos iniciales de juguetes (helper) |
| `fav(f)` | 188 | juguete favorito |
| `bubble(t,cx,by)` | 189 | dibuja globo de texto (líneas de 16 chars) |
| `rp(f,s)` | 190 | respuesta del pez a un mensaje del humano |
| `send()` | 224 | procesa mensaje de chat (elige peces, retrasos) |
| `agt(s)` | 288 | formatea segundos (seg/min/h) |
| `fg(f)` | 289 | juego favorito (más jugadas + 1.5 si coincide con `gf`) |
| `fa(f)` | 290 | autor favorito (si `rt>=20`) |
| `knows`, `learnTick` | 292, 294 | conocimiento |
| `opn`, `opx`, `rop`, `opFix` | 299, 300, 287, 1231 | opiniones |
| `pickToy`, `pickAu` | 302, 303 | elección ponderada de juguete / autor |
| `goTrip(f,r)` | 304 | inicia viaje a sala tipo r (80% arrastra a la pareja) |
| `ser(f)` | 378 | serializa pez |
| `hatG`, `hats`, `gift`, `ask` | 377,384,382,383 | sombreros y confirmaciones |
| `og`, `pv`, `pal`, `sw`, `sync`, `closeCreator` | 607,608,613,612,609,838 | creador |
| `thm`, `thu` | 646, 647 | temas de interfaz |
| `nbr`, `RI`, `rtI`, `hopF`, `dorI`, `syncU`, `frameWall` | 672–680 | habitaciones/viajes/puertas |

---

## 21. Dudas / rarezas detectadas
1. **Carta "Hijo de" duplicado**: el `<span>` de la sección dice "Hijo de" y `#kh` se rellena con `'Hijo de '+f.par` (185), o "Pez fundador (sin padres)". El texto visible queda "Hijo de" / "Hijo de A y B". Posible redundancia estética, no bug funcional.
2. **`TPN[..][2]` con `|`** (lab y ciber): se usa `s.includes(q[2])` literal en `rp` (191), por lo que "laborat|escaner|incubadora" y "ciber|red social|vidrio" nunca coinciden como cadena; esos temas se resuelven por las ramas `has(...)` de 216–217 (que sí funcionan). La parte de "opinión" por TPN para lab/ciber solo funciona si el jugador escribe literalmente esa cadena.
3. **`slt=20`** se declara en línea 23 pero no aparece usado en 1–200 (ni en otros sitios por grep: solo en la declaración).
4. **Afinidad entre salas**: el cálculo de afinidad (línea 37) usa distancia `x,y` sin comparar `rm`/`ri`, así que peces en salas distintas con coordenadas parecidas suman afinidad entre sí. Además `af()` no tiene tope.
5. **`mk` con `o.i` y sin `kn`** da `{leg:1}`: "peces legado" saben todo (según `U5..U8`), incluidos `laboratorio` y `ciber`; en `thk` esas ramas están protegidas por `U9`/`U10` para evitar hablar de salas que no existen.
6. **`thk` siempre mete** "Me gustaria que me escaneen un dia" y "Me gustaria ser famoso en la red del vidrio" aun sin laboratorio/ciber desbloqueados (línea 182).
7. **`TH[f.pl.k]`** para juguetes del taller: `TH` se amplía con `Object.assign(TH,{cangrejo:…,sonajero:…})` en la línea 1001, así que sí hay frase; si en el futuro se agrega un juguete a `NT` sin su frase en `TH`, `thk` devolvería `undefined`.
8. **Texto sin tildes**: casi todo el copy del juego no usa tildes/ñ (excepción: MÁS ALLÁ DEL VIDRIO, "Extraño el cine" en 182, y la UI estática de `head.html`). En `deep` (381) el literal `', de ellos heredé mis colores'` lleva `.replace('é','e')` (por precedencia aplica solo al literal, no al nombre de los padres): era un parche para quitar la tilde.
9. **Persistencia**: no se guardan `rm/ri` de peces, `sl`, `job`, `eggs` (huevos del acuario), ni timers (`hn,hc,pn,keep,eg`); al recargar todos los peces aparecen en el acuario principal (`rm=0, ri=1`) despiertos y sin trabajo.
10. **`ul` orden** `[U2,U3,U1,U4,U5,U6,U7,U8,U9,U10]` es distinto al numérico; si se agrega U11 hay que mantener el orden histórico. `syncU()` pisa U1,U2,U3,U4,U7,U8,U9,U10 tras cargar (según `RM`), así que solo U5/U6 dependen realmente de `ul`.
11. **Estado de partida `ul` de salas** (`RM`): si `d.rms` está vacío se reconstruye con `RM` por defecto `[sala1(t0), sala2(t1 biblioteca)]` + salas según flags `U*` (migración de partidas viejas).
12. **`mv`**, **`fxt/fx`**, **`cv`**, **`cs2`**: propiedades sin uso visible en 1–200.
13. `#bm` (+ PEZ) está deshabilitado visualmente (opacity .4) pero **sí** tiene `onclick` (muestra aviso 4 s). La rama de creación de pez libre dentro de `#ad` (622) está viva pero no se puede alcanzar desde la UI normal salvo que otro código abra `#m` en modo normal (`LABM==null`) — hay que verificarlo en las otras partes.
14. En `#mr`, las pestañas `rt3`…`rt8` no tienen handler en 644 (solo `rt1`,`rt2`); sus handlers deben estar en otra parte (p. ej. dentro de `rank()` 273 o ≥ línea 650).
15. `sfx('eat')` tiene antirrebote por `T-ls<.12` y `ls=T`; el resto de efectos suena sin límite.
16. `thk` pensamientos del tipo "Me comentaron el post…" dependen de `NET.p[i]` con campos `a` (autor id; 0 = humano), `lk` (array de ids o `'yo'`), `cm` (array de `{a,...}`) definidos en 842 (ciber).
