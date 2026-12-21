# PARTE 4 — game.js líneas 670–836 (más piezas de contexto leídas fuera de rango)

Cobertura: habitaciones compradas / mapa en grilla / compuertas, sonidos de minijuegos, VISTA DE MESA (con REORGANIZAR y VENDER), partida completa en `.txt` (exportar/importar), LABORATORIO (escáner + incubadora + desbloqueos del creador).
Todo está leído del código; los números de línea son los de `game.js` (aprox. ±1). Las líneas 670–836 son las nuevas (`v15` mapa/mesa, `v34` laboratorio). Cuando cito líneas fuera del rango es solo para explicar de qué dependen estas piezas.

Constantes de lienzo (línea 3): `W=300`, `H=500`, `D=min(devicePixelRatio,3)`. `SAND=40` (alto de la arena, línea 2). Todas las coordenadas de abajo están en esas unidades lógicas. `WM=10` (L671) = grosor del marco/pared.

---

## 0. Modelo de datos de habitaciones (lo que usa todo el resto)

Declaración global (L23): `RM=[{id:1,t:0,gx:0,gy:0}]`, `rid=1`, `ri=1`, `room=0`, `MZ=false`, `TM=null`, `LBG={sc:null,eg:null}`, flags `U1..U10`.

* `RM` = array de habitaciones. Cada una: `{id, t, gx, gy}` (+ `sold:true` temporal durante REORGANIZAR).
  * `id`: entero único, se incrementa con `rid` (`++rid`). La habitación id **1** es SIEMPRE el acuario original (t=0): no se puede vender ni guardar en la bandeja.
  * `t` = tipo de habitación (**no confundir con `room`**, que es el tipo de la habitación que se está viendo; `ri` es el id de la que se está viendo).
  * `gx,gy` = coordenadas en la grilla del mapa/mesa (enteros, pueden ser negativos). Si `gx==null` (y `gy==null`) la habitación está **comprada pero en la BANDEJA** (no colocada): no existe para el mundo (no se simula, no hay compuertas hacia ella, no cuenta para `U*`).
* Tipos `t` (tabla `RNm`/`RFn`/`RCo`, L~700, y precio `RP`, L981):

| t | Etiqueta corta (RNm) | Nombre (RFn) | Color mesa (RCo) | Precio compra (RP) | Venta (RP/3 redondeado) | Flag U |
|---|---|---|---|---|---|---|
| 0 | ACUA | Acuario | #3a8dff | 1000 (no comprable en el menú) | 333 (pero id 1 no se vende) | — |
| 1 | BIBL | Biblioteca | #8a5aa8 | 1200 | 400 | (siempre existe en partida nueva) |
| -1 | CAFE | Cafeteria | #c97b3a | 1500 | 500 | U1 |
| 2 | MALL | Centro comercial | #e05a8a | 2000 | 667 | U2 |
| 3 | ARCA | Arcade | #3aa86b | 2000 | 667 | U3 |
| 4 | COLC | Tienda de colchones | #7a8fd0 | 1500 | 500 | U4 |
| 5 | CASI | Casino | #b02a3a | 3000 | 1000 | U7 |
| 6 | CINE | Cine | #8a1a2c | 5000 | 1667 | U8 |
| 7 | LAB | Laboratorio | #2fb8c9 | 8000 | 2667 | U9 |
| 8 | CIBER | Ciber | #6a5acd | 6000 | 2000 | U10 |

  * `U5` y `U6` existen como variables (L23) pero **`syncU` no las calcula** (ver abajo); se guardan en `ul` igual.
* Menú de compra (`buyRooms`, L1032; no es mi rango pero es de donde nacen las habitaciones): orden de la lista `[1,-1,2,3,4,5,6,7,8]` (no ofrece t=0). Cada compra hace `RM.push({id:++rid,t,gx:null,gy:null})`, `save()`, y dice "esta en la bandeja de REORGANIZAR". Se pueden comprar **varias de cada tipo** ("tienes N").
* **`syncU()`** (L674): recalcula flags según habitaciones *colocadas*: `U1=hay t==-1 con gx!=null`, `U2=t==2`, `U3=t==3`, `U4=t==4`, `U7=t==5`, `U8=t==6`, `U9=t==7`, `U10=t==8`. (`U5,U6` no se tocan.) Una habitación en bandeja NO activa su flag. Los flags `U*` los usa el movimiento de peces (L52: un pez cancela un viaje `f.trip` hacia un tipo si ese flag es false; además para t=2 (mall) cancela si el destino tiene ≥20 peces).
* Guardado de habitaciones en `localStorage['acuario8']`: campos `rms:RM`, `rid`, y `ul:[U2,U3,U1,U4,U5,U6,U7,U8,U9,U10]` (en ese orden raro, 0/1). Carga (L29): si `d.rms` existe y no está vacío, `RM=d.rms; rid=d.rid||max(id)`; si no (partidas viejas) se reconstruye: `RM=[{1,t:0,0,0},{2,t:1,1,0}]`, `rid=2`, y según `U1`→cafetería en (-1,0); `U2`→mall (0,-1); `U3`→arcade (1,-1); `U4`→colchones (-1,-1); `U7`→casino (2,-1). Luego `syncU()`.

### Helpers de grilla (L671–677)
* `DX={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}`.
* `RI(id)` (L672): `RM.find(r=>r.id==id)`.
* `nbr(id,d)` (L673): vecino de la habitación `id` en dirección `d` (L/R/U/D): `RM.find(r=>r.gx===a.gx+dx && r.gy===a.gy+dy)`; devuelve `null` si la habitación origen no existe o no está colocada. Vecinos sin colocar nunca matchean (`null!==número`). **Las habitaciones se conectan automáticamente por adyacencia en la grilla**: no hay que "conectar" nada; si dos casillas se tocan por un borde, hay compuerta abierta entre ellas.
* `rtI(f,d,pref)` (L675): BFS (búsqueda en anchura) desde la habitación actual del pez `f.ri` hasta una habitación de tipo `d`. Orden de expansión `'LRUD'`. Si `pref` es un id válido cuyo tipo es `d`, el destino debe ser EXACTAMENTE esa habitación (`pt`); si no, destino = cualquier habitación de tipo `d`; y si `d===-1` (cafetería) además exige `cfOk(a.id)` (cafetería abierta: `CF.ok`, ver bag). No considera la habitación inicial como destino (`id!=s.id`). Devuelve el **id de la primera habitación del camino** (primer salto) o `null`. Si el pez no está en una habitación colocada, `null`.
* `hopF(f,d,pref)` (L676): llama a `rtI`; si null → `f.ti=null` y retorna null; si no → `f.ti=<id del siguiente cuarto>` y retorna el **tipo** `RI(n).t` del siguiente cuarto (eso se guarda en `f.trip`). Es decir `f.trip` = tipo del próximo cuarto, `f.ti` = id del próximo cuarto.
* `dorI(f)` (L677): dirección ('L','R','U','D') de la compuerta que lleva de `f.ri` a `f.ti` (requiere que ambos estén colocados y a distancia 1); si no son adyacentes `null` (entonces el movimiento cancela el viaje).

