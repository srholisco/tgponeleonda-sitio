# PARTE 5 — Ciber + red social «MÁS ALLÁ DEL VIDRIO», menús de compra, mundos independientes por habitación, audio, TGPESOS / taller / juguetes / secretitos

Fuente: `game.js` líneas **837–1010** (leídas completas) + lecturas de contraste en otras líneas SOLO para entender quién llama a qué (marcadas «(fuera de rango)»).
Todo lo de abajo se verificó leyendo el código. Lo ambiguo está en «Dudas / rarezas» (sección 12).

Convenciones del código a tener presentes:
- `x` = contexto 2D del canvas principal (`cv`), `W`/`H` = ancho/alto lógicos, `SAND=40` (alto de la franja de arena), `T` = reloj global en segundos (suma `dt` por frame; `dt` máx. 0.05 s por frame, ver `fr()` línea 96).
- `pk2(a)` = elemento aleatorio de un array (línea 239). `af(a,b)` = afinidad entre dos peces (línea 174, empieza aleatoria 0–30 y se guarda en `AF`).
- `$` = `document.querySelector`. `mkEl(tag, props, hijos)` = crea elemento (línea 938).
- Tipos de habitación (`RM[i].t`): `0` Acuario, `1` Biblioteca, `-1` Cafetería, `2` Centro comercial, `3` Arcade, `4` Tienda de colchones, `5` Casino, `6` Cine, `7` Laboratorio, `8` **Ciber**. Cada habitación tiene además un **id de instancia** `RM[i].id` (el primer acuario es id 1). Los peces guardan `f.rm` (TIPO de la habitación donde están) y `f.ri` (ID de instancia). `mk()` pone por defecto `rm:0, ri:1` (línea 27).
- Nombres: `RFn` (nombre largo), `RNm` (etiqueta corta), `RCo` (color) (línea 714):
  - RFn: 8 `Ciber`, 7 `Laboratorio`, -1 `Cafeteria`, 0 `Acuario`, 1 `Biblioteca`, 2 `Centro comercial`, 3 `Arcade`, 4 `Tienda de colchones`, 5 `Casino`, 6 `Cine`.
  - RNm: 8 `CIBER`, 7 `LAB`, -1 `CAFE`, 0 `ACUA`, 1 `BIBL`, 2 `MALL`, 3 `ARCA`, 4 `COLC`, 5 `CASI`, 6 `CINE`.
  - RCo: 8 `#6a5acd`, 7 `#2fb8c9`, -1 `#c97b3a`, 0 `#3a8dff`, 1 `#8a5aa8`, 2 `#e05a8a`, 3 `#3aa86b`, 4 `#7a8fd0`, 5 `#b02a3a`, 6 `#8a1a2c`.

---------------------------------------------------------------------

## 1. Visión general del ciber y la red social (líneas 840–935)

El **Ciber** (habitación tipo 8, se desbloquea comprándola: `U10` = existe al menos una habitación tipo 8 colocada, ver `syncU()` línea 674) tiene **10 PCs** (3.º agente: fondo/palette `CYB`). Los peces que se sientan en una PC generan una "sesión": con 40 % de probabilidad **publican un post** en la red social **MÁS ALLÁ DEL VIDRIO** (hashtag `#MasAllaDelVidrio`); si no publican, **navegan** posts ajenos y dan likes/comentarios. El humano toca cualquier PC del ciber para abrir el feed (`netOpen()`), donde puede dar like (♥) y comentar; los peces responden luego a esos comentarios.

La red es **GLOBAL** (una sola `NET` para todo el juego, aunque haya varios ciberes): las posts no pertenecen a una instancia de habitación. En cambio, las PCs/sesiones son por instancia de ciber (cada ciber tick procesa solo los peces que están en ese ciber).

### 1.1 Estado global `NET` (línea 842–844)
```
let NET={p:[],n:1,c:0,rp:[]},NETV=20;
```
- `NET.p` — array de posts (máx. 80; el más viejo se descarta con `shift()` al superar 80).
- `NET.n` — próximo id de post (contador autoincremental).
- `NET.c` — **reloj de la red** en segundos de simulación (se suma `dt` en `netTick`; no avanza durante el precalentamiento `WRM`). Se usa para `p.t` (momento del post) y para «hace X».
- `NET.rp` — respuestas pendientes a comentarios del humano: `{p:idPost, t:NET.c cuando debe responder}`. **No se persiste.**
- `NETV=20` — cuántos posts muestra el feed (se amplía de 20 en 20 con «VER MAS»; **no se reinicia al reabrir**, ver rarezas).
- Carga (línea 843): `localStorage['acuario8n']` = JSON `{p,n,c}`; `NET.p = d.p.slice(-80)`; `NET.n = d.n || (max id de posts)+1`; `NET.c = d.c || 0`. Todo en try/catch.
- `netSave()` (844): si `SAVEOFF` no hace nada (SAVEOFF=true mientras se carga una partida completa); si no, `localStorage.setItem('acuario8n', JSON.stringify({p:NET.p,n:NET.n,c:NET.c}))`. Se llama al publicar, al dar/quitar like humano, al comentar el humano, al responder un pez y al terminar una sesión de navegación.
- **Clave localStorage: `acuario8n`**. Va incluida en la exportación de partida completa (`exAll`, línea ~790: se exportan todas las claves que empiezan con `acuario8` excepto `acuario8x`) y se borra/restaura en `impAll`.

### 1.2 Forma de un post (`cybPost`, línea 889–891)
```
{ id:NET.n++, a:f.id, an:f.name, s:{...f.s}, hat:f.hat, k:e.k,
  r: e.k=='room' ? e.x : f.rm,
  ik: CKI[e.k]||'star', tx: texto, ok: clave de opinión|null, v: valor de opinión,
  t: NET.c, lk:[], cm:[], fl: Math.random()<.5 ? 1 : 0 }
```
- `a` id del pez autor, `an` nombre del autor **copiado** (el post sobrevive aunque el pez muera/venda).
- `s` copia del objeto de aspecto del pez (forma `sh`, patrón `pt`, tamaño `sz`, colores `b`,`f`,`p`) → la imagen del post usa ese aspecto fijo.
- `hat` sombrero del autor al publicar (**se guarda pero NO se dibuja** en la imagen ni en el avatar; ver rarezas).
- `k` tipo de evento (ver 1.4); `r` **tipo** de habitación para el fondo de la imagen (si el evento es `room`, el tipo de habitación visitada `e.x`; si no, la habitación actual del pez `f.rm`).
- `ik` clave del icono pixel-art (`CKI`). `ok`/`v` = tema de opinión y valor de opinión del autor (-1/0/1, o 2 si es su juego favorito), usados luego para afinidad de likes y tono de comentarios.
- `lk` array de likes: ids de peces (número) y la cadena `'yo'` si el humano dio like. `cm` array de comentarios `{a:idPez|0, an:nombre|'Tu', tx}` (`a:0` y `an:'Tu'` = humano).
- `fl` 0/1: voltea la composición de la imagen (qué lado ocupa pez/icono).

### 1.3 Geometría de las PCs: `cybPc(i)` (línea 848)
```
a = H*.1;  m = H - SAND - a;  r = i<5 ? 0 : 1;  c = i%5;
cx = W*(.12 + c*.19);                       // 0.12, .31, .50, .69, .88 de W
dy = a + m*(r ? .6 : .24);                  // altura del escritorio (fila trasera .24, delantera .6)
w  = Math.min(64, W*.15);
devuelve {i, cx, x:cx-w/2, y:dy-46, w, h:56, dy, fx:cx, fy: a + m*(r ? .86 : .5)}
```
- `fx,fy` = **punto donde se para el pez** frente a la PC (fila trasera `fy = a+.5m`, delantera `a+.86m`).
- Hay 10 PCs: índices 0–4 fila de arriba, 5–9 fila de abajo.
- Rectángulo clicable (cybClick): `x-4 ≤ px ≤ x+w+4` y `y ≤ py ≤ y+h` (h=56; `y = dy-46`).

### 1.4 Dibujo: `cybDraw()` (línea 850–859) — llamado desde el render cuando `room==8` (línea 74)
- `cybOcc(id)` (849): `(WA||fish).filter(f=>f.rm==8 && f.ri==id && f.pc!=null)` → peces con PC asignada en ese ciber. `cybDraw` arma `o[f.pc]=f` para el ciber VISTO (`ri`). Una PC está «ocupada/encendida» (`on`) apenas el pez **tiene `f.pc` asignado** (aunque todavía no haya llegado).
- Para cada una de las 10 PCs:
  - mesa: `fillRect(q.x-4, q.dy, q.w+8, 8)` color `#3b2f63`; patas `#2a2150` (4×18) a los lados desde `dy+8`.
  - monitor: marco `#0d0d1a` en `(mx=q.x+4, my=q.dy-44, mw=q.w-8, mh=30)`; pie `fillRect(cx-3, my+mh, 6, q.dy-my-mh)`.
  - pantalla (inset 2 px): `#10305a` si ocupada, `#16244a` si libre.
  - ocupada: 4 barras animadas de texto: ancho `lw=(mw-12)*(.35+.6*|sin(T*.7 + k*1.7 + i)|)`, alto 2 px, en `y = my+5+k*5`; color barra 0 `#ff9ae0` (rosa), 1–3 `#7fe3ff` (celeste).
  - libre: una línea `#4a6aa8` de 12×2 centrada.
  - teclado: `#8a86b8` 28×4 en `(cx-14, q.dy-3)`.
- Etiqueta inferior fija: texto **`TOCA UNA PC`** con fuente `6px "Press Start 2P"`, color `#9fd8ff`, contorno `#081530` (lineWidth 3), centrada en `(W/2, H-SAND+22)`.
- Paleta del fondo del ciber: `CYB = {w:['#1a1838','#181634','#161430','#14122c','#120f28','#100e24'], s:'#2a2760', t:'#241f54'}` (6 bandas de pared + arena `s` + `t` (tono secundario, usado por otro código de dibujo de habitación)).

