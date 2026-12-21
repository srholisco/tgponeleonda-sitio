# TGPECES — Parte 2: `game.js` líneas 201–420

> Fuente leída: `/tmp/claude-0/s/846271878705/scratchpad/doc/game.js` (líneas 201–420, ~71 KB). Solo lectura, nada se modificó.
> Para verificar nombres/valores se consultaron (solo lectura) algunas definiciones fuera de rango (las marco con **[fuera de rango]** y su línea). El resto de las líneas lo cubren otros agentes.
> Convenciones: `L###` = número de línea en `game.js`. `dt` = segundos. "pez" = objeto `f` creado por `mk()` (L27). Los textos del juego están **sin tildes** (salvo "MÁS ALLÁ DEL VIDRIO" y un "heredé" que se reemplaza por "e").

---

## 0. Mapa rápido del rango (qué hay en cada línea)

| Líneas | Contenido |
|---|---|
| 201–223 | final de `rp(f,s)` (respuestas del pez al chat del usuario; `rp` empieza en L189). |
| 224 | `send()` – el usuario escribe en `#tx`. |
| 225 | `cofre()` – lista del cofre (peces guardados fuera del acuario). |
| 226–238 | importar/exportar peces: `imp`, `impAf`, `san`, `impo`, `ex`. |
| 239–249 | utilidades de partidas de mesa: `E`, `pk2`, `PH`, `EG`, `dp`, `wn`, `ai`, `mix`, `sat`, `layEgg`, `hatch`, `startG`, `play`, `end`. |
| 250–254 | `stepG` (avance de una partida, revancha). |
| 255–265 | `tick(dt)` (bucle de simulación general). |
| 266–272 | `pad`, `pad1`, `dg2` (dibujo del overlay de partidas), `eggDraw`, `zzDraw`, `bedDraw`, `spec`. |
| 273 | `rank()` (leaderboard). |
| 274–276 | `L3` (líneas de ta-te-ti) y `DL` (pool de diálogos generales). |
| 277–280 | `pt3`, `w3`, `at` (IA ta-te-ti), `shp` (forma de estrella/corazón). |
| 281 | `dlg()` (código muerto). |
| 282 | `bars(f)` (panel de la ficha: barras y estado). |
| 283 | `TPN` (temas de opinión). |
| 284–286 | `QT` (citas de filósofos), `EL` (diálogos "eruditos"), `LB`/`BK` (colores biblioteca). |
| 287–304 | `rop`, `agt`, `fg`, `fa`, `KAR/KRM/KGS`, `knows`, `learnTick`, `tpnF`, `KTG`, `tagAll`, `pkD`, `opn`, `opx`, `qt`, `pickToy`, `pickAu`, `goTrip`. |
| 305–311 | `pass(dt)` (pase de juguetes entre peces). |
| 312–319 | `dlg2()` (conversación espontánea entre dos peces; la principal). |
| 320–321 | `libDraw`, `arw` (dibujo biblioteca; flecha — muerto). |
| 322–351 | **CAFETERÍA**: `CB`, `CF`, `yl`, `seatXY`, `cafeT`, `cafeJoin`, `seatFor`, `staff`, `cline`, `cafeTick`. |
| 352 | `misc(dt)` (desbloqueos por cantidad de peces, charlas por sala, sombreros, fotos...). |
| 353–354 | `lgr`, `logm` (registro de mensajes). |
| 355–358 | `phC`, `capt`, `snap`, `photos` (fotos de peces). |
| 359–361 | `mini`, `nrm/hit` (buscador), `lst()` (lista de peces). |
| 362–367 | `cafeDraw`, `arw2` (muerto). |
| 368–372 | `HN` (nombres de sombreros), `HTG` (pixel art de sombreros), `SHP` (tiendas), `MB`, `ST`, `SEAT2`. |
| 373–376 | `MD`, `TH2`, más `DL.push` y `EL.push`. |
| 377–382 | `hatG`, `ser`, `deep` (pensamientos profundos), `gift` (regalar sombrero). |
| 383–384 | `ask` (confirmación), `hats()` (UI de sombreros). |
| 385–390 | **CENTRO COMERCIAL**: `shop`, `mallPick`, `mallTick`, `mallTalk`, `mallDraw`, `arw3` (muerto). |
| 391–411 | `cmd(s,T)` (órdenes por chat). |
| 412–414 | `dorD`, `nxt` (muertos), `arw4` (muerto). |
| 415–420 | `GNM`, `AB`, `CAB`, `AD`, `PH.hk/crit/blk`, `DL.push` (arcade). |

**Funciones/variables muertas o nunca llamadas en todo `game.js`** (verificado con búsqueda de usos): `dlg()` (L281), `dorD()` (L412), `nxt()` (L413), `arw()` (L321), `arw2()` (L367), `arw3()` (L390), `arw4()` (L414), `TH2` sí se usa (L182, en `thk`). En `tick`, el bloque `for(const o of toys){ ... if(0){...} }` (L261) es código desactivado (`if(0)`).

---

## 1. Convenciones del modelo de datos (necesarias para entender todo lo demás)

### 1.1 Habitaciones (`RM`, `room`, `CTX`, `ri`) **[fuera de rango: L23, L29, L672–674]**
`RM` = lista de instancias de habitación `{id, t, gx, gy}`. `t` = tipo:

| t | Habitación | Flag de desbloqueo (`syncU`) |
|---|---|---|
| 0 | Acuario (principal) | — |
| 1 | Biblioteca | — (siempre existe la sala id 2 por defecto) |
| -1 | Cafetería | `U1` |
| 2 | Centro comercial | `U2` |
| 3 | Arcade | `U3` |
| 4 | Colchonería / tienda de camas ("store") | `U4` |
| 5 | Casino | `U7` |
| 6 | Cine | `U8` |
| 7 | Laboratorio | `U9` |
| 8 | Ciber | `U10` |

`syncU()` (L674) recalcula `U1,U2,U3,U4,U7,U8,U9,U10` como "existe alguna habitación de ese tipo con `gx!=null`" (colocada en la grilla). `U5` (máquina PEZ-RACE) y `U6` (BATALLA NAVAL) **no** salen de `syncU`: se activan en `misc()` por cantidad de peces (ver §11). `ul` se guarda como array `[U2,U3,U1,U4,U5,U6,U7,U8,U9,U10]` en el save (L28).
`f.rm` = tipo de habitación en que está el pez; `f.ri` = id de instancia. `room` = tipo de la sala que se está mirando; `ri` = id de la instancia que se mira; `CTX` = id de contexto de simulación (se cambia con `ctxSet(id)`). `RI(id)` busca una instancia. `tick` sólo corre `cafeTick` si `RI(CTX).t==-1`, etc. (varias instancias del mismo tipo conviven: cada una con su "bolsa" `BAG[id]` con `CF`, `BJ`, `MS`, `GAS`, `eggs`, `zz`, `LBG`... **[fuera de rango: L951–955]**).
`f.dest` = tipo de habitación a la que quiere ir el pez; `f.dri` = instancia preferida; `f.trip` = viaje en curso (`goTrip`).

### 1.2 Campos del pez que aparecen en este rango (`mk`, L27)
- `s` (sprite: `{sh,pt,sz,b,f,p}` forma, patrón, tamaño 2–4, colores cuerpo/aleta/patrón), `name`, `c` (canvas), `id`, `spd`, `tc` (contadores de uso de juguetes: hueso, tronco, pelota, harina, vodka, whisky...), `par` (texto padres), `pa` (ids padres).
- Estadísticas de juegos (jugadas/ganadas): `gp/gw` (4 en línea), `tp/tw` (ta-te-ti), `kp/kw` (Hooked Up), `rp/rw` (Pez-Race), `np/nw` (Batalla Naval), `jp/jw` (Blackjack), `xp/xw` (Pong), `yp/yw` (Anguila). `gf` = juego favorito innato (aleatorio entre `['c4','ttt','hk','pr','bn','bj','pg','an']`).
- Necesidades: `hu` (hambre, 100 = lleno), `sq` (sueño: 100 = descansado), `fu` (diversión). Se inicializan `hu,sq: 60–100`, `fu: 50–100`.
- `sl` (>0 dormido), `sr` (sala donde duerme), `sri`, `slot` (cama), `gm` (partida en que participa), `job` (`'cook'|'serve'|'deal'|'inv'|'scan'`), `jri`, `ct` (cafetería: `'q'` en fila / `'eat'` comiendo), `seat`, `cs` (segundos de comida), `ma` (acción mall: `'shop'`, `'eat'`, `'mv'` viendo peli, `'ve'`, `'vs'`, `'mv'`), `ms`, `mb`, `mt` (tiempo restante de "paseo" en mall/arcade/casino/cine/store), `hn` (cooldown de compra de sombrero), `hc` (timer cambio de sombrero), `hats` (sombreros poseídos: índices de `HN`), `hat` (puesto o `null`).
- `ag` edad (s), `wk` tiempo trabajado (s), `rt` tiempo leído (s), `ac` mapa autor→segundos leídos, `au` autor actual, `rd` segundos de lectura restantes en la sesión, `op` opiniones por tema (−1/0/1), `kn` conocimientos (flags), `mate` pareja, `eg` (contador de huevo/estado), `pd` (flag de "en emparejamiento de partida pendiente"), `pn` (timer foto), `cv` (conversación en cafetería), `dz`/`dn` (baile: segundos / variante), `pl`/`plt` (juguete que usa y tiempo), `keep` (segundos que debe quedarse donde está), `cn`/`cnt` (craving: antojo `'hu'`/`'sq'`/...).

---

## 2. Respuestas al chat del usuario (`send`, `rp`, `cmd`)

### 2.1 `send()` — L224
1. Toma `#tx` (input de 60 chars máx., placeholder "Habla con los peces..."); si vacío o no hay peces, no hace nada. Limpia el input.
2. `chat={t:v,l:4.5}` (burbuja del usuario 4.5 s) y `logm('Tu',v)` (registro de mensajes).
3. Normaliza `s` = minúsculas sin tildes (`NFD` y quita `\u0300–\u036f`).
4. **Detecta nombres**: `wb(n)` busca el nombre normalizado como palabra completa (borde no alfanumérico). `R` = peces cuyo nombre (no vacío) aparece como palabra.
5. Si `R` vacío: tokens de `s` (split por no-alfanum.) con largo ≥3 y no en `STOPW` **[fuera de rango: L458]**; `R` = peces cuyo nombre normalizado (solo a–z0–9) cumple: `n.startsWith(t)` o (`t.length>=4` y `n.includes(t)`) o (`n.length>=3` y `t.startsWith(n)`).
6. `cmd(s, R.length?R:null)`: si devuelve `true` → `sfx('click')` y termina (la orden se ejecutó; los peces responden con `ack`).
7. Si no hay orden: si `R` vacío → 2 a 4 peces al azar (`2+(rand*3|0)`); luego **hasta 4** peces de `R` responden con `rp(f,s)`, encolados en `rq` con retraso `d = .9 + i*1.7 + rand*.8` s. `sfx('click')`.

`rq` = cola global de "respuestas diferidas" `{f,t,act?,d}`: dentro de `d` segundos el pez `f` dice `t` (y ejecuta `act(f)` si existe). (el procesado de `rq` está fuera de rango.)

### 2.2 `rp(f,s)` — respuestas por palabra clave (la función empieza en L189; L190–200 son de otro agente; **L201–223 son mías**)
`has(...)` = `s` contiene alguna subcadena (sin tildes, minúsculas). `pk` = elegir al azar. El **orden importa**: devuelve la primera coincidencia. Orden completo de L190 a L223 (resumen de L190–200 por contexto: opinión por tema si hay palabra de opinión; hola; comida; fiesta/baila/música; amor/pareja; gracias; harina; vodka/alcohol; taller/inventos (llama `wsSay`) y juguetes propios (`TH`); nombre/quién):

| L | Disparadores (subcadenas) | Respuesta |
|---|---|---|
| 201 | 'como estas','que tal','como andas' | 'Nadando, como siempre' / 'Todo bien, y vos?' / 'Un poco hambriento' |
| 202 | 'sueño','sueno','dormir','cama','descans' | Si `sq<60 && !gm && !job && slp(f)` → `f.sl=1` (se duerme de verdad) y 'Uf, tengo mucho sueno... me voy a dormir' / 'Si, ya me caigo... a la camita!'; si no: 'No tengo sueno, estoy fresco' / 'Descanse bien, gracias'  |
| 203 | 'hambr','comiste','aliment' | `hu<35`: 'Tengo muchisima hambre!'; `hu<70`: 'Un poquito de hambre'; si no 'Estoy lleno, gracias' |
| 204 | 'divert','aburr','feliz','contento' | `fu<35` 'Estoy aburrido...'; `fu<70` 'Mas o menos divertido'; si no 'Estoy muy feliz!' |
| 205 | 'lindo','bonito','hermos','guap','bello' | 'Gracias, tu tambien!' / 'Me sonrojo... glub' / 'Lo se, lo se' |
| 206 | 'chiste' | 'Que hace un pez en el cine? Nada' / 'Como se despiden los peces? Glub, hasta luego' |
| 207 | 'adios','chau','hasta luego' | 'Chau! Vuelve pronto' / 'Hasta luego, humano!' |
| 208 | 'te quiero','te amo','te adoro' | 'Yo tambien te quiero <3' / 'Glub, que tierno' |
| 209 | 'huevo','bebe','hijo' | si `f.par` → 'Mis padres son '+par; si no 'Ojala tenga hijitos algun dia' |
| 210 | 'blackjack','casino','whisky','dealer','cartas' | 'El blackjack es un juego de nervios' / 'No pidas carta con 17' / 'Un whisky... y a jugar?' |
| 211 | 'pong','paleta','raqueta' | 'El Pong es puro reflejo' / 'Cada 4 rebotes la bola acelera, cuidado!' / 'Voy a ganarte 7 a 0' |
| 212 | 'anguila','serpiente','culebra','snake' | 'Las anguilas crecen con cada burbuja' / 'Si chocas con una cola, pierdes' / 'Mi anguila es la mas rapida del arcade' |
| 213 | 'cine','pelicula','peliculas','pochoclo','butaca','film' | 'Me encanta el cine, y los pochoclos mas' / 'Hoy dan '+`FMS[FM.i].n`+', una de '+`FMS[FM.i].g` (película actual en cartelera, ver Cine) / 'Prefiero ver peliculas sentado en las butacas del medio' |
| 214 | 'naval','barco','hundir','acorazado','portaaviones' | 'Batalla Naval me encanta, hundo flotas enteras' / 'Hay que pensar bien donde poner el portaaviones' / 'Tocado y hundido!' |
| 215 | 'carrera','race','matemat','suma','resta','multiplic','divis' | 'Pez-Race me entrena el calculo mental' / 'Tres segundos para sumar? Facil!' / 'Dividir rapido es mi punto debil' |
| **216** | **'laborat','escaner','incubadora'** | **'El laboratorio me da curiosidad y un poco de miedo' / 'Si me escanean, que no me cambien los colores' / 'Quiero ver nacer a un pez de la incubadora'** |
| **217** | **'ciber','red social','vidrio','posteo','likes'** | **'MÁS ALLÁ DEL VIDRIO es mi red favorita' / 'Subi un post hoy, fijate cuantos likes tiene' / 'En la red todos opinan, hasta yo'** |
| 218 | 'hooked','pelea','luch' | 'Hooked Up es mi juego favorito' / 'Prefiero no pelear... pero en el arcade soy fiero' / 'Te voy a dar una paliza de 200 puntos de vida' |
| 219 | '4 en linea','cuatro en linea','ta te ti','tateti' | 'Jugamos? Te voy a ganar' / 'Me encantan los juegos de mesa' |
| 220 | 'triste','mal','llor' | 'No estes triste, nada con nosotros' / 'Animo! Hay comida para todos' |
| 221 | 'quien eres','quien sos','que eres' | 'Soy '+nombre+', un pez de TGPECES' |
| 222 | 'amigo' | 'Todos son mis amigos' / 'Mi mejor amigo es un secreto' |
| 223 | (nada coincide) | 'Glub glub?' / 'No entiendo pero me caes bien' / 'Interesante... glub' / 'Eso se come?' |