### Cómo cruzan los peces las compuertas (fuera de rango, L52/L59; para entender)
* L52: con `f.trip!=null` y sin juego: el objetivo (`tx,ty`) es el borde de la compuerta: L → `(WM+6, H*.5)`, R → `(W-WM-6, H*.5)`, U → `(W*.5, WM+4)`, D → `(W*.5, H-SAND+4)`.
* L59: cuando llega (L: `x<WM+w/2+8` y `|y-H/2|<H*.12`; R análogo; U: `y<WM+h/2+8` y `|x-W/2|<30`; D: `y>H-SAND-h/2+3` y `|x-W/2|<30`) se teletransporta a la pared opuesta de la nueva habitación (30 px adentro: L→`x=W-WM-w/2-30`, R→`x=WM+w/2+30`, U→`y=H-SAND-h/2-30`, D→`y=WM+h/2+30`), `f.rm=RI(f.ti).t; f.ri=f.ti; ctxSet(f.ri)`, `f.rcw=45` si cafetería/casino, `f.cx=2` (cooldown de cruce), limpia `ct`,`ma`,`slot`; `rd=0` si biblioteca; si cafetería y sin job → `cafeJoin(f)`. Si el cuarto es 2,3,4,5,6,7,8 asigna `f.mt` (tiempo de permanencia, segundos): CIBER(8) `160+rand*160`; LAB(7) `80+rand*120`; MALL(2) `55+rand*90`; CINE(6) `200+rand*220`; ARCADE(3) y CASINO(5) `140+rand*200`; resto (colchones 4 y otros) `100+rand*160`.
* Destinos con trabajos (L52): `f.job=='scan'` → tipo 7 (con preferencia `f.jri` = id del lab elegido), `'deal'`→5, `'inv'`→0, otros→-1 (cafetería: cook/serve).

---

## 1. Compuertas / marco de habitación — `frameWall()` (L680–688)

Se llama en el dibujo normal de cada habitación (L79 `frameWall();`) tras el fondo. Dibuja el marco y las 4 compuertas.

* Marco: rectángulos `#081530` de grosor `WM=10` por los 4 lados; borde claro `#c9d6ea` (lineWidth 3) en `strokeRect(m-1.5, m-1.5, W-2m+3, H-2m+3)`.
* `cx=round(W/2)=150`, `cy=round(H/2)=250`.
* Para cada `d` en `'LRUD'`: `op=!!nbr(ri,d)` (abierta si hay vecino colocado en esa dirección). `v` = pared vertical (L/R). Rectángulo de la compuerta `(gx,gy,gw,gh)`: `gw=v?8:60`, `gh=v?60:8`; `gx = L: m-5=5 | R: W-m-3=287 | U/D: cx-30=120`; `gy = U: m-5=5 | D: H-m-3=487 | L/R: cy-30=220`.
  * **Abierta**: dibuja una "puerta" de 60 px de largo sobre la pared (`#2c4a7a` con rayas `#3d6199` cada 8 px, 3 px de grosor) y el hueco oscuro `#0b1d3d` encima.
  * **Cerrada**: barrotes grises `#8a8fa3` con rayas `#4b5066` cada 10 px (2 px).
  * Siempre: tapitas doradas `#ffd35a` en los extremos de la compuerta.
* **Click del usuario en compuertas** (L99, fuera de rango): zonas — L: `|y-H/2|<30 && x<WM+40(=50)`; R: `|y-H/2|<30 && x>W-WM-40(=250)`; U: `|x-W/2|<30 && y<WM+46(=56)`; D: `|x-W/2|<30 && y>H-SAND-62(=398) && y<H-SAND-14(=446)`. Si hay `nbr(ri,d)`: `ri=nb.id; room=nb.t; lbt=performance.now(); sfx('touch')`.
* `ctxSet(ri)` cada cuadro en `dr()` (L66) sincroniza el "mundo/bolsa" de la habitación visible (ver §6).

---

## 2. Sonidos de minijuegos (L690–716)

Bus propio **sin filtro** (`gg`, creado en `au()` L124: `gg=AC.createGain(); gg.connect(AC.destination)`), y un filtro pasa-bajos sobre el bus de efectos del acuario (`sg → lp → destination`).

* `NB=null` (buffer de ruido, se crea perezosamente), `lpS=0` (L120). `vol={m:.5,s:.7}` (música, sfx), se guarda en `localStorage['acuario8v']`.
* **`lpUpd()`** (L691): `w = OV?1:0` (OV = overlay del minijuego abierto). Si `w!==lpS`: `lp.frequency.setTargetAtTime(w?2200:20000, now, .06)` y `sg.gain.setTargetAtTime(vol.s*(w?.6:1), now, .06)`. Es decir: cuando hay un minijuego abierto, los sonidos del acuario se amortiguan (lowpass 2200 Hz) y bajan 40 %; cuando no, vuelven a 20000 Hz y 100 %.
* `sfx(k)` (L127, no mío): `bs = (OV && (SG===OV || UIOV)) ? gg : sg` → los sonidos internos del minijuego (stepG envuelve `SG=g`, L972; y clicks en `#gv` ponen `UIOV=true` un tick) van a `gg` (sin filtro); los externos a `sg`.
* `gtn(f,t,d,ty,v,o)` (L692) = `tn(f,t,d,ty||'square',v||.2,o,gg)`: oscilador con ataque 15 ms, caída exponencial a .001, `o` = frecuencia final (glide lineal).
* `gnz(t,d,v,f,ty)` (L693): ruido blanco (buffer de .3 s `Math.random()*2-1`), filtro biquad tipo `ty||'highpass'` en frecuencia `f`, ganancia `v` → .001 exponencial en `d`, `stop(t+min(d,.28))`.
* **`gsfx(k)`** (L694): helper `S(n,d,tt,o,ty,v)` = tono MIDI `n` (frecuencia `mf(m)=440*2^((m-69)/12)`, L125), duración `d`, inicio relativo `tt`, `o` = MIDI final (glide; 0/undefined=sin glide), tipo, volumen. `A(arr,d,st,ty,v,t0)` = arpegio: cada nota `d` (def .09), separación `st` (def .07), desplazamiento `t0`. Tabla (n=MIDI):
  * `drop` (ficha cae en 4 en línea): `S(81,.14,0,64)` (glide 81→64), + ruido `gnz(t+.12,.05,.15,1800)`.
  * `mark` (marca en Ta-te-ti): `S(79,.06)`; `S(86,.08,.06)`.
  * `start` (inicio de partida): `S(72,.1)`, `S(72,.1,.16)`, `S(84,.22,.32)`.
  * `win`: `A([72,76,79,84,88],.12,.09)`.
  * `lose`: `S(67,.18)`, `S(64,.18,.17)`, `S(60,.18,.34)`, `S(55,.4,.51,48,'sawtooth',.18)`.
  * `draw`: `S(67,.15)`, `S(67,.2,.2)`.
  * `fan` (final cuando solo mirás / peces entre sí): `A([72,79,84],.1,.08,'square',.12)`.
  * `hit` (golpe Hooked Up): `gnz(t,.12,.35,500)` + `S(55,.14,0,38,'sawtooth',.22)`.
  * `crit`: `gnz(t,.22,.45,300)`, `S(60,.2,0,36,'sawtooth',.25)`, `S(91,.08,.02,0,'square',.12)`, `S(96,.1,.1)`.
  * `block`: `S(96,.05,0,0,'square',.18)`, `S(84,.1,.05,0,'triangle',.2)`.
  * `exh` (agotado): `S(64,.4,0,46,'triangle',.25)`.
  * `ok`: `S(79,.07)`, `S(86,.1,.07)`.
  * `bad`: `S(45,.22,0,38,'sawtooth',.2)`.
  * `miss` (agua, Batalla Naval): `gnz(t,.22,.3,700,'lowpass')` + `S(70,.12,0,58,'sine',.15)`.
  * `bhit` (impacto en barco): `gnz(t,.25,.4,200,'lowpass')` + `S(48,.25,0,30,'sawtooth',.28)`.
  * `sink`: `gnz(t,.28,.45,150,'lowpass')`, `S(46,.3,0,28,'sawtooth',.3)`, `A([72,67,62,55],.12,.1,'square',.14,.2)`.
  * `card` (reparte carta blackjack): `gnz(t,.05,.25,4000)` + `S(90,.03,0,0,'square',.08)`.
  * `bust` (se pasa de 21): `S(52,.25,0,40,'sawtooth',.22)`, `S(46,.35,.18,34,'sawtooth',.22)`.