### 1.5 Clic en PC: `cybClick(p)` (línea 860) — llamado en el handler de click cuando `room==8` (línea 101: `if(room==8&&cybClick(p))return;`)
Si el punto `p` cae en el rect de cualquiera de las 10 PCs: `sfx('touch'); netOpen(); return true`. (Cualquier PC, libre u ocupada, abre el mismo feed global.)

### 1.6 Registro de eventos de cada pez: `cybEv(f)` (línea 862–866)
- Se llama **cada frame para cada pez** desde `learnTick(f)` (línea 294), que a su vez se llama desde `misc(dt)` (línea 352) dentro de `tick()` de cada instancia (o sea cada pez, una vez por frame, en el mundo de su habitación).
- `f.ev` = lista de eventos recientes del pez (máx. **8**; si pasa de 8, `shift()`). **No se guarda en la partida** (no está en `ser()`); `f.ev`, `f.lrm2`, `f.pc`, `f.pcT`, `f.pcS`, `f.lpost` tampoco están en `mk()` ni se serializan (se crean sobre la marcha y se pierden al recargar).
- `add(k,v)`: si el último evento de la lista tiene `k` igual y `x===v` → no agrega (anti-duplicado solo contra el último). Si no: `push({k, x:v, r:f.rm})`.
- Disparadores (se evalúan todos, en este orden, cada frame):
  1. `if(f.lrm2!==f.rm){f.lrm2=f.rm; add('room', f.rm)}` → cambio de habitación (el primer frame también agrega uno, porque `lrm2` arranca `undefined`). `x` = TIPO de habitación.
  2. `f.sl>0` → `add('sleep')`
  3. `f.rm==1 && f.rd>0` → `add('read')` (`f.rd` = «está leyendo»; ojo: `learnTick` usa `f.rt>0` para el conocimiento `leer`, aquí es `f.rd`).
  4. `party` (global, hay fiesta) → `add('party')`
  5. `(eggs.length && f.rm==0) || f.eg>0` → `add('egg')`
  6. `f.job=='inv' && f.rm==0` → `add('taller')`  (es el pez que trabaja en el taller de inventos)
  7. `f.rm==6 && f.ma=='mv' && FMS[FM.i]` → `add('film', FM.i)` (viendo una peli; `x` = índice de la película actual)
  8. `f.ct=='eat' || f.ma=='eat' || f.ma=='ve'` → `add('eat')`
  9. `f.pl && f.pl.k` → `add('toy', f.pl.k)` (jugando con un juguete; `x` = clave de juguete)
  10. `f.gm && f.gm.k && NMG[f.gm.k]` → `add('game', f.gm.k)` (en un minijuego de arcade; solo los de `NMG`)
  11. `f.mate && f.rm==f.mate.rm && f.ri==f.mate.ri && hypot(dx,dy) < f.w*2.5` → `add('mate')` (cerca de su pareja, misma habitación e instancia)
- **`mood` nunca se agrega a `f.ev`**; solo aparece como fallback en `cybPick`.
- `NMG` (línea 845) — nombres de minijuegos de arcade/casino que cuentan: `hk:'Hooked Up', c4:'4 en Linea', ttt:'Ta Te Ti', bn:'Batalla Naval', pr:'Pez-Race', bj:'Blackjack', pg:'Pong', an:'Anguila'`.

### 1.7 Elegir el tema del post: `cybPick(f)` (línea 869–870)
```
const l=(f.ev||[]).slice(-5);                 // los 5 últimos eventos
if(l.length && Math.random()<.9){ e = l[azar]; f.ev.splice(f.ev.indexOf(e),1); return e }   // consume el evento
return Math.random()<.5 && f.hu<45 ? {k:'eat', r:f.rm} : {k:'mood', r:f.rm}
```
→ 90 % toma (y borra) uno de los últimos 5 eventos al azar; 10 % (o si no hay eventos) fallback: si `f.hu<45` (hambre) 50 % `eat` (sin `x`), si no `mood`.

### 1.8 Iconos de post: `CKI` (867) y `ICN` (914)
`CKI` (tipo de evento → icono): `room:'door', sleep:'zz', read:'book', party:'note', egg:'egg', taller:'gear', film:'film', eat:'can', toy:'ball', game:'pad', mate:'heart', mood:'star'`.
`ICN[clave] = [filas de pixel-art, paleta]`; `.` = transparente. Todos se dibujan a escala 4 px por píxel:
- `pad` (6 filas × 8): `a #6b6b8f, b #8f8fb5, c #ffd35a, d #ff5d4d` (joystick/control).
- `zz` (7×8): `Z #cfe9ff, z #9fd8ff`.
- `book` (6×8): `b #8a5a2a, w #f4f0dc`.
- `note` (6×8): `n #ff9ae0` (nota musical).
- `egg` (6×8): `e #f6efd8, s #d9a066`.
- `gear` (5×8): `g #9aa7b8, h #444`.
- `film` (5×8): `w #fff, k #222, r #b02a3a`.
- `can` (6×8): `t #9aa7b8, b #e8412f, l #fff` (lata de comida).
- `ball` (6×8): `b #ff8a1f, w #fff`.
- `heart` (6×7): `r #ff5d8a`.
- `star` (6×7): `y #ffd35a`.
- `door` (7×7): `b #5a3414, w #c98a4a, d #ffd35a`.
(El respaldo de color `cm[ch] || (ch=='d' && RCo[p.r]) || '#fff'` nunca se ejecuta porque todos los caracteres usados están en cada paleta.)

### 1.9 Imagen del post: `cybImg(p)` (línea 916–923) y `cybPal(r)` (915)
- Devuelve un `<canvas>` de **96×64** px (sin suavizado).
- `cybPal(r)` devuelve la paleta `{w:[6 colores], s, t}` según el TIPO de habitación del post: `8→CYB, 7→CLB (laboratorio), 6→CIB (cine), 5→CSN (casino), 4→SB (colchones), 3→AB (arcade), 2→MB (mall), r>0 (o sea 1)→LB (biblioteca), r<0 (-1)→CB (cafetería), 0→BG[bgi]` (**el fondo ACTUAL elegido para el acuario**, no el de cuando se publicó).
- Pasos: 6 bandas horizontales de pared (`hh=(h-10)/6=9`, cada banda `fillRect(0,floor(i*9),96,ceil(9)+1)`), franja de arena `B.s` abajo (10 px, `y=54`).
- `rs(n)` = pseudoaleatorio determinista: `frac(sin(n*127.1 + p.id*311.7)*43758.5453)` (cada post tiene siempre la misma imagen).
- 7 «burbujas»: 2×2 px `rgba(255,255,255,.35)` en `bx=rs(i)*96`, `by=rs(i+9)*(64-14)` (i=0..6).
- Icono: escala 4, `iy=8`, `ix = p.fl ? 96-iw-6 : 6`.
- Pez: `c=spr(p.s)`; escala `s2 = clamp(floor(min(40/c.width, 30/c.height)), 1, 4)`; `fx = p.fl ? 8 : 96-fw-8`; `fy = 64-10-fh-4 + ((rs(3)*6)|0)`. Si `p.fl` se dibuja normal (izquierda); si no, se voltea horizontalmente (`translate(fx+fw,fy); scale(-1,1)`) y queda a la derecha. El **icono va del lado opuesto al pez**.

### 1.10 Texto del post: `cybTxt(f,e)` (línea 871–888)
Variables: `sty = f.id % 5` (**estilo/personalidad de escritura** según id del pez, 0..4), `P=pk2`, `rn(r) = r==0 ? 'el acuario' : (RFn[r] || 'el acuario')`.
`ok = cybOpk(e.k, e.x, f)` y `v = ok ? ( (e.k=='game' && f.gf==e.x) ? 2 : (f.op[ok]||0) ) : 0`.

**`cybOpk(k,v,f)` (868)** — mapea el evento a una clave de OPINIÓN (`f.op[...]`, valores -1/0/1):
`sleep→'dormir'`, `read→'leer'`, `party→'fiesta'`, `egg→'huevos'`, `film→'cine'`, `toy` → la clave del juguete **solo si** `f.op[v]!=null` (en la práctica solo `pelota`, `harina`, `vodka`, que están en `rop()`; los demás juguetes → `null`), `game→v` (clave del juego: `hk,c4,ttt,bn,pr,bj,pg,an`; todas están en `rop()`), `room` solo si `v==6` → `'cine'`; el resto (`taller`, `eat`, `mate`, `mood`, resto de `room`) → `null`.
`f.gf` = juego favorito del pez (línea 27); si el post es de su juego favorito `v=2`.

Texto base por tipo (cada uno `P([...])` = una al azar; se escribió **sin tildes ni signos de apertura**):
| k | textos |
|---|---|
| room (x==8) | `Posteando desde el ciber` · `Ciber lleno, red llena` |
| room (otra) | `Pasando la tarde en <rn(x)>` · `Mirando todo desde <rn(x)>` · `Hoy me pase por <rn(x)>` |
| sleep | `Dormi como un angel` · `Una siesta y renazco` · `Zzz... mejor siesta del mes` |
| read | `Estuve leyendo en la biblioteca` · `Un libro nuevo, un mundo nuevo` |
| party | `Hoy hubo fiesta en el acuario` · `Bailando como nunca` |
| egg | `Hay huevos en el acuario` · `Dicen que pronto nace alguien nuevo` |
| taller | `Hoy estuve inventando en el taller` · `Nuevo invento en camino` |
| film | `Vi <nombre peli> en el cine` · `Fui a ver <nombre peli>` (nombre = `FMS[e.x].n`, p. ej. «OPERACION ABISMO»; si no existe: `una peli`). **Además** fija `ok='m'+FMS[e.x].id` (`macc, mrom, mpol, mcom, mter`) y `v=f.op[ok]||0` (opinión del género de ESA película, no `cine`). |
| eat | `Comiendo riquisimo` · `Comida rica, pez feliz` · `Que hambre tenia` |
| toy | `Jugando con <NMT[x]||x>` · `Mi nuevo amigo: <NMT[x]||x>` |
| game | `Jugue <NMG[x]> en el arcade` · `Partida de <NMG[x]>. Revancha?` |
| mate | `Con <f.mate.name> es todo mejor` · `Un dia al lado de <f.mate.name>` |
| mood (default) | `Otro dia en el acuario` · `Glub glub... que dia` · `Hoy me siento <f.fu>60 ? 'bien' : 'raro'>` |