**Observaciones sobre `rp`:**
- Las respuestas de laboratorio/ciber (L216–217) **no dependen** de lo que el pez "sabe" (`knows`): responden igual aunque el pez nunca haya ido a esas salas.
- Subcadenas cortas pueden dar falsos positivos: 'mal' (L220) coincide con "animal", "normal", "malo"; 'suma','resta' (L215) con "resta", "asumas"; 'race' con "embrace"; 'luch' con "luchar"; el **orden** hace que una frase con varias palabras clave responda sólo a la primera de la lista (p. ej. "tengo hambre y sueño" → el reply de sueño en L202 va antes que el de hambre L203).
- L190 (otro agente): `const tp=TPN.find(q=>s.includes(q[2]))` usa `q[2]` **como cadena literal**, no como regex. Para `TPN` con `q[2]` simple ('jazz','rock','harina','pong','anguila'...) funciona. Para **laboratorio** (`'laborat|escaner|incubadora'`) y **ciber** (`'ciber|red social|vidrio'`) la cadena contiene `|`, así que **nunca** coincide con un texto real ⇒ preguntarle a un pez "qué opinas del laboratorio" **no** devuelve su opinión (`opn`); cae a la respuesta fija de L216. (Ver Dudas/rarezas.)

### 2.3 `cmd(s,T)` — órdenes por chat (L391–411)
`s` texto normalizado, `T` = peces nombrados (o `null`). `A = T || peces no dormidos`. Helpers:
- `ack(f,i,t,act)` → `rq.push({f,t,act,d:.8+i*1.1+rand*.5})`.
- `sh(n)` mezcla `A` y toma `n`; `N = T?12:6` (máx. 12 peces nombrados o 6 sin nombrar responden).
- `go(g,r)`: si `g.job && r!=-1` → dice 'Estoy trabajando ahora' (3 s) y no va; si `g.gm` → 'Estoy en una partida'; si no: `g.keep=0; g.dest=r;` y `g.dri` = instancia de arcade ya reservada por una pareja pendiente (`PDS`) si `r==3` y la hay.
- `each(txt,act)`: elige `sh(N)` peces, cada uno responde con un texto al azar de `txt` y ejecuta `act`. Devuelve `true`.
- Devuelve `false` si ninguna orden coincide (y entonces `send` usa `rp`). Si `A` está vacío devuelve `false`.

Órdenes en el orden en que se evalúan:
1. **Dejar de leer** ('dejen de leer','deja de leer','dejar de leer','basta de leer','no lean','no leas','dejen la lectura') → 'Ok, dejo de leer' / 'Basta de libros, entonces'; `keep=0`; si está en rm 1 → `dest=0` (vuelve al acuario).
2. **Foto** ('foto','selfie','fotografi') → 'Sonrian!' / 'Digan glub!' / 'Mi mejor angulo!' + `snap(g)` (foto inmediata de cada pez).
3. **Taller** ('taller','inventar','invent','fabric'): si hay peces nombrados (`T`) y el taller no está en pausa (`WS.paused`): el **primer** nombrado `g0` se convierte en inventor: 'Voy al taller!' / 'A inventar!'; si `g.gm` o tiene otro trabajo → 'Ahora no puedo'; si había otro inventor (`WS.w`) le saca `job`; `g.job='inv'; g.jri=1; sl=0; ct=null; rcw=0; keep=0; WS.w=g; WS.sh=3600` (turno de 1 h). Sin nombres: 'Voy a ver el taller' / 'Inventemos algo!' → `go(g,0)` si no tiene trabajo ni partida.
   - Misma línea (L394, tras el bloque taller): **Juguetes**: 'juguete|pelota|hueso|tronco|harina|vodka' **y** ('jueg','jugar','agarr','usa') → 'A jugar!' / 'Me encantan los juguetes!'; si está en el acuario (`rm==0`) y hay juguetes visibles sin `rm`: `g.pl=pickToy(g); g.plt=14` (usa un juguete 14 s); si no `go(g,0)`.
4. **Blackjack/casino** ('blackjack','casino','veintiuna'): si `!U7` → 'El casino se desbloquea con 30 peces' (**texto desactualizado**: U7 ahora es "existe sala casino"); si no 'Al casino!' / 'A jugar blackjack!' → `go(g,5)`.
5. **Cine** ('cine','peli','pelicula','peliculas','pochoclo','pochoclos'): `!U8` → 'El cine se compra en la tienda de habitaciones'; si no 'Al cine!' / 'A ver una pelicula!' → `go(g,6)`.
6. **Batalla naval** ('batalla naval','naval','barcos','hundir','acorazado'): requiere `U3` (arcade) → si no 'El arcade todavia esta cerrado'; requiere `U6` → 'La maquina de Batalla Naval se desbloquea con 26 peces'; requiere máquina libre `arcPickI('bn')!=null` → 'Las maquinas de Batalla Naval estan ocupadas'. Selección de pareja: `P` = (nombrados≥2 ? T : A) sin partida, sin trabajo, no dormidos; si hay **un** nombrado, se le asigna un rival al azar libre; si `P<2` → 'Necesito un rival'. Se eligen 2 al azar, ambos dicen 'A hundir barcos!' / 'Prepara tu flota!' y `go(g,3)`; se registra en `PDS` (partidas pendientes) `{a,b,k:'bn',t:120,w:3,ri:<arcade>}` y `a.pd=b.pd=1`. (`pdsStep` **[fuera de rango L962]**: cuando ambos llegan al arcade (`rm==3`, misma instancia) llama `startA(a,b,k,df)`; la entrada caduca a los **120 s**.)
7. **Pez-Race** ('pez-race','pezrace','pez race','carrera','matematica','race'): requiere `U3`, `U5` ('La maquina de Pez-Race se desbloquea con 20 peces'), máquina libre; dificultad `df`: 'muy dificil'→3, 'dificil'→2, 'facil'→0, 'normal'→1, si no al azar `0..3`. Dicen 'A la carrera!' / 'Voy a calcular!'. `PDS` `{k:'pr',t:120,w:3,df,ri}`. (`DFN=['FACIL','NORMAL','DIFICIL','MUY DIFICIL']`, L483.)
8. **Hooked Up** ('hooked','pelea','luchen','lucha','combate'): `U3`, máquina libre `arcPickI('hk')`; 'Al arcade!' / 'Te voy a ganar!'; `PDS` `k:'hk'`.
9. **Pong** ('pong','paletas','raqueta'): ídem, `k:'pg'`, 'Todas las maquinas de Pong estan ocupadas'.
10. **Anguila** ('anguila','anguilas','serpiente','culebra'): ídem, `k:'an'`, 'Todas las maquinas de Anguila estan ocupadas'.
11. **Arcade general** ('arcade','maquinas','videojuego'): `!U3` → cerrado; si no 'Al arcade!' / 'A jugar en las maquinas!' → `go(g,3)`.
12. **Juegos de mesa** ('4 en linea','cuatro en linea','ta te ti','tateti','partida','jueguen','juegos'): `k` = 'ttt' si "ta te ti/tateti", 'c4' si "4 en linea", si no `null` (azar). Pareja igual que arriba pero sin exigir arcade (filtra `!gm`, no dormido, sin trabajo). Si ambos están en `rm==0` → `startG(a,b,k)` ya y 'Vamos a jugar!' / 'Acepto el reto!'; si no 'Voy al acuario a jugar!' / 'Ya voy a jugar!' + `go(g,0)` y `PDS` `{k,t:120,w:0}`.
13. **Leer** ('lean','leer','lectura','biblioteca','libro','lee ','leyendo') → 'A leer!' / 'Un buen libro, voy!'; `go(g,1)` y si no tiene trabajo ni partida `g.keep=600` (se quedan 10 min).
14. **Dormir** ('duerman','duerme','dormir','a la cama','siesta') → 'Zzz... a dormir' / 'Ya me caigo de sueno'; si sin trabajo ni partida y `slp(g)`: `sq=min(sq,18)`, `sl=1`.
15. **Centro comercial** ('centro comercial','shopping','compras','sombrero','tienda','mall'): `!U2` → 'El centro comercial aun esta cerrado'; si no 'A comprar!' / 'Vamos de compras!' → `go(g,2)`.
16. **Cafetería** ('cafeteria','a comer','coman','come ','comer','almuerzo'): si `!U1` o no hay cafetería colocada → 'La cafeteria esta cerrada ahora'; si ninguna está abierta (`!cfAny()`) se resetea `r.rt=0` de cada cafetería (fuerza reevaluar personal). 'A la cafeteria!' / 'Tengo hambre, vamos' → `go(g,-1)`; si no hay cafetería abierta le asigna una `dri` al azar.
17. **Venir** ('ven aca','ven aqui','vengan','ven a mi','acercate','ven para aca') → 'Voy!' / 'Ya llego!' → `go(g, <sala actual>)`.
18. **Volver** ('vuelvan','regresen','vuelve','regresa','al acuario','volver') → 'Volvemos al acuario' / 'Ya voy al acuario' → `go(g,0)`.
19. **Bailar** ('bailen','baile','bailar','baila'): con nombrados: 'A bailar!' / 'Mira mis pasos!' → `g.dz=15` (15 s), `g.dn=rand 0–3`. Sin nombrados: si no hay fiesta, **un** pez dice 'Fiesta!' y activa `party=true`, botón `#bp` clase `on`, `rd()`, `sfx('party')` y **a los 25 s** apaga la fiesta (`setTimeout 25000`).

**No existen órdenes para laboratorio ni ciber** (ni 'laboratorio','escaner','incubadora' ni 'ciber','red social','post'): el usuario no puede mandar a los peces allí por chat; caen en `rp` (L216/217). *(Posible mejora pendiente.)*

---

## 3. Cofre, importar/exportar peces

### 3.1 `cofre()` — L225
Lista del cofre `cof` (peces guardados, **fuera del acuario**): título `#mv h2` = "Cofre (n)" o "Cofre (visibles/total)" con filtro del buscador `#sq2` (`hit(f,'#sq2')`: nombre normalizado contiene el texto). Mensajes: 'Sin resultados' / 'El cofre esta vacio'. Cada fila: sprite ×3, nombre, botón **LIBERAR**: saca del cofre, `x=rand*W, y=H*.3, v=0`, `fish.push(f)`, `save()`, redibuja.

### 3.2 `san(q)` — validación de un pez importado (L228–236)
Devuelve `null` si inválido. Validaciones: `s.sh` en `[0, SH.length)`; `s.pt` 0–9; `s.sz` 2–4; colores `s.b,s.f,s.p` con regex `^#[0-9a-f]{6}$`i. Normalizador `nn(v,min,max,default)` (clamp, NaN→default).
Salida `e`: `{s:{sh,pt,sz,b,f,p}, n: nombre (máx 12 chars, default 'Pececito'), v: velocidad (>0, máx 2.5, si no 0), oi: id original, om: id de la pareja original, on: true}` y opcionales:
- `t` (contadores de juguetes) para `['hueso','tronco','pelota','harina','vodka']` clamp 0–1e6 (**no incluye 'whisky'**).
- `p` (texto padres, máx 40 chars), `g,g2…g8` (`[jugadas,ganadas]` clamp 0–1e5 enteros), `pi` (ids padres, numéricos), `h` (`[hu,sq,fu]` clamp 0–100, default 70).
- `a` (array): `[edad 0–1e9, lectura 0–1e9, ac(autores: sólo claves de QT con valor >0, clamp 0–1e7), juego favorito (uno de ttt,hk,pr,bn,bj,pg,an; default 'c4'), op (opiniones −1/0/1 sólo para claves de `rop()`), trabajo 0–1e9, hats (índices enteros únicos 0..HN.length−1), hat (debe estar en hats, si no null)]`.
- **`kn` no se copia** en `san`; al crear los peces (L638, **[fuera de rango]**) se usa `kn: e.kn || {leg:1}` ⇒ **todo pez importado queda con `kn={leg:1}`** (modo "legado": conoce casi todo; ver `knows`).

### 3.3 `impo(o)` — L237
Recibe el JSON importado: `impAf = o.af` (afinidades) si es objeto; `imp` = lista de `san(q)` válidos de `o.peces`; llena `#il` con casillas (checkbox → `e.on`), sprite ×3 y nombre (+ " (Sombrero)" si tiene `a[7]`); si no hay válidos: 'No se encontraron peces validos'. Oculta `#m` y muestra `#mi`.