* **`mgSnd()`** (L715–728; se llama cada cuadro en `fr()` L96 después de `up(dt)`): detecta eventos del juego abierto (`OV`) comparando con el estado del cuadro anterior guardado en `MSN` (`WeakMap` por juego).
  * Siempre arranca con `lpUpd()`. Sale si no hay `OV`, audio o `gg`.
  * `k=g.k` (clave del juego): `c4`=4 en línea, `ttt`=Ta te ti, `hk`=Hooked Up, `pr`=Pez-Race, `bn`=Batalla Naval, `bj`=Blackjack, `pg`=Pong, `an`=Anguilas (serpiente) (nombres en `GNM` L415 y L845/1082).
  * Contador `cnt` según juego: c4/ttt: casillas ocupadas de `g.bd`; pr: `g.pos[0]+g.pos[1]`; pg: `g.tot` (rebotes) y `snk` = `sc[0]+sc[1]` (puntos); an: `g.eat`; bn: celdas disparadas en `g.sh[0]`+`g.sh[1]`, `hit`=suma de `q.hits` de las flotas `g.fl`, `snk`=barcos con `q.sunk`; bj: cartas totales `pl[].h.length + dh.length`.
  * `cur={t:T,ph:g.ph,cnt,hit,snk,an:g.an,cl:(g.cl||[0,0]).slice(),seen}`.
  * Si no había estado previo `s` o `T-s.t>.5` (el juego estuvo >0,5 s sin observarse): solo marca los textos flotantes `g.ft` existentes como vistos, guarda estado y **no suena nada**.
  * Cambio de fase `g.ph!==s.ph`: a `'play'` (y no bj) → `start`; a `'end'`: si bj → busca el primer jugador sin pez (`!q.f` = el humano) y según `q.res` (`win`/`lose`/otro=draw) suena `win`/`lose`/`draw`; si no hay humano pero `g.w>0` → `fan`; otros juegos → si `g.hum` (hay humano jugando): `g.w==1`→`win`, `g.w==2`→`lose`, si no `draw`; si no hay humano → `fan`.
  * Por juego: c4/ttt → si `cnt` sube: `drop` (c4) / `mark` (ttt). pr → si `g.cl[i]` sube >.1 para i=0,1: `ok` si `g.fb[i]==1` si no `bad`. hk → por cada texto flotante nuevo `g.ft[]`: texto `/AGOTADO/`→`exh`, `/BLOQ/`→`block`, `e.c` truthy→`crit`, resto `hit`. bn → si `cnt` sube: si `snk` subió `sink`, si `hit` subió `bhit`, si no `miss`. pg → si subió `snk` (punto) `hit`; si no, si subió `cnt` (rebote) `ok`. an → si sube `eat`: `ok`. bj → si `cnt` sube `card`; si `g.an` cambió y su texto `/PASO/` → `bust`.
  * `MSN.set(g,cur)` al final.

---

## 3. VISTA DE MESA (mapa del mundo) (L718–768)

Es una pantalla aparte (`MZ=true`) que reemplaza el dibujo normal (`dr()` L69: `if(MZ){mzDraw();return}`; los eventos de puntero también: `onpointerdown/move/up` L99/L110/L111 derivan a `mzDown/mzMove/mzUp`).

### Entrada/salida
* Botón `#ti` (HTML, `aria-label="Vista de mesa"`, contiene `canvas#tic` 16×16) → `setMZ(!MZ)` (L723). `drawTi()` (L719–721) pinta el ícono 16×16 pixel-art: `T_` = mesita (cuando `MZ` es false) y `A_` = pecera (cuando `MZ` true). Colores `P`: w #c98a4a, d #7a4d24, g #bfe4ff, b #3a8dff, B #1d5fbf, y #e9c97a, o #ff8a1f, k #081530.
* **`setMZ(v)`** (L722): `if(RG&&!v) RM=JSON.parse(RG.snap)` (salir de la mesa durante REORGANIZAR **descarta los cambios** sin confirmar y sin pagar ventas); `MZ=v; TM=null; RG=null;` `#bar` display none si v (sino ''), `#tbar` display grid si v (sino none), `#rbar` y `#mp` ocultos; `drawTi()`.
* El intervalo de 300 ms (L1249) oculta `#ti` si hay algún menú abierto o `MZ&&TM=='reorg'`; también oculta `#tg`.
* Barras (HTML): `#tbar` = `#vb1` "COMPRAR PEZ" (`buyFish()`), `#vb2` "HABITACIONES" (`buyRooms()`), `#vb3` "REORGANIZAR". `#rbar` = `#vq1` "CONFIRMAR", `#vq2` "DESHACER".

### Layout — `mzLay()` (L724–726)
Devuelve `{a,c,cols,rows,cs,ox,oy,top,bot,tray}`:
* `pl` = habitaciones colocadas; `a,b` = min/max `gx`; `c,d` = min/max `gy`; en REORGANIZAR (`TM=='reorg'`) se agrega 1 casilla de margen por cada lado (`a--,b++,c--,d++`) para poder colocar afuera.
* `cols=b-a+1`, `rows=d-c+1`; `top=58`; `bot=H-(rg?150:74)` = 350 en reorg / 426 normal; `aw=W-48=252`; `ah=bot-top-20`; **tamaño de celda `cs = max(22, min(72, floor(aw/cols), floor(ah/rows)))`**; `ox=round((W-cols*cs)/2)`; `oy=round(top+10+(ah-rows*cs)/2)`; `tray=H-88=412`.
* `mzCell(L,px,py)` (L728): `{gx:floor((px-ox)/cs)+a, gy:floor((py-oy)/cs)+c}` o null si queda fuera de `cols×rows`.
* `mzReg(L)` (L729): rectángulo de **VENDER**: `{x:W-78, y:L.tray-54, w:72, h:50}`; `mzInReg` agrega 8 px de tolerancia.
* `mzSellP(r)` (L730): `round((RP[r.t]||0)/3)` = **precio de venta = 1/3 del precio de compra** (tabla arriba).
* `mzTray(L)` (L731): habitaciones no colocadas y no vendidas (`gx==null && !sold`), tamaño `s=max(26,min(52,floor((W-66)/max(1,n))-6))`, posiciones `x=54+i*(s+6)`, `y=L.tray+22`.