Post-proceso, en este orden (líneas 885–887):
1. Si el texto termina en `?` o `!`, se reemplaza ese último carácter por `.`.
2. `if (ok && v!=null && Math.random()<.8)` → `t += '. ' + opinión`, donde la opinión es: `v>0` → `P(['Lo amo','Me encanta','De lo mejor'])`; `v<0` → `P(['No lo soporto, pero bueno','Nunca mas','Lo odio'])`; `v==0` → `P(['Ni fu ni fa','Ni frio ni calor'])`. **Si no** (sin `ok` o falló el 80 %) → `t += '.'`. (Observación: v=2, juego favorito, cae en `v>0` → «Lo amo / Me encanta / De lo mejor».)
3. Estilo según `sty = f.id%5`:
   - 0: `t.replace(/\.$/,'!!') + ' :D'`  (entusiasta)
   - 1: `'Ah, claro: ' + t(1.ª letra en minúscula) + ' Fascinante.'`  (irónico)
   - 2: `t + ' <3 glub'`  (tierno)
   - 3: `'Reflexion: ' + t(1.ª minúscula)`  (filosófico)
   - 4: `t.toLowerCase().replace(/[.!]+/g,'')`  (minimalista, minúsculas y sin puntos)
4. `return {t: t.slice(0,130), ok, v}`.

### 1.11 Publicar: `cybPost(f)` (línea 889–891)
1. `e = cybPick(f)` (consume un evento) y `x2 = cybTxt(f,e)`.
2. Si ya existe un post del mismo pez con `NET.c - q.t < 90` → `return` (undefined; el evento ya se gastó). Con el filtro `lpost>150` de `cybSession` esto casi nunca ocurre (solo tras recargar, porque `f.lpost` no se guarda y `NET.c` se guarda desactualizado).
3. Crea el post (1.2), `NET.p.push(p)`; si `NET.p.length>80` → `shift()`; `netSave()`.
4. `f.say = {t:'Subiendo un post...', l:3}` (globo de 3 s) y `logm(f.name,'Publico en MÁS ALLÁ DEL VIDRIO')` (registro de mensajes, tope 30).
5. Devuelve `p`.

### 1.12 Comentarios de peces: `cybCmtTxt(c,p)` (línea 892–898)
`c` = pez que comenta, `p` = post. `au = (WA||fish).find(z=>z.id==p.a)` (autor, si sigue vivo); `v = p.ok ? (c.op[p.ok]||0) : 0`; `av = p.v||0`.
Selección del texto (en cascada):
1. `au && c.mate===au && Math.random()<.7` → `['Mi vida, que lindo post', 'Te quiero, '+p.an]` (pareja).
2. `p.ok && v*av>0` → `['Opino igual!', 'Coincido 100%', 'Totalmente de acuerdo']`.
3. `p.ok && v*av<0` → `['Yo opino distinto...', 'No coincido, pero te respeto', 'Eso no me convence']`.
4. Si no: `P(K[p.k] || K.mood)` con:
   - film: `Quiero verla!` · `Cuentame de que va`
   - sleep: `Que envidia, yo no duermo nada` · `Siesta merecida`
   - eat: `Me dio hambre` · `Pasame un poco`
   - game: `Revancha cuando quieras` · `Te desafio a otra`
   - room: `Yo tambien fui` · `Vamos juntos la proxima`
   - party: `Faltaba yo!` · `Que fiesta`
   - egg: `Hay que cuidarlos` · `Que ternura`
   - taller: `Que inventaste?` · `Quiero ver ese invento`
   - toy: `Prestame un rato` · `Yo tambien quiero jugar`
   - mate: `Que lindos` · `Awww`
   - read: `Yo tambien leo mucho` · `Recomendame uno`
   - mood: `Animo!` · `Glub glub`
5. Con probabilidad **0.3**: `t = '@'+p.an+' '+t(1.ª minúscula)` (menciona al autor).
6. Estilo del que comenta, `sty = c.id%5`: 0 `t+'!!'` · 1 `t+'. Obvio.'` · 2 `t+' <3'` · 3 `t+'... supongo'` · 4 `t.toLowerCase()`; `.slice(0,110)`.

### 1.13 Sesión de PC: `cybSession(f)` (línea 899–906) — se ejecuta UNA vez cuando el pez llega a su PC
`A = WA||fish` (todos los peces del juego).
1. **Publicar**: `if(Math.random()<.4 && NET.c-(f.lpost||-999)>150){ f.lpost=NET.c; if(cybPost(f)) return }` → 40 % de intentar postear, pero como mínimo **150 s de reloj de red** desde su último post (`lpost` se fija antes de intentar). Si `cybPost` devuelve el post, termina la sesión (no navega).
2. **Navegar**: `L = NET.p.filter(p=>p.a!=f.id).slice(-15).sort(()=>Math.random()-.5).slice(0,3)` → de los **15 posts ajenos más recientes** toma hasta **3** al azar (barajado sesgado). Si `L` está vacío → `return` sin hacer nada (ni globo, ni guardado).
3. `f.say={t:'Navegando MÁS ALLÁ DEL VIDRIO', l:3}`.
4. Para cada post `p` de `L`: `au=A.find(z=>z.id==p.a)`, `v = p.ok ? (f.op[p.ok]||0) : 0`.
   - Probabilidad de **like**: `pr = .28 + (v*(p.v||0)>0 ? +.25 : v*(p.v||0)<0 ? -.2 : 0) + (au && f.mate===au ? +.4 : 0) + (au ? clamp((af(f,au)-30)/200, -.1, +.2) : 0)`. Si no había dado like (`!p.lk.includes(f.id)`) y `Math.random()<pr` → `p.lk.push(f.id)`.
   - **Comentario**: si `p.cm.length<12` y el pez aún no comentó (`!p.cm.some(c=>c.a==f.id)`) y `Math.random()<.15` → `p.cm.push({a:f.id, an:f.name, tx:cybCmtTxt(f,p)})`.
5. `netSave()`.
Resumen numérico: like base 28 %; coincidencia de opinión +25 %; discrepancia -20 %; pareja del autor +40 %; afinidad entre -10 % y +20 % (af≥70 da +20 %; af<30 da -10 % como mucho… af se mueve de 0 en adelante: `(af-30)/200` va de -0.15 a …, recortado a [-0.1,+0.2]). Máximo 12 comentarios de peces por post en sesiones (y hasta 14 con respuestas).

### 1.14 Ocupar PCs: `cybTick(dt)` (línea 907–911) — llamado desde `tick()` solo si `RI(CTX).t==8` (línea 255). Si `WRM` (precalentamiento) sale sin hacer nada.
Recorre `fish` (el GRUPO de esa instancia, ver sección 8):
- **Liberar**: si `f.pc!=null` y se cumple cualquiera de: `f.rm!=8`, `f.ri!==CTX`, `f.gm` (está en un juego), `f.sl>0` (durmiendo), `f.job` (trabajando), `f.dest!=null`, `f.trip!=null` → `f.pc=null; f.pcS=0; continue`.
- Si `f.rm!=8 || f.ri!==CTX` → `continue`.
- **Con PC asignada** (`f.pc!=null`): `q=cybPc(f.pc)`; si `hypot(f.x-q.fx, f.y-q.fy) < 34` (llegó): si `!f.pcS` → `f.pcS=1; cybSession(f)` (una sola vez por sesión); luego `f.pcT -= dt` (**el contador solo corre mientras está cerca de la PC**); si `f.pcT<=0` **o** (`f.mt<=0` **y** `f.pcT<8`) → `f.pc=null; f.pcS=0` (se levanta).
- **Sin PC**: si `f.dest==null && f.trip==null && !f.gm && !f.job && !(f.sl>0) && f.mt>0 && Math.random()<dt*.35` → busca PCs libres (`used` = peces del grupo con `pc!=null`), si hay: `f.pc = pk2(libres); f.pcT = 25 + Math.random()*30` (**25–55 s**); `f.pcS=0`.
  - `f.mt` = temporizador de permanencia en la habitación (se fija al entrar: ciber **160 + rand*160 = 160–320 s**, línea 59). Probabilidad de sentarse ≈ **0.35 por segundo** por pez ocioso.
- El movimiento hacia la PC lo hace el bucle global de movimiento (línea 53): `else if(f.rm==8 && f.pc!=null && f.trip==null && !f.gm){fo=false; q=cybPc(f.pc); f.tx=q.fx; f.ty=q.fy}`. Mientras el pez tiene `pc`, **no elige destino de paseo** (línea 48: solo se elige destino/paseo si `f.pc==null`; si `f.mt<=0` → `f.dest=0`, vuelve al acuario).
- Cuando el pez entra al ciber (línea 59) `f.mt` se fija a 160–320 s y `f.ma=null`.

### 1.15 Respuestas a comentarios del humano: `netTick(dt)` (línea 912) — llamado en `up()` justo después de `worlds(dt)` (línea 35), con `fish` ya restaurado a la lista COMPLETA
```
if(WRM) return;  NET.c += dt;  if(!NET.rp.length) return;
for (const r of NET.rp.slice()) { if (r.t > NET.c) continue; quitar r;
   p = post por id; au = fish.find(id == p.a);
   if (au && p.cm.length < 14) { p.cm.push({a:au.id, an:au.name, tx:'@Tu ' + pk2(['Gracias por pasarte!','Me alegra que lo veas','Glub, gracias','Pasate cuando quieras'])}); netSave() } }
```
- El humano agrega una respuesta pendiente al comentar (ver 1.16) con 70 % de prob. y retraso **8–33 s**. La respuesta la da **el autor del post** (si sigue en `fish`; si fue vendido/está en cofre/murió → no responde). Los comentarios con `an:'Tu'` guardan `a:0`.
- `NET.rp` tope: se agrega solo si `NET.rp.length<10`.