### 3.4 `ex()` — L238 (exportar)
Genera `JSON.stringify({juego:'tgpeces', v:2, peces: all.map(ser), af, me})` con `all = fish.concat(cof)`; `af` = sólo pares de `AF` (claves `"idA-idB"`) cuyos dos ids están exportados; `me` = marcador del jugador. Guarda como `peces-acuario.txt`: primero `window.claude.use('downloads')` (`dl.save({filename,data})`; si el usuario rechaza → fin) y si no, descarga con `<a download>` y `Blob text/plain`.

### 3.5 `ser(f)` — L378 (serialización de un pez para guardar/exportar)
`{s:f.s, n:f.name, i:f.id, v:f.spd, t:f.tc, p:f.par, pi:f.pa||null, g:[gp,gw], g2:[tp,tw], g3:[kp,kw], g4:[rp,rw], g5:[np,nw], g6:[jp,jw], g7:[xp,xw], g8:[yp,yw], h:[hu,sq,fu], a:[ag, rt, ac, gf, op, wk, hats, hat], m: mate?mate.id:0, kn:f.kn}`.
Es lo que se guarda en `localStorage['acuario8']` (`f: FAL().map(ser)`, `c: cof.map(ser)`), L28.

---

## 4. Partidas de mesa entre peces: 4 en línea y Ta-Te-Ti (y marco general de partidas)