### Dibujo
* `roomPrev(k,t,x0,y0,s,fs)` (L732–748): ilustración de cada tipo en cuadrícula 48×48 escalada a `s` (`u=s/48`): acuario (agua azul, arena, plantas; hasta 3 peces reales `fs` con sus sprites, o peces genéricos naranja/amarillo/rosa si no hay), cafetería (piso ajedrez, barra, 4 mesas con sillas rojas), biblioteca (estantería con libros de colores), mall (3 vidrieras), arcade (3 máquinas), colchones (4 camas), casino (mesa verde con cartas/fichas), lab (heladera/escáner `#4dffb8`, mesa, matraz), ciber (2 monitores `#3df5c8`/`#ff9ae0`, mesa, teclado), cine (cortinas rojas, pantalla, butacas). Fondo = `RCo[t]`.
* `mzTile(r,x0,y0,s,al)` (L749–751): recuadro `#081530` + color + preview con los peces de esa habitación (`fish.filter(f=>f.ri==r.id)`), brillo superior, etiqueta `RNm[t]` (Press Start 2P 5px si s<34 si no 6px), y si `s>=34` cantidad de peces en dorado `#ffd35a`.
* `mzDraw()` (L752–767): fondo `#1a1226` con rayas; mesa de madera (tablero `#9a6a35` con franjas `#8f6030/#a3733c`, patas); casillas colocadas (con la habitación actual `r.id==ri` resaltada con borde dorado `#ffd35a`, salvo en reorg); **marcas doradas 8×8 en el borde compartido** entre habitaciones adyacentes (a derecha y abajo) = compuertas. En reorg: grilla punteada, casilla de destino verde (`good=!o||dg.from=='g'`, o sea libre, o ocupada pero arrastrando desde la grilla = intercambio) o roja (ocupada y venís de la bandeja), panel BANDEJA (`H-88`, 80 de alto, texto 'BANDEJA' o '(vacia)'), zona VENDER ('VENDER 1/3', ícono de caja registradora, acumulado `+N$` de ventas pendientes y, al arrastrar sobre ella, `+precio$` del cuarto; para id 1 no muestra precio), habitación arrastrada semitransparente (alpha .85) siguiendo el dedo. Títulos: 'VISTA DE MESA' (10px dorado, y=26) y subtítulo y=44: en reorg `ARRASTRA LAS HABITACIONES`, normal `TOCA UNA HABITACION PARA IR`; si hay mensaje `mzm` activo (`mzSay`) se muestra en blanco en lugar del subtítulo. `mzm={t,l:3}` y `l` baja **.016 por cuadro de dibujo** (no por dt: dura ~3 s a 60 fps, menos en pantallas de alto refresco).

### Interacción
* **`mzDown(e)`** (L769): `au()` (activa audio), `setPointerCapture`. Modo reorg: busca primero tarjeta de la bandeja (`from:'t'`) y si no la habitación en la casilla de la grilla (`from:'g'`, solo si `p.y<L.tray`); crea `RG.drag={id,from,x,y}`. Modo normal: tocar una habitación → `ri=r.id; room=r.t; setMZ(false); lbt=performance.now(); sfx('touch')` (viajás a esa habitación).
* `mzMove` actualiza `RG.drag.x/y`.
* **`mzUp(e)`** (L772–775): al soltar:
  1. Sobre la zona VENDER → `mzSell(r)`.
  2. Abajo de la bandeja (`p.y>=L.tray`): si `r.id==1` → mensaje 'El acuario no se puede guardar'; si no, `gx=gy=null` (a la bandeja; `sfx('touch')` si estaba colocada).
  3. Sobre una casilla: si está ocupada por otra: si venís de la grilla **intercambian** posiciones (`sfx('touch')`), si venís de la bandeja → 'Ese lugar esta ocupado'; si está libre → se coloca (`sfx('touch')`). Fuera de la grilla: no pasa nada.
  * No hay restricción de adyacencia al colocar (se pueden dejar habitaciones aisladas; `fixFish` se ocupa de los peces al confirmar).
* **`mzSell(r)`** (L776): id 1 → 'El acuario no se puede vender'. Si no, diálogo (`dlg`, la versión de L1012) "Vender {RFn} por {pr} TGPESOS?" / "Se cobra al confirmar los cambios." botones CANCELAR / SI, VENDER. Al confirmar (solo si `RG` y `RM.includes(r)` y no vendida): `r.sold=true; r.gx=r.gy=null; RG.sold.push({id,p})`; `sfx('add')`; mensaje 'Vendida: +N$ al confirmar'. No se paga aún.
* **REORGANIZAR** `#vb3` (L789): `TM='reorg'; RG={snap:JSON.stringify(RM),drag:null,L:null}`; muestra `#rbar`.
* **DESHACER** `#vq2` (L790): `RM=JSON.parse(RG.snap); RG.drag=null; RG.sold=[]`; mensaje 'Cambios deshechos' (sigue en modo reorg).
* **CONFIRMAR** `#vq1` (L791): `sd` = suma de `RG.sold[].p`; si `sd>0` → `RM=RM.filter(r=>!r.sold)` (las vendidas se borran de verdad); `RG=null; TM=null; fixFish();` si `sd>0` → `addT(sd)` (cobra); `syncU(); save();` muestra `#tbar`, oculta `#rbar`; mensaje 'Cambios guardados'; `sfx('add')`.
* **`killGm(f)`** (L778): aborta cualquier juego (`G`, `GAS`, overlay `OV`, blackjack `BJ`) en el que participe el pez `f`; pone `f.gm=null`.
* **`fixFish()`** (L779–781): BFS desde la habitación id 1 por adyacencia (`nbr`) → conjunto `ok` de habitaciones conectadas al acuario. Para todos los peces: `f.trip=f.ti=null`; los peces cuya `f.ri` no está en `ok` (habitación vendida, en bandeja o desconectada) → `killGm(f)`, y se los manda al acuario: `f.rm=0; f.ri=1; f.x=WM+40+rand*(W-2*WM-80); f.y=H*.3+rand*H*.3;` y se resetean `dest,job,ct,ma,seat,pl=null`, `cx=2`, `vx=vy=0`, `tx,ty=x,y`, `t=0`. Luego si la habitación actual `ri` no existe o no está colocada → `ri=1; room=0`.
  * Rarezas: no mueve juguetes (`toys` con `ri` de esa habitación), huevos, ni cancela escaneos/incubadoras del laboratorio vendido (ver Dudas).