### 1.16 Feed: `netCard(p)` y `netOpen()` (línea 924–935)
`netCard(p)` arma una tarjeta (borde `#2a4a8a`, fondo `#0c1f46`):
- Cabecera: avatar (sprite del pez en `canvas` de 22 px alto, `image-rendering:pixelated`, borde `#2a4a8a`, fondo `#14306a`), nombre del pez (9 px, `#ffd35a`), «hace …» (7 px, `#9fc3ff`, a la derecha) = `'hace ' + agt(max(0, NET.c - p.t))` con `agt(s)` (línea 288): `<60` → `N seg`, `<3600` → `N min`, si no `H h M min` (**tiempo de juego**, no real).
- Imagen `cybImg(p)` a todo el ancho.
- Texto del post (9 px) + `#MasAllaDelVidrio` (7 px, `#7fe3ff`).
- Botón like `♥ N` (N = `p.lk.length`, incluyendo el like humano `'yo'`; clase `on` si el humano ya dio like): alterna `'yo'` en `p.lk`, `netSave()`, re-renderiza la tarjeta. Texto `N comentarios`.
- Lista de comentarios: `Nombre: texto` (nombre en dorado).
- Caja de comentario: `<input type=text maxLength=80 placeholder='Comentar...'>` + botón `ENVIAR`: recorta a 80, `p.cm.push({a:0, an:'Tu', tx})` (**sin tope de comentarios humanos**), con prob. 0.7 (y si `NET.rp.length<10`) encola `{p:p.id, t:NET.c+8+Math.random()*25}`; `netSave()`; re-renderiza.

`netOpen()` (931–935): crea en el overlay `#mp` (ver sección 2) un panel con: `<h2>` **`MÁS ALLÁ DEL VIDRIO`** (color `#7fe3ff`), texto `La red social de los peces. Publican desde las computadoras del ciber.`, si no hay posts: `Todavia no hay publicaciones. Cuando los peces usen las PCs, apareceran aca.`; los posts van del **más nuevo al más viejo** (`NET.p.slice().reverse()`), primeros `NETV` (=20); si hay más, botón **`VER MAS`** (`NETV+=20; netOpen()` → reabre desde arriba); botón **`CERRAR`** (`mpClose`); y `tgLine()` (línea de TGPESOS) al final.

### 1.17 Relaciones con otros sistemas (conexiones del ciber)
- Conocimiento y diálogo: `KTG.push([/ciber|vidrio|\bpost\b|\bposte|\blikes?\b/i,'ciber'])` y `KTG.push([/laboratorio|escane|incubadora/i,'laboratorio'])` (línea 846): al ARMAR los diálogos entre peces (línea 297: cada diálogo recibe etiquetas `d[2]` según regex de su texto), un diálogo con esas palabras solo lo pueden decir/oír peces que **conocen** `ciber` / `laboratorio` (`knows(f,k)`, línea 292). `KRM[8]=['ciber']` (línea 847; `KRM[7]=['laboratorio']` ya está en 291): al entrar a un tipo de habitación el pez aprende `f.kn[...] = 1` (en `learnTick`, línea 294). Ver sus pensamientos en `thk` (180–181): `f.rm==8` → `'Voy a subir algo a la red'`, `'Cuantos likes tendre hoy?'`; si `knows(f,'ciber')&&U10` y tiene post: `Mi ultimo post tiene N like(s)`, `Me estoy haciendo famoso` (si tiene likes) / `Nadie le dio like a mi post...`, `Me comentaron el post, glub` / `Nadie comento mi post`, `El humano le dio like a mi post!` (si `'yo'` en `lk`), `El humano comento mi post!` (si hay comentario `a==0`); sin post: `Todavia no publique nada en la red`; y siempre `Hay cada post en MÁS ALLÁ DEL VIDRIO`, `Hoy me pase horas en la red`. En `deep()` (381): `La red es un espejo: cada like es un reflejo`, `Publicar es dejar una huella en el agua`, y si publicó >3 veces `Ya publique N veces, parece que tengo algo que decir`. Respuestas de chat (216–217): `has('ciber','red social','vidrio','posteo','likes')` → `MÁS ALLÁ DEL VIDRIO es mi red favorita` / `Subi un post hoy, fijate cuantos likes tiene` / `En la red todos opinan, hasta yo`; `has('laborat','escaner','incubadora')` → `El laboratorio me da curiosidad y un poco de miedo` / `Si me escanean, que no me cambien los colores` / `Quiero ver nacer a un pez de la incubadora`. Pie de foto (`capt`, 356): `f.rm==8` → `Posteando desde el ciber`; `f.rm==7` → `Escaneandome para la ciencia`. (Todo fuera de rango; lo cubren otros agentes, listado para referencia.)
- Opiniones: `rop()` (287) incluye las claves `laboratorio` y `ciber` (valores -1/0/1); `opFix` (1231) las completa en partidas viejas. Una opinión **no se usa** para posteos sobre `ciber`: el post de `room` con `x==8` no tiene `ok` (no pasa por `cybOpk`).
- Destino al ciber: línea 48: `U10 && Math.random()<.025 && f.sq>35 && !f.gm && !(f.sl>0) && !party && !f.job` → `f.dest=8` (en la decisión de paseo; ver quien cubra línea 48).
- Guardado: `NET` se guarda por separado (`acuario8n`); el resto en `acuario8` (`save()` línea 28); los peces NO guardan `pc/ev/lpost`.

---------------------------------------------------------------------

## 2. Menús de compra y utilidades (línea 937–947)

- `mkEl(t, o={}, k=[])` (938): `document.createElement(t)`, `Object.assign(e,o)` (por eso se pasan `className`, `textContent`, `style` (cadena CSS, que asigna `e.style = '...'` → válido), `onclick`…), y `k` = hijos (cadena → nodo de texto; si no, elemento).
- `MP = $('#mp')`: **overlay modal de menús** (CSS: `position:fixed; inset:0; background:rgba(4,10,28,.94); display:none; overflow:auto; z-index:7; touch-action:pan-y; padding con safe-area`).
- `mpOpen(h)` (939): vacía `MP`, agrega `h`, `display:block`, `scrollTop=0`. `mpClose()` (940): `display:none`.
- `pvC(o,w)` (941): vista previa del pez `o` (usa `spr(o)`), ancho `w` px, pixelado, centrada, `margin:0 auto 6px`.
- `rndFish()` (942): `{sh:R(SH.length), pt:R(10), sz:2+R(3) (2..4), b,f,p: '#'+3 canales hex, cada uno 40..239}`.
- `rndName()` (943): `A=[Burbu,Chispa,Nemo,Coral,Mora,Luna,Pipo,Tito,Gota,Kiwi,Fresa,Lola,Rufo,Mango,Perla,Zafiro,Neon,Bruno]` + sufijo `B=['','','ita','in','ote','ito']` (⅓ sin sufijo… en realidad 2/6 vacíos), `.slice(0,12)`.
- `OFF=[]` (944): ofertas de «peces aleatorios» (se rellena hasta 6 elementos `{o:rndFish(), n:rndName()}` en `buyFish`, línea 1028).
- `buyOne(o,name)` (945): `nf = mk({...o}, (name||'').trim().slice(0,12) || o.n || 'Pececito')`; `sn = fish.filter(z=>z!==nf && !z.mate)`; **70 %**: si hay peces sin pareja, `setMate(nf, uno al azar)` (el pez nuevo nace «emparejado» al azar); `LASTB=nf; sfx('add'); save(); return nf`.
- `$('#sq1').oninput=()=>lst(); $('#sq2').oninput=()=>cofre();` — buscadores de las listas de peces/cofre. `drawTi()` (947) redibuja el icono del botón de vista de mesa.
- **Quién usa los precios** (definidos en el bloque 981; los menús están en 1019–1038 fuera de rango pero aquí van los datos):
  - `askBuy(nm, doBuy, after, price)` (1019): si `price>tgp` → diálogo `Sin fondos` («No te alcanzan los TGPESOS: tienes X y cuesta Y.»); si no, confirma `Seguro que quieres comprar <nm> por <price> TGPESOS?`; al confirmar: `tgp-=price; hud(); savew()`, ejecuta `doBuy()` y muestra «Felicidades! / Compraste …» con estrella.
  - `buyFish()` (1021): peces plantilla `TP.slice(0,4)` a **`PRT = 500`$**, peces aleatorios (6 ofertas) a **`PRR = 800`$**; botón `NUEVOS PECES` regenera `OFF`. Si es el primer pez del juego (`fish.length+cof.length==0`) solo muestra los plantilla.
  - `buyRooms()` (1032): lista `[1,-1,2,3,4,5,6,7,8]` con precio `RP[t]`; al comprar: `RM.push({id:++rid, t, gx:null, gy:null})` (queda en la bandeja de REORGANIZAR, sin colocar).
  - Venta de habitación: `mzSellP(r) = Math.round(RP[r.t]/3)` (línea 728).

---------------------------------------------------------------------

## 3. TGPESOS (línea 978–982, 1002–1006)