### 4.1 Estructuras
- `E(k)` = tablero vacío: `ttt` → 3×3; otros → 6 filas × 7 columnas (matriz de 0). Jugador 1 = **Rojo (X)**, 2 = **Amarillo (O)**.
- `PH` (frases de partida, L239): `move: ['Hmm, mi turno','Esta te va a gustar','Pensando...','Cuidado con la diagonal']`, `chat: ['No me mires asi','Voy a ganar!','Esto esta parejo','Glub, que tension']`, `win: ['Gane! Glub!','Soy un genio']`, `lose: ['Revancha!','Me distraje...']`, `draw: ['Empate, que aburrido']`. Más adelante: `PH.hk=['Toma esa!','Defiendete!','Aguanta esto!']`, `PH.crit=['Golpe critico!','Eso dolio!']`, `PH.blk=['No pasa nada','Bloqueado!']` (L419).
- `EG` = pixel art del huevo (`'.eee.','eeeee','eseee','eeese','eeeee','.eee.'`; `e`=#f6efd8, `s`=#d9a066).
- Variable de partida `g`: `{k, p:[a,b], bd, turn, t, w, ph, to, sy, e, msg:['',''], mx, my, ...}`. `ph`: `'go'` (yendo a la mesa) → `'play'` → `'end'` (y `'place'` en Batalla Naval). `hum` = partida con el humano (la maneja `HG`). `of/acc/lo/rc/st` = estado de revancha.
- Variables globales: `G` (partida principal en curso en el acuario), `GAS` (lista de partidas simultáneas extra), `HG` (partida del humano), `OV` (partida abierta en overlay), `PDS` (parejas pendientes que van a jugar) **[fuera de rango L23/L962]**.

### 4.2 IA de **4 en línea** (`ai`, L242) y utilidades (`dp`, `wn`, L240–241)
- `dp(b,c,pl)`: suelta ficha en columna `c`, devuelve la fila (o −1 si llena).
- `wn(b,p)`: detecta 4 seguidas (horizontal, vertical, 2 diagonales).
- `ai(b,p)`: (1) gana si puede; (2) con **85 %** de probabilidad bloquea si el rival gana en una jugada; (3) si no, columna con peso `4-|c-3| + rand*3` (prefiere el centro).

### 4.3 IA de **Ta-Te-Ti** (`pt3`, `w3`, `at`, L277–279; `L3` = 8 líneas ganadoras, L274)
- `pt3(b,c,pl)`: casilla `c` (0–8): fila `c/3|0`, col `c%3`; −1 si ocupada.
- `at(b,p)`: gana si puede; **85 %** bloquea; si el centro (4) está libre, **80 %** lo toma; si no, **70 %** una esquina libre (0,2,6,8) y si no una casilla libre al azar.

### 4.4 `startG(pa,pb,pk0)` — L247 (inicio de partida entre peces)
- Candidatos `pool`: peces **sin** partida, no dormidos, **en el acuario** (`!f.rm`), sin viaje (`trip==null`), sin trabajo, sin antojo (`!cn`). Si no se pasa pareja y hay <2 → no inicia.
- Posición de mesa: `mx = W*(.25..0.75)`, `my = H*.3 + rand*H*.25`; los peces van a `gs`: `(mx∓36, my)`.
- Juego: `fp = fg(random de los dos)` (juego favorito de uno al azar); `k = pk0 || (65 % y fp no es hk/pr/bn/bj/pg/an ? fp : elegir 'c4' o 'ttt' al azar)`. Es decir, las partidas **espontáneas del acuario son sólo 4 en línea o ta-te-ti**; los demás juegos son del arcade/casino.
- `g0 = {k,p:[a,b],bd:E(k),turn:1,t:1.2,w:0,ph:'go',to:14,sy:3,e:0,msg:['',''],mx,my}`. Si ya hay `G` principal, se agrega a `GAS`; si no, es `G`. `a.gm=b.gm=g0`.
- Disparo automático en `tick` (L262): cada `gmt = 60+rand*60` s (inicial 40), si no hay `G`, `startG()`.

### 4.5 Ciclo de una partida (`stepG`, L250–254)
- Si no es partida humana (`!g.hum`) y algún jugador ya no está en `fish` → se cancela (limpia `gm`, `G/GAS`, cierra overlay).
- Fase `'go'`: `to -= dt` (14 s de tolerancia); pasa a `'play'` cuando `to<0` o **ambos** están a <30 px de su `gs`; `t=1.2`.
- Fase `'play'`: `t -= dt; sy -= dt`; cada `sy` (4–7 s) un jugador al azar dice una frase de `PH.chat`; si el jugador del turno (`g.p[turn-1]`) existe y `t<=0` → `play(g, IA)` (IA = `at` para ttt, `ai` para c4). Para `hk/pr/bn/pg/an` en fase play se delega a `stepH/stepR/stepB/stepP/stepA`; para `bj` a `stepJ`; Batalla Naval en fase `'place'`: sólo cuenta el timer de animación `g.an.l`.
- `play(g,c)`: pone ficha; con **65 %** el jugador dice una frase de `PH.move`; si gana → `end(g,turn)`; si el tablero está lleno → `end(g,-1)`; si no cambia turno y `t = 1.1 + rand*1.2`.
- `end(g,w)`: `ph='end'`, `w` (1, 2 o −1 empate), `e=2.8`. Si `g.hum`: `me[k][0]++` (jugadas del humano) y si `w==1` `me[k][1]++` (el humano es siempre el jugador 1/Rojo); `save()`. A **cada pez** de la partida: `f[a[0]]++` y si ganó `f[a[1]]++` con `a = ttt ? ['tp','tw'] : ['gp','gw']` (⚠ este `end` suma sólo a ttt o c4; los otros juegos tienen su propio final), `fu += 25` (cap 100) y frase `win/draw/lose`. El ganador recibe 3 corazones y `sfx('party')`.
- Fase `'end'` en partidas **entre peces** (`!hum`): tras `e` segundos: si aún no hubo oferta (`!g.of`): si `rc<3` (máx 3 revanchas) y ambos `sq>25` → `of=1`, el **perdedor** (`lo` = 1 si ganó el 1, 0 si ganó el 2, al azar si empate) dice 'Revancha?' / 'Una mas?' / 'Otra partida?' (e=2.6); si no, termina (`rn()` libera `gm`, quita la partida). `of==1` → `of=2`: el otro **acepta con 80 %** (y `sq>25`): 'Dale, vamos!' / 'Acepto la revancha!' / 'Preparate!' o rechaza 'Hoy no, gracias' / 'Estoy cansado' / 'Mejor otro dia' (e=1.8). Luego: si aceptó → `rc++`, tablero nuevo, `ph='play'`, **alterna quién empieza** (`st = 3 - (st||1)`), `t=1.3`, resetea según tipo (`hkReset`, `prReset`, `bnReset`, `pgReset`, `anReset`), mensajes 'Revancha!','Vamos!'; si no, `rn()`.
- Overlay `dg2()` (L268): dibuja la partida en el canvas `#gc` 252×(216 o 330 para pr/bn/bj/pg) px. Colores: fondo `#1d3f7a`, líneas `#081530`, X rojo `#ff4d4d`, O amarillo `#ffe14d`. Muestra botones según tipo (REVANCHA `#gr` sólo si `hum` y fin; ATACAR/DEFENDER `#ha/#hd` en Hooked Up humano; `#rb` preguntas de Pez-Race con 4 opciones `#r0–#r3`; `#pgb` pong; `#anb` anguila (grilla 3 col.); `#bnb` Batalla Naval (colocar flota; confirmar `#bn2` con opacidad según `bnAll`); `#jb/#jj` blackjack (`LEVANTARSE`/`SENTARSE`). Textos de estado `#gs`: 'Empate' / '<nombre> gana!' / 'Los peces van a la mesa...' / 'Coloca tu flota' / 'Batalla Naval, dispara X' / 'Carrera <DIFICULTAD>: A vs B' / 'Pong a 7 puntos: A vs B' / 'Anguila: A vs B' / 'Pelean: A vs B' / 'Turno: X'. Líneas `#g1` "Rojo <nombre>: <msg>" y `#g2` "Amarillo <nombre>: <msg>". Al terminar, la UI se atenúa a opacidad .4 durante 800 ms.
- `pad()/pad1(G)` (L266–267): dibuja un icono de "joystick" sobre la mesa de cada partida activa en la sala visible.
- `spec(g)` (L272): abre el overlay `#gv` para **espectar** la partida `g` (`OV=g`).

### 4.6 Rankings (`rank()`, L273)
Por juego `rk` elige los campos `[jugadas, ganadas]`: `ttt→tp/tw`, `hk→kp/kw`, `pr→rp/rw`, `bn→np/nw`, `bj→jp/jw`, `pg→xp/xw`, `an→yp/yw`, default `c4→gp/gw`. Ordena **peces del acuario + cofre** por victorias (desc) y, a igualdad, menos partidas jugadas primero. Filas "N. Nombre" / "J jugadas  G ganadas". Abajo fila destacada **'TU (jugador)'** con `me[rk]` (se crea `[0,0]` si no existe) — estilo: fondo `#3d3512`, borde `#ffe14d`, texto `#ffe9a0`. `me` inicial `{c4:[0,0],ttt:[0,0]}` (L23).

---

## 5. Reproducción: huevos, mezcla genética, hijos

- **Pareja** (`f.mate`): se arma en otras partes. El botón `#he` (HUEVO) se habilita (en `bars`, L282) sólo si hay pareja y **ambos** están "satisfechos" (`sat`: `hu>=50 && sq>=50 && fu>=50`) y ninguno tiene huevo activo (`eg>0`); opacidad .4 si deshabilitado.
- `layEgg()` (L245) — llamada desde `tick` cuando `emt<=0` (`emt` inicial 150; se reinicia a `120+rand*180` s = 2–5 min):
  - `cp` = parejas (cada pareja una vez: `f.id > f.mate.id`) sin partida, ninguno dormido, ambos en el acuario (`!rm`).
  - `ok` = las que están satisfechas. Si hay ≥60 peces (`fish.length>=60`) **no pone huevos** (tope).
  - Si no hay `ok`: si no hay parejas o `rand>0.3` → `emt=14` (reintenta en 14 s); si no (30 %), usa cualquier pareja (`pool=cp`) aunque no estén satisfechos.
  - Crea huevo `{x:(a.x+b.x)/2, y:min(a.y,b.y), vy:0, t:40, a, b}`; corazones sobre ambos; `sfx('add')`.
- Huevos en `tick` (L256–257): `e.t -= dt` (40 s de incubación); caen: `vy = min(60, vy+40*dt)`, `y = min(H-SAND+8, y+vy*dt)` (se apoyan en la arena). Al llegar a 0 → `hatch(e)`.
- `hatch(e)` (L246): nuevo pez `mk(mix(a.s,b.s),'Bebe',{v:(a.spd+b.spd)/2*(.85+rand*.3), p:a.name+' y '+b.name, pa:[a.id,b.id]})` en la posición del huevo (`y-10`), 8 partículas, corazones, `sfx('party')`, `save()` y `card(c)` (abre la ficha para **ponerle nombre**; nombre inicial 'Bebe').
- `mix(a,b)` (L243) — herencia: `sh`, `pt`, `sz` cada uno de un padre al azar (50/50, independientes). Cada color (`b` cuerpo, `f` aleta, `p` patrón): **50 %** hereda exactamente el de un padre (al azar); **50 %** promedio canal a canal (`(u+v)>>1` en hex).
- `eggDraw()` (L269): sólo en el acuario (`room==0`); huevo 6×6 píxeles de 4 px; en los últimos 6 s tiembla (`sin(T*28)*2`) y muestra una grieta marrón (`#8a5a2b`).
- Diálogos que usan huevos: tags `huevos` (ver DL).

---

## 6. Necesidades, sueño y bucle general (`tick`, L255–265)

Orden de ejecución dentro de `tick(dt)`:
1. `pass(dt)` — pases de juguetes (§9).
2. `cafeTick(dt)` si `RI(CTX).t==-1`; `wsTick(dt)` (taller) si `t==0`; `mallTick(dt)` **siempre**; `misc(dt)` siempre; `bjTick` si `t==5`; `cinTick` si `t==6`; **`labTick(dt)` si `t==7`; `cybTick(dt)` si `t==8`** (laboratorio y ciber, definidos fuera de rango).
3. Huevo: `emt -= dt; if(emt<=0){emt=120+rand*180; layEgg()}`; avance/hatch de huevos.
4. **Bucle por pez** (L258): `needs2(f,dt)` **[fuera de rango L451]**; `f.ag += dt`.
   - **Lectura** (`rm==1 && rd>0`): `rd -= dt; fu += 1.2*dt` (cap 100); `sq = max(0, sq - dt*.35/1.4)` (≈ −0.25/s extra); `rt += dt`; `ac[au] += dt`.
   - **Hambre**: `hu = max(0, hu - dt*R/1.3)` con `R = 0` si come (`ct=='eat'`, `ma=='eat'`, `ma=='ve'`), `0.23` si trabaja, `0.06` si duerme, `0.2` normal ⇒ normal ≈ −0.154/s (de 100 a 0 en ~650 s ≈ 10.8 min); trabajando −0.177/s; durmiendo −0.046/s.
   - **Sueño**: si duerme (`z`): `sq += dt` (+1/s) **sólo si está en la cama** (`atBed(f)` y a <50 px de `bedPos(f)`); si no, `sq` no cambia. Si no duerme: `sq = max(0, sq - dt*(job?0.253:0.22)/1.4)` ⇒ normal −0.157/s (100→0 en ~636 s), trabajando −0.181/s.
   - **Diversión**: `fu = max(0, fu - dt*.18)` (−0.18/s; 100→0 en ~555 s). (No se divide por 1.4/1.3.)
   - **Dormirse solo**: si no duerme, sin partida, sin trabajo, `sq<22`, (`!cn` o `cn=='sq'`) y `slp(f)` devuelve true → `sl=1`. **Despertar**: `sq>=96`, o (`sq>=78` y está en el acuario y hay comida en el agua y `hu<70`).
5. Charla espontánea: `dlt -= dt; if(dlt<=0){dlt=12+rand*10; dlg2()}` (inicial 30 s).
6. Si hay `cf` (ficha abierta, `#kd` visible) actualiza `bars(cf)`.
7. Juguetes: bloque `if(0)` (desactivado).
8. Partida espontánea: `gmt -= dt; if(gmt<=0 && !G){gmt=60+rand*60; startG()}`.
9. `if(G&&gIn(G)) stepG(G,dt); GAS.slice().forEach(stepG); if(HG&&gIn(HG)) stepG(HG,dt); gmtA -= dt; if(gmtA<=0){gmtA=10+rand*10; startA()}` (`startA` = partida de arcade automática **[fuera de rango L436]**, cada 10–20 s; inicial 30). Limpia `f.pd` si el pez ya no figura en ningún `PDS`.
10. **Camas** (L264): dos grupos de ocupación (`sr!=4` aquí/"casa" y `sr==4` colchonería); a cada pez dormido sin `slot` se le asigna el menor número libre; si `f.rm===f.sr` y el `slot` excede la capacidad (**8** camas en el acuario; **20** en una colchonería) se despierta. Si está en la cama (`atBed`) y a <50 px de `bedPos`, con probabilidad `dt*1.3` por frame-segundo emite una "z" (`zz`).
11. `zz` suben `14 px/s`, vida `2.2 s`. `zzDraw()` (L270) las dibuja ("z"/"Z", ondulan `sin(y*.2)*3`) sólo para la sala/instancia visible.
- `bedDraw()` (L271): dibuja la cama (madera `#8a5a2b`, sábana `#f4f0dc`, manta rosa `#ff6f91`, almohadas `#ffd1dc`) en `x=4`, sobre la arena (`H-SAND`).
- Posición de camas (**[fuera de rango L446]**): acuario/otras `bedPos = [24+(k&3)*36, H-SAND-4-(k>>2)*22]` (4 por fila, 2 filas = 8), colchonería `bedXY(k)`.

---

## 7. Conocimiento, opiniones y pensamiento (núcleo de la "personalidad")

### 7.1 Temas de opinión `TPN` (L283) — 27 temas `[nombre para mostrar, clave, patrón(texto)]`
| # | Nombre (frase "Me encanta ___") | Clave `kn`/`op` | Patrón |
|---|---|---|---|
| 0 | el laboratorio | `laboratorio` | `laborat\|escaner\|incubadora` |
| 1 | el ciber y la red social | `ciber` | `ciber\|red social\|vidrio` |
| 2 | la musica jazz | `jazz` | `jazz` |
| 3 | el rock | `rock` | `rock` |
| 4 | el tango | `tango` | `tango` |
| 5 | la harina | `harina` | `harina` |
| 6 | el vodka | `vodka` | `vodka` |
| 7 | dormir | `dormir` | `dormir` |
| 8 | leer | `leer` | `leer` |
| 9 | las fiestas | `fiesta` | `fiesta` |
| 10 | los huevos | `huevos` | `huevo` |
| 11 | el 4 en linea | `c4` | `4 en linea` |
| 12 | el ta te ti | `ttt` | `ta te ti` |
| 13 | las pelotas | `pelota` | `pelota` |
| 14 | el humano | `humano` | `humano` |
| 15 | hooked up | `hk` | `hooked` |
| 16 | la pez-race | `pr` | `race` |
| 17 | la batalla naval | `bn` | `naval` |
| 18 | el blackjack | `bj` | `blackjack` |
| 19 | el pong | `pg` | `pong` |
| 20 | las anguilas | `an` | `anguila` |
| 21 | el cine | `cine` | `cine` |
| 22 | las peliculas de accion | `macc` | `accion` |
| 23 | las peliculas de romance | `mrom` | `romance` |
| 24 | las peliculas policiales | `mpol` | `policial` |
| 25 | las peliculas de comedia | `mcom` | `comedia` |
| 26 | las peliculas de terror | `mter` | `terror` |

Los temas **laboratorio** y **ciber** son los más nuevos: están al principio de la lista. Cada pez tiene una opinión por clave de `rop()` (L287): `op[clave] ∈ {-1,0,1}` aleatoria (`(rand*3|0)-1`). `rop` genera las 27 claves: jazz, rock, tango, harina, vodka, dormir, leer, fiesta, huevos, c4, ttt, pelota, humano, hk, pr, bn, bj, pg, an, cine, macc, mrom, mpol, mcom, mter, **laboratorio, ciber**. `opFix(f)` **[L1231]** rellena claves faltantes (pg, an, cine, m*, laboratorio, ciber) en peces de partidas viejas.
- `opn(f,t)` (L299): `op>0` → 'Me encanta '+nombre; `op<0` → 'No soporto '+nombre; `0` → 'No tengo opinion sobre '+nombre.
- `tpnF(a,b)` (L295): temas que **ambos** peces conocen (`knows`); si ninguno → sólo el tema 'humano'.
- `opx(a,b)` (L300): `a` dice su opinión sobre un tema compartido ('Me encanta X'/'Adoro X' si +; 'No soporto X'/'Detesto X' si −; 'No se que pensar de X' si 0; 4.5 s). `b` responde (2.4 s): igual opinión → 'Yo opino igual!' / 'Totalmente de acuerdo'; si `b` es más positivo ('Pues a mi me gusta X') o más negativo ('Pues yo no lo soporto'). Si difieren, con **60 %** `a` agrega a los 5 s 'No me convences' / 'Respeto tu opinion... casi' / 'Tendremos que discrepar'.

### 7.2 Conocimiento: `knows(f,k)` (L292–293)
- Sin `f.kn` → false. `k=='humano'` o `kn[k]` → true.
- **Modo legado** `kn.leg` (todo pez cargado de partidas viejas o importado): `pr→U5`, `bn→U6`, `bj→U7`, `cine` y `m(acc|rom|pol|com|ter)`→`U8`, **todo lo demás → true** (incluidos `laboratorio` y `ciber`, sin exigir U9/U10).
- `jazz|rock|tango` → `vol.hd[k]` (géneros musicales **escuchados**, **global** de todo el acuario, no por pez).
- `harina|vodka|pelota|hueso|tronco|whisky` → `tc[k]>0` (el pez usó ese juguete alguna vez).
- Juegos (`KGS`: c4→gp, ttt→tp, hk→kp, pr→rp, bn→np, bj→jp, pg→xp, an→yp) → haber jugado ≥1 partida.
- `leer` → `rt>0`; `dormir` → `sl>0` (**sólo mientras duerme**, aunque `learnTick` lo marca permanente en `kn.dormir`).
- Cualquier otro → false (se necesita bandera en `kn`).

### 7.3 `learnTick(f)` — L294 (se llama por pez cada frame desde `misc`)
Marca `kn` (conocimiento permanente) cuando:
- **Cambia de habitación** (`f.lrm!==f.rm`): se aprenden las claves de `KRM[rm]` (L291): `7: ['laboratorio']`, `3: KAR=['hk','c4','ttt','pg','bn','pr','an']` (entrar al arcade enseña **todos** los juegos del arcade, incluso pr/bn aún bloqueados), `5: ['bj','whisky']`, `6: ['cine']`, `1: ['biblioteca']`, `2: ['centro']`, `4: ['colchoneria']`, `-1: ['cafeteria']`. **`KRM[8]=['ciber']`** se agrega fuera de rango (L847).
- `sl>0` → `kn.dormir=1`; `rt>0` → `leer=1`; `party` → `fiesta=1` (cualquier pez, con la fiesta activa); huevos en el acuario o `eg>0` → `huevos=1`; taller activo con inventor (`rm==0 && WS.job && WS.w`) o `job=='inv'` → `taller=1`; viendo una película (`rm==6 && ma=='mv'`) → `kn['m'+FMS[FM.i].id]=1` (macc, mrom, mpol, mcom, mter).
- Registra `vol.hd[gn]=1` (género musical actual `gn`) y `sv()`.
- Llama `cybEv(f)` (registra eventos recientes del pez para inspirar posts del ciber **[L862]**).
- La bandera `kn.escaneado=1` la pone el escáner del laboratorio (L807) al terminar el escaneo.

### 7.4 Etiquetado automático de diálogos por conocimiento (`KTG`, `tagAll`, `pkD`)
- `KTG` (L296): lista de `[regex, clave]` (30 en este rango; el resto se agrega después). Claves: hk (hooked|critico|peleador|escudo), c4, ttt, bn (naval|flota|destructor|portaaviones|hundir), bj (blackjack|dealer|casino), pg (pong|goalkeeper), an (anguila), pr (pez-race|race|carrera), pelota, harina, vodka, whisky, hueso, tronco, mter (terror), mrom (romance), macc (accion), mcom (comedia), mpol (policial|culpable|mayordomo), cine, biblioteca, cafeteria (cafeteria|cocinar|cocinen), centro (centro comercial|sombrero), taller (taller|receta|invento|inventa), fiesta, huevos (huevo|bebe), jazz, rock, tango, colchoneria (colchon). **Fuera de rango, L846–847 se agregan:** `ciber` (`/ciber|vidrio|\bpost\b|\bposte|\blikes?\b/i`) y `laboratorio` (`/laboratorio|escane|incubadora/i`) y `KRM[8]=['ciber']`.
- `tagAll()` (L297): recorre los pools `DL, AD, CD, CND, MD`; a cada diálogo sin etiquetas explícitas (`d[2]`) le asigna `d[2]` = lista de claves cuyo regex aparece en `pregunta + respuestas`. **Excepción:** si empieza con 'Me gustaria', 'Algun dia' o 'Dicen que' → `d[2]=[]` (sin requisito). Se ejecuta una vez al final del archivo (L1261).
- `pkD(P,a,b)` (L298): elige un diálogo del pool cuyos tags son **todos conocidos por `a` y por `b`** (`knows`); si no hay ninguno → `['Glub glub...',['Glub','Si, glub']]`.
  - Efecto: **un pez sólo habla de un tema si ya lo conoce** (vio el laboratorio/ciber, jugó ese juego, etc.).
  - Rareza: "Me gusta nadar cerca del vidrio" queda etiquetada `ciber` por la regex `vidrio`, así que sólo la dicen peces que conocen el ciber (o legado).

### 7.5 Citas filosóficas / lectura (`QT`, `EL`, `fa`, `qt`, `pickAu`)
- `QT` = 10 autores con frases (ver §14.8): Platon, Socrates, Marco Aurelio, Seneca, Epicteto, Heraclito, Nietzsche, Diogenes, Aristoteles, Descartes.
- `pickAu(f)` (L303): elige autor con peso `ac[autor] + .6` (los que más leyó tienen más chance; todos tienen base).
- `fa(f)` (L290): **autor favorito** = el de mayor `ac`, sólo si `rt>=20` s; si no `null` ("Todavia no leyo tanto").
- `qt(f)` (L301): autores de `QT` con `ac>3`; si hay, elige uno; si no, cualquiera: devuelve `'Como dijo '+autor+': '+frase`.
- `EL` (L285 y push L376): 8 frases "eruditas" con dos respuestas posibles cada una (ver §14.5). Se usan cuando `el>.3` (`el = min(1, rt/120)`).
- `agt(s)` (L288): formatea segundos: `<60 → 'N seg'`, `<3600 → 'N min'`, si no `'H h M min'`.

### 7.6 Juego favorito `fg(f)` (L289)
Puntaje por juego = partidas jugadas (`c4:gp, ttt:tp, hk:kp, pr:rp, bn:np, bj:jp, pg:xp, an:yp`) **+1.5** si coincide con el favorito innato `gf`. Devuelve el juego con mayor puntaje. `GNM` (L415 y L1082) = nombres: c4 '4 en linea', ttt 'Ta te ti', hk 'Hooked Up', pr 'Pez-Race', bn 'Batalla Naval', bj 'Blackjack', pg 'Pong', an 'Anguila'.

### 7.7 Pensamientos profundos `deep(f)` (L379–382) — alimentan `thk(f)` **[L176–182]**
`thk` (L176, fuera de rango) arma la lista de frases pensadas: ~mensajes por sala, 3 frases al azar de `TH2` y **todo `deep(f)`**, y devuelve una al azar (burbuja de pensamiento). `deep(f)` agrega:
- **Laboratorio**: si `knows(f,'laboratorio')` y `kn.escaneado`: 'Fui escaneado: mis colores ahora viven en otros peces', 'Si me copian, sigo siendo yo?'; si sólo conoce el lab: 'Un pez creado en una incubadora, tiene alma?', 'La ciencia me da curiosidad y un poco de miedo'.
- **Ciber**: si `knows(f,'ciber')`: 'La red es un espejo: cada like es un reflejo', 'Publicar es dejar una huella en el agua'; y si publicó más de 3 posts (`NET.p.filter(q=>q.a==f.id).length>3`): 'Ya publique N veces, parece que tengo algo que decir'.
- **Sombrero**: con sombrero → 'Mi <sombrero> dice mucho de mi', 'Un buen sombrero cambia el humor'; sin sombrero y en el centro comercial (`rm==2`): 'Necesito un sombrero...'.
- Padres: 'Mis padres son X, de ellos herede mis colores'.
- Trabajo (`wk>300`): 'Llevo <tiempo> trabajando, cada minuto cuenta'.
- Lectura (`rt>20`): 'He leido <tiempo> y siento que se poco'; autor favorito: 'Releo a <autor> cuando dudo'.
- Pareja: 'Con <pareja> el agua se siente tibia', 'A veces pienso en que sera de <pareja> y de mi'.
- Siempre: 'Mi edad es <agt(ag)>, el tiempo fluye como la corriente'.
- `gp+tp>3`: 'He jugado N partidas, ganar no lo es todo'.
- Juguete favorito (`fav(f)`, **L188**): 'El <juguete> me hace sentir vivo'.
- `rp>0`: 'He corrido N carreras de calculo, el mental sirve'; `np>0`: 'He librado N batallas navales, la estrategia lo es todo'; `jp>0`: 'He jugado N manos de blackjack, hay que saber plantarse'.
- `fu<35`: 'Me falta algo... quizas jugar', 'El aburrimiento tambien es un maestro'; `hu<30`: 'Pensar con hambre es dificil'; `sq<30`: 'Los suenos son la otra mitad de la vida'.
- (En L179–180, fuera de rango, `thk` también agrega frases del laboratorio y del ciber con el último post del pez, likes, comentarios, etc.)

### 7.8 `TH2` (L374): 19 frases de reflexión genérica (ver §14.7). `thk` mete 3 al azar cada vez.

---

## 8. Conversación espontánea entre peces

### 8.1 `dlg2()` — L312–319 (la que se usa; se dispara cada 12–22 s)
1. Candidatos `c` = peces sin burbuja (`!say`), no dormidos, sin partida. Debe haber ≥2. Elige `a`; `sr` = otros de `c` **en el mismo tipo de sala** (`z.rm==a.rm`; no exige misma instancia). Si `sr` vacío → no pasa nada.
2. `b` = la pareja de `a` si está en `sr` (**50 %**), si no al azar. `el = min(1, a.rt/120)`; `r = rand`.
3. Ramas, en orden:
   - **10 %**: agradecimiento al pez con más trabajo (`wk>300`, el de mayor `wk`): 'Gracias por servirnos, X!' / 'X, tu comida es la mejor' / 'Que buen trabajo haces en la cafeteria, X'; X responde 'Gracias, es un placer' / 'Lo hago con gusto!' (3 s). Termina.
   - **7 %**: regalo de sombrero `gift(a,b)`; si lo hace, termina.
   - Si `a.rt>8` y `r < .03 + el*.12` (3 %–15 %): **cita** `qt(a)` (5.5 s); `b`: 'Que profundo...' / 'Interesante, glub' / 'Eso lo lei yo tambien?' / 'Hmm, hay que pensarlo'.
   - Si no, `r<.4`: **opinión** `opx(a,b)`.
   - Si no, `el>.3 && r<.6`: frase erudita de `EL` (b responde con una de las 2 respuestas).
   - Si no: diálogo del pool `DL` por `pkD(DL,a,b)`; `{n}` se reemplaza por el nombre del otro (en la pregunta) y por el nombre de `a` (en la respuesta).
4. Luego, **40 %**: `a` añade a los 5.5 s 'Y que mas?' / 'Hablemos de otra cosa' / 'Glub, que buena charla' / 'Jaja, tienes razon'.
- Duraciones de burbuja: `l:4.5` (frase), `d:2.4` (retraso de la respuesta).
- Las salas con charla propia: arcade `arcTalk` (AD, 60 %/opiniones 40 %), casino `casTalk`, cine `cinTalk`, mall `mallTalk` (todas se llaman desde `misc` cada `alt = 6+rand*5` s, mall cada `mlt = 5+rand*4` s). `dlg2` cubre acuario, biblioteca, cafetería (no tiene pool propio), etc. por `rm` igual.
- `dlg()` (L281) es una versión vieja idéntica en intención pero **nunca se invoca**.

### 8.2 `gift(a,b)` — L382
Si `a` tiene algún sombrero que `b` no tiene: transfiere uno al azar (se lo saca a `a`; si lo llevaba puesto queda sin sombrero), `b.hats.push`, **70 %** que `b` se lo ponga. `a`: 'Te regalo mi <sombrero>, <b>' (4.5 s); `b`: 'Gracias! Me encanta' / 'Que lindo detalle!' / 'Lo voy a cuidar'; `sfx('add')`. Devuelve true/false.

### 8.3 Registro de mensajes (`logm`, `lgr`, L353–354)
`ML` = últimos **30** mensajes `[quién, texto]`; el panel `#lgp` se actualiza si está visible. `misc` registra cada nueva burbuja de cada pez (excepto `^Pase ` y 'Foto!'). Mensajes del sistema: 'Sistema' (desbloqueos). Texto vacío: 'Sin mensajes todavia'.

---

## 9. Juguetes y pases (`pass`, `pickToy`, `goTrip`)
- `pickToy(f)` (L302): elige juguete visible en la misma sala/instancia con peso `((tc[o.k]||0)+.4)^1.5 / (1 + 2*N)` (`N` = peces jugando ya con él): prefiere los que más usó y los menos ocupados.
- `pass(dt)` (L305–311): por cada juguete `o` visible en el contexto actual (no oculto, no agarrado):
  - `act` = peces con `pl===o && plt>0` en la sala del juguete. Si hay juguetes cerca (<100 px en x) con jugadores, se separan (`vx += ±40*dt`).
  - Si el juguete está arriba (`o.y<50`, recién caído) y nadie lo usa, el pez libre más cercano (misma sala, no dormido, sin partida) lo toma (`pl=o, plt=6`).
  - Con <2 jugadores: `pt=2`; con ≥2: cuenta regresiva `pt`; cuando termina, si hay peces "cerca" (< `f.w/2 + o.w/2 + 26`) se hace un **pase** de `a` a `b`: distancia `dd`; categoría `'corto'` (<90), `'medio'` (<200), `'largo'`; `dist` = `dd*(.85..1.15)` limitado 50–300; invierte dirección si se saldría (`20..W-20`); `vx = dir*dist*.85`, `vy = -(25+dist*.12)`, `fl = 1+dist/150`; `a` dice 'Pase <corto|medio|largo>!' (1.6 s) si `dist>200` o con prob. 1/7; `sfx('touch')`. `pt = 2.5+rand*3` s.
- `goTrip(f,r)` (L304): `t = hopF(f,r)` (siguiente salto de ruta hacia el tipo de sala `r`, **L676**); si hay ruta: `f.trip=t; f.pl=null;` y con **80 %** su pareja (misma sala, sin partida, sin viaje, no dormida) viaja con él.
- Contador `tc` por juguete (usos) → afecta `knows` de harina/vodka/pelota/hueso/tronco/whisky y el "juguete favorito" (`fav`).

---

## 10. CAFETERÍA (tipo -1) — L322–351, L362–366

### 10.1 Estado `CF` (L322, por instancia en `BAG[id].CF`)
`{q:[] (fila), st:Array(18) (asientos), rd (platos listos), cp (temporizador de cocción), sh (temporizador de turno), ck (cocinero), sv0 (mesero), sv (servicio en curso {c}), ok (abierta), rc (cooldown de renuncia), bal (balanceo)}`. `cfOk(id)` = abierta; `cfAny()` = alguna abierta.

### 10.2 Distribución
- 18 asientos: 3 filas × 6. `seatXY(i) = [30 + (i%6)*((W-60)/5), H*[.5,.64,.78][i/6|0]]`.
- Cocina/barra: cocinero se para en `(W*.78, H*.19)`; mesero espera en `(W*.3, H*.2)` o va junto al cliente que atiende; la **fila** se forma en `x = 34 + índice*38`, `y = H*.31`.
- `cafeT(f)` devuelve el destino de cada rol (cook/serve/eat/fila).
- `yl(f)` (L323): "pez saciado que cede comida": `hu>=95` y hay en el acuario (`!rm`) algún otro con `hu<95` despierto ⇒ ese pez ya no persigue comida (se usa en L47 y L62, fuera de rango).

### 10.3 Personal (`staff()`, L328–337)
- Si **no** `U1` o hay `<4` peces vivos (`FAL().length<4`): se despide a todos, cafetería **cerrada**.
- `keep` = cocinero/mesero actuales que siguen vivos, con trabajo, sin partida y con `min(hu,sq,fu) > 11`. `nw = 2 - keep.length` (puestos a cubrir). Si `nw==0` → abierta, `sh=3600`.
- Candidatos: `base` (no estaban, sin job ni `deal`, sin partida, no comiendo en cafetería, no dormidos); `good` = base y sin antojo y todas las necesidades ≥60; `okay` = base y `min≥30`. Se prueba `good`, si no alcanza `okay`.
- Si no hay suficientes: si ya había 2 en servicio y ambos siguen → reintenta en 8 s (`sh=8`); si no, se despide a todos, cafetería cerrada, reintenta en 3 s.
- Orden de elección: ordena por **menos tiempo trabajado** `wk` con ruido aleatorio (±15) y **mata a los que renunciaron recientemente** (`rcw>0` se penaliza +1e6). Toma `nw`; roles `['cook','serve']` no cubiertos; los demás pierden `job`. Cada elegido: `job`, `jri=CTX`, `sl=0`, `ct=null`, `rcw=0`.
- Turno = **3600 s (1 h)** (`CF.sh=3600`). Si todo es nuevo (`fresh`): `rd=0, cp=0, sv=null`.
- Si un trabajador cae por debajo de 11 en una necesidad, `needs2` **[L451]** fuerza `CF.sh=0` y `CF.rc=25` (renuncia, cooldown 25 s).

### 10.4 Funcionamiento (`cafeTick`, L339–351)
- `rc -= dt; sh -= dt;` si `sh<=0` o falta personal → `staff()`. Si `!ok` no hace nada más.
- Cocinero y mesero acumulan `wk += dt` (tiempo de trabajo, afecta agradecimientos `wk>300` y ranking de personal).
- **Clientes**: todo pez en la cafetería (`rm==-1`) sin trabajo, sin fila, con `hu<85`, sin viaje/partida/dormido/destino → `cafeJoin` (entra a la fila si `CF.ok && hu<85`).
- **Balanceo** (si hay ≥10 en fila, cada 2 s): con **60 %** manda al último de la fila a **otra cafetería** abierta con asientos libres y fila+viajeros <10: dice 'Voy a la otra cafeteria' (2.5 s), `dest=-1`, `dri=<otra>`.
- Limpieza de fila/asientos inválidos.
- **Cocción**: si `cp>0` y el cocinero está a <40 px de la cocina → `cp -= dt`; al llegar a 0: `rd++` (plato listo), `sfx('touch')`. Si `cp==0` y `fila - (sv?1:0) > rd` → `cp = 6` (**6 s por plato**).
- **Servicio**: si `rd>0`, hay fila y asiento libre y no hay servicio activo → `sv={c:fila[0]}` y `rd--`. Si el mesero llega a <40 px del cliente: `seatFor(c)`; si hay asiento → ocupa (`st[i]=c`, `c.seat=i`, `ct='eat'`, **`cs=180`**), sale de la fila, `sfx('add')`, dice 'Gracias!' / 'Que rico!' / 'Provecho!' (2.5 s). Si el cliente desaparece, el plato vuelve (`rd++`).
- **Comer**: cada pez `ct=='eat'`: `cs -= dt; hu += dt*80/180*1.1` (≈ +0.489/s ⇒ **+88 en 180 s**, tope 100; el hambre **no baja** mientras come). Al terminar: libera asiento, `ct=null`, `goTrip(f,0)` (vuelve al acuario).
- **Charla en la mesa** (`cv`): para cada par de asientos adyacentes (misma fila) ambos comiendo y sin charla, con prob. `dt*.15` se crea `cv={a,b,n:7..10 líneas, i:0, t:2}`; cada línea cada `6+rand*4` s, alternando; hablante dice `cline(s,o)` (5 s): 35 % opinión `opn` de un tema común; 20 % pensamiento `thk(s)`; 15 % primera línea de un diálogo `pkD(DL)`; 8 % cita `qt` (si `rt>8`); resto: 'Y a ti que te parece?' / 'Jaja, tienes razon' / 'Hmm, no estoy tan seguro' / 'Esto esta riquisimo' / 'Que buena compania'.
- **Asiento** `seatFor(c)` (L327): intenta sentar **al lado** (izq./der. libres de la misma fila) de su **pareja** o de su **mejor amigo** (`bf` = el pez de mayor afinidad `af(c,b)`, `AF`, L174) si están sentados en la cafetería; si no, un asiento con ambos vecinos libres; si no, el primero libre; −1 si ninguno.
- Dibujo (`cafeDraw`, L362–366): barra superior marrón, ventana de cocina, ollas naranjas, cartel dorado, platos rojos (`CF.rd`) en la barra (x `W*.48 + i*14`), plato rojo sobre el mesero cuando lleva servicio, 3 mesas (`H*.5/.64/.78`); si **cerrada** (`!CF.ok`) tira una barra roja `W*.3, H*.4-20` de `W*.4 × 18` (cartel). Paleta cafetería `CB` (L322): paredes crema `#efe2bd…#cfb880`, suelo `#b9895a`, zócalo `#8a6238`.
- Cmd 'cafeteria' (§2.3.16). `capt` (foto) y `bars`: estados 'Cocinando', 'Sirviendo', 'En la fila', 'Comiendo'.

---

## 11. Desbloqueos por cantidad de peces y anuncios (`misc`, L352)

`misc(dt)`:
1. `ann` (anuncio flotante) decrece (`ann.l -= dt` si `WF` y hay anuncio).
2. Fiesta: `party` → `fu += dt*.68` a todos (+0.68/s).
3. Desbloqueos: `n = FAL().length + cof.length`; **`U5` (máquina PEZ-RACE) a ≥20 peces** y **`U6` (máquina BATALLA NAVAL) a ≥26 peces**: `ann={t:'Se desbloqueo X!',l:6}`, `logm('Sistema','X desbloqueado')`, `sfx('party')`, `save()`. (Nombres: 'la maquina PEZ-RACE', 'la maquina BATALLA NAVAL'.) *El casino (U7) y el cine (U8) se desbloquean sólo si existe la habitación; el texto "30 peces" de `cmd` es resto de una versión vieja.*
4. Charlas por sala: `alt -= dt; if(alt<=0){alt=6+rand*5; arcTalk(); casTalk(); cinTalk()}`; `mlt -= dt; if(mlt<=0){mlt=5+rand*4; mallTalk()}`.
5. Por pez: `learnTick(f)`; registro de burbujas en el log; `hn -= dt` (cooldown compra sombrero), `hc -= dt`, `keep -= dt`, `eg -= dt`; **cambio de sombrero**: cuando `hc<=0` (`hc = 180+rand*420` s): si tiene sombreros y **80 %**: elige al azar entre `[sin sombrero, ...hats]`; si es distinto del puesto, se lo pone/quita y si es un sombrero (no null) con **60 %** dice 'Hoy me pongo mi <sombrero>' (3 s).
6. **Foto automática**: `pn -= dt` (inicial `240 + rand*720`); si `pn<=0 && fu>=70 && !dormido && !partida` → `snap(f)`.

---

## 12. Fotos (`phC`, `capt`, `snap`, `photos`) — L355–358
- `PHT` = lista de fotos (máx **20**, la más nueva primero) `{n,c,u(dataURL),t}`; se guarda en el save (`ph`).
- `phC(f,w,h)`: canvas con fondo de la habitación actual (4 franjas de la paleta `B.w`, arena `B.s`): `rm==8`→`CYB`, `7`→`CLB`, `6`→`CIB`, `5`→`CSN`, `4`→`SB`, `3`→`AB`, `2`→`MB`, `>0`(1)→`LB`, `<0`(−1)→`CB`, acuario→`BG[bgi]` (fondo elegido). Dibuja el pez escalado (entero, sin suavizado) y su sombrero (`HTG`) si lleva.
- `snap(f)` (L357): foto 96×64, `capt(f)` como pie, `f.pn = 240+rand*720` s (4–16 min), `fu += 8`, 'Foto!' (1.5 s), `sfx('touch')`, `save()`. También se dispara con el comando "foto/selfie".
- `capt(f)` (L356): elige una al azar (máx 80 chars) entre: `thk(f)`, `opn(f, tema)`, y según contexto: **lab (`rm==7`): 'Escaneandome para la ciencia'**, **ciber (`rm==8`): 'Posteando desde el ciber'**, biblioteca: 'Aprendiendo en la biblioteca', cafetería: 'Disfrutando la cafeteria', `fu>85`: 'Hoy estoy muy feliz'.
- `photos()` (L358): álbum `#fl`: mensaje vacío: 'Todavia no hay fotos. Los peces se sacan una cada 4 a 16 minutos cuando se divierten.'; filas con imagen 120 px, borde `#f4f0dc`, "nombre - hace <agt>".

## 13. Ficha del pez y listas (UI)
- `bars(f)` (L282): botón `#he` (HUEVO) habilitado según §5; textos: **Edad** (`ag`), **Trabajo** (`wk`), **Lectura** (`rt`) vía `agt`; **Juego favorito** `#kq` = `GNM[fg(f)]` si `knows(f,fg(f))` si no 'Todavia no conoce juegos'; **Autor favorito** `#ku` = `fa(f)` o 'Todavia no leyo tanto'; barras `#b1-#b3` (hambre, sueño, diversión) con `% ancho` y número; estado `#ke` concatena (omitiendo vacíos, separado por ', '; si ninguno 'Normal'): 'Lleva <sombrero>', 'Cocinando'/'Repartiendo'/'Inventando'/**'Escaneandose'**/'Sirviendo' (por `job`: cook/deal/inv/scan/otro), 'Comiendo' (`ct=='eat'||ma=='eat'||ma=='ve'||(rm==6 && sn>0)`), 'En la fila', 'Leyendo' (`rm==1 && rd>0`), **'En la red'** (`rm==8 && pc!=null`, usando una PC del ciber), 'Viendo una pelicula' (`rm==6 && ma=='mv'`), 'Durmiendo', 'Bebido' (`fv>0`), 'Enharinado' (`fh>0`), 'Jugando <juego>'.
- `lst()` (L361): lista de peces `#ll` con buscador `#sq1` (insensible a mayúsculas y tildes con `nrm`/`hit`); título "Peces (n)" o "(visibles/total)"; cada fila: miniatura 96×42 (`phC`), nombre (color dorado), 3 mini-barras (`mini`: hambre `#a0692f`, sueño `#3a8dff`, diversión `#4cd964`), "<juguete favorito o 'sin juguete'> | <juego o 'sin juego'> | <autor o 'sin autor'>"; click abre la ficha `card(f)`.
- `ask(msg,fn)` (L383): modal de confirmación `#qa` con mensaje `#qt` y callback `qf`.
- `hats()` (L384): UI de sombreros del pez `hf`: fila "Sin sombrero" + una por sombrero poseído; botón 'PONER'/'PUESTO'; confirma con `ask('Seguro que quieres ponerle ... a <nombre>?')`; si no tiene: '<nombre> todavia no tiene sombreros. Puede conseguirlos en el centro comercial o recibirlos de regalo.'

---

## 14. Datos de diálogo de este rango (volcados programáticamente del código)

Las etiquetas "tags" son las claves de conocimiento exigidas a **ambos** peces para que el diálogo salga (`pkD`). "auto" = calculadas por `tagAll` con `KTG` (incluyendo `ciber` y `laboratorio` agregadas en L846–847). `{n}` = nombre del otro pez.

### 14.1 `DL` base (L274–276, 28 diálogos: pregunta → 2 respuestas)

1. "Que dia lindo para nadar!" → "Siii! Glub glub" / "Yo prefiero dormir..."  [tags auto: ninguno]
2. "Alguien vio mi pelota?" → "Creo que la tiene {n}" / "No, pero busquemos juntos"  [tags explícitos: pelota]
3. "{n}, queres jugar?" → "Dale! Vamos!" / "Ahora no, tengo sueno"  [tags auto: ninguno]
4. "Tengo ganas de comer algo..." → "Yo tambien!" / "Espera a que caiga comida"  [tags auto: ninguno]
5. "Sera que el humano nos mira?" → "Siempre nos mira" / "Saluda, saluda!"  [tags auto: ninguno]
6. "Soy el pez mas veloz del acuario" → "Eso quisieras" / "Competimos?"  [tags auto: ninguno]
7. "Escuche un huevito moverse..." → "Que emocion!" / "Ojala sea un bebe lindo"  [tags explícitos: huevos]
8. "Alguien quiere jugar 4 en linea?" → "Yo! Pero te voy a ganar" / "Prefiero ta te ti"  [tags explícitos: c4,ttt]
9. "Me gusta mi nombre, y el tuyo, {n}?" → "Es lindo, glub" / "Me lo puso el humano"  [tags auto: ninguno]
10. "La harina me da cosquillas" → "Y el vodka te da vueltas!" / "Cuidado con eso..."  [tags explícitos: harina,vodka]
11. "Hoy estoy de buen humor" → "Se nota!" / "Contagiame"  [tags auto: ninguno]
12. "Cuenten un chiste!" → "Que le dice un pez a otro? Nada" / "Glub glub jaja"  [tags auto: ninguno]
13. "El agua esta justo a mi temperatura" → "La mejor del mundo" / "Glub, tenes razon"  [tags auto: ninguno]
14. "Cuantos peces habra en el mar?" → "Millones, creo" / "Mejor no pensarlo"  [tags auto: ninguno]
15. "Me gusta nadar cerca del vidrio" → "Se ve al humano enorme" / "Yo prefiero el fondo"  [tags auto: ciber]
16. "Hoy la luz esta preciosa" → "Brilla en mis escamas" / "Como el oro"  [tags auto: ninguno]
17. "{n}, te cuento un secreto?" → "Dale, glub" / "Soy una tumba... con aletas"  [tags auto: ninguno]
18. "Dicen que hay mas mundo afuera del acuario" → "Eso es cuento de peces viejos" / "Algun dia iremos a ver"  [tags auto (excepción Me gustaria/Algun dia/Dicen que): ninguno]
19. "Esa pelota rebota perfecto" → "Pasamela!" / "La quiero yo"  [tags explícitos: pelota]
20. "Despues del vodka todo da vueltas" → "Y con harina vas como un rayo" / "No lo repitas"  [tags explícitos: vodka,harina]
21. "El tronco es el mejor escondite" → "Y el hueso el mejor juguete" / "Siempre te encuentro igual"  [tags explícitos: tronco,hueso]
22. "Dormir es mi actividad favorita" → "La mia tambien" / "Vos dormis demasiado"  [tags explícitos: dormir]
23. "Termine un libro entero!" → "De que trataba?" / "Prestamelo"  [tags explícitos: leer]
24. "Esa fiesta estuvo genial" → "Las luces de colores!" / "Bailamos toda la noche"  [tags explícitos: fiesta]
25. "Cuando nazca el huevito sera un gran dia" → "Ojala se parezca a sus padres" / "Que nombre le ponemos?"  [tags explícitos: huevos]
26. "Alguien invento algo en el taller?" → "Hace unos juguetes geniales" / "Basura convertida en tesoro"  [tags explícitos: taller]
27. "Esta musica de jazz me relaja" → "Y el swing me mueve las aletas" / "Que no pare"  [tags explícitos: jazz]
28. "Me pregunto como sera el rock" → "Mas ruidoso, seguro" / "Cambiale el genero al humano"  [tags explícitos: rock]

### 14.2 `DL.push` de L375 (12 diálogos)

1. "Crees que los sombreros cambian a quien los usa?" → "Cambian como nos ven" / "Cambian como nos sentimos"  [tags auto: centro]
2. "Que opinas de la biblioteca?" → "Es mi lugar favorito" / "Demasiado silencio para mi"  [tags auto: biblioteca]
3. "Alguna vez pensaste en cocinar?" → "Me gustaria, pero me quemo" / "Prefiero que cocinen para mi"  [tags auto: cafeteria]
4. "Hoy aprendi algo nuevo" → "Cuentame, glub" / "Yo aprendo todos los dias"  [tags auto: ninguno]
5. "Me gustaria viajar al centro comercial" → "Vamos juntos algun dia" / "Yo voy seguido"  [tags auto (excepción Me gustaria/Algun dia/Dicen que): ninguno]
6. "Estoy pensando en el sentido de la vida" → "Y a que conclusion llegaste?" / "Mejor pensemos en comida"  [tags auto: ninguno]
7. "Quien gano la ultima partida?" → "Yo, como siempre" / "Creo que empatamos"  [tags auto: ninguno]
8. "Tengo ganas de una siesta" → "Yo tambien, la cama esta libre" / "Despues de comer, mejor"  [tags auto: ninguno]
9. "Soy el mejor jugador de ta te ti" → "Eso habria que verlo" / "Te desafio!"  [tags auto: ttt]
10. "Me parece que hoy el agua esta mas azul" → "Es tu imaginacion" / "Tienes razon, brilla"  [tags auto: ninguno]
11. "Me gusta mirar a los otros peces nadar" → "A mi me gusta que me miren" / "Es como un baile lento"  [tags auto: ninguno]
12. "Sabes cuanto llevo trabajando?" → "Mucho, se nota tu esfuerzo" / "Descansa un poco"  [tags auto: ninguno]

### 14.3 `DL.push` de L420 (3 diálogos arcade/acuario)

1. "Viste el arcade nuevo?" → "Es lo mejor del acuario" / "Todavia no fui"  [tags auto: ninguno]
2. "Me gustaria ganar en Hooked Up" → "Con paciencia y defensa" / "Yo te entreno"  [tags auto (excepción Me gustaria/Algun dia/Dicen que): ninguno]
3. "Cuantos peces hay ahora en el acuario?" → "Cada vez somos mas" / "Ya perdi la cuenta"  [tags auto: ninguno]

### 14.4 `AD` — diálogos del arcade (L418, 11; los usa `arcTalk`)

1. "Quiero jugar Hooked Up" → "Te desafio!" / "Yo prefiero 4 en linea"  [tags explícitos: hk,c4]
2. "Mi peleador siempre es un pez al azar" → "Eso es suerte pura" / "Defender tambien es un arte"  [tags explícitos: hk]
3. "Siempre me toca el pez mas lento" → "Con defensa se gana" / "Atacar lo es todo"  [tags explícitos: hk]
4. "Hay cola en las maquinas?" → "Para nada, hay lugar" / "Todas estan libres"  [tags auto: ninguno]
5. "Sabias que un critico quita 30?" → "Y el normal solo 15" / "Lo se, me saco la mitad!"  [tags explícitos: hk]
6. "El ta te ti de aca tiene mejores graficos" → "Son los mismos pixeles" / "Pero con mas neon"  [tags explícitos: ttt]
7. "Me encanta el sonido de las maquinas" → "Es musica para mis aletas" / "Yo vengo por los pixeles"  [tags auto: ninguno]
8. "Quiero jugar al Pong" → "Te voy a ganar 7 a 0" / "Cuidado, la bola se acelera"  [tags explícitos: pg]
9. "Cada 4 rebotes la bola va mas rapido" → "Por eso hay que anticipar" / "Mis reflejos son de campeon"  [tags explícitos: pg]
10. "La anguila es mi juego favorito" → "Cuidado con chocarte" / "Yo nunca pierdo, glub"  [tags explícitos: an]
11. "Crezco un casillero por cada burbuja" → "Y despues no cabes en la grilla" / "Hay que cortar el paso al rival"  [tags explícitos: an]

### 14.5 `EL` — frases eruditas (L285 + L376; 8; sólo cuando `rt>36` s)
**EL base (L285):**
1. "Reflexiono sobre la inmensidad del agua" → "Profundo... literalmente" / "Glub, que filosofo"
2. "La vida es un flujo constante de burbujas" → "Que poetico" / "Eso fue hermoso"
3. "El saber no ocupa lugar en el acuario" → "Cierto, glub" / "Ahora hablas como libro"
4. "Pienso, luego nado" → "Y yo nado, luego pienso" / "Menos filosofia y mas comida"

**EL añadidas (L376):**
1. "Cada lectura es una ventana al mar abierto" → "Que bella metafora" / "Glub, me emocionaste"
2. "El conocimiento nada contra la corriente" → "Y a veces gana" / "Pero tambien hay que descansar"
3. "Leer es nadar en aguas ajenas" → "Y volver con perlas" / "Me gustaria aprender asi"
4. "No hay mayor sabiduria que dudar con elegancia" → "Eso lo dijo un filosofo?" / "Dudo que sea cierto, jiji"

### 14.6 `MD` — diálogos del centro comercial (L373, 10; `mallTalk`)

1. "Este centro comercial es enorme" → "Y tiene de todo" / "Me gusta pasear por los pasillos"
2. "Que tal si pasamos por el local de comida?" → "Buena idea, tengo hambre" / "Ya comi, gracias"
3. "Cual sera el mejor local?" → "El de sombreros, claro" / "Para mi el de comida"
4. "{n}, me acompanas a ver sombreros?" → "Dale, vamos!" / "Prefiero pasear"
5. "Los sombreros son un lujo o una necesidad?" → "Una necesidad total" / "Un lujo que vale la pena"
6. "Me encantan los pasillos tan amplios" → "Se puede nadar tranquilo" / "Y hay buena musica ambiente"
7. "Quiero un sombrero que combine con mis colores" → "Elegi el de mago" / "Algo discreto te queda bien"
8. "Creo que Rancho es la mejor tienda" → "Tiene cosas fantasticas" / "Prefiero la de gorros"
9. "Hoy vine solo a mirar" → "Mirar es gratis, glub" / "Nadie viene solo a mirar"
10. "Tengo ganas de una lata en el local de comida" → "Las sillas son comodisimas" / "Yo invito la proxima"

### 14.7 `TH2` — reflexiones genéricas (L374, 19; `thk` mete 3 al azar)

1. Que es un acuario sino un pequeno universo?
2. Si nado en circulos, avanzo o regreso?
3. La corriente me lleva, pero yo elijo como nadar
4. Cada burbuja es una idea que se escapa
5. Somos pocos pero somos mundo
6. Quizas el humano tambien se pregunta lo mismo
7. El vidrio es mi horizonte
8. Soy lo que hago repetidamente: nadar
9. Si un pez piensa y nadie lo escucha...
10. Mi nombre es una etiqueta, mi vida es el resto
11. La felicidad cabe en una lata de comida
12. Todo lo que sube como burbuja vuelve como lluvia?
13. Tal vez el fondo del acuario no es el fondo de todo
14. A veces el silencio del agua dice mas que las palabras
15. Cuanto dura un instante para un pez?
16. Que pensara la planta de nosotros?
17. Ser feliz es nadar sin mirar el reloj
18. El tiempo pasa distinto bajo el agua
19. Hay mas preguntas que burbujas

### 14.8 `QT` — citas (L284)
- Platon: "El comienzo es la parte mas importante del trabajo"
- Socrates: "Solo se que no se nada" / "Una vida sin examen no vale la pena"
- Marco Aurelio: "Tienes poder sobre tu mente, no sobre los hechos" / "Lo que no beneficia al enjambre no beneficia a la abeja"
- Seneca: "No es que tengamos poco tiempo, sino que perdemos mucho"
- Epicteto: "No nos afectan las cosas sino lo que pensamos de ellas"
- Heraclito: "Nadie se banya dos veces en el mismo rio"
- Nietzsche: "Quien tiene un porque para vivir soporta casi cualquier como"
- Diogenes: "Solo pido que te apartes de mi sol"
- Aristoteles: "El todo es mayor que la suma de sus partes"
- Descartes: "Pienso, luego existo"

### 14.9 Otras frases de este rango
- `PH` (frases de partida) y `PH.hk/crit/blk`: ver §4.1.
- Frases de sistema/charla: ver §2–§10 (se citan en cada sistema).


---

## 15. SOMBREROS y CENTRO COMERCIAL (tipo 2) — L368–372, L377, L384–390

### 15.1 Sombreros `HN` y pixel art `HTG`
`HN` (índice → nombre): 0 Boina, 1 Copa, 2 Gorra, 3 Fedora, 4 Paja, 5 Corona, 6 Gorro de lana, 7 Fiesta, 8 Vaquero, 9 Pirata, 10 Chef, 11 Bruja, 12 Mago, 13 Panama, 14 Casco. (15 sombreros.)
`HTG[id] = [filas de píxeles, paleta]`: caracteres = colores; `hatG(c,id,x0,y0,px)` (L377) los dibuja a escala `px` (fila → `fillRect(x0+i*px, y0+j*px)`).
Colores principales: Boina rojo `#c0392b`; Copa negro `#222`; Gorra azul `#2f7bff`; Fedora marrón `#8a5a2b`; Paja `#e8c25a`; Corona dorado `#ffd35a`; Gorro de lana verde `#4cd964`; Fiesta rosa `#ff4fa3` con pompón dorado; Vaquero `#c48a4a`; Pirata negro; Chef blanco; Bruja violeta `#6b2fa0`; Mago azul `#2a3f9a` con estrella; Panama blanco; Casco amarillo `#ffd35a`.

### 15.2 Tiendas `SHP` (L370) y posiciones `ST` (L372)
| Local `i` | Nombre | Sombreros que vende (índices → nombres) | Color | Posición `ST[i]` (fracción de W,H) |
|---|---|---|---|---|
| 0 | CHIC | [0,1,3,13,5] → Boina, Copa, Fedora, Panama, Corona | `#b266ff` | (.18,.2) arriba-izq |
| 1 | GORROS | [2,6,7,10,14] → Gorra, Gorro de lana, Fiesta, Chef, Casco | `#3a8dff` | (.82,.2) arriba-der |
| 2 | RANCHO | [4,8,9,11,12] → Paja, Vaquero, Pirata, Bruja, Mago | `#ff8a1f` | (.18,.8) abajo-izq |
| 3 | LATAS | (comida) | `#e8412f` | (.8,.72) abajo-der |

Cada sombrero se vende en **un solo** local (5+5+5 = 15). `SEAT2 = [[.72,.84],[.9,.84]]` = 2 sillas del local de comida (`MS` = ocupación `[null,null]`). **Los peces NO pagan**: la compra de sombreros y latas no descuenta tgpesos (no hay moneda en este rango).

### 15.3 Comportamiento (`mallPick`, `shop`, `mallTick`, `mallTalk`)
- `mallPick(f)` (L386) — se llama cuando el pez está en el mall sin destino ni acción (`f.dest==null && ma!='eat'`, L48 fuera de rango). Con `r = rand`: 
  1. Si antojo de hambre (`cn=='hu'`) y hay silla libre → ir al local de latas (`shop(f,3)`).
  2. Si `mt<=0` (se agotó su tiempo de paseo) → `dest=0` (volver al acuario).
  3. `U3 && r>.86` (14 %) → ir al arcade (`dest=3`); `U4 && .82<r≤.86` (4 %) → colchonería (`dest=4`); `U7 && .78<r≤.82` (4 %) → casino (`dest=5`); `U8 && .74<r≤.78` (4 %) → cine (`dest=6`) (sólo si esa habitación existe).
  4. `hu<70 && r<.5` y hay silla → local de latas.
  5. `hn<=0 && r<.55` → **comprar**: va a un local de sombreros al azar (0–2).
  6. `r<.7` → local de sombreros 0–2 a **mirar** (`br=1`).
  7. Si no, **pasear**: 50 % punto aleatorio del pasillo horizontal (`x 30..W-30`, `y H*(.4..58)`), 50 % del pasillo vertical (`x W*(.42..58)`, `y H*.1..0.85`); `t = 3+rand*4`.
- `shop(f,i,br)` (L385): destino `(W*ST[i][0], H*ST[i][1])`, `ma='shop'`, `ms=i`, `mb = br?1:0` (mirar), `t = 10 + rand*6`.
- `mallTick(dt)` (L387): `mt -= dt` para peces en rooms 3,4,5,6 y 2; limpia sillas de peces que ya no están comiendo. Llegando (<40 px) al local:
  - **Latas (i==3)**: si `hu<88` y hay silla: se sienta (`ma='eat'`, `cs2=60`), 'Compre una lata!'; sin silla: 'Las sillas estan ocupadas'; si `hu>=88`: 'Ya comi, gracias'. Comiendo: `cs2 -= dt; hu += dt` (+1/s, 60 s ⇒ +60), al terminar 'Que rica lata!'.
  - **Sombreros** (no "mirando"): `av` = sombreros del local que no tiene; si `hn<=0 && av.length` y **70 %** → compra uno al azar: `hats.push`, **`hn = 360 + rand*540`** s (6–15 min de cooldown), 'Compre un sombrero: X!', 60 % se lo pone, `sfx('add')`; si no: 'Solo estoy mirando' / 'Hoy no compro nada' / 'Lindos sombreros aqui'. "Mirando": 'Cuantos sombreros lindos!'.
- `mallTalk()` (L388, cada 5–9 s): peces del mall sin burbuja: 45 % diálogo `MD` (por `pkD`); 25 % "Quiero un sombrero de <x>" (de uno que no tiene) y el otro responde 'Yo tengo uno, te lo regalo' (sólo texto) o 'Te quedaria genial' / 'Yo quiero uno tambien'; 15 % opinión `opx`; 15 % `gift(b,a)` real (si no puede: 'Este centro comercial es enorme' / 'Me encanta pasear por aca').
- `mallDraw()` (L389): suelo lila `#d9d1ea`, pasillo horizontal `y H*.38..0.6` y vertical `x W*.4..0.6`; 4 locales de `W*.36 × H*.28` con toldo a rayas del color de cada local, nombre en la base y 3 sombreros de muestra (`slice(0,3)`) en los 3 de sombreros; 2 sillas del local de comida y mostrador rojo. Capacidad: las etiquetas **'/20'** (máx. 20 peces en el centro comercial) se dibujan en `arw3`/`arw4`, que son funciones muertas en este archivo; el tope real y las flechas están en otra parte (fuera de rango).
- Paleta `MB` (L371): paredes lilas `#e9e4f2…`, suelo `#a89ac4`.
- Cmd 'sombrero/compras/tienda/mall' → `go(g,2)`.

---

## 16. BIBLIOTECA (tipo 1)
- Dibujo `libDraw()` (L320): estantes `rows = max(3, round((base-24)/70))`; libros con anchos `6 + ((i*7+r*3)%5)` y alturas `20 + ((i*5+r*2)%4)*8` (máx. `sh-22`), colores de `BK` = `#e8412f, #3a8dff, #4cd964, #ffd35a, #b266ff, #ff8a1f, #f4f0dc`; lámpara dorada arriba a la derecha; paleta `LB` (L286): madera `#7a5230…#50301a`, suelo `#a8733c`, zócalo `#7d5228`.
- Lógica de lectura: en `tick` (L258): `rm==1 && rd>0` ⇒ `fu +1.2/s`, `sq −0.25/s` extra, `rt`, `ac[au]` (lo setea la lógica de la biblioteca **fuera de rango**, usando `pickAu`).
- `rt` (segundos leídos) → `el = min(1, rt/120)` → habilita citas y frases eruditas en `dlg2`; autor favorito `fa` (≥20 s); `QT` (frases).
- Comando 'lean/leer/biblioteca' (`keep=600` s) y 'dejen de leer'.
- Diálogos: tag `leer` ('Termine un libro entero!'), `biblioteca` ('Que opinas de la biblioteca?'), `EL`.

## 17. ARCADE (tipo 3), CASINO (tipo 5), CINE (tipo 6) — sólo lo que cae en el rango
- `AB` (L416): paleta arcade azul/violeta oscuro `#1a1040…#0b0718`, suelo `#2a1a5e`, zócalo `#4a2f9a`.
- `CAB` (L417): máquinas del arcade en esta lista: **HOOKED UP** (`hk`, `#ff4d4d`), **4 EN LINEA** (`c4`, `#3a8dff`), **TA TE TI** (`ttt`, `#4cd964`), **PONG** (`pg`, `#ffd35a`), **BAT.NAVAL** (`bn`, `#3a8dff`). (`CAB2` fuera de rango agrega PEZ-RACE, ANGUILA...).
- `AD` (L418): 11 diálogos del arcade (§14.4); salen con `arcTalk` 60 % (40 % opinión).
- Desbloqueo: Pez-Race requiere **20 peces** (`U5`), Batalla Naval **26 peces** (`U6`) además de tener un arcade; los demás juegos del arcade (hk, c4, ttt, pg, an) sólo requieren arcade (`U3`).
- Para los peces: `learnTick` enseña **todos** los juegos de `KAR` al pisar el arcade; el casino enseña 'bj' y 'whisky'; el cine 'cine' (y la película que vea → `m<id>`).
- Partidas del arcade por orden del usuario: máquinas libres con `arcPickI(k)` (L961: elige el arcade con más máquinas libres de ese juego, descontando las ya reservadas en `PDS`), pareja a la máquina, `PDS` caduca en **120 s** (`t:120`), arranque con `startA` **[L436]**.
- Casino: comando 'blackjack/casino/veintiuna' (`go 5`); estado 'Repartiendo' (`job=='deal'`); jugador humano se sienta con `#jj` (SENTARSE/LEVANTARSE).
- Cine: comando; `FMS[FM.i]` = película actual (5: acc OPERACION ABISMO, rom AMOR DE MAREA, pol CASO CORAL NEGRO, com GLUB EN APUROS, ter LA NOCHE DEL ABISMO, **[L1131]**); `rp` la menciona.

## 18. COLCHONERÍA (tipo 4) y camas
- Capacidad de camas: **20** durmientes por colchonería (`slot>=20` → despierta) vs **8** en el acuario/otras (L264).
- `slp(f)` **[L449]**: decide dónde duerme: si `U4` y está en mall/arcade/store (o en el acuario con 30 %) y hay lugar en una colchonería (<20) → duerme allí (`sr=4`); si hay <8 durmiendo en el acuario (`sr==0`) → duerme en el acuario; si no, intenta colchonería; si no, no duerme.
- Cmd 'dormir': fuerza `sq=min(sq,18)` y `sl=1`.

## 19. LABORATORIO (tipo 7) y CIBER (tipo 8) — conceptos nuevos: dónde aparecen en este rango
Este es el resumen "personalidad/pensamiento/diálogo" de lo **ya cableado** en L201–420 (para ver qué falta "hilar"):

| Dónde | Qué hay hoy |
|---|---|
| `TPN` (L283, ítems 0 y 1) | temas de opinión "el laboratorio" y "el ciber y la red social"; entran a `opn`/`opx`/`capt`/`cline`/`tpnF` cuando el pez los conoce. |
| `rop()` / `opFix` | cada pez tiene opinión −1/0/1 sobre `laboratorio` y `ciber`. |
| `knows` | 'laboratorio' se aprende al entrar a la sala 7 (`KRM[7]`) o al ser escaneado; 'ciber' al entrar a la sala 8 (`KRM[8]`, L847). En modo `leg` se asumen conocidos. |
| `rp` (chat usuario) L216/L217 | respuestas fijas (3 variantes c/u). **No dependen de `knows`.** |
| `deep(f)` L380–381 | pensamientos del lab (escaneado / no escaneado) y del ciber (espejo, huella en el agua, "Ya publique N veces"). |
| `capt(f)` L356 | pies de foto: 'Escaneandome para la ciencia', 'Posteando desde el ciber'. |
| `bars(f)` L282 | estados 'Escaneandose' (job `scan`) y 'En la red' (`rm==8 && pc!=null`). |
| `phC` L355 | fondos de foto `CLB` (lab) y `CYB` (ciber). |
| `tick` L255 | `labTick(dt)` / `cybTick(dt)` por sala. |
| `learnTick` L294 | `cybEv(f)` registra eventos para inspirar posts. |
| `KTG` (L846) | los diálogos de cualquier pool que mencionen laboratorio/escane/incubadora o ciber/vidrio/post/likes se etiquetan solos y sólo salen entre peces que conocen el tema. |
| **Faltante** | **No hay** en `DL`/`MD`/`AD`/`EL` de este rango ningún diálogo propio de laboratorio o ciber (el único que cae en `ciber` es 'Me gusta nadar cerca del vidrio', por accidente de regex); **no hay** comandos de `cmd` ('vayan al laboratorio', 'vayan al ciber', 'escanear', 'posteen'); `rp` no los trata por `knows`; y `TPN` para esos dos temas no funciona vía L190 por el patrón con `|` (ver Dudas). Los pools propios de cada sala (si existen) están fuera de este rango. |

---

## 20. Constantes numéricas — tabla de referencia rápida

| Concepto | Valor | Línea |
|---|---|---|
| Hambre normal / trabajando / durmiendo / comiendo | `−0.2` / `−0.23` / `−0.06` / `0` (÷1.3) por s | L258 |
| Sueño perdido normal / trabajando | `0.22` / `0.253` (÷1.4) por s | L258 |
| Sueño ganado durmiendo en cama | `+1/s` (sólo a <50 px de la cama) | L258 |
| Diversión perdida | `−0.18/s` | L258 |
| Lectura: diversión / sueño extra | `+1.2/s` / `−0.25/s` | L258 |
| Fiesta: diversión | `+0.68/s` a todos | L352 |
| Se duerme solo si | `sq<22` | L258 |
| Despierta si | `sq>=96` o (`sq>=78`, acuario, hay comida y `hu<70`) | L258 |
| Camas | 8 (acuario) / 20 (colchonería) | L264 |
| Huevo: intervalo | `emt = 120+rand*180` s (inicial 150); reintento 14 s | L245,255 |
| Huevo: incubación | 40 s | L245 |
| Probabilidad poner huevo sin satisfacción | 30 % | L245 |
| Tope de peces para huevos | 60 | L245 |
| Hijo: velocidad | promedio × (0.85–1.15) | L246 |
| Partida espontánea | cada `60+rand*60` s (inicial 40) | L262 |
| Partida de arcade automática | cada `10+rand*10` s (inicial 30) | L263 |
| Tiempo para llegar a la mesa | 14 s o <30 px | L252 |
| Turno IA | `t = 1.1 + rand*1.2` s | L248 |
| Revanchas máx. / acepta | 3 / 80 % | L254 |
| Bloqueo IA 4enL y TTT | 85 % | L242,279 |
| Diversión por partida | +25 | L249 |
| Conversación espontánea | cada `12+rand*10` s (inicial 30) | L259 |
| Charla de sala (arcade/casino/cine) | cada `6+rand*5` s (inicial 7) | L352 |
| Charla del mall | cada `5+rand*4` s (inicial 6) | L352 |
| Regalo de sombrero | 7 % por charla | L314 |
| Agradecimiento al trabajador | 10 % por charla, si `wk>300` | L313 |
| Cita filosófica | si `rt>8`: `3 % + 12 %*min(1,rt/120)` | L315 |
| Frases eruditas | si `rt>36` (el>.3) | L317 |
| Cambio de sombrero | cada `180+rand*420` s; 80 % | L352 |
| Foto automática | cada `240+rand*720` s (si `fu>=70`) | L352,357 |
| Fotos guardadas | 20 máx | L357 |
| Registro de mensajes | 30 máx | L354 |
| Cafetería: turno | 3600 s; reintento 8 s / 3 s | L330–333 |
| Cafetería: cocción | 6 s por plato | L345 |
| Cafetería: comida | 180 s; `+80×1.1` hambre | L348–349 |
| Cafetería: asientos | 18 (3 × 6) | L322 |
| Cafetería: fila → otra cafetería | si ≥10 en fila: 60 % cada 2 s | L342 |
| Mall: latas | `cs2=60` s, +1 hambre/s | L387 |
| Mall: compra sombrero | 70 %; cooldown `360+rand*540` s | L387 |
| Mall: capacidad (etiqueta '/20') | 20 | L390, L414 (en funciones muertas) |
| Pase de juguete | cada `2.5+rand*3` s; dist 50–300 px | L309–311 |
| Juguete: usar por comando | 14 s | L394 |
| `keep` leer por comando | 600 s | L404 |
| Baile por comando | 15 s por pez; fiesta global 25 s | L410 |
| Pareja pendiente `PDS` | 120 s | L397–403 |
| Desbloqueo PEZ-RACE / BATALLA NAVAL | 20 / 26 peces (`FAL().length + cof.length`) | L352 |
| Peces que responden al chat | 6 sin nombrar / 12 nombrados (comandos); 4 máx para `rp` | L224,391 |
| Retraso de respuesta | `d = .9 + i*1.7 + rand*.8` (rp); `.8 + i*1.1 + rand*.5` (cmd) | L224,391 |

---

## 21. Claves de `localStorage` y persistencia que aparecen en/relacionadas con este rango
- `acuario8` (save principal: `{f,c,nm,fm,bgi,dci,me,ph,ul,lab,af,rms,rid}` — `f` peces, `c` cofre (serializados con `ser`), `me` marcador del jugador, `ph` fotos, `ul` flags de desbloqueo, `lab` datos de laboratorio, `af` afinidades, `rms` habitaciones) — L28.
- `acuario8v` (volumen/ajustes `vol`, incluye `vol.hd` géneros escuchados) — L122, usada por `knows`/`learnTick`.
- `acuario8n` (red social `NET`) — L842.
- `acuario8w` (billetera `tgp`, tgpesos) — L979/1005 (**[fuera de rango]**).
- Exportación: archivo `peces-acuario.txt` con `{juego:'tgpeces', v:2, peces, af, me}`.

---

## 22. Dudas / rarezas / posibles bugs (verificadas leyendo el código)
1. **`rp` L190 + TPN con `|`**: `TPN.find(q=>s.includes(q[2]))` trata `q[2]` como texto; los temas `laboratorio` (`'laborat|escaner|incubadora'`) y `ciber` (`'ciber|red social|vidrio'`) tienen `|`, por lo que jamás coinciden; la pregunta "qué opinas del laboratorio/ciber" cae en L216/L217 (respuestas fijas), no en la opinión real `op` del pez. (Los demás temas funcionan porque su patrón es una sola palabra.)
2. `cmd` casino: texto 'El casino se desbloquea con 30 peces' es obsoleto (ahora U7 = existe habitación casino). Cine: 'El cine se compra en la tienda de habitaciones' (correcto). Pez-Race/Batalla Naval **sí** siguen exigiendo 20/26 peces (U5/U6 en `misc`).
3. `end()` (L249) suma estadísticas sólo en `tp/tw` (ttt) o `gp/gw` (cualquier otro `k`). Los juegos hk/pr/bn/pg/an/bj deben tener su propio cierre (otras partes); `end` sólo se usa para c4/ttt (y quizá casos de empate de otros).
4. Ficha `#kq` usa `GNM[fg(f)]`: `GNM` en L415 no tenía `pg`/`an` pero se extiende en L1082 (`Object.assign(GNM,{pg:'Pong',an:'Anguila'})`). OK.
5. `dlg()` (L281), `dorD`, `nxt`, `arw`, `arw2`, `arw3`, `arw4` y el bloque `if(0)` de L261 son **código muerto** (sin llamadas).
6. `knows('dormir')` es true sólo mientras `sl>0` (aunque `learnTick` pone `kn.dormir=1`, `knows` primero chequea `v[k]` → true una vez aprendido; la rama `sl>0` queda redundante).
7. Foto automática: `snap` sólo reprograma `pn` al sacarse la foto; si `fu<70`, `pn` queda ≤0 y la foto sale en cuanto `fu>=70` (no es "cada 4–16 min" estricto).
8. En `san`, `kn` no se importa; los peces importados quedan con `{leg:1}` (conocen todo según desbloqueos, incluidos lab y ciber aunque no hayan estado ahí) — afecta qué diálogos/opiniones pueden usar.
9. `mallTalk`: el comentario 'Yo tengo uno, te lo regalo' es sólo texto; el regalo real ocurre en la rama `gift(b,a)` (15 %).
10. `rank()`: `me[rk]` puede crear claves nuevas para `bj/pg/an...` (`[0,0]`), pero `end()` sólo incrementa `me[g.k]` en partidas humanas; hay que revisar que `me[g.k]` exista para c4/ttt (sí: se inicializan en L23).
11. `layEgg` retorna sin reprogramar si `fish.length>=60` (pero `tick` ya reprogramó `emt` antes de llamarla: el límite funciona como "no poner huevos").
12. `cmd` taller: el `if(has('juguete'...)` está en la misma línea que el bloque 'taller' (L394, sin salto); si el texto contiene 'taller'/'inventar', se atiende primero la rama del taller.
13. El texto "heredé" en `deep` (L381) se corrige con `.replace('é','e')` para evitar el carácter acentuado: resultado 'herede'.

---

## 23. Funciones principales (nombre — qué hace)
- `rp(f,s)` — respuesta del pez `f` al texto `s` del usuario (comienza L189; tabla en §2.2).
- `send()` — procesa lo escrito en `#tx`: nombres, órdenes (`cmd`), respuestas (`rp`).
- `cmd(s,T)` — interpreta órdenes (ir a salas, jugar, leer, dormir, bailar, taller, foto...).
- `cofre()` — dibuja la lista del cofre con buscador y botón LIBERAR.
- `san(q)` — valida/normaliza un pez importado.
- `impo(o)` — muestra el diálogo de importación (checkboxes por pez).
- `ex()` — exporta todos los peces a `peces-acuario.txt`.
- `ser(f)` — serializa un pez (save/export).
- `E(k)` — tablero vacío (3×3 o 6×7).
- `dp`, `wn`, `ai` — soltar ficha, detectar 4 en línea, IA de 4 en línea.
- `pt3`, `w3`, `at` — poner marca, detectar ta-te-ti, IA de ta-te-ti.
- `mix(a,b)` — herencia de sprite entre padres.
- `sat(f)` — pez satisfecho (3 necesidades ≥50).
- `layEgg()`, `hatch(e)` — poner huevo / nacimiento (hijo mezclado y ficha para nombrarlo).
- `startG(pa,pb,pk0)` — inicia partida de mesa entre dos peces.
- `play(g,c)`, `end(g,w)` — jugada y cierre de una partida (estadísticas, revancha).
- `stepG(g,dt)` — avance de una partida (go/play/end/rematch, delega a stepH/R/B/P/A/J).
- `tick(dt)` — bucle de simulación (necesidades, sueño, huevos, partidas, camas, charlas).
- `pad()`, `pad1(G)` — icono de partida sobre la mesa.
- `dg2()` — dibuja el overlay de la partida y gestiona la visibilidad de botones.
- `eggDraw()`, `zzDraw()`, `bedDraw()` — dibujo de huevos, "zzz" y cama.
- `spec(g)` — abrir el overlay para espectar una partida.
- `rank()` — leaderboard por juego (peces + fila TU).
- `shp(k,i,j,w,h)` — test de pixel para formas (estrella o corazón, `k==8` corazón) usado por el creador de peces (L20).
- `dlg()` — (muerta) charla vieja.
- `dlg2()` — conversación espontánea entre peces (cita, opinión, erudita, diálogo, regalo, agradecimiento).
- `bars(f)` — panel de la ficha: edad/trabajo/lectura, juego y autor favoritos, barras, estados y botón HUEVO.
- `rop()` — opiniones aleatorias iniciales (27 temas).
- `agt(s)` — formato de duración.
- `fg(f)`, `fa(f)` — juego favorito, autor favorito.
- `knows(f,k)`, `learnTick(f)` — qué sabe el pez y cómo aprende (por salas, juegos, objetos, eventos).
- `tpnF(a,b)`, `opn(f,t)`, `opx(a,b)` — temas comunes, opinión, charla de opiniones.
- `tagAll()`, `pkD(P,a,b)` — etiquetado de diálogos por conocimiento y selección filtrada.
- `qt(f)`, `pickAu(f)` — cita filosófica; elección de autor a leer.
- `pickToy(f)` — elección ponderada de juguete.
- `goTrip(f,r)` — inicia viaje de sala (con pareja 80 %).
- `pass(dt)` — pases entre peces con juguetes.
- `libDraw()` — dibuja la biblioteca.
- `yl(f)` — pez saciado que deja de buscar comida.
- `seatXY(i)`, `cafeT(f)`, `cafeJoin(f)`, `seatFor(c)`, `staff()`, `cline(s,o)`, `cafeTick(dt)`, `cafeDraw()` — toda la cafetería.
- `misc(dt)` — desbloqueos por cantidad de peces, charlas por sala, sombreros automáticos, fotos, registro.
- `lgr()`, `logm(n,t)` — panel y registro de mensajes.
- `phC(f,w,h)`, `capt(f)`, `snap(f)`, `photos()` — fotos de peces.
- `mini(v,c)`, `nrm`, `hit(f,id)`, `lst()` — mini-barra, normalización/buscador, lista de peces.
- `hatG(c,id,x0,y0,px)`, `hats()`, `ask(msg,fn)`, `gift(a,b)` — sombreros (dibujo, UI, confirmación, regalo).
- `deep(f)` — pensamientos profundos (lab, ciber, sombrero, padres, trabajo, lectura...).
- `shop(f,i,br)`, `mallPick(f)`, `mallTick(dt)`, `mallTalk()`, `mallDraw()` — centro comercial completo.
- `arw`, `arw2`, `arw3`, `arw4`, `dorD`, `nxt` — (muertas) flechas y navegación vieja.