---

## 4. Partida completa en TXT — exportar / importar (L783–798)

Botones HTML: `#ea` "GUARDAR PARTIDA", `#la` "CARGAR PARTIDA" (dispara `#fa`, `<input type="file" accept=".txt,.json,text/plain">`).

### Exportar — `exAll()` (L783–787)
1. `save()` primero (vuelca el estado actual a localStorage).
2. `claves` = **todas** las claves de `localStorage` que empiezan con `'acuario8'` **excepto** `'acuario8x'`. Con el código actual: `acuario8` (partida principal), `acuario8w` (taller/TGPESOS), `acuario8n` (red/NET: `{p,n,c}`, `.slice(-80)`), `acuario8c` (colores recientes del creador), `acuario8t` (tema de colores de la interfaz), `acuario8v` (volúmenes `{m,s}`) — las que existan.
3. `extra` = posiciones de objetos que no se guardan en localStorage: `toys:[{k,cr:!!o.cr,x:o.x/W,y:o.y/H,rm:o.rm||0,ri:o.ri||1}]` (cr = juguete creado/comprado/propio del taller) y `cans:[{x:c.x/W,y:c.y/H}]` (latitas de comida). Coordenadas normalizadas 0–1.
4. Texto = `JSON.stringify({juego:'tgpeces',tipo:'partida',v:1,fecha:new Date().toISOString(),claves,extra})`. Cada valor de `claves` es un **string** (el JSON crudo de esa clave de localStorage).
5. Descarga: primero intenta la API del entorno `window.claude.use('downloads').save({filename:'tgpeces-partida.txt',data:txt})` (si falla con `e.code=='declined'` el usuario canceló → termina). Si no existe, fallback: `<a download="tgpeces-partida.txt">` con `Blob` `text/plain`.

### Importar — `#fa.onchange` → `impAll(d)` (L788–795)
* Lee el archivo con `FileReader.readAsText`, `JSON.parse` (si falla, `d=null`), llama `impAll(d)`; resetea `e.target.value=''`.
* Validación: `d.juego=='tgpeces' && d.tipo=='partida' && d.claves es objeto && typeof d.claves.acuario8=='string' && JSON.parse(d.claves.acuario8)` truthy. Si no: diálogo "Archivo no valido" / "Este archivo no es una partida completa de TGPECES." botón ACEPTAR.
* Si es válido: diálogo "Cargar esta partida reemplaza TODA la partida actual (peces, habitaciones, TGPESOS, taller, juguetes y ajustes). / Seguro que quieres continuar?" botones CANCELAR / SI, CARGAR. Al confirmar:
  * `SAVEOFF=true` (desactiva `save()`, `savew()`, `netSave()` para que nada pise lo importado antes de recargar).
  * Borra todas las claves `acuario8*` actuales (incluida `acuario8x`), escribe cada `d.claves[k]` (solo si `k` empieza con `acuario8` y el valor es string), y si hay `d.extra` guarda `acuario8x = JSON.stringify(d.extra)`.
  * `location.reload()` (si falla: diálogo "Partida cargada. Vuelve a abrir el juego para verla.").
* Al arrancar, L1245 lee `acuario8x`: si existe lo **borra** y reaplica: para cada `ex.toys[]` busca un juguete de `toys` con mismo `k` y mismo `!!cr` aún no usado y le pone `x=q.x*W; y=q.y*H; rm=q.rm; ri=q.ri`; para `ex.cans[i]` pone `x,y` de la lata i. Es decir `acuario8x` es de **un solo uso**, y nunca se exporta.
* Nota: la exportación legacy de solo peces (`#ex` → `ex()`, `#ld`/`#fi` → `impo()`, L~631–637) es otra cosa (otras partes).

### Formato de las claves principales (para poder editar/validar archivos)
* `acuario8` (L28): `{f:[ser(pez)...], c:[ser(pez)...] (cofre), nm, fm, bgi, dci, me, ph:PHT, ul:[U2,U3,U1,U4,U5,U6,U7,U8,U9,U10 (0/1)], lab:{u:{sh,pt,sz,co},ins:[{id,sc,eg}]}, af:AF, rms:RM, rid}`.
  * `ser(f)` (L378): `{s:spec, n:nombre, i:id, v:vel, t:tc, p:par, pi:pa, g:[gp,gw], g2..g8:[xp,xw]…, h:[hu,sq,fu], a:[ag,rt,ac,gf,op,wk,hats,hat], m:idPareja, kn}`.
* `acuario8w` (L1243): `{t:tgp, rec, job, paused, pend, own:[{k,h}], oh:[k...]}`.

---

## 5. LABORATORIO (v34) (L798–836 + piezas en el creador)

El laboratorio es una habitación `t=7` (comprable por **8000$**; flag `U9`). **Se pueden tener varios laboratorios**; cada uno tiene SU escáner y SU incubadora (estado `LBG` por habitación), pero el **inventario de desbloqueos `LAB` es GLOBAL** (compartido por todos los labs).

### Constantes y estado
* `CLB` (L798) = paleta de fondo: `w:['#e9f4f8','#e3f0f5','#dcebf2','#d4e6ee','#cbe0ea','#c1dae6']` (6 franjas horizontales como en las otras habitaciones, L67), `s:'#9fb4c4'` (arena/piso), `t:'#7d93a6'` (borde superior del piso).
* **`LSC=2000`** costo de escanear (TGPESOS); **`LIC=4000`** costo de incubar.
* **`LAB={sh:[0,1,2],pt:[0,1,2,3],sz:[2,3],co:[]}`** (L799): opciones desbloqueadas *por defecto*:
  * `sh` (Forma; nombres `opts[0][2]` = Ovalada 0, Larga 1, Globo 2, Ángel 3, Tiburón 4, Manta 5) → desbloqueadas 0,1,2; bloqueadas Ángel, Tiburón, Manta.
  * `pt` (Patrón; `opts[1][2]` = Liso 0, Rayas 1, Puntos 2, Vientre 3, Diagonal 4, Cuadros 5, Lomo 6, Cabeza 7, Corazon 8, Estrella 9) → desbloqueados 0–3; bloqueados 4–9.
  * `sz` (Tamaño; **valor = índice+2**: Chico=2, Medio=3, Grande=4) → desbloqueados 2,3; bloqueado Grande (4).
  * `co`: colores extra desbloqueados (strings hex en minúscula); vacío al inicio. Los 8 colores base `BC=['#ff4d4d','#ff8a1f','#ffe14d','#4cd964','#2f7bff','#b266ff','#ff4fa3','#ffffff']` (L604) siempre están disponibles.