- `let tgp = 1000;` y si `localStorage` **no tiene ni `acuario8` ni `acuario8w`** (partida totalmente nueva) → `tgp = 500`. Luego `acuario8w` puede pisarlo (`d.t`, línea 1244). Resultado: partida nueva = 500; partidas viejas ya existentes sin `acuario8w` = 1000; partidas con `acuario8w` = lo guardado.
- `addT(n)` (1005): `tgp = Math.max(0, tgp+n); hud(); savew()`. `hud()` (1004): `$('#tgn').textContent = String(tgp)` (contador junto a la moneda del HUD, `#tgn` en `#tg`, `head.html` línea 45).
- `tgLine()` (1006): fila centrada con moneda 22 px (`coinC(22)`) + texto `TGPESOS: N` (10 px, color `var(--gold)`, `margin-top:14px`). Se agrega al pie de menús.
- Moneda: `coinDraw(k)` (1002) dibuja en 16×16: círculo radio 7.8 centrado (7.5,7.5); borde `#a86b00`; interior (d<6.2) `#ffe566` si `i+j<12` si no `#ffc400`; símbolo `#8a5200` (una «T» con gancho: `['..#..','#####','..#..','..#..','..#..','..##.','...#.']` desde (5,4)). `coinC(sz)` (1003) = canvas 16×16 escalado a `sz` px (pixelado, `flex:none`).
- **Fuentes de TGPESOS** (referencias fuera de rango): fin de trabajo en el taller `wsFinish` → `rw = 200 + (0..150)` (línea 1058); vender un juguete crafteado = **+200** (1043/1074); vender una habitación = `round(RP/3)` (728, 783); reembolso de escaneo cancelado `+LSC` (806); código secreto `aguantetgp` = **+2000** (1241, repetible sin límite visible; ver sección 10). **Gastos**: peces 500/800; habitaciones `RP`; escáner `LSC=2000` (797); incubadora `LIC=4000` (797); `addT(-LIC)` al incubar (622).
- `RP` (línea 981) — precio de compra por tipo de habitación: `{0:1000, 1:1200, '-1':1500, 2:2000, 3:2000, 4:1500, 5:3000, 6:5000, 7:8000, 8:6000}` → Biblioteca 1200, Cafetería 1500, Mall 2000, Arcade 2000, Colchones 1500, Casino 3000, Cine 5000, **Laboratorio 8000**, **Ciber 6000** (el `0:1000` existe pero `buyRooms` no lista el tipo 0). `PRT=500`, `PRR=800`.
- **Persistencia**: `savew()` (línea 1243): `localStorage['acuario8w'] = {t:tgp, rec:WS.rec, job:WS.job, paused:WS.paused, pend:WS.pend, own:[juguetes crafteados {k,h}], oh:[claves de juguetes no crafteados guardados en el acuario (hid)]}`; no hace nada si `SAVEOFF`. Carga: línea 1244.

---------------------------------------------------------------------

## 4. Taller de inventos — constantes en esta parte (981–1001) (la lógica `wsTick/wsPick/staffW/wsFinish/wsShow` está en 1050–1079, otro agente)

- `WS` (línea 980) estado global ÚNICO del taller (no está en el BAG, no es por instancia): `{rec:[] (recetas descubiertas), job:null, paused:false, w:null (pez trabajador), sh:0 (temporizador de turno), rc:0 (cooldown de pedido de descanso), rt:0 (temporizador de reclutamiento), pend:[] (cola de avisos pendientes de mostrar), shown:false}`.
- `NT` (982) — las **15 recetas descubribles**: `cangrejo, sonajero, aro, barco, medusa, cd, zapa, cometa, tambor, redpez, faro, rpelota, molino, robot, pulpo`.
- `NMT` (983) — nombres: base `hueso:Hueso, tronco:Tronco, pelota:Pelota, harina:Harina, vodka:Vodka, whisky:Whisky`; crafteados: `cangrejo:'Cangrejo de lata', sonajero:'Sonajero de botella', aro:'Aro de anillas', barco:'Barquito de tapitas', medusa:'Medusa de bolsa', cd:'Trompo de CD', zapa:'Zapatilla navegante', cometa:'Cometa de bolsa', tambor:'Tambor de latas', redpez:'Pez de red', faro:'Faro de botella', rpelota:'Pelota de redes', molino:'Molinillo de tapas', robot:'Robot de latas', pulpo:'Pulpo de guantes'`.
- `Object.assign(TG,{…})` (984–1000): agrega los sprites pixel-art de los 15 juguetes al objeto `TG` (que ya tenía `hueso, tronco, pelota, harina, vodka, whisky`, línea 167). Formato `TG[k] = [filas de texto, paleta]`; `.`/caracter no definido = transparente (`toyC` solo pinta si `p[ch]`). Cada píxel se dibuja ×3 en el juego (`newToy`: `w=filas[0].length*3, h=filas.length*3`). Paletas:
  - cangrejo `r #e8412f, d #9aa6b2, w #dfe6ee, k #2a2a3a`; sonajero `k #c0392b, g #7fd6c2, w #f4f0dc, c #ffd35a`; aro `o #bfe9ff`; barco `w #fff, b #c0392b, y #ffd35a`; medusa `w #eaf7ff, p #ffb3d9`; cd `s #c9d6e3, p #ff7ad9, b #5ad2ff`; zapa `s #e8412f, w #f4f0dc, b #444`; cometa `r #ff6b6b, w #fff, t #f4f0dc`; tambor `s #9aa6b2, r #e8412f, w #fff`; redpez `n #6fd0a0`; faro `y #ffe066, b #3a8dff, w #f4f0dc, r #e8412f`; rpelota `n #ffb347`; molino `r #e8412f, b #3a8dff, y #ffd35a, g #2fbf5a, t #f4f0dc`; robot `k #444, s #9aa6b2, b #4dd2ff`; pulpo `p #ff9ec7, w #fff, k #2a2a3a`.
- `Object.assign(TH,{…})` (1001) — pensamiento del pez al jugar con cada juguete (TH base: hueso/tronco/pelota/harina/vodka/whisky, línea 175):
  `cangrejo:'Un cangrejo de lata! Clanc clanc'`, `sonajero:'Suena sonajero, me encanta'`, `aro:'Un aro hecho de anillas del mar'`, `barco:'Navego en mi barquito de tapitas'`, `medusa:'Una medusa que no pica'`, `cd:'Mira como gira este CD!'`, `zapa:'Una zapatilla navegante, que idea'`, `cometa:'Vuela, cometita!'`, `tambor:'Rataplan, rataplan'`, `redpez:'Un pez de red, somos amigos'`, `faro:'Mi faro me guia a casa'`, `rpelota:'Pelota de redes, rebota raro'`, `molino:'Gira, molinillo, gira'`, `robot:'Beep boop, soy un robot de latas'`, `pulpo:'Un pulpo con guantes, jiji'`.
- `TN` (nombres cortos para «mi favorito es: …») se completa en la línea 1076 con `NMT` de los de `NT`; `fav(f)` (188) excluye juguetes de `NT` que el jugador no posee (`toys.some(o=>o.cr&&o.k==k)`).
- `toyC(k,s)` (1007): canvas del sprite escalado `s` px por píxel (`max-width:60px`, pixelado) usado en listas/avisos.

---------------------------------------------------------------------

## 5. Juguetes y «secretitos» (1008–1010 y 1239–1241)

- `boxUpd()` (1008): `box = toys.some(o => (o.rm||0)==0 && o.hid)` — `box` (global) es verdadero si hay algún juguete guardado (`hid`) en el acuario; dibuja una **cajita** marrón (`#8a5a2b` con tapa `#d9a066`) en `(W-52, H-SAND-14, 44×22)` (línea 169, solo `room==0`).
- `newToy(k,hid)` (1009): crea juguete **crafteado** `{k, rm:0, x:W*(.2+rand*.5), y:H*.25, vx:0, vy:0, w:ancho*3, h:alto*3, cr:1}`; si `hid`: `o.hid=true; o.sx=o.x; o.sy=H-SAND-20`; `toys.push(o); boxUpd(); savew(); return o`. `cr:1` = crafteado (se puede vender por 200$, se guarda en `acuario8w.own`). **No fija `ri`** → los juguetes sin `ri` se consideran del acuario instancia `1` (`(o.ri||1)`).
- `toyHide(o,h)` (1010): `h==true` guardar: `sx,sy=x,y; hid=true; vx=vy=0; held=false` y los peces que jugaban con él (`f.pl===o`) dejan de hacerlo; `h==false` sacar: `hid=false; x=sx ?? random; y=sy ?? H*.25; vx=vy=0`. Si `td` (arrastre táctil) apunta a `o` → `td=null`; `boxUpd()`.
- `syncToys()` (963) — **un whisky por casino**: `base = toys.find(k=='whisky')`; si no existe sale. Para cada habitación colocada (`gx!=null`) tipo 5 que no tenga whisky con `o.ri===r.id`: reutiliza un whisky libre (`!o.ri`) asignándole `ri=r.id`, o clona `{...base, ri:r.id, x:W*.85, y:H-SAND-20, vx:0, vy:0, hid:false, held:false}`. Se ejecuta cada frame al inicio de `worlds`.
- Menú de juguetes (1040–1047, fuera de rango): lista juguetes con `rm==0` (acuario); botones GUARDAR/LIBERAR (`toyHide` + `savew`), VENDER 200$ (solo si `o.cr`), y botones globales «guardar todos» (`#jg`) / «liberar todos» (`#jl`).
- **Secretitos** (1239–1241, fuera de rango): botón `#sk` abre `#mq` (campo `#qi`). Botón `#qs`: `c = texto.trim().toLowerCase()`; si `c=='aguantetgp'` → `addT(2000)` y diálogo «Codigo secreto!» con estrella y moneda grande: «Codigo valido. / Premio: +2000 TGPESOS». Si no: `Codigo invalido` (o `Escribe un codigo` si vacío). No hay registro de «código ya usado» (se puede canjear repetidamente).

---------------------------------------------------------------------

## 6. Audio (línea 972–974; implementación del sonido en 124–127)