* `LBG={sc:null,eg:null}` por habitación (L23; por bolsa en `newBag()` L952): `sc={f:<pez>,t:<seg restantes>}` (escáner ocupado), `eg={spec,name,t}` (huevo en incubadora).
* **`labOf(id)`** (L800): `id===CTX ? LBG : (BAG[id]||(BAG[id]=newBag())).LBG` → el estado de laboratorio de la habitación `id` (la habitación activa usa la variable global `LBG`, el resto su bolsa).
* **`labPos()`** (L801): con `B=H-SAND+6=466`, `c1=W*.27=81`, `c2=W*.73=219`:
  * `sc` (escáner): rect clic `{x:c1-40, y:B-172, w:80, h:178}`, punto donde se para el pez `fx=c1, fy=B-78`, `cx=c1`.
  * `inc` (incubadora): `{x:c2-48, y:B-134, w:96, h:140}`, huevo/pez `fx=c2, fy=B-52`, `cx=c2`.

### Persistencia — `labSave()` (L802)
`bagSave()` (vuelca `LBG` actual a su bolsa) y devuelve `{u:LAB, ins:[...]}` donde para cada habitación `r` con `r.t==7` (colocada o no): `{id, sc:(L.sc&&L.sc.f ? {id:L.sc.f.id, t:L.sc.t} : null), eg:(L.eg ? {spec,name,t} : null)}`. Se guarda en `acuario8.lab`. Se llama dentro de `save()`.
Carga (L29 `LABD=d.lab||null`; aplicado en L1259, después de crear los peces): `LAB[k]` = unión sin repetir de los defaults y `LABD.u[k]` (para `sh,pt,sz,co`, solo si es array); para cada `ins` (si `RI(o.id)` existe y `o.id!==CTX`): `b=BAG[o.id]||newBag()`; si `o.sc` → busca el pez por id (`fish.find(z=>z.id==o.sc.id)`), si existe: `f.job='scan'; f.jri=o.id; b.LBG.sc={f,t:o.sc.t}`; si `o.eg` → `b.LBG.eg={spec,name,t}`. (Si el pez ya no existe el escaneo se pierde **sin reembolso**.)

### Escáner
* **`labNews(f)`** (L803): lista de textos de lo que desbloquearía el pez `f` (lee `f.s` = spec: `sh,pt,sz,b,f,p`): `'Forma '+opts[0][2][s.sh]` si su forma no está en `LAB.sh`; `'Patron '+opts[1][2][s.pt]`; `'Tamano '+opts[2][2][s.sz-2]`; y por cada color de cuerpo `b`, aletas `f`, patrón `p` (en minúscula) que no esté en `BC` ni en `LAB.co` y no repetido: `'Color '+hex`.
* **`labUnl(f)`** (L804): aplica el desbloqueo: agrega `sh`, `pt`, `sz` de `f.s` a `LAB` si faltan, y los colores (minúscula) que no estén en `BC` ni `LAB.co`; devuelve la lista `labNews(f)` calculada antes.
* **`labStart(f)`** (L805): (usa la habitación visible `ri`/`labOf(ri)`)
  1. Si `L.sc` ya ocupado → `ann={t:'El escaner esta ocupado',l:3}` y sale.
  2. Si `tgp<LSC` → `ann={t:'Faltan TGPESOS (2000$)',l:3}`.
  3. `addT(-2000)`; `killGm(f)`; `f.job='scan'; f.jri=ri; f.sl=0; f.ct=null; f.dest=null; f.pl=null; f.keep=0`; `L.sc={f,t:120}` (**120 s = 2 minutos**); `sfx('add'); save(); mpClose();` `ann={t:f.name+' va al escaner',l:3}`.
  * El pez, por su `f.job=='scan'`, viaja solo hasta el lab elegido (`hopF(f,7,f.jri)`, L52) desde cualquier habitación conectada (si no hay camino/`U9` falso, el viaje se cancela) y al llegar va a `(fx,fy)` del escáner (L53: `else if(f.job=='scan'&&f.rm==7&&f.trip==null){f.tx=fx;f.ty=fy}`). Se dibuja con un cuadradito verde `#4dffb8` sobre la cabeza (L86). En su tarjeta aparece "Escaneandose" (L282); en su charla agrega frases ('Quieto... me estan escaneando', 'Siento cosquillas en las escamas'; L177).
* **`labTick(dt)`** (L806–808) se ejecuta una vez por habitación-laboratorio por cuadro (en `worlds(dt)` L969: cada habitación colocada se procesa con `ctxSet(id)` y `tick(dt)`, que llama `labTick` si `RI(CTX).t==7`, L255) → **los escaneos e incubaciones avanzan en todos los labs aunque no los estés mirando**. Retorna sin hacer nada si `WRM` (simulación de arranque "warm", L1250+). Usa `all=WA||fish` (lista completa de peces).
  * Escaneo (`s=LBG.sc`): si el pez ya no está en `all` o su `f.job!='scan'` → **cancelado y reembolso**: `addT(LSC)`, `LBG.sc=null`, `ann='Escaneo cancelado: te devolvimos 2000$'` (l:4) y `logm('Sistema','Escaneo cancelado, reembolso de 2000$')`. Si el pez está en el lab (`f.rm==7 && f.ri===CTX`) y a **menos de 40 px** de `(fx,fy)` del escáner → `s.t-=dt` (el contador **solo corre mientras el pez está en la máquina**); al llegar a ≤0: `nw=labUnl(f)`; `f.kn.escaneado=1` (conocimiento "escaneado" en `f.kn`); `f.job=null`; `f.say={t:'Escaneo completo!',l:3}`; `LBG.sc=null`; `ann` (l:6): si hay novedades `'Desbloqueado: '+primeras 3 unidas por ', '+(si >3 ' y N mas')` si no `'Escaneo completo: nada nuevo'`; `logm('Sistema','Escaneo de NOMBRE: <lista o sin novedades>')`; `sfx('party')`; `save()`.
  * Incubadora (`e=LBG.eg`): `e.t-=dt` (**siempre** corre, 80 s desde que se paga). Al llegar a ≤0: `LBG.eg=null`; nace `c=mk({...e.spec}, e.name||'Pececito')` — pez nuevo sin padres, sin pareja, `kn={}`; `c.ri=CTX; c.rm=7; c.x=c.tx=p.fx(219); c.y=c.ty=p.fy(B-52=414)`; 8 partículas (`l:.9`, `vx` ±30, `vy` hasta -40), un corazón (`t:1.5`), `ann='Nacio NOMBRE en el laboratorio!'` (l:5), `logm('Sistema','Nacio NOMBRE (incubadora)')`, `sfx('party')`. **No** llama a `save()` ahí (el nuevo pez se guarda en el próximo autosave) y **no verifica límite de peces**.