- `{const _sg=stepG; stepG=function(g,dt){const o=SG; SG=g; try{return _sg(g,dt)} finally{SG=o}}}` (973): envuelve `stepG` (paso de un minijuego, definido ~línea 250) para marcar en la variable global `SG` **qué partida se está simulando** mientras suenan sus `sfx`.
- `{const gv=$('#gv'); const f=()=>{UIOV=true; setTimeout(()=>{UIOV=false},0)}; gv.addEventListener('click',f,true); gv.addEventListener('pointerdown',f,true)}` (974): al tocar cualquier cosa dentro del overlay de juego `#gv` se enciende `UIOV=true` hasta el siguiente turno (setTimeout 0) → los sonidos disparados por esa interacción de UI se tratan como «internos del minijuego».
- Efecto (línea 127, `sfx(k)`): `bs = (OV && (SG===OV || UIOV)) ? gg : sg`. `OV` = partida que el jugador está mirando en el overlay (`#gv`). Si el sonido proviene de **la partida mirada** (ganar, revancha, botones) o de la UI del overlay → bus **`gg`** (gain `vol.s`, sin filtro, conectado directo al destino). Cualquier otro sonido (de otras partidas/habitaciones, ambiente) → bus **`sg`** (`gain = vol.s*(OV?.6:1)`, o sea **-40 % mientras haya overlay abierto**) que pasa por un filtro **pasa bajos** (`lp`, `BiquadFilter lowpass`, `Q=.5`, `frequency=20000` por defecto; la lógica de la música `mus()` y `setV()` pueden modificarlo, fuera de rango). `mg` = bus de música (`vol.m*.6`).
- Globales: `SG=null` (partida en simulación), `UIOV=false` (línea 950). En precalentamiento (`warm`, línea 1253) `sfx` se reemplaza por una función vacía.

---------------------------------------------------------------------

## 7. Resumen de globales de esta parte

| Variable | Qué es | Línea |
|---|---|---|
| `CYB` | paleta del ciber `{w[6], s, t}` | 841 |
| `NET`, `NETV` | red social (posts, contadores, reloj, respuestas pendientes), cantidad visible | 842 |
| `NMG` | nombres de minijuegos | 845 |
| `CKI`, `ICN` | icono por evento / pixel-art | 867, 914 |
| `MP` | overlay `#mp` de menús | 938 |
| `OFF` | ofertas de peces aleatorios | 944 |
| `CTX` | id de instancia de habitación «activa» para los globales (CF, BJ, MS, GAS, eggs, zz, alt, mlt, emt, dlt, gmt, gmtA, LBG) | 950 |
| `WA` | durante `worlds()`: lista de TODOS los peces (si no es null, estamos dentro del tick por mundos) | 950 |
| `WF` | «primer frame del bucle de mundos» (true hasta terminar la 1.ª instancia; usado para que `ann.l-=dt` corra una sola vez por frame, línea 352) | 950 |
| `SG` | partida simulándose ahora (audio) | 950 |
| `UIOV` | interacción de UI del overlay en curso (audio) | 950 |
| `BAG` | `{id de instancia → bolsa de estado}` | 950 |
| `tgp`, `WS`, `RP`, `PRT`, `PRR`, `NT`, `NMT` | economía y taller | 979–983 |

---------------------------------------------------------------------

## 8. MUNDOS INDEPENDIENTES POR HABITACIÓN (línea 949–971) — LO MÁS DELICADO

### 8.1 Idea general
Cada habitación **colocada** en el mapa (`RM[i].gx != null`) es un **mundo independiente** con su propia cafetería, blackjack, máquinas de arcade, partidas en curso, huevos, zZz, laboratorio, etc. El código original estaba escrito para UNA sola habitación con variables globales (`CF`, `BJ`, `MS`, `GAS`, `eggs`, `zz`, `alt`, `mlt`, `emt`, `dlt`, `gmt`, `gmtA`, `LBG`, y la lista de peces `fish`). En vez de reescribirlo todo para que reciba un parámetro «habitación», se mantienen **esos mismos globales** pero se **intercambian** (swap) al cambiar de instancia: el «contexto» `CTX`.

Dos conceptos distintos que NO hay que confundir:
- **`ri`** = instancia que el JUGADOR está MIRANDO (la habitación en pantalla). **`room`** = TIPO de esa habitación.
- **`CTX`** = instancia cuyo estado está cargado AHORA en los globales (cambia muchas veces por frame mientras se simula).
Fuera de la simulación (render, clicks, menús) `CTX` siempre vuelve a ser `ri` (o `1` si `ri` no está colocada): ver el `finally` de `worlds` y `ctxSet(ri)` al final de `up()` (línea 68).

### 8.2 El BAG: `newBag()` (línea 952)
```
newBag = () => ({
  CF:  { q:[], st:Array(18).fill(null), rd:0, cp:0, sh:0, ck:null, sv0:null, sv:null, ok:false },   // cafetería: cola, 18 asientos, cocinero ck, mozos sv0/sv, ok=abierta
  BJ:  { dl:null, sh:0, rc:0, cool:4, g:null, hs:false },                                              // casino/blackjack: dealer dl, shift sh, rc, cooldown, partida g, hs
  MS:  [null,null],                                                                                    // máquinas/misc
  GAS: [], eggs: [], zz: [],                                                                           // partidas de arcade en curso, huevos, partículas zZz
  alt:7, mlt:6, emt:150, dlt:30, gmt:4, gmtA:30,                                                       // temporizadores
  LBG: { sc:null, eg:null }                                                                            // laboratorio: escáner y huevo de incubadora
})
```
- Valores iniciales de temporizadores = los mismos que los globales iniciales (línea 23: `emt=150, dlt=30, mlt=6, alt=7, gmtA=30`; `gmt` global arranca 40 pero el bag nuevo trae `4` —ver dudas).
- Semántica de los temporizadores (por otros agentes): `emt` = próximo huevo (tras poner uno: `120 + rand*180`, línea 255); `mlt` = próximo `mallTalk` (5–9 s); `gmt` = próximo `startG()` (60–120 s, línea 263); `gmtA` = próximo `startA()` de arcade (10–20 s, línea 263); `alt`/`dlt` = otros tiempos de arcade/diálogo.

### 8.3 Intercambio de contexto: `bagSave()` y `ctxSet(id)` (953–954)
```
function bagSave(){ const b = BAG[CTX] || (BAG[CTX] = newBag());
  b.CF=CF; b.BJ=BJ; b.MS=MS; b.GAS=GAS; b.eggs=eggs; b.zz=zz;
  b.alt=alt; b.mlt=mlt; b.emt=emt; b.dlt=dlt; b.gmt=gmt; b.gmtA=gmtA; b.LBG=LBG }

function ctxSet(id){ if (id===CTX || !RI(id)) return;      // mismo contexto o instancia inexistente: NO hace nada
  bagSave();                                                // guarda el estado vivo de la instancia saliente
  CTX = id; const b = BAG[id] || (BAG[id] = newBag());
  CF=b.CF; BJ=b.BJ; MS=b.MS; GAS=b.GAS; eggs=b.eggs; zz=b.zz;
  alt=b.alt; mlt=b.mlt; emt=b.emt; dlt=b.dlt; gmt=b.gmt; gmtA=b.gmtA;
  LBG = b.LBG || (b.LBG={sc:null,eg:null}) }
```
- Los objetos/arrays (`CF`, `BJ`, `MS`, `GAS`, `eggs`, `zz`, `LBG`) se intercambian **por referencia** (no se copian); los **números** (`alt, mlt, emt, dlt, gmt, gmtA`) se copian de y hacia el bag en cada swap. Por eso **si se reasigna un array** (`eggs = eggs.filter(...)`, `GAS = GAS.filter(...)`, línea 257/584) hay que hacerlo con los globales vivos y se persiste en el bag en el próximo `bagSave()`.
- El BAG de la instancia ACTIVA (`CTX`) está **desactualizado** en cualquier momento (los valores vivos están en las variables globales). Por eso hay accesores que distinguen: `cfOk(id)` (955): `id===CTX ? CF.ok : !!(BAG[id] && BAG[id].CF.ok)`; `labOf(id)` (799): `id===CTX ? LBG : (BAG[id]||(BAG[id]=newBag())).LBG`; `recruit` (964) usa `r.id===CTX ? {CF,BJ} : BAG[r.id]`. **Regla**: leer datos de OTRA instancia → `BAG[id].X`; de la actual → el global.
- `labSave()` (801) llama `bagSave()` antes de serializar los laboratorios (`LBG` de cada instancia tipo 7); la carga (1259) reconstruye `BAG[o.id].LBG`.
- `BAG[...]` de habitaciones vendidas/eliminadas queda en memoria (no se limpia). No se persiste en `acuario8` (solo `LBG` vía `lab:` y lo que cada módulo guarde).
- `ctxSet` ignora ids que no existen en `RM` (`!RI(id)`): si una habitación fue vendida mientras un pez tiene `f.ri` apuntando a ella, el contexto no cambia.