* **`labDraw()`** (L809–811): fondo del lab (3 ventanas celestes arriba a `x=W*(.1+i*.3)`, ancho `W*.2`; pantalla oscura `#2a3342` con barras verdes animadas en `W*.4,H*.2` de `W*.2×H*.09`); escáner (base, cabezal `#4a5568` con luz `#4dffb8` que parpadea (`(T*4|0)%2`) si está escaneando, luz amarilla y roja que parpadea, tubos de vidrio `#cfe9ff`); incubadora (mesada, patas, panel; luz ámbar `#ffb347` si hay huevo, parpadeo verde); rótulos "ESCANER 2000$" y "INCUBADORA 4000$" (6px) en `y=B+16`.
* **`labFront()`** (L812–815; se llama en L89 `if(room==7)labFront()` después de dibujar los peces): vidrio del escáner por delante del pez; si está escaneando: barra de escaneo verde que baja (`by=B-150+((T*55)%138)`) y cuenta regresiva `Ns` verde en `B-174`; si no, texto "TOCA". Cúpula de vidrio de la incubadora; si hay huevo: sprite `EG` (huevo 5×6 píxeles de 4px, `#f6efd8` y `#d9a066`), tiembla `sin(T*28)*2` cuando `e.t<6`, y cuenta regresiva `Ns` en `#ffd9a0` a `B-140`; si no, "TOCA".
* **`labClick(p)`** (L816): se llama desde `onpointerdown` (L100 `if(room==7&&labClick(p))return;`) tras chequear compuertas; si el clic cae en `labPos().sc` → `labMenu('sc')`; en `.inc` → `labMenu('inc')`; devuelve true si lo consumió.
* **`labMenu(kind)`** (L817–836): menú modal (`mpOpen`) con botón CERRAR y línea de TGPESOS (`tgLine()`).
  * `'sc'` "Escaner": si hay escaneo → "Escaneando a NOMBRE: N s restantes." (o "va camino al escaner" si el pez aún no llegó). Si no: "Elige un pez para escanear (2000$, dura 2 minutos). El pez queda en la maquina y al terminar se desbloquean sus formas, patrones, tamanos y colores en la incubadora." + lista de **todos** los peces (`WA||fish`, de cualquier habitación) con su sprite, nombre y `(+N nuevas)` o `(sin novedades)`, y botón ESCANEAR → diálogo "Escanear a NOMBRE por 2000$?" + "Desbloqueara N opcion(es) nueva(s)." o "No desbloqueara nada nuevo." → SI, ESCANEAR → `labStart(f)`.
  * `'inc'` "Incubadora": si hay huevo → "Incubando a NOMBRE: N s restantes." Si no → "Crea un pez nuevo con las opciones que desbloqueaste escaneando peces (4000$). El huevo tarda 80 s en nacer." + botón "CREAR PEZ 4000$": si `tgp<4000` → `ann='Faltan TGPESOS (4000$)'`; si no `mpClose(); openCreator(ri)`.

### Creador en modo laboratorio (L837–838 y creador L605–639)
* `let LABM=null` (L836). **`openCreator(id)`** (L837): `LABM=id; cur={...TP[0]}` (plantilla Payaso: `n:'Payaso',b:'#ff8a1f',f:'#ff8a1f',p:'#ffffff',pt:1,sh:0,sz:3`); oculta `#ms`, muestra `#mc` y `#m`; `#mc h2`='Incubadora'; `#nm`=''; `#ad` = 'INCUBAR 4000$'; oculta `#rm` (quitar último pez); `sync()`. **`closeCreator()`** (L838) restaura ('Nuevo pez', 'AGREGAR', `#rm` visible). `#cn` = CERRAR.
* `og()` (L606): en modo lab (`LABM!=null`) cada botón de forma/patrón/tamaño sólo está activo si `LAB[k].includes(v)`; los bloqueados muestran **'???'**, deshabilitados, opacidad .35. Nombres: Forma `['Ovalada','Larga','Globo','Ángel','Tiburón','Manta']`, Patrón `['Liso','Rayas','Puntos','Vientre','Diagonal','Cuadros','Lomo','Cabeza','Corazon','Estrella']`, Tamaño `['Chico','Medio','Grande']`.
* `pal()` (L615–616): en modo lab la paleta muestra `BC` (8 base) + filas de 8 con `LAB.co` (colores desbloqueados); **sin** selector de color libre ni '+'. Fuera del lab: `BC`, los 8 colores recientes `rc` (`acuario8c`) y botón '+' (input color).
* Dado `#dd` (L639): en lab elige al azar solo entre desbloqueados (`pk2(LAB.sh)`, `pk2(LAB.pt)`, `pk2(LAB.sz)`, y colores de `[...BC,...LAB.co]` para cuerpo/aletas/patrón) y un nombre al azar (lista Burbu, Chispa, Nemo, ... + sufijo `'','', 'ita','in','ote','ito'`, máx. 12 chars).
* **`#ad` en modo lab** (L622): si ya hay huevo en ese lab → cierra; si `tgp<LIC` → `ann='Faltan TGPESOS (4000$)'`; si no `addT(-4000)`; `L.eg={spec:{...cur}, name:(#nm.trim()||'Pececito').slice(0,12), t:80}`; `sfx('add'); save(); closeCreator()`.
* `#bm` ("+ PEZ" del menú inferior, L621) está gris y solo dice `ann='Los peces personalizados se crean en el laboratorio'` (l:4): **la creación libre de peces se movió al laboratorio**.
* Las plantillas `TP` (botones en `#tp`: Payaso, Azulito, Globo, Neón) siguen disponibles en modo lab y no se validan contra `LAB` (ver Dudas).

### Dependencias / relaciones del laboratorio
* Comprar LAB (8000$) → bandeja → colocar en mesa → `syncU` pone `U9` → los peces pueden ir (a escanearse o por paseo, `f.mt` 80–200 s) y aparece en dialogo/pensamiento de peces (L177 `f.rm==7` frases del lab; también DL de diálogos entre peces sobre el lab, L1250s).
* Un pez con `f.job=='scan'` no hace otras actividades (job activo prioriza viaje al lab, L52) y se libera al terminar (`job=null`) o al cancelar (ver arriba).
* `f.kn.escaneado=1` marca en el "conocimiento" del pez que fue escaneado (se guarda en `ser(f).kn`).

---

## 6. Bolsas por habitación (contexto necesario; fuera de rango, L948–975)
* `CTX` = id de la habitación cuyo "mundo" está cargado en las variables globales (`CF, BJ, MS, GAS, eggs, zz, alt, mlt, emt, dlt, gmt, gmtA, LBG`). `BAG[id]` guarda esas variables de las demás habitaciones. `newBag()` (L952) incluye `LBG:{sc:null,eg:null}`. `bagSave()` vuelca el actual; `ctxSet(id)` cambia de contexto.
* `worlds(dt)` (L969) recorre todas las habitaciones colocadas, hace `ctxSet(id); fish=grp[id]; tick(dt)` → cada habitación simula su propio mundo todo el tiempo (por eso labs/incubadoras corren sin mirarlas).

---