### 8.4 Reparto de peces y tick por instancia: `worlds(dt)` (línea 969–971) — llamado desde `up()` (línea 35) cada frame, luego `netTick(dt)`
```
function worlds(dt){
  syncToys();
  const all = fish,                                          // lista COMPLETA de peces
        ids = RM.filter(r=>r.gx!=null).map(r=>r.id),         // instancias COLOCADAS (en el mapa)
        grp = {};  ids.forEach(i => grp[i] = []);
  for (const f of all) (grp[f.ri] || grp[1]).push(f);        // cada pez va al grupo de su f.ri (si su ri no está colocada/indefinida → grupo 1)
  WA = all;  WF = true;  const keep = new Set();  let ok = false;
  try{
    pdsStep(dt); recruit(dt); recruitW(dt); cinFilm(dt);     // pasos GLOBALES (una sola vez por frame; ven la lista completa)
    for (const id of ids){
      ctxSet(id);                                            // carga el bag de esa instancia en los globales
      fish = grp[id];                                        // ¡"fish" pasa a ser SOLO los peces de esa habitación!
      tick(dt);                                              // lógica por instancia
      WF = false;
      for (const f of fish) keep.add(f);                     // lo que quede en el grupo (incluye nacidos nuevos)
    }
    ok = true;
  } finally {
    if (ok){ const aset=new Set(all), nf=[]; keep.forEach(f=>{ if(!aset.has(f)) nf.push(f) });
             fish = all.filter(f=>keep.has(f)).concat(nf) }  // orden original, sin los eliminados, + peces nuevos al final
    else fish = all;                                         // si hubo error: restaura la lista completa
    WA = null; WF = false;
    ctxSet( RI(ri) && RI(ri).gx!=null ? ri : 1 );            // vuelve el contexto a la habitación vista
  }
}
```
Puntos clave:
1. Mientras corre `tick(dt)` de la instancia X, **`fish` contiene solo los peces con `f.ri==X`**; `WA` contiene a TODOS. Por eso todo el código escrito para «los peces de esta habitación» sigue usando `fish`, y todo lo que necesita ver a todos usa `WA||fish` (o `FAL()`, línea 951: `const FAL = () => WA || fish`). Ejemplos: `save()` serializa `FAL().map(ser)`; `misc()` cuenta `FAL().length+cof.length`; `cybSession`/`cybCmtTxt` buscan autores en `WA||fish`; `slp`/`slpStore` cuentan durmientes en `WA||fish`; el relevo de cola de café entre cafeterías usa `WA||fish`.
2. Las instancias se procesan en el orden de `RM` (filtrado por colocadas). Cada una **recarga** su bag, de modo que `CF`, `BJ`, `GAS`, `eggs`, etc. son los de esa habitación. Cada tipo de habitación ejecuta su rama en `tick` (línea 255): `pass(dt)` (juguetes, solo los del `CTX`), `cafeTick` si tipo -1, `wsTick` si tipo 0, `mallTick`, `misc`, `bjTick` si 5, `cinTick` si 6, `labTick` si 7, **`cybTick` si 8**, y el temporizador de huevos `emt` (cuando llega a 0: `emt = 120 + rand*180; layEgg()`), además de los huevos (`eggs`, líneas 256–257), partidas de acuario (`G`, `GAS`, líneas 263), etc.
3. Los peces que **cambian de habitación** lo hacen en el bucle de movimiento global de `up()` (línea 44–59, después de `worlds`), que hace `ctxSet(f.ri)` para cada pez (línea 45) y, al atravesar la puerta, `f.rm=RI(f.ti).t; f.ri=f.ti; ctxSet(f.ri)` (línea 59). Recién en el frame siguiente caen en el grupo de la nueva instancia. Al final de `up()` hay `ctxSet(ri)` (línea 68) para dejar el contexto en la habitación vista antes de dibujar.
4. **Pasos globales previos al bucle** (con `fish`=lista completa y CTX=lo que haya quedado):
   - `pdsStep(dt)` (962): agenda de partidas pendientes (`PDS`: `{a,b,w,k,df,ri,t}`) — cuenta atrás `q.t -= dt`; se descarta si `t<=0` o alguno de los dos peces ya no está en `fish`; se pospone (se mantiene) si alguno está jugando (`gm`); si `w==3` (arcade): cuando ambos están en `rm==3` en la misma instancia (y coincide con `q.ri` si está fijada) → `ctxSet(a.ri); if(startA(a,b,q.k,q.df)) return false` (se elimina al lograr arrancar la partida de arcade); si no es `w==3` (partida en el acuario): cuando ambos están en `rm==0` y misma instancia → `ctxSet(a.ri); startG(a,b,q.k)` y se elimina. Hace `ctxSet` para que la partida nazca en el `GAS` de la instancia correcta.
   - `recruit(dt)` (964–968): **reclutamiento de personal** para cafeterías (tipo -1) y casinos (tipo 5) colocados. Cada habitación revisa cada **6 s** (`r.rt`, un campo de la propia entrada de `RM`, que **se guarda** con `rms:RM`). Trabajadores actuales: cafetería `[CF.ck, CF.sv0]` (necesita 2), casino `[BJ.dl]` (necesita 1), contando solo los que están en `fish`, tienen `job` y `mn(f)>11` (`mn = min(hu,sq,fu)`). Si la cafetería tiene `fish.length<4` no recluta. Candidatos «libres»: `!gm && !(sl>0) && !job && !pd && !cn && ct!='eat' && mn>=30`; se cuentan los ya en camino (`f.dri===r.id`) o presentes sin destino (`f.ri===r.id && f.dri==null`); si faltan, se mandan peces libres de OTRAS instancias (`f.ri!==r.id && f.dest==null && f.trip==null`), ordenados por `(mn>=60)` primero y luego al azar: `f.dest = r.t; f.dri = r.id` (tipo de destino + instancia de destino).
   - `recruitW(dt)` (1059): reclutamiento del taller (otro agente). `cinFilm(dt)` (1143): avanza la película del cine globalmente: `FM.t+=dt`; a los 240 s cambia a otra película distinta (`i` al azar entre 0–4 ≠ `FM.i`, `fmStart(i,0)`); si no hay `FM.cast`, `fmStart(FM.i, FM.t)`.
5. **Excepciones**: `worlds` no tiene `catch`; si algún `tick` lanza, el `finally` restaura `fish=all`, `WA=null`, y el error sube a `up()`→`fr()` (que no tiene try/catch) → el bucle `requestAnimationFrame` **dejaría de reprogramarse** (el juego se congela). Cualquier bug en una rama de tick puede romper TODO el juego.
6. `warm()` (1251–1258): al cargar/volver, simula **720 pasos de 0.25 s = 180 s** (`up(.25)`) con `layEgg`/`sfx` anulados, `WRM=true` (que desactiva `cybTick` y `netTick`), y luego restaura hambre/sueño/diversión de los peces (`hu,sq,fu`…), `WS`, `tgp`, `emt`, `AF`, etc. (los posts/NET no se tocan porque `WRM` bloquea su avance). Termina con `ri=ri0; room=rm0; ctxSet(ri0)`.

### 8.5 Utilidades de contexto (955–962)
- `cfOk(id)`, `cfAny()` (¿hay alguna cafetería colocada y ABIERTA, `CF.ok`?), `cfOpenId()` (id de una cafetería abierta al azar, o null) — usados para que los peces con hambre decidan ir a cafetería (línea 48: `cfAny() && f.hu<50 && rand<.5` → `goTrip(f,-1)`; línea 455: `f.dest=-1; f.dri=cfOpenId()`).
- `gIn(g)`: `g.p.some(f => f && fish.includes(f))` — alguno de los jugadores de la partida `g` está en la lista `fish` ACTUAL (dentro de `worlds` = en esta instancia). Se usa en `tick` (línea 263: `if(G&&gIn(G)) stepG(G,dt)`; `if(HG&&gIn(HG)) stepG(HG,dt)`).
- `gOn(g)`: `g.p.some(f => f && f.ri===ri) || !g.p.some(f=>f)` — la partida ocurre en la instancia que el jugador está VIENDO (`ri`), o no tiene peces (partida del humano). Se usa en render/toques (líneas 106, 266) para dibujar y permitir tocar el pad solo si la partida es de esta habitación visible.
- `gCtx(g)`: `g.p.some(f => f && f.ri===CTX)` — la partida pertenece al contexto actual (usado en `machBusy`, línea 433).
- `arcPickI(k)` (961): elige la **instancia de arcade** con más máquinas libres de juego `k`: para cada habitación tipo 3 colocada hace `ctxSet(r.id)` y calcula `n = freeM(k).length - PDS.filter(q=>q.w==3 && q.k==k && q.ri===r.id).length`; se queda con la de mayor `n>0`; restaura `ctxSet(cur)`; devuelve id o `null` (si ninguna tiene máquina libre → los comandos de chat responden «Todas las maquinas de … estan ocupadas»).

### 8.6 Cómo se reparten concretamente los peces y los mundos (resumen operativo)
- Un pez pertenece a **una** instancia (`f.ri`) y a un tipo (`f.rm`). Jamás está en dos grupos.
- Dos ciberes distintos son dos mundos separados (cada uno con sus 10 PCs, sus peces sentados, su `BAG`), pero comparten la red social `NET` (global).
- Los globales `CF/BJ/MS/GAS/eggs/zz/LBG/timers` **solo son válidos para `CTX`**; el código que corre fuera del tick (clics, menús, dibujo) trabaja con `CTX==ri` (la habitación en pantalla). **No asumir** que `CTX==ri` dentro de `worlds()`/`tick()`.
- Los peces fuera de la habitación mostrada siguen simulándose (el tick corre para todas las instancias colocadas, no solo la visible); habitaciones **no colocadas** (en la bandeja, `gx==null`) no se simulan y sus peces (si los hubiera) caen en el grupo `1`.

---------------------------------------------------------------------

## 9. Constantes de tiempo y probabilidad (resumen rápido, ciber/red)

| Concepto | Valor |
|---|---|
| PCs en el ciber | 10 (5 trasera + 5 delantera) |
| Permanencia en ciber (`f.mt`) | 160 + rand·160 s (línea 59) |
| Prob. de sentarse en una PC | 0.35 por segundo (`dt*.35`) para peces ociosos con `mt>0` |
| Duración de la sesión en PC | 25 + rand·30 s (cuenta solo al estar a <34 px de la PC) |
| Salida anticipada | `mt<=0` y `pcT<8` |
| Prob. de postear al sentarse | 40 % y ≥150 s de reloj de red desde su último post |
| Tope de posts guardados | 80 (se muestran de a 20; «VER MAS» +20) |
| Navegación | 3 posts al azar entre los 15 ajenos más recientes |
| Like (pez) | 0.28 base; +0.25 misma opinión; −0.2 opinión opuesta; +0.4 pareja del autor; +[−0.1..+0.2] por afinidad `(af−30)/200` |
| Comentario (pez) | 15 % por post visto; máx. 12 comentarios por post por sesiones (y 14 contando respuestas); un pez comenta una vez por post |
| Eventos por pez | máx. 8 guardados; se miran los últimos 5; 90 % de usar uno |
| Respuesta al humano | 70 % de que haya, tras 8–33 s, del autor del post, máx. 10 pendientes, máx. 14 comentarios |
| Longitud máxima de texto | post 130 caracteres, comentario de pez 110, comentario humano 80 |
| Tiempo de espera entre apariciones de «Subiendo un post...» / «Navegando…» | globo de 3 s (`l:3`) |
| Estilos de escritura | `id % 5` (0 entusiasta `!! :D`, 1 irónico `Ah, claro: … Fascinante.`, 2 tierno `<3 glub`, 3 filosófico `Reflexion: …`, 4 minúsculas sin puntuación) |
| Precio Ciber / Laboratorio | 6000$ / 8000$ (venta = ⅓ redondeado: 2000$ / 2667$) |
| Escáner / incubadora | 2000$ / 4000$ (escaneo 120 s, huevo 80 s; ver parte de laboratorio) |

---------------------------------------------------------------------

## 10. Claves de localStorage relacionadas
- `acuario8n` — red social `{p:[posts≤80], n:próximo id, c:reloj}` (esta parte).
- `acuario8w` — TGPESOS + taller + juguetes crafteados `{t, rec, job, paused, pend, own, oh}` (`savew`, línea 1243).
- `acuario8` — partida principal (`save()` línea 28: peces `f`, cofre `c`, `ul[10]` desbloqueos, `lab`, `af`, `rms` (habitaciones), `rid`, etc.).
- Otras claves `acuario8c/t/v/x` (otros agentes). La exportación completa (`exAll`) incluye todas menos `acuario8x`.

---------------------------------------------------------------------

## 11. Funciones principales (nombre — qué hace)

- `cybPc(i)` — geometría/posición de la PC `i` (0–9) y del punto donde se para el pez.
- `cybOcc(id)` — peces con PC asignada en el ciber de instancia `id`.
- `cybDraw()` — dibuja las 10 PCs y el cartel «TOCA UNA PC».
- `cybClick(p)` — detecta toque en una PC y abre la red (`netOpen`).
- `cybEv(f)` — registra eventos recientes del pez (inspiran sus posts).
- `cybOpk(k,v,f)` — evento → clave de opinión del pez.
- `cybPick(f)` — elige (y consume) el evento sobre el que se postea.
- `cybTxt(f,e)` — genera el texto del post por tipo de evento, opinión y estilo (`id%5`).
- `cybPost(f)` — crea y guarda el post en `NET.p`.
- `cybCmtTxt(c,p)` — texto del comentario de un pez a un post.
- `cybSession(f)` — sesión de PC: postear (40 %) o navegar/dar likes/comentar.
- `cybTick(dt)` — asigna/libera PCs y dispara las sesiones (por instancia ciber).
- `netTick(dt)` — avanza el reloj de la red y publica las respuestas a comentarios del humano.
- `netSave()` — guarda la red en `acuario8n`.
- `cybPal(r)` — paleta de fondo según tipo de habitación.
- `cybImg(p)` — canvas 96×64 de la imagen del post.
- `netCard(p)` — tarjeta del post (like, comentarios, caja de comentar).
- `netOpen()` — abre el feed «MÁS ALLÁ DEL VIDRIO» en el overlay.
- `mkEl(t,o,k)` — helper para crear elementos DOM.
- `mpOpen(h)`, `mpClose()` — mostrar/ocultar el overlay de menús `#mp`.
- `pvC(o,w)` — vista previa de un pez para menús.
- `rndFish()`, `rndName()` — pez y nombre aleatorios para ofertas.
- `buyOne(o,name)` — crea el pez comprado (70 % de pareja al azar), guarda.
- `newBag()` — estado vacío de una instancia de habitación.
- `bagSave()` — guarda los globales vivos en `BAG[CTX]`.
- `ctxSet(id)` — cambia el contexto cargado en los globales a la instancia `id`.
- `FAL()` — lista de todos los peces (`WA||fish`).
- `cfOk(id)`, `cfAny()`, `cfOpenId()` — consultas de cafeterías abiertas.
- `gIn(g)`, `gOn(g)`, `gCtx(g)` — pertenencia de una partida a la lista/instancia vista/contexto actual.
- `arcPickI(k)` — instancia de arcade con más máquinas libres para el juego `k`.
- `pdsStep(dt)` — procesa las partidas agendadas (`PDS`) y las arranca en la instancia correcta.
- `syncToys()` — garantiza un whisky por casino colocado.
- `recruit(dt)` — manda peces libres a trabajar a cafeterías/casinos con falta de personal.
- `worlds(dt)` — bucle de mundos independientes: agrupa peces por instancia y llama a `tick` por cada una.
- `coinDraw(k)`, `coinC(sz)` — moneda TGPESO (sprite).
- `hud()`, `addT(n)`, `tgLine()` — contador, suma/resta de TGPESOS (con tope 0) y línea para menús.
- `toyC(k,s)` — canvas de un juguete.
- `boxUpd()` — recalcula si hay juguetes guardados en la caja.
- `newToy(k,hid)` — crea un juguete crafteado (opcionalmente guardado).
- `toyHide(o,h)` — guarda / saca un juguete.
- Wrapper de `stepG` (973) — marca `SG` para el ruteo de audio.

(Otras funciones citadas pero definidas en otras partes: `tick`, `up`, `misc`, `learnTick`, `savew`, `save`, `askBuy`, `buyFish`, `buyRooms`, `dlg`, `labOf`, `labStart`, `labTick`, `cafeTick`, `bjTick`, `cinTick`, `cinFilm`, `startG`, `startA`, `stepG`, `freeM`, `setMate`, `spr`, `warm`, `wsTick`, `wsFinish`, `recruitW`, `thk`, `deep`, `knows`, `rop`, `opFix`, `af`, `pk2`, `agt`, `logm`.)

---------------------------------------------------------------------

## 12. Dudas / rarezas (verificadas leyendo; ninguna modificada)

1. **Doble punto**: `cybTxt` convierte `?`/`!` finales en `.`; los textos que ya terminan en `.` (p. ej. `Partida de X. Revancha?` → `...Revancha.`) más el sufijo de opinión `'. Lo amo'` producen `Revancha.. Lo amo`.
2. **`hat` no se usa**: el post guarda `hat` del autor, pero ni la imagen (`cybImg`) ni el avatar (`netCard`) dibujan sombrero.
3. **Fondo del acuario (tipo 0) cambia**: `cybPal(0)` usa `BG[bgi]` actual; los posts viejos del acuario cambian de fondo si el humano cambia de fondo.
4. **`NETV` no se reinicia** al cerrar/abrir; después de tocar «VER MAS» sigue ampliado hasta recargar.
5. **`NET.c` es tiempo de juego** (no real); se guarda solo al `netSave()` (postear/like/comentar/respuesta/navegar), por lo que tras recargar puede retroceder levemente y «hace X» no refleja tiempo real offline. `NET.rp` no se guarda.
6. **Posts duplicados protegidos por `<90` s**: casi inalcanzable por el filtro de 150 s, salvo tras recargar (`f.lpost` no se guarda y `NET.c` sí lo hace desactualizado); además el evento ya se consumió con `cybPick` antes de descartar el post.
7. **Sesión sin efecto**: si el pez no postea (60 % o por cooldown) y no hay posts ajenos, `cybSession` termina sin globo ni guardado; el pez igual ocupa la PC 25–55 s.
8. **`on` de pantalla**: la pantalla se enciende al *asignar* `f.pc` (aunque el pez aún nade hacia ella).
9. **`pcT` solo corre estando cerca**: si el pez no llega (obstáculo), no se levanta salvo que `mt<=0 && pcT<8` no se cumpla nunca (pcT no decrece lejos)… la rama de liberación `f.dest!=null` etc. lo saca; el movimiento (línea 53) lo lleva siempre al punto. Posible estancamiento teórico si el pez no puede acercarse a <34 px.
10. **`pc` huérfano**: `f.pc` solo se limpia dentro de `cybTick` de un ciber; si un pez sale del ciber con `pc!=null` (p. ej. recluta forzada), el valor queda hasta volver a un ciber, y puede duplicar el índice de PC con otro pez (no hay chequeo de colisión de índices en ese caso).
11. **Autor ausente**: si el pez autor fue vendido/murió/pasó al cofre, sus posts permanecen (con `an` copiado), pero ya no hay bonificaciones de pareja/afinidad y no responde a comentarios humanos (`netTick` busca en `fish`).
12. **Barajado sesgado**: `sort(()=>Math.random()-.5)` no es uniforme (irrelevante en la práctica).
13. **Afinidad**: `af(f,au)` inicia aleatoria en [0,30); `(af-30)/200` queda en [-0.15, 0) antes de recortar a ≥ -0.1; para llegar a +0.2 se necesita af ≥ 70.
14. **`gmt` en `newBag` = 4** vs. global inicial `gmt=40` (línea 23): una instancia nueva intenta arrancar una partida de acuario a los 4 s, la inicial a los 40 s (intencional o no, verificar con quien cubra `startG`).
15. **WS global vs. instancias**: `wsTick` se ejecuta si `RI(CTX).t==0` (cualquier habitación tipo 0 colocada); `WS` es único. El menú de compra no vende tipo 0, así que en la práctica solo hay un acuario; si hubiera más de uno, `wsTick` correría varias veces por frame.
16. **`recruit` escribe en `RM`** (`r.rt`), que se guarda en la partida (`rms`), por lo que `rt` termina persistido.
17. **`buyOne`**: el pez comprado queda emparejado (70 %) con un soltero al azar sin consulta al humano.
18. **Secretito sin límite**: `aguantetgp` da +2000 TGPESOS cada vez que se canjea.
19. **Texto sin tildes a propósito**: casi todos los textos del juego están escritos sin tildes/ñ (excepto «MÁS ALLÁ DEL VIDRIO», que tiene tilde en título del feed, en el globo de navegación y en el log `Publico en MÁS ALLÁ DEL VIDRIO`; el hashtag va sin tildes: `#MasAllaDelVidrio`). Mantener esa convención al agregar texto nuevo.
20. **ICN respaldo muerto**: el color por defecto `(ch=='d' && RCo[p.r])` nunca se aplica.
21. **`cybEv` y `read`**: usa `f.rd` (leyendo) mientras `learnTick` usa `f.rt` (tiempo de lectura acumulado) — conceptos distintos, no es error.
22. **Persistencia de `f.ev`**: los eventos de los peces se pierden al recargar (no están en `ser`).
23. **Doble conteo de likes**: el like humano cuenta en `p.lk.length` (`'yo'`) y se muestra junto a los de peces.