## Dudas / rarezas (verificadas leyendo)
1. **`dlg` definido tres veces**: L281 `function dlg()` (viejo, diálogos entre peces), L312 `dlg2()` (el que usa el timer L259) y L1012 `function dlg(v0)` (UI de diálogo modal). Como son declaraciones de función globales, **gana la última (L1012)**; el de L281 queda tapado y no se usa. Mis funciones (`mzSell`, `impAll`, `labMenu`) usan la de L1012 (`{h,lines,btns:[{t,fn}],star,img}`, `d.cl()`, `d.show()`).
2. **`mzm.l -= .016` por cuadro de dibujo** (no por dt): el mensaje de la mesa dura distinto según la frecuencia de pantalla.
3. **REORGANIZAR muta `RM` en vivo** (mover habitaciones cambia `gx,gy` al soltar) y solo se revierte con DESHACER o saliendo de la mesa (`setMZ(false)` restaura `RG.snap`). Si ocurre un `save()` en medio (p. ej. algún autosave) los cambios sin confirmar podrían guardarse.
4. **Vender un laboratorio con escaneo/huevo en curso**: `fixFish` no refunde ni cancela `LBG.sc`/`LBG.eg` de esa habitación; el pez con `job=='scan'` se reubica y pierde `job` si estaba dentro de la habitación desconectada. El dinero del escaneo o la incubación se pierde (la bolsa `BAG[id]` queda huérfana; `worlds` solo procesa habitaciones colocadas y presentes en `RM`).
5. **Vender/guardar habitaciones con juguetes** (`toys` con `ri`=esa habitación), huevos o peces en el cofre: no se tratan en `fixFish` (solo peces en `fish`).
6. **Escaneo de pez en habitación desconectada o con `U9` falso**: el viaje se cancela (L52) y el pez nunca llega: el escaneo queda "va camino al escaner" para siempre (el dinero ya fue pagado); solo se reembolsa si el pez desaparece de `all` o cambia su `job`.
7. En modo lab las **plantillas `TP`** (sobre todo Neón con `#3df5c8`/`#ff4fa3`, y `Azulito` con `#1a3fa8`, `#ffd23f`) permiten crear peces con colores/formas **no desbloqueados** (los botones de plantilla hacen `cur={...t}` sin comprobar `LAB`; además `sh:1,pt:3` etc. ya son desbloqueados pero los colores no). No se validó que `L.eg.spec` respete `LAB`.
8. `labTick` no llama a `setMate` ni a `autoPair` para el pez nacido: nace soltero, sin padres (`par:''`), `kn={}`. No hay tope de población.
9. La incubadora guarda `spec:{...cur}` que incluye la clave `n` (nombre de plantilla) además de `b,f,p,pt,sh,sz`; irrelevante pero está en el JSON de guardado.
10. En `labNews`, la comparación de colores se hace en minúscula (`String(c).toLowerCase()`); `BC` ya está en minúscula, pero colores guardados con mayúsculas se normalizan a minúscula al desbloquear. Colores del creador (`<input type=color>`) ya salen en minúscula.
11. `U5` y `U6` se leen/guardan en `ul` pero `syncU` jamás los modifica (restos de versiones anteriores).
12. `impAll` exige solo que `acuario8` sea JSON válido y truthy; no valida el resto de claves (si `acuario8w` está corrupta el juego la ignora con try/catch).
13. `exAll` excluye `acuario8x` pero incluye claves de preferencias como `acuario8v` (volumen) y `acuario8t` (tema de colores) y `acuario8c` (colores recientes).
14. `mgSnd` ignora sonidos si el juego estuvo >0,5 s sin observarse (p. ej. al abrir un juego en curso), para evitar ráfagas.
15. En `rtI`, la primera habitación del camino puede no ser de un tipo "visitable" (no consulta `U*`); el cancelamiento por flag está en L52 (viaje cancelado si `f.trip` es un tipo cuyo flag está falso, y para el mall además si el destino `f.ti` ya tiene ≥20 peces).

---

## Funciones principales (parte 4)
* `RI(id)` — busca habitación por id en `RM`.
* `nbr(id,d)` — habitación vecina colocada en la dirección L/R/U/D.
* `syncU()` — recalcula flags `U1,U2,U3,U4,U7,U8,U9,U10` según habitaciones colocadas.
* `rtI(f,d,pref)` — BFS: id del primer salto hacia una habitación de tipo `d` (o la preferida).
* `hopF(f,d,pref)` — fija `f.ti` (id del próximo cuarto) y devuelve su tipo para `f.trip`.
* `dorI(f)` — dirección de la compuerta hacia `f.ti`.
* `frameWall()` — dibuja marco y 4 compuertas (abierta/cerrada) de la habitación visible.
* `lpUpd()` — activa/desactiva el pasa-bajos (2200 Hz) y baja el volumen de sfx del acuario cuando hay un minijuego abierto.
* `gtn()` / `gnz()` — tono y ruido en el bus `gg` (sin filtro).
* `gsfx(k)` — banco de efectos de minijuegos (drop, mark, start, win, lose, draw, fan, hit, crit, block, exh, ok, bad, miss, bhit, sink, card, bust).
* `mgSnd()` — detecta eventos en el minijuego abierto y dispara `gsfx` (cada cuadro, desde `fr`).
* `drawTi()` — ícono 16×16 del botón `#ti` (mesa/pecera).
* `setMZ(v)` — entra/sale de la VISTA DE MESA (revierte reorganización sin confirmar).
* `mzSay(t)` — mensaje temporal en la mesa.
* `mzLay()` — calcula grilla/tamaño de celda/posiciones de la mesa; `mzCell`, `mzReg`, `mzInReg`, `mzTray`, `mzSellP` auxiliares.
* `roomPrev(k,t,x0,y0,s,fs)` — dibuja la miniatura de cada tipo de habitación.
* `mzTile(r,x0,y0,s,al)` — dibuja una casilla de habitación (color, miniatura, etiqueta, nº de peces).
* `mzDraw()` — dibuja toda la vista de mesa (mesa, casillas, conexiones, bandeja, zona de venta, textos).
* `mzDown/mzMove/mzUp(e)` — input de la mesa (ir a habitación; arrastrar, intercambiar, guardar en bandeja, vender).
* `mzSell(r)` — diálogo de venta (1/3 del precio), marca `sold` para cobrar al confirmar.
* `killGm(f)` — aborta los juegos del pez.
* `fixFish()` — manda al acuario a los peces en habitaciones no conectadas/vendidas y corrige `ri`.
* Handlers `#vb3` (REORGANIZAR), `#vq2` (DESHACER), `#vq1` (CONFIRMAR: borra vendidas, cobra, `fixFish`, `syncU`, `save`).
* `exAll()` — exporta la partida completa a `tgpeces-partida.txt`.
* `impAll(d)` — valida y carga una partida completa (reemplaza todo y recarga).
* `labOf(id)` — estado `LBG` de un laboratorio.
* `labPos()` — posiciones/zonas de escáner e incubadora.
* `labSave()` — serializa `LAB` + escáneres/huevos en curso.
* `labNews(f)` / `labUnl(f)` — qué desbloquearía / desbloquea escanear al pez `f`.
* `labStart(f)` — cobra 2000$ y manda al pez al escáner (120 s).
* `labTick(dt)` — avanza escaneo (si el pez está en la máquina) e incubación (80 s), y completa/cancela.
* `labDraw()` / `labFront()` — dibujo del lab (fondo, máquinas; capa frontal con barra de escaneo, huevo, contadores).
* `labClick(p)` / `labMenu(kind)` — clic en máquinas y menús de Escáner/Incubadora.
* `openCreator(id)` / `closeCreator()` — abre/cierra el creador en modo Incubadora (`LABM`).
