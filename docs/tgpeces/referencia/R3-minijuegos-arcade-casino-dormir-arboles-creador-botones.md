# TGPECES — Documentación parte 3 (game.js líneas 421–669)

> Alcance: líneas 421 a 669 de `game.js` (lectura exacta del código; sin modificar nada).
> Convención: `L###` = número de línea de `game.js`. Todos los textos del juego están sin tildes (salvo los de las opciones del creador: "Ángel", "Tiburón"). Tiempos en segundos (`dt` en s).
> Lienzo de minijuegos `#gc` = 252 px de ancho; alto 216 (hk, c4, ttt, an) o **330** (pr, bn, bj, pg) — lo ajusta `dg2()` (L268, fuera de mi rango).

## 0. Resumen de lo que hay en este rango

| Líneas | Contenido |
|---|---|
| 421–431 | Minijuego **HOOKED UP** (pelea 1 vs 1): `hkPick, hkReset, hkNew, hkAtk, hkDef, endH, stepH, drawH` |
| 432–442 | **Arcade**: máquinas (`mach, machBusy, mOk, freeM`), partidas automáticas entre peces (`startA`), movimiento en arcade (`arcPick`), charla (`arcTalk`), `CAB2`, dibujo (`arcDraw`), desafío del jugador a una máquina (`chal`), **flechas de navegación y rótulo de sala** (`arw5`) |
| 444–457 | **Tienda de colchones y sueño** (`SB, bedXY, bedPos, atBed, slpStore, slp, storeDraw`) y **sistema de necesidades** (`needs2`) |
| 458 | `STOPW`: palabras vacías para el reconocimiento de nombres en el chat |
| 459–482 | **Árboles genealógicos**: `recon, famModel, layT, drawLay`, visor con zoom/pan (`tvs, tpt, tvd, tvSize, tvDraw, tvFit, tvZoom, openTree`), listado (`trees`) |
| 483–503 | Minijuego **PEZ-RACE** (carrera de cuentas): `DFN, prGen, prNew, prReset, prQ, prAns, stepR, endR, drawR, diffAsk` + diálogos |
| 504–557 | Minijuego **BATALLA NAVAL**: `BNS, BNC, bn*`, `stepB`, `bnPtr` (arrastrar barcos), `bnX`, `drawB` + diálogos |
| 558–603 | **Casino**: `CSN, SU, RK, BJ`, **BLACKJACK** (`bj*`, `stepJ`, `staffD`, `bjTick`, `cardS/cardD/drawJ`), `casTalk`, **máquina expendedora** (`vend*`), `casinoDraw`, `ball()` (bola de espejos de FIESTA) |
| 604–631 | **Creador de peces** (`cur, opts, og, pv, sync, BC, rc, sw, pal`) y handlers de botones del creador |
| 620–669 | Cableado de **todos los botones/handlers** de la interfaz (ajustes, volumen, cofre, cartas, importar, dado, ranking, tema, juguetes, registro, fotos, lista, sombreros, huevo, visor de árbol, blackjack, batalla naval, pez-race, música/fondo/decoración, click global) |

---

## 1. Claves de `localStorage` que aparecen en este rango

| Clave | Línea | Contenido |
|---|---|---|
| `acuario8c` | L611, L619 | Array JSON (máx. **8**) de colores recientes elegidos con el selector `#cx` del creador. `rc=[c,...rc.filter(v=>v!=c)].slice(0,8)` (el más nuevo primero, sin repetidos). Lectura con `try/catch`. |
| `acuario8t` | L645, L647, L648 | Objeto JSON `tcx` con los colores del tema personalizado (`{'--ink':'#...',...}`). `#thr` (RESTABLECER) hace `removeItem` y `tcx={}`. |

(La partida en sí se guarda con `save()` / `savew()`, definidos fuera de mi rango; aquí se llama `save()` tras cambios.)

---

## 2. HOOKED UP (pelea) — L421–431

Tipo de partida: `g.k='hk'`. Estadísticas en el pez: `f.kp` (jugadas), `f.kw` (ganadas). Del jugador humano: `me.hk=[jugadas,ganadas]`.

### 2.1 Creación / reinicio
- `hkPick()` (L421): baraja `fish` (con `sort(()=>Math.random()-.5)`) y devuelve `[fs[0], fs[1]||fs[0]]`. **Los dos "peleadores" dibujados NO son necesariamente los jugadores**: son dos peces al azar del acuario (si hay solo 1 pez, el mismo pez en los dos lados). Los nombres/HP que se ven en la pantalla son los de esos peleadores (`g.fs`), pero las victorias/derrotas se acreditan a `g.p` (los jugadores reales). (Esto coincide con el diálogo "Mi peleador siempre es un pez al azar".)
- `hkReset(g)` (L422): `g.fs=hkPick(); g.hp=[200,200]` (**vida 200 cada uno**); `g.df=[0,0]` (temporizador de defensa); `g.cd=[0,0]` (enfriamiento de ataque); `g.an=[0,0]` (animación de embestida); `g.fl=[0,0]` (parpadeo rojo de daño); `g.ft=[]` (textos flotantes); `g.nt=[.5+rand, .5+rand]` (reloj de decisión de la IA, 0.5–1.5 s); `g.t0=1` (cuenta atrás "LISTOS...", 1 s); `g.ex=[0,0]` (agotamiento); `g.ah=[[],[]]` (historial de tiempos de ataques); `g.tt=0` (reloj de combate).
- `hkNew(a,b,hum,loc)` (L423): `{k:'hk', p:[a,b], hum, loc, bd:E('c4'), turn:1, t:1, w:0, ph: hum?'play':'go', to:14, sy:3, e:0, msg:['', hum?'Listo para pelear!':''], mx:0, my:0}` + `hkReset(g)`.
  - Humano vs pez: `hkNew(null, f, 1, 3)` → el humano es el índice **0** (`p[0]=null`), el pez es el índice 1. `loc:3` = sala arcade. `ph='play'` de inmediato.
  - Pez vs pez (arcade, `startA`): `hkNew(a,b,0,3)`; `ph='go'` (esperan a llegar a la máquina; `stepG` pasa a 'play' tras ≤14 s `to` o cuando ambos están a <30 px de su `gs`; ver `stepG` L250, fuera de rango).

### 2.2 Reglas de combate
- `hkAtk(g,i)` (L424) — el jugador `i` ataca:
  - **No hace nada** si: `ph!='play'`, `t0>0` (cuenta atrás), `df[i]>0` (está defendiendo), `cd[i]>0` (enfriamiento) o `ex[i]>0` (agotado).
  - Pone `cd[i]=0.5` (**un ataque cada 0.5 s como máximo**), `an[i]=0.3` (animación).
  - **Agotamiento**: guarda `g.tt` en `ah[i]`, descarta los de hace más de 3 s; si hay **≥5 ataques en 3 s** → `ex[i]=2.5` (agotado 2.5 s), vacía el historial y agrega texto flotante `'AGOTADO'` (vida 1.6 s). El ataque que causa el agotamiento **sí se ejecuta** (no hay `return`).
  - Si el rival `j=1-i` está defendiendo (`df[j]>0`): texto `'BLOQUEO'` (l=1) sobre el rival, el pez atacante (si es un pez) dice `PH.blk` con prob **40%**; **no hay daño**; return.
  - Si no: crítico con prob **20%** → daño **30**, normal → daño **15**. `hp[j]=max(0,hp[j]-d)`, `fl[j]=.2`, texto flotante `'-15'` o `'CRITICO -30'` (l=1; `c:true` en crítico → se dibuja dorado).
  - Mensajes del pez atacante (solo si `g.p[i]` es pez): crítico → siempre `pk2(PH.crit)`; si no, 30% `pk2(PH.hk)`.
  - Si `hp[j]<=0` → `endH(g,i)`.
  - Frases: `PH.hk=['Toma esa!','Defiendete!','Aguanta esto!']`, `PH.crit=['Golpe critico!','Eso dolio!']`, `PH.blk=['No pasa nada','Bloqueado!']` (definidas en L419).
  - Matemática: 200 HP → 14 golpes normales (15×14=210) o 7 críticos; un crítico = 2 golpes normales.
- `hkDef(g,i)` (L425): mismas condiciones salvo cooldown; **alterna** la defensa: `df[i]= df[i]>0 ? 0 : 3` (defensa de **3 s**, se puede cancelar tocando de nuevo). No se puede defender estando agotado (`ex>0`) ni en la cuenta atrás. Mientras `df>0` el jugador **no puede atacar**.
- `endH(g,w)` (L426): `ph='end'; g.w=w+1` (1 o 2; 0 = no hay empate en hk); `g.e=2.8` (s hasta cerrar); si `g.hum`: `me.hk=[jugadas,ganadas]`: `m[0]++`, `m[1]++` si `w==0` (ganó el humano), `save()`. Para cada pez real en `g.p`: `f.kp++`, `f.kw++` si ganó, `f.fu=min(100,f.fu+25)` (**+25 de diversión a ambos**), mensaje `pk2(PH.win)`/`pk2(PH.lose)`. Al ganador (si es pez) le salen **3 corazones** en `{x:f.x+(k-1)*14, y:f.y-f.h/2-8, t:1.8, s:1, r:f.rm, ri:f.ri}` y `sfx('party')`.

### 2.3 IA y tiempo (`stepH`, L427)
- Si `t0>0`: `t0-=dt` y return (cuenta atrás 1 s).
- Cada paso: `tt+=dt`; por jugador `i`: `ex,df` bajan con `dt` (mín 0); `cd,an,fl` bajan con `dt` (pueden quedar negativos).
- IA (solo si `g.p[i]` es pez y `ph=='play'`): `nt[i]-=dt`; al llegar a ≤0 → `nt[i]=.5+rand` (**decide cada 0.5–1.5 s**): si ya defiende: **40%** deja de defender; si no y no está agotado: **20% defender (df=3)**, si no **ataca** (`hkAtk`).
- `g.ft` se filtra restando `dt` a la vida de cada texto.
- `stepG` (L251, fuera de rango) llama a `stepH` solo en `ph=='play'`.

### 2.4 Dibujo (`drawH`, L428–431) sobre 252×216
- Fondo `#1a1040`; 14 bandas verticales (ancho 18, alto 44, y=172) alternando `#4a2f9a`/`#2a1a5e`; línea rosa `#ff4fa3` en y=170 (alto 3). Fuente `7px "Press Start 2P"`.
- Peleador i: escala **px=4**; `lg = an>0 ? 14*an/.3 : 0` (embestida hasta 14 px); `x0 = i ? 232-w-lg : 20+lg`; `y0 = 168-h`. El peleador 1 se dibuja espejado (`translate(x0+w,y0); scale(-1,1)`).
- Superposiciones: daño `rgba(255,60,60,.5)` (fl>0); agotado `rgba(0,0,0,.4)`; defensa: barra azul `rgba(120,200,255,.5)` de 16 px de ancho y alto h+12 (a la derecha del peleador 0 / a la izquierda del 1).
- Barra de vida: caja `#081530` 114×16 en `bx = i?134:8`, y=6; relleno 110 px×`pc` (pc=hp/200): verde `#4cd964` si >0.5, amarillo `#ffd35a` si >0.25, rojo `#e8412f` si no. Nombre (`name.slice(0,9)`) en y=34 y número de HP en y=46.
- Textos flotantes `ft`: x=62 (`q.i==0`) o 190, y=110-(1-l)*30, color `#ffd35a` si crítico, si no blanco. Con `10px`: `LISTOS...` (t0>0) y `K.O.!` (ph=='end') en (126,90).
- Botones humanos `#ha` (ATACAR) y `#hd` (DEFENDER), L657: `hkAtk(OV,0)` / `hkDef(OV,0)` solo si `OV.k=='hk' && OV.hum`. Se muestran en `dg2` (L268) solo en `play`, y quedan opacos al 40% si `ex[0]>0`.

---

## 3. Arcade — L432–442

### 3.1 Máquinas
- 10 máquinas, índice `m` 0–9. `mach()` (L432): `{m, k, x:W*(.1+(m%5)*.2), row: m<5?0:1}` con `c=(m<5?CAB:CAB2)[m%5]`.
- **CAB (L417, fuera de rango)** fila superior (m=0..4): `HOOKED UP(hk,#ff4d4d)`, `4 EN LINEA(c4,#3a8dff)`, `TA TE TI(ttt,#4cd964)`, `PONG(pg,#ffd35a)`, `BAT.NAVAL(bn,#3a8dff)`.
- **CAB2 (L439)** fila inferior (m=5..9): `PEZ-RACE(pr,#ff8a1f)`, `ANGUILA(an,#3df5c8)`, `HOOKED UP(hk,#ff4d4d)`, `BAT.NAVAL(bn,#3a8dff)`, `PEZ-RACE(pr,#ff8a1f)`.
- Cantidad por juego: hk 2 (m0, m7), c4 1 (m1), ttt 1 (m2), pg 1 (m3), bn 2 (m4, m8), pr 2 (m5, m9), an 1 (m6).
- `machBusy(m)` (L433): `GAS.some(g=>g.mi===m)` **o** (`HG&&HG.mi===m&&gCtx(HG)`) — `HG` es la partida del humano (solo cuenta si algún pez de esa partida está en la sala/contexto actual).
- `mOk(k)` (L434): `pr` → `U5`, `bn` → `U6`, resto true. (U5 se desbloquea con **≥20 peces** (vivos+cofre), U6 con **≥26**; ver `misc` L352.)
- `freeM(k)` (L435): máquinas del tipo `k`, desbloqueadas y no ocupadas.
- Dibujo (`arcDraw`, L440): fuente 7px; filas en `y0=round(H*.1)` (CAB) y `round(H*.58)` (CAB2); por máquina `cx=round(W*(.1+i*.2))`, ancho 46, alto `round(H*.24)`: cuerpo `#222`; franja de color del juego (10 px alto); luz de ocupación 6×6 en `(cx+w/2-9, y0+2)` roja `#ff4d4d` si ocupada / verde `#4cd964` si libre (índice usa `(y0<H*.3?0:5)+i`); pantalla `#081530` (36 de ancho, alto `round(h*.4)`) con 4 bloquecitos 4×4 animados `x=cx-16+((j*7+i*3+(T*3|0))%5)*6, y=y0+20+j*9`; panel gris `#555` (32×10) a `y0+h*.62`; palanca roja `#e8412f` y 2 botones `#ffd35a`; si `c.k` y `!mOk(c.k)` → capa `rgba(10,5,30,.68)` con texto `BLOQ`; nombre arriba (outline `#081530`). Líneas decorativas: rosa `#ff4fa3` en `y=round(H*.37)` y turquesa `#3df5c8` en `y=round(H*.55)` (alto 3, ancho W).

### 3.2 Partidas entre peces (`startA`, L436)
`startA(pa,pb,pk0,df)`:
1. Si `!U3` (arcade no desbloqueado) → `false`.
2. `pool` = peces con `rm==3` (en arcade), sin `gm` (partida), no dormidos, sin `job`, `trip==null`, sin `cn` (necesidad actual).
3. Si no se pasaron `pa` y `pool<2` → false. Se baraja; `a=pa||pool[0]`, `b=pb||pool[1]`.
4. Tipos candidatos `ks = pk0 ? [pk0] : ['hk','hk','hk','c4','ttt','pr','pr','bn','bn','pg','pg','an','an'] barajado`, filtrado por `mOk`. (Pesos: hk 3/13, c4 1, ttt 1, pr 2, bn 2, pg 2, an 2; pr/bn solo si desbloqueados.) Se recorre y se toma el **primero que tenga máquina libre**; la máquina se elige al azar entre las libres.
5. Posiciones `gs`: `a={x:mx-34,y:my}`, `b={x:mx+34,y:my}` con `mx=q.x`, `my = q.row ? H*.88 : H*.44`.
6. Crea la partida: hk→`hkNew(a,b,0,3)`; pr→`prNew(a,b,0,3, df==null? random 0..3 : df)`; bn→`bnNew`; pg→`pgNew`; an→`anNew`; si no (c4/ttt): `{k,p:[a,b],bd:E(k),turn:1,t:1.2,w:0,ph:'go',to:14,sy:3,e:0,msg:['',''],loc:3}`.
7. `g.mx=mx; g.my=my; g.mi=q.m; GAS.push(g); a.gm=b.gm=g`.
- Se llama sin argumentos desde el bucle principal cada `gmtA=10+rand*10` s (L263; `gmtA` inicial 30), y con argumentos desde `pdsStep` (L962, citas pactadas entre peces `PDS`, con `q.k` y `q.df`).

### 3.3 Movimiento en arcade (`arcPick(f)`, L437) — se llama cuando `f.rm==3 && f.dest==null` (L48)
- Si `f.mt<=0` (se le acabó el tiempo en la sala) → `f.dest=0` (volver al acuario). (`f.mt` se asigna al entrar a la sala: arcade y casino `140+rand*200` s; mall `55+rand*90`; cine `200+rand*220`; lab `80+rand*120`; ciber `160+rand*160`; otras `100+rand*160`.)
- Con `U7` (casino) y prob **12%** → `f.dest=5` (ir al casino). Con `U8` (cine) y prob **10%** → `f.dest=6`.
- Si no: **50%** va a una de las 5 máquinas (`tx=W*(.1+i*.2)±15`, `ty=H*.42`); **50%** punto al azar (`tx=30..W-30`; `ty` = 70% `H*(.4–.55)`, 30% `H*.87`). `f.t=3+rand*5`.

### 3.4 Charla en arcade (`arcTalk`, L438) — llamada cada `alt=6+rand*5` s desde `misc` (junto a `casTalk()` y `cinTalk()`)
- Peces con `rm==3` y sin `say`; necesita ≥2. `a`, `b` al azar. **60%**: diálogo de `AD` filtrado por conocimiento (`pkD(AD,a,b)`): `a.say={t:d[0],l:4.5}` y se encola respuesta `rq.push({f:b,t:pk2(d[1]),d:2.4})` (b responde 2.4 s después). **40%**: `opx(a,b)` (intercambio de opiniones, ver L300).
- `AD` y `DL` son listas `[frase, [respuestas], [claves de conocimiento opcionales]]`; si el 3º elemento existe, los dos peces deben `knows(...)` todas las claves (`pkD`, L298).

### 3.5 Desafío del jugador (`chal(m)`, L441)
- `m` = máquina tocada. Si `machBusy(m)` → `ann={t:'Esa maquina esta ocupada',l:3}`.
- Si no: `chalT=Date.now()`; abre el modal `#mx` con título `GNM[k]+': a quien desafias?'` (GNM, L415: c4 '4 en linea', ttt 'Ta te ti', hk 'Hooked Up', pr 'Pez-Race', bn 'Batalla Naval', bj 'Blackjack'; **ojo**: `pg` y `an` no están en GNM → mostrarían `undefined: a quien desafias?`). Lista a **todos** los peces de `fish`, con miniatura `phC(f,64,32)`, nombre y botón `DESAFIAR` (opacidad .4 los primeros 800 ms; clic ignorado antes de 800 ms).
- Al desafiar: si la máquina pasó a estar ocupada → nada. `pr` → `diffAsk(m,f)`. Otros: cierra `#mx`; `hk`→`hkNew(null,f,1,3)`, `bn`→`bnNew(null,f,1,3)`, `pg`→`pgNew(null,f,1,3)`, `an`→`anNew(null,f,1,3)`; c4/ttt → `HG={k,p:[null,f],bd:E(k),turn:1,t:0,w:0,ph:'play',sy:5,e:0,msg:['','Listo para jugar!'],hum:1}`. Luego `HG.mi=m; spec(HG)` (abre el overlay `#gv`).
- Cierra con `#xc` (CERRAR, L657).

### 3.6 Flechas y rótulo de sala (`arw5`, L442) — se dibuja al final del frame (L93)
- Para cada dirección `L,R,U,D` busca el vecino `nbr(ri,d)` (L673) y dibuja una flecha semitransparente (alpha .6, fondo `#081530`, flecha dorada `#ffd35a`) con el **número de peces en esa sala** (`fish.filter(f=>f.ri==id).length`, y si la sala vecina es centro comercial `t==2`, se agrega `'/20'` → **capacidad 20 en el mall**).
  - Izquierda `ax=WM+4`, derecha `ax=W-WM-32`; `ay=round(H*.5)-20`; caja 32×44 (flecha 28×40); número en `(ax+14, ay+56)`.
  - Arriba `y2=WM+6`, abajo `y2=H-SAND-54`; caja 44×32 centrada en `W/2` (40×28); número en `(W/2, U? y2+48 : y2-6)`.
- Rótulo de la sala actual arriba al centro `(W/2, WM+11)`: `['CAFETERIA','ACUARIO','BIBLIOTECA','CENTRO COMERCIAL','ARCADE','TIENDA DE COLCHONES','CASINO','CINE','LABORATORIO','CIBER'][room+1]` (tipos de sala −1..8) y, si `room==2` (centro comercial), se agrega `' '+n(ri)` (p. ej. `CENTRO COMERCIAL 5/20`). Color texto `#9fd8ff`, contorno `#081530` grosor 3.
- Mensaje de tutorial: si no hay peces ni en el cofre y `room==0`: `'Compra tu primer pez en la MESA'` y `'(icono de abajo a la izquierda)'` en `H*.4` y `H*.4+16`.
- Tipos de sala: −1 cafetería, 0 acuario, 1 biblioteca, 2 centro comercial, 3 arcade, 4 tienda de colchones, 5 casino, 6 cine, 7 laboratorio, 8 ciber.

---

## 4. Dormir (tienda de colchones) y necesidades — L444–457

### 4.1 Camas
- `SB` (L444): paleta de la tienda de colchones (`w` 6 colores de fondo `#dbeafe…#b8cef0`, `s:'#b79b73'` arena, `t:'#8c7350'`), usada por `phC` (miniaturas) cuando `f.rm==4`.
- `bedXY(k)` (L445) (tienda): `b=k>>2` (fila 0..4), `j=k&3` → `[40+j*((W-80)/3), round(H*(.12+b*.15))+14]` → **5 literas × 4 camas = 20 camas por tienda**.
- `bedPos(f)` (L446): `k=f.slot||0`; si `f.sr==4` → `bedXY(k)`; si no (acuario) → `[24+(k&3)*36, H-SAND-4-(k>>2)*22]` (4 por fila, **8 camas** en el acuario).
- `atBed(f)` (L447): `f.rm===f.sr` y, si es tienda con `sri` definido, que `f.ri===f.sri` (o que la tienda ya no exista/esté colocada).
- `slpStore(f)` (L448): `A=WA||fish` (todos los peces de todas las salas); tiendas colocadas (`RM.t==4 && gx!=null`); `c(r)` = nº de peces durmiendo (`sl>0`, `sr==4`, `sri==r.id`); válidas las de `<20`; si ninguna → false. Si la tienda actual del pez (`f.ri`) es válida, usa esa; si no, la **menos ocupada**. Asigna `f.sr=4; f.sri=id` → true.
- `slp(f)` (L449) — decide dónde duerme: 
  1. Si `U4` y el pez está en `rm 2/3/4` o (`rm 0` con prob **30%**) y `slpStore(f)` → duerme en tienda.
  2. Si hay **<8** peces durmiendo con `sr===0` → duerme en el acuario (`sr=0; sri=null`).
  3. Si `U4` y `slpStore(f)` → tienda.
  4. Si no → false (no puede dormir).
- `storeDraw` (L450): 5 literas; por `b`: `y=round(H*(.12+b*.15))`, marco marrón `#6b4a2a` (colchón base 10 px; postes), colchón de color `cols=['#8ecae6','#ffb3c1','#b7e4c7','#ffe8a3','#d7b8f3']` ancho `W-32`, alto 22; 4 almohadas blancas 14×8 en `bedXY(b*4+j)[0]-26`; repisa `#fff7d6` 54×9 en `(W-70,y-12)`.
- La asignación de `slot` al dormir (smallest-free) y el despertar si `slot>=20 (tienda)/8` están en L264; el recupero de sueño `sq` (+1/s dormido y cerca de su cama <50 px) en L258.

### 4.2 Necesidades (`needs2(f,dt)`, L451–457) — se llama por pez en el bucle (L258)
Las tres necesidades: **`hu`** (hambre/saciedad, 100=lleno), **`sq`** (energía/sueño, 100=descansado), **`fu`** (diversión). Umbral de urgencia: **< 11**. Objetivo "recuperado": **≥ 60**.
- Trabajadores (`f.job`) con alguna necesidad <11: piden relevo: `'deal'` (crupier) → si `!(BJ.rc>0)` → `BJ.sh=0; BJ.rc=25`; `'inv'` (inventor del taller) → `WS.sh=0; WS.rc=25`; otro (cafetería) → `CF.sh=0; CF.rc=25`. (`sh`=reloj de turno puesto a 0 fuerza cambio; `rc`=enfriamiento 25 s entre relevos.)
- Si ya hay necesidad actual `f.cn`: `f.cnt+=dt`; se considera cumplida si (`cn=='sq'`: `!(f.sl>0) && f.sq>=60`) o (`f[cn]>=60`), o si `cnt>300` (5 min de timeout) → `cn=null; cnt=0`.
- Si no hay `cn`, no está en partida (`gm`) ni trabajando: se elige la necesidad **más baja** entre las que están <11 (ordenadas por valor) → `f.cn`, `cnt=0`.
- Si no hay `cn` o está en partida/trabajando → return. Acciones:
  - **`hu`**: si está en el acuario y hay comida (`food.length`) → no hace nada (irá a comer); si está comiendo (`f.ct`) o `f.ma` ∈ {`eat`,`shop`,`vs`,`ve`,`cs`} → nada; en **cine (rm 6)**: si `!(f.sn>0)` → `f.ma='cs'` (ir al puesto de snacks); en **casino (rm 5)**: `vendGo(f)` (ir a la expendedora); si no tiene destino/viaje: con `U1` y cafetería abierta (`cfAny()`) y no está ya en cafetería (`rm!=-1`) → `dest=-1; dri=cfOpenId()`; si no, con `U2` y no está en el mall → `dest=2`.
  - **`sq`**: si no duerme y `slp(f)` → `f.sl=1`.
  - **`fu`** (resto): si está en el acuario y hay juguetes visibles sin sala (`toys.some(o=>!o.hid&&!o.rm)`): si no está jugando (`f.pl&&f.plt>0`) → `f.pl=pickToy(f); f.plt=12` (juega 12 s); si no, si no está en la biblioteca (`rm!=1`) y sin destino/viaje → `dest=1` (biblioteca). `f.keep=max(f.keep,90)`.

---

## 5. STOPW (L458)
`STOPW` = `Set` de palabras ignoradas al buscar nombres de peces dentro de un mensaje del chat (el parser `send`, L224, divide el texto en tokens de ≥3 letras, quita los de STOPW y busca peces cuyo nombre empiece/contenga el token). Contenido original en L458:
`que,como,con,una,uno,unos,unas,las,los,del,por,para,muy,mas,ven,vayan,van,vamos,jueguen,juega,jugar,juegos,juego,lean,leer,lee,dormir,duerman,duerme,coman,comer,come,foto,fotos,hola,buenas,gracias,chau,adios,pelea,hooked,arcade,cafeteria,biblioteca,tienda,compras,sombrero,baila,bailen,bailar,aca,aqui,todos,todas,vuelvan,regresen,volver,centro,comercial,libro,libros,partida,cuatro,linea,tateti,juguete,juguetes,pelota,hueso,tronco,harina,vodka,siesta,almuerzo,maquinas,videojuego,shopping,mall,selfie,estan,estas,esta,son,sos,eres,tienes,tiene,quien,donde,cuando,porque,pero,sin,sobre,entre,desde,hasta,hacia,vez,ahora`
(Se amplía más abajo en L1077 y L1232 con `.forEach(w=>STOPW.add(w))`: palabras del taller y del cine, fuera de mi rango). Los comandos que entiende el chat están en `cmd()`/`send()` (fuera de rango); STOPW indica que son comandos con verbos tipo "vamos/jueguen/lean/dormir/coman/baila/vuelvan" y temas (arcade, cafetería, biblioteca, tienda, compras/mall, sombrero, foto/selfie, hooked, pelea, partida/cuatro línea/tateti, juguetes: pelota/hueso/tronco, harina/vodka, siesta, almuerzo, máquinas, videojuego, etc.).

---

## 6. Árboles genealógicos — L459–482 y L659–664

### 6.1 Datos de parentesco por pez
- `f.pa` = array de **ids** de los padres (2 normalmente); `f.par` = string de nombres `"Nombre1 y Nombre2"`; `f.mate` = pareja actual. En `hatch` (L246) el bebé se crea con `p:a.name+' y '+b.name, pa:[a.id,b.id]`.
- **`recon()`** (L459): repara inconsistencias entre `pa` y `par` sobre `all=fish.concat(cof)` (vivos + cofre); devuelve la cantidad de arreglos `fx`:
  - Si no hay `pa` pero hay nombres en `par`: para cada nombre busca peces con **ese nombre exacto único** (`m.length==1`, distinto del propio pez); si **todos** se resuelven → `f.pa=ids; fx++`.
  - Si hay `pa` pero no `par`: reconstruye `f.par=nombres.join(' y ')`; `fx++`. **Modifica los peces.**
- **`famModel()`** (L460–464): `fx=recon()`; construye:
  - `pa` (Map hijo→[padres]), grafo `adj` (no dirigido), `gh` (fantasmas) y estadísticas `st={id,nm,gh,fx}`.
  - Para cada pez: padres por **id** (`st.id++` por cada uno válido: existe, no es él mismo, sin duplicar); si los nombres de `par` superan a los padres hallados, completa por **nombre** (si existe un único pez con ese nombre → `st.nm++`; si no → crea **ancestro fantasma** `{ghost:1,name:n,id:'g:'+n}` cacheado por nombre → `st.gh++`), máximo 2 padres. Si hay padres: `pa.set(f,ps)`, enlaza hijo–padre y, si hay 2 padres, enlaza los padres entre sí.
  - Para cada pez con `mate` presente en el grafo (ambos con vínculos): enlaza pareja.
  - Componentes conexos por DFS; **solo se conservan los de más de 1 nodo**.
  - Devuelve `{comps, pa, st}`.
- **`layT(c,pa)`** (L465–468) — diseño de un árbol (componente `c`):
  - Generación `gen`: todos 0; **8 iteraciones**: si tiene padres → `1+max(gen de padres)`; si no, pero tiene pareja en el árbol → `max(propia, de la pareja)` (las parejas quedan en la misma fila).
  - Constantes `XS=140` (separación horizontal), `YS=150` (vertical). Por generación: filas ordenadas (g>0) por la **x promedio de los padres ya posicionados**; cada pez seguido inmediatamente por su pareja si está en la misma fila. Posición `x=(i-(n-1)/2)*XS`, `y=g*YS`.
  - `WW=(mw-1)*XS+170`, `HH=mg*YS+30+120`; luego `x+=WW/2`, `y+=30`. Miniaturas `phC(n,72,48)` por pez (no fantasmas) en `img`. Devuelve `{c,pa,rows,pos,WW,HH,img}`.
- **`drawLay(k,L,sc,ox,oy,cw,ch)`** (L469–473): fondo `#0c2147`; `setTransform(sc,0,0,sc,ox,oy)`; sin suavizado.
  - Líneas hijo→padre en **dorado `#ffd35a`** (grosor 3): baja desde el padre (`y+72`), horizontal a media altura, baja al hijo (`c.y-3`).
  - Si hay 2 padres: línea horizontal entre ellos (y+24) en **rosa `#ff4fa3`** si son pareja (`ps[0].mate===ps[1]`) o **gris `#8a8fa3`** si no.
  - Parejas sin hijos en el árbol: línea rosa entre ellas.
  - Nodos: fantasma = rectángulo `#3a4560` 72×48 con `?`; real = miniatura 72×48 con borde `#f4f0dc` (2 px). Nombre a `y+66` con fuente `9px "Press Start 2P"` contorno `#081530` (3 px), color blanco (fantasma `#9aa3b5`).

### 6.2 Visor de árbol (pantalla completa `#tv`, canvas `#tvc`)
- Estado: `tvs={L,s:1,ox:0,oy:0}` (zoom, desplazamiento); `tpt` = punteros activos `{id:[x,y]}`; `tvd` = estado del toque `{x,y,t,m}`.
- `tvSize()` (L475): ancho/alto del canvas = `clientWidth||360`, `clientHeight||500`.
- `tvFit()` (L477): `fit=min(cw/WW, ch/HH)`; `s=min(1,max(fit,.7))`; centrado `ox=(cw-WW*s)/2`, `oy=max(10,(ch-HH*s)/2)`.
- `tvZoom(px,py,f)` (L478): `ns=clamp(s*f, .15, 3)`; mantiene fijo el punto (px,py).
- `openTree(L,t)` (L479): título `#tvt`, muestra `#tv` (display flex), `tvSize(); tvFit(); tvDraw()`.
- Interacción (L659–663): `pointerdown` (captura puntero; con 1 puntero inicia `tvd`); `pointermove`: con **2 punteros → pinch-zoom** (factor d1/d0 en el punto medio; `tvd.m=99` para anular el toque), con 1 → **pan** (suma de movimiento a `tvd.m`); `pointerup/cancel`: si `tvd.m<8` y duración `<500 ms` (toque corto) busca el nodo a `|wx-p.x|<40` y `p.y<wy<p.y+80`: si no es fantasma: si está en `fish` → cierra visor y modal y abre `card(n)` (su carta); si está en el cofre → `ann={t:n.name+' esta en el cofre',l:3}`. `wheel`: zoom `1.15` (rueda arriba) o `.87`, `preventDefault`. Botones: `#tz1` zoom out ×0.8, `#tz2` zoom in ×1.25 (centrados), `#tz0` AJUSTAR (fit), `#tvx` CERRAR (`tvs=null`). `resize` → `tvSize(); tvDraw()` si está abierto.
- `trees()` (L480–482): llena `#tl`: si no hay componentes: texto `'Todavia no hay arboles familiares. Aparecen cuando una pareja tiene hijos.'`. Si hay: línea de info 7px color `#9fc3ff`: `'Datos cruzados: X relaciones por registro, Y reconstruidas por nombre, Z ancestros ausentes[, N corregidas]. Toca un arbol para abrirlo.'`. Por componente: `sc=min(320/WW,230/HH,1)`, canvas 320 de ancho, título `'Familia de '+(primeros 3 nombres de la fila 0 unidos por ', ')+' ('+cantidad+')'` (color `--gold`), clic → `openTree`.
- Botones: `#bt` (ARBOLES, en la lista de peces `#ml`, L664): cierra `#ml`, `trees()`, abre `#mt`; `#tc` (VOLVER): cierra `#mt`, `lst()`, abre `#ml`.

---

## 7. PEZ-RACE (carrera de cuentas) — L483–503

`g.k='pr'`. Desbloqueo: `U5` (≥20 peces). Stats: `f.rp`/`f.rw`; humano `me.pr`.
- `DFN=['FACIL','NORMAL','DIFICIL','MUY DIFICIL']` (índice `df` 0–3).
- Frases: `PH.pr=['Facil!','Rapido, rapido!','Eso lo sabia','Voy ganando']` (acierto), `PH.prw=['Ups, me equivoque','Se me paso el tiempo']` (error/tiempo).
- Diálogos agregados a `DL` (sin etiqueta de conocimiento): *Jugamos Pez-Race?* [Dale, soy rapido sumando / Prefiero que sea facil]; *La Pez-Race en muy dificil es una locura* [Tres segundos no alcanzan / A mi me encantan los desafios]; *Practico matematica para ganar la carrera* [Eso se nota / Yo cuento con las aletas]; *Dividir rapido es lo mas dificil* [Multiplicar es peor / Para mi es lo mas facil]. A `AD`: *Hoy me toca correr en Pez-Race* [Que no te gane la division / Yo te alentaria con mis aletas]; *Cual es tu dificultad favorita?* [Normal, sin estres / Muy dificil, por supuesto].
  (Nota: dicen "tres segundos" pero el tiempo por pregunta es **5 s** (`t:5`).)
- **`prGen(df)`** (L487–490): `R(a,b)=a+floor(rand*(b-a+1))`.
  - Rango suma/resta `rg=[[1,10],[1,25],[10,60],[30,99]][df]`; multiplicación `mr=[[1,5],[2,9],[2,12],[6,15]][df]`; división `dr=[[2,5],[2,9],[2,12],[3,15]][df]`.
  - Operaciones: df0 `['+','-']`; df1 `['+','-','x']`; df2 y df3 `['+','-','x','/']` (elegida al azar con `pk2`).
  - `+`: a,b∈rg. `-`: a,b∈rg, se intercambian si b>a (resultado ≥0). `x`: a,b∈mr. `/`: b∈dr, resultado∈dr, `a=b*resultado` (división exacta).
  - 4 opciones: la correcta + 3 distractores: hasta 200 intentos `d=ans+R(1,10)*(±1)`; con `op=='x'` y prob 40% `d=a*(b±1)`; se descartan `d<0` o repetidos; si faltan se agrega `ans+1, ans+2…`. Se barajan; `ci`=índice de la correcta.
  - Devuelve `{s:'a op b' (con 'x' letra), ci, o:[4 opciones], t:5}` → **5 s por pregunta**.
- `prNew(a,b,hum,loc,df)` (L491): `{k:'pr',p:[a,b],hum,loc,bd:E('c4'),turn:1,t:1,w:0,ph:hum?'play':'go',to:14,sy:3,e:0,msg:['',hum?'Listo para correr!':''],mx:0,my:0,df}` + `prReset`.
- `prReset(g)` (L492): `fs=hkPick()` (peleadores/corredores al azar, igual que hk); `pos=[0,0]` (casillas 0–10); `q=[null,null]`; `cl=[0,0]` (flash de feedback 0.3 s); `fb=[0,0]` (1 acierto, −1 error, 2 tiempo agotado); `ct=[1,1]` (timer de respuesta de la IA); `t0=1.2` (cuenta atrás).
- `prQ(g,i)` (L493): nueva pregunta para i; `ct[i]=.8+rand*(1.4+.55*df)` → la IA tarda entre 0.8 y **2.2 / 2.75 / 3.3 / 3.85 s** (df 0..3).
- `prAns(g,i,oi)` (L494): ignora si no hay pregunta, `ph!='play'` o `t0>0`. **Acierto**: `pos[i]++`, `fb=1`, `cl=.3`, 25% frase `PH.pr` (si es pez); si `pos>=10` → `endR(g,i)`. **Error**: `fb=-1`, `cl=.3` (no resta posición), 30% frase `PH.prw`. Luego nueva pregunta.
- `stepR(g,dt)` (L495): cuenta atrás `t0`; al terminar genera la primera pregunta de ambos. Después, por jugador: `cl-=dt; q.t-=dt`; IA (pez): `ct-=dt`, al llegar a 0 acierta con prob `acc=[.88,.72,.56,.42][df] + min(.1, (f.rt||0)/1200)` (bonus hasta +0.10 por tiempo de lectura acumulado `rt`: llega al tope con 120 s de lectura); si no acierta elige una opción incorrecta al azar. Si `q.t<=0` (se agotó el tiempo): **`pos=max(0,pos-1)`** (retrocede 1), `fb=2`, `cl=.3`, 30% frase `prw`, nueva pregunta. (El humano también retrocede si se le acaba el tiempo.)
- `endR` (L496): idéntico a `endH` pero `me.pr`, `f.rp`/`f.rw`, +25 `fu`, 3 corazones, `sfx('party')`. `g.w=w+1`.
- `drawR(g,k)` (L497–502) sobre 252×330: fondo `#1a1040`; título `'DIFICULTAD: '+DFN[df]` (y=12) dorado. Por carril i: `y0=24+(g.hum?1-i:i)*152` (en partidas del humano, su carril i=0 va **abajo** y el rival arriba); nombre (`slice(0,12)`) y `pos/10`; pista 240×34 con 11 divisores cada 22 px (el último blanco); color de pista por feedback: acierto `#2d6a3a`, error `#6a2d2d`, normal `#2a1a5e`; el pez se dibuja en `x=min(8+pos*22, 252-w-4)` con escala 1 si ancho>16, si no 2; pregunta `'a op b = ?'` (11px) en `y0+80`; 4 casillas 57×24 `#081530` con opción en dorado (9px) en `x=6+j*61, y0+92`; barra de tiempo (240×8, `q.t/5`) verde >0.5, amarillo >0.25, rojo. `'LISTOS...'` (t0>0) y `'GANA '+nombre` (end) en y=170.
- Controles humanos: botones `#r0…#r3` (L667) → `prAns(OV,0,i)`; el texto de los botones y `#rq` (pregunta) los actualiza `dg2` (L268). 
- `diffAsk(m,f)` (L503): modal `#mx` con título `'PEZ-RACE: elige la dificultad'` y 4 botones `FACIL/NORMAL/DIFICIL/MUY DIFICIL`; al elegir: cierra, y si la máquina sigue libre → `HG=prNew(null,f,1,3,i); HG.mi=m; spec(HG)`.
- En arcade pez vs pez la dificultad es `random 0..3` (`startA`, `df==null`).

---

## 8. BATALLA NAVAL — L504–557

`g.k='bn'`. Desbloqueo `U6` (≥26 peces). Stats `f.np`/`f.nw`; humano `me.bn`.
- `BNS=[['Portaaviones',5,'#6c7a89'],['Acorazado',4,'#5d6d7e'],['Submarino',3,'#4f6d8f'],['Crucero',3,'#58708a'],['Destructor',2,'#7f8c9a']]`; `BNC={1:'#ffffff',2:'#ffd35a',3:'#ff4d4d'}` (color de marca: 1 agua, 2 tocado, 3 hundido). Tablero **10×10**, flota de 5 barcos (17 casillas).
- Frases `PH.bn=['Agua!','Tocado!','Los voy a hundir','Mi flota resiste','Fuego!']`. Diálogos `DL`: *Jugamos Batalla Naval?* [Dale, voy a hundir tu flota / Primero escondo mi portaaviones]; *Donde pondras el destructor?* [Eso es secreto / Lejos de los demas barcos]; *Siempre empiezo disparando en el centro* [Yo prefiero en diagonal / Predecible, te voy a hundir]; *Los barcos no pueden tocarse ni en diagonal* [Eso lo hace mas dificil / Pero tambien mas justo]. `AD`: *Quiero jugar Batalla Naval* [Te desafio en la maquina / Yo juego con los barcos grandes]; *Hundi el acorazado en tres tiros* [Suerte de principiante / Eso fue habilidad pura].
- Funciones de datos:
  - `bnCells(s)` (L508): casillas `[fila,col]` del barco `s` `{n,len,r,c,h(horizontal),hits,sunk}` (si `h` avanza en columnas, si no en filas).
  - `bnOk(F,i,r,c,h)` (L509): válido si todas las casillas dentro del tablero y **a más de 1 casilla (ni en diagonal)** de cualquier otro barco ya colocado (`Math.abs(da)<=1&&Math.abs(db)<=1` → inválido). Los barcos con `r<0` (en el muelle) se ignoran.
  - `bnFleet()` (L510): flota vacía (`r:-1,c:-1,h:true,hits:0,sunk:false`).
  - `bnRand(g,i)` (L511): coloca la flota al azar: hasta **200 intentos de flota**, y **200 intentos por barco** (orientación 50/50, posición aleatoria) respetando `bnOk`. Asigna `g.fl[i]`.
  - `bnBuild(g,i)` (L512): `g.occ[i]` = matriz 10×10 con el índice del barco o −1.
  - `bnReset(g)` (L513): `fl=[null,null]; occ=[null,null]; sh=[matriz0,matriz0]` (**`sh[t]` = disparos recibidos por el jugador t**: 0 sin tirar, 1 agua, 2 tocado, 3 hundido); `an=null; bt=1; lk=1; sw=null; pl=null; turn=random 0/1`. Si `g.hum`: flota del rival (índice 1) aleatoria y construida, `fl[0]=bnFleet()` (vacía, a colocar) y `ph='place'`; si no: ambas aleatorias y construidas.
  - `bnNew(a,b,hum,loc)` (L514): `{k:'bn',p:[a,b],hum,loc,bd:E('c4'),turn:0,t:1,w:0,ph:hum?'place':'go',to:14,sy:3,e:0,msg:['',hum?'Coloca tu flota':''],mx:0,my:0}` + `bnReset`.
  - `bnInv(F)` (L515) devuelve array de booleanos "colocado pero inválido"; `bnAll(F)` (L516): todos colocados y ninguno inválido.
  - `bnSnap(p,q,len)` (L517): fila/col superior-izquierda a partir de la celda tocada `q` y el segmento agarrado `p.k`, limitado a que el barco quepa en el tablero.
  - `bnStart(g)` (L518): solo en `ph=='place'` y `bnAll`; `bnBuild(g,0); ph='play'; bt=1; lk = turn==0 ? .5 : 1`.
  - `bnEnd(g,w)` (L519): igual que `endH` con `me.bn`, `f.np/nw`, +25 `fu`, corazones, `sfx('party')`; además `g.an=null`.
- **Disparo `bnShoot(g,i,r,c)`** (L520–523): objetivo `t=1-i`, matriz `S=g.sh[t]`. Se rechaza si `ph!='play'`, no es el turno de `i` (`g.turn!=i`), hay cambio de turno pendiente (`g.sw`), bloqueo `lk>0` o la casilla ya fue disparada. 
  - **Agua** (`occ<0`): `S=1`, cartel `{t:'AGUA',l:1.5,col:'#ffffff'}`, `g.sw={t:1.5,to:t}` (**pasa el turno al rival tras 1.5 s**), si dispara un pez: 20% frase `PH.bn`.
  - **Tocado**: `s.hits++`, `S=2`. Si `hits>=len`: **hundido** → `sunk=true`, todas sus casillas `S=3`, cartel `'HUNDIDO: '+nombre` (1.6 s, rojo `#ff4d4d`); si todos los barcos del objetivo están hundidos → `bnEnd(g,i)` y return. Si no: cartel `'TOCADO'` (1.4 s, `#ffd35a`). **Acertar mantiene el turno** (el mismo jugador sigue disparando).
  - `g.bt=.9+rand*.7` (retardo de la IA entre disparos 0.9–1.6 s).
- **IA `bnAI(g,i)`** (L524–527): casillas **bloqueadas** = vecindad 3×3 de cada casilla de barcos ya hundidos (por la regla de no tocarse). `ok(r,c)`: dentro, sin disparar y no bloqueada. `hs` = casillas tocadas (`S==2`) no hundidas. 
  - Con ≥1 tocado: si hay ≥2 y están todas en la misma fila (o columna) → candidatos = los dos extremos de la línea (`lo-1`, `hi+1`); si no hay candidatos → las 4 vecinas de cada tocado que sean `ok`; elige al azar entre candidatos.
  - Sin tocados: todas las casillas `ok`; si no hay, cualquier casilla `S==0`; **prefiere paridad de tablero de ajedrez** `(r+c)%2==0`; elige al azar.
- `stepB(g,dt)` (L528): decrementa `an.l` y `lk`; si hay cambio de turno pendiente: `sw.t-=dt`, al terminar `turn=sw.to; sw=null; lk = (hum && turn==0) ? .5 : 1; bt=1` y return. Si no: `bt-=dt`; si `bt<=0 && lk<=0` y le toca a un pez → dispara con `bnAI`. (En fase 'place' solo corre `an.l` desde `stepG`, L250–251.)
- **Interacción táctil `bnPtr(g,e,t)`** (L530–541) con `t` = `'d'` (down), `'m'` (move), `'u'` (up); coordenadas convertidas al canvas 252×330: `x=(clientX-left)/width*c.width`; constantes `GX=30, GY=34, CS=21` (origen del tablero y tamaño de celda). Handlers: `#gc.onpointerdown` (L643), `onpointermove`, `onpointerup/cancel` (L666).
  - En `play` y humano: al pulsar con `turn==0` → `bnShoot(g,0,fila,col)` si la celda está en el tablero.
  - En `place`: **down**: si ya se está arrastrando un barco con otro puntero → **rota** (`p0.h=!p0.h`) el que se arrastra (gesto "con otro dedo giras el que arrastras"); si no: captura el puntero, busca un barco ya colocado bajo el dedo (se lo "levanta": `s.r=-1`, guarda `from`, orientación y segmento `off`) o uno del **muelle** (`bnDock(j)={x:8+(j%3)*82, y:262+floor(j/3)*24, cs:14}`: rectángulo del barco en el muelle; `off=min(len-1, floor((x-d.x)/d.cs))`, orientación horizontal). `g.pl={j,k:off,x,y,mv:0,from,h,id}`.
  - **move**: acumula `mv` (distancia total) y actualiza `x,y`.
  - **up**: si venía del tablero y `mv<8` y no se rotó con 2º dedo → **toque = rotar** (`nh=!from.h`, ajustando la posición para que quepa; sin validar solapamiento: se marcará en rojo). Si se suelta sobre el tablero → se ajusta con `bnSnap` y se coloca (puede quedar inválido y verse rojo). Si se suelta fuera: vuelve a su sitio anterior (`from`) o, si venía del muelle, vuelve al muelle (`r=-1`).
  - Botones: `#bn1` ALEATORIO → `bnRand(OV,0)` (solo `ph=='place'`); `#bn2` CONFIRMAR → `bnStart(OV)`.
- **Dibujo `drawB`** (L543–557) (252×330; fondo `#0d2a4a`; fuente 7px): `GX=30,GY=34,CS=21`; título (máx. 30 caracteres, dorado) según fase: place `'COLOCA TU FLOTA'`; humano y turno 0 `'TU TURNO: ATACA'` (muestra el tablero enemigo); humano y turno del pez `'ATACA '+NOMBRE` (muestra el propio); pez vs pez `'ATACA '+nombre(turn)` (muestra el tablero del atacado). Rótulos de columnas `1..10` y filas `A..J`; casillas alternadas `#123c66/#0f3358`; barcos propios en gris `#8fa3b5` con núcleo `#5d6d7e` (hundido `#5a2a2a`, inválido rojo `#e05555/#a03030`); barcos enemigos hundidos con borde rojo; marcas con `bnX` (cruz) con `BNC`; rejilla `#2a5a8a`. Fase place: muelle con barcos sin colocar (color `BNS[j][2]`), textos `'Arrastra los barcos. Toca uno para rotarlo.'` y `'Con otro dedo giras el que arrastras.'`; barco arrastrado semitransparente (alpha .75) y vista previa de la celda destino en verde `rgba(80,220,120,.65)` (válido) o rojo `rgba(255,80,80,.65)`. Fase play: leyenda `AGUA / TOCADO / HUNDIDO` y `'Tus barcos: n/5'` o `'Barcos enemigos: n/5'`. Cartel de acción (11px, contorno) en el centro del tablero; al terminar `'GANA '+nombre` (10px).
- Quirk: `g.p[0]=null` del humano → `nm(0)` = `'Tu'`.

---

## 9. Casino, Blackjack y máquina expendedora — L558–603

`U7` (casino) se desbloquea al tener una sala de tipo 5 colocada (`syncU`, L674; `U7=h(5)`). Sala `rm==5`.

### 9.1 Constantes
- `CSN={w:['#3a0f14','#340d12','#2e0b10','#280a0e','#22080c','#1c060a'],s:'#5a1a24',t:'#3a0f16'}` (paleta del casino; `phC` usa `CSN` para `f.rm==5`).
- `SU=['S','H','D','C']` (palos), `RK=['A','2','3','4','5','6','7','8','9','10','J','Q','K']`.
- `BJ={dl:null, sh:0, rc:0, cool:4, g:null, hs:false}` — estado del blackjack **por sala** (se guarda en una "bolsa" `BAG[id].BJ`, ver `ctxSet` L954): `dl` crupier (pez), `sh` reloj de turno (s hasta cambio de crupier), `rc` enfriamiento de relevo, `cool` enfriamiento antes de empezar una mesa, `g` partida actual, `hs` = humano sentado.
- `PH.bj=['Pido carta','Me planto','Veintiuno!','Me pase...','La suerte esta conmigo']`.
- `DL`: *Jugamos una mano de blackjack?* [Dale, pero el dealer siempre gana / Voy con todo]; *Nunca pidas carta con 17* [Eso dice la teoria / Yo sigo mi corazon]; *El dealer reparte muy lento* [Es parte del suspenso / Es un trabajo serio]; *Un whisky y a jugar* [Cuidado con los tragos / Yo prefiero agua].
- `CD` (diálogos del casino, usados por `casTalk`): *Que lindo es este casino* [Las luces me marean / Y la mesa verde me da suerte]; *Hoy me siento con suerte* [Eso dicen todos antes de perder / A ver si te toca el 21]; *Quiero una mano de blackjack* [Sientate, hay lugar / El dealer te espera] **requiere `bj`**; *Ese whisky se ve tentador* [Mejor no, mira como termina el vodka / Un traguito no hace mal] **requiere `whisky` y `vodka`**.
- `casTalk()` (L562): como `arcTalk` pero con peces `rm==5`: **60%** diálogo `CD` (`a.say` 4.5 s, respuesta de b a los 2.4 s) / **40%** `opx(a,b)`.
- `padOn(g)` (L563): `g.ph=='play'` o (blackjack y `ph` ∉ {go,end}) — decide si se muestra el panel de botones.

### 9.2 Reglas de blackjack
- `bjDeck()`: 52 cartas `{r,s}` barajadas (`sort` aleatorio). **Se crea un mazo nuevo por cada mano** (cada `bjNew`). `bjVal(h)`: A=11 (se baja a 1 mientras >21), J/Q/K/10 = 10, resto su número. `bjNat(h)`: 2 cartas que suman 21.
- `bjSeat(i)` (L567): posiciones de los 6 asientos `[[.1,.58],[.26,.65],[.42,.69],[.58,.69],[.74,.65],[.9,.58]]` (fracciones de W,H). Los peces se paran en `x=W*s[0], y=H*s[1]+24`.
- `bjLobby()` (L568): partida "inactiva" `{k:'bj',ph:'idle',p:[],pl:[],dh:[],dl:BJ.dl,loc:5,mi:'bj',msg:['Mesa libre', BJ.dl?'Sientate para jugar':'Sin dealer'],hum:false,mx:W*.5,my:H*.55,turn:-1}`.
- `bjNew(fs,hu)` (L569): elige `fs.length+(hu?1:0)` asientos al azar entre 6 (ordenados); jugadores `{f,seat,h:[],res:null,st:'wait'}`; el humano es `f:null`; ordenados por asiento. Partida: `{k:'bj',loc:5,mi:'bj',p:[peces/null],pl,dl:BJ.dl,dh:[],deck,hum:!!hu,ph:'go',turn:-1,t:0,to:14,w:0,e:0,msg:['',''],mx,my,rc:0,di:0,of:0}`. Cada pez recibe `gs` (su asiento) y `gm=g`. Máximo **6 jugadores** (5 peces + humano, o 6 peces).
- `bjNext(g)` (L570): siguiente jugador con `st=='wait'`; si no hay → `ph='dealer'; t=.9; turn=-1`; si hay → `turn=i; ct=1+rand*.8` (tiempo de pensar del pez, 1–1.8 s); `ht=15` (**el humano tiene 15 s** por decisión).
- `bjHit(g)` (L571): saca carta; sonido; 50% si es pez: `g.msg[0]=nombre+': '+PH.bj`; si `>21` → `st='bust'`, cartel `'SE PASO'` (1.2 s rojo), siguiente; si `==21` → `st='stand'`, siguiente; si no, vuelve a esperar (`ct` nuevo, `ht=15`).
- `bjStand`: `st='stand'` y siguiente.
- `bjRes(g)` (L573): para cada jugador: `res`: bust→`'lose'`; blackjack natural propio → `'push'` si el dealer también tiene natural, si no `'win'`; dealer natural → `'lose'`; dealer pasó de 21 → `'win'`; `v>dv`→win; `v<dv`→lose; igual→`'push'`. Pez: `f.jp++` (también en empate), `f.bjc++` (manos seguidas), `f.jw++` si gana, `fu+25` (tope 100); dice `win`: `Gane!`/`Veintiuno!`, `lose`: `Perdi...`/`La casa gana`, push: `Empate` (2.5 s). Humano: `me.bj[0]++`, si gana `me.bj[1]++`, `save()`. Corazones (1.6 s) sobre peces ganadores. `ph='end'; e=3; of=0; w=cantidad de ganadores; msg[1]='Dealer N'+(' (se paso)')+(' (blackjack)')`; `sfx('party')`. **No hay apuestas ni dinero.**
- `bjAbort(g)` (L574): `abort=1`; si no está en 'end' → `ph='end'; e=-1` (se libera enseguida).

### 9.3 Máquina de estados (`stepJ`, L575–584)
`stepG` llama `stepJ` para `g.k=='bj'` (L250). Siempre: decrementa `an.l`; `idle` → return.
- **Aborto**: si no abortada y no en 'end' y (no hay crupier, o crupier ∉ `fish`, o `dl.job!='deal'`, o `dl.rm!=5`, o algún pez jugador ∉ `fish` o fuera de sala 5) → `bjAbort`.
- `'go'` (caminar a la mesa): `to-=dt`; pasa a reparto si `to<0` (14 s) o todos los peces están a **<34 px** de su asiento → `ph='deal'; t=.4; di=0`.
- `'deal'`: cada **0.45 s** (primera a 0.4) reparte (sonido `touch`): ronda 1: una carta a cada jugador; luego carta visible del dealer; ronda 2 a cada jugador; luego carta **oculta** del dealer. Marca `stand` a los que tienen blackjack natural; `ph='play'; turn=-1`; si el dealer tiene natural → `ph='dealer'; t=.9` (se salta el juego), si no `bjNext`.
- `'play'`: turno de pez: `ct-=dt`; al terminar: `v`=su valor, `up`=valor de la carta visible del dealer; **pide carta si `v<12` o (`v<17` y (`up>=7` o (`v==12` y 40%)))**; si no, se planta (40% dice `Nombre: Me planto`). Turno humano: `ht-=dt`; **se planta solo si no está sentado (`!BJ.hs`) o `ht<=0`**.
- `'dealer'`: cada **0.9 s** (`t`): si `v>=17` (pide hasta 17, **se planta en todo 17 incl. blando**) o todos los jugadores se pasaron → `bjRes`; si no, saca carta.
- `'end'`: `e-=dt` (3 s). Cuando `e<0`:
  - `rel()`: libera jugadores (`gm=null; bjc=0`), `BJ.g=null`, saca la partida de `GAS`, `BJ.cool=6+rand*8` (6–14 s).
  - Si abortada → `rel()`.
  - **Primera pasada** (`of=0`): `stay` = jugadores que se quedan: peces con prob **85%** y `sq>25 && hu>12 && bjc<14` (**máx. 14 manos seguidas**); humano si `BJ.hs`. Los que se van: `gm=null`, `bjc=0`, dicen `'Ya jugue 14 manos, descanso'` (si llegaron a 14) o `'Me retiro de la mesa'`/`'Ya fue suficiente'` (3 s). El primero que se queda dice `'Otra mano?'`/`'Jugamos otra?'` (2.5 s). `of=1; e = skip?0:2.2` (la espera de 2.2 s se omite si el humano tocó REVANCHA: `g.skip=1`).
  - **Segunda pasada**: `fs` = peces que se quedan; `hu=BJ.hs&&fs.length<6`; plazas libres `fr=6-fs.length-(hu?1:0)`; se suman peces de la sala 5 ociosos (sin job/gm/sueño/viaje/necesidad/destino, `sq>25`) al azar hasta llenar. Si no queda nadie ni humano → `rel()`; si no: se crea `bjNew(fs,hu)` con `rc=g.rc+1`, reemplaza a la anterior en `GAS` y en el overlay (`OV`), y los peces dicen `Dale!`/`Vamos!`.

### 9.4 Crupier y arranque (`staffD`, `bjTick`)
- `staffD()` (L585): si no hay `U7` → quita crupier. Candidatos **buenos**: sin job, sin partida, no dormido, sin necesidad, no comiendo y `hu,sq,fu ≥ 60`; **aceptables**: `min(hu,sq,fu) ≥ 30`. Usa los buenos distintos del actual; si no hay, los aceptables; si no hay ninguno: si el crupier anterior sigue en el acuario → `BJ.sh=60` y se queda; si no → `BJ.dl=null; BJ.sh=30`. Orden: `a.wk-b.wk + (rand-.5)*30` (menos horas trabajadas primero, con ruido) y con **penalización 1e6** a los que tienen `rcw>0` (acaban de cambiar de sala: `rcw=45` s al entrar a cafetería/casino). El elegido: `job='deal'`, `jri=CTX`, `sl=0`, `ct=null`; `BJ.sh=3600` (**turno de 1 hora**).
- `bjTick(dt)` (L586–587) (solo cuando la sala visible es de tipo 5, desde `tick` L255): `vendTick(dt)`; limpia `job='deal'` de peces de este contexto que no sean el crupier; decrementa `BJ.rc, BJ.sh, BJ.cool`; con `U7` si `sh<=0` o no hay crupier o salió → `staffD()`; suma `dl.wk+=dt` (tiempo trabajado). **Arranque de mesa**: si no hay partida, `U7`, el crupier está en sala 5 con `job=='deal'`, `cool<=0` y está a **<40 px** de `(W*.5,H*.3)` (su puesto): candidatos = peces de la sala 5 ociosos con `sq>25` (barajados); `n=min(c.length, BJ.hs?5:6)`; si `n>0` o hay humano sentado → `bjNew(c.slice(0,n),BJ.hs)`, `BJ.g=g`, `GAS.push(g)`, y si el overlay del humano muestra una mesa 'idle'/'end' se cambia a la nueva; si no hay nadie → `BJ.cool=3`.
- `bjOpen()` (L588): `spec(BJ.g||bjLobby())` abre el overlay de la mesa.
- `bjAct(a)` (L589): `'h'` pedir / `'s'` plantarse, solo si `OV` es bj en `play` y el turno es del humano (`q.f==null`). Botones `#jh` PEDIR, `#js` PLANTARSE; `#jj` SENTARSE (L665): alterna `BJ.hs`; al sentarse, si `cool>2` → `cool=2`; si se levanta con la mesa 'idle' actualiza el mensaje. En `#gr` (REVANCHA) para bj: `g.skip=1; g.e=min(g.e,-.01)` (salta la espera).
- `bjSt(g)` (L590): texto de estado: `'Mesa de blackjack'` (idle), `'Los jugadores van a la mesa'`, `'Repartiendo cartas'`, `'Juega el dealer'`, `'Fin de la mano: N ganaron'`, `'Turno de '+nombre|'Tu'`.

### 9.5 Dibujo
- `cardS(k,x0,y0,c)` (L591): carta chica 15×22 `#f4f0dc` con valor y palo (rojo `#c0392b` para H/D, `#081530` para S/C), fuente 6px. `cardD`: carta del dealer 18×26 (oculta = azul `#2a3f9a` con rectángulo blanco).
- `drawJ(g,k)` (L593–597) 252×330: fondo `#0b3d1f`; `'BLACKJACK'` dorado; `'DEALER: nombre|sin dealer'`; cartas del dealer centradas (la segunda oculta durante 'deal' y 'play'; muestra `valor+'+?'` oculto o el total); recuadros de jugadores 122×76 (2 columnas; el que tiene turno en `rgba(255,211,90,.25)`), nombre (`slice(0,12)` o `TU`), cartas, `'Total N'`, estado: `GANA`(verde `#4cd964`)/`PIERDE`(rojo)/`EMPATA`, o `SE PASO`/`PLANTADO`/`BLACKJACK`; en idle: `'Mesa libre'` y `'Toca SENTARSE para jugar'` o `'Esperando dealer...'`; cartel de acción (11px) en y=200.
- `casinoDraw()` (L602): mesa: elipse marrón `#4a2a12` (`W*.43 × H*.23`), fieltro `#0f6b34` (`W*.4×H*.2`), interior `#0b4f27` (`W*.3×H*.12`) con texto `'BLACKJACK'` dorado; 6 asientos (`#2a1a0f` 28×6) en `W*s[0]-14, H*s[1]+20`; puesto del dealer (`#ffd35a`, 28×5, en `W*.5-14, H*.3+22`); **3 tragamonedas** arriba a la izquierda (`x=10+i*40`, `y=H*.08`) con luces animadas; llama a `vendDraw()`.

### 9.6 Expendedora de latas (casino)
- `vendXY()` (L598): `[W-34, round(H*.06)+96]`. `vendGo(f)`: `f.ma='vs'` (ir a la expendedora).
- `vendTick(dt)` (L600): peces con `ma=='vs'`/`'ve'`; si ya no están en sala 5 → `ma=null`. `'vs'`: al llegar a **<40 px** → `ma='ve'; cs2=40` (40 s tomando), dice `'Compre una lata!'` (3 s), `sfx('add')`. `'ve'`: `cs2-=dt; hu=min(100, hu+dt*1.5)` (+1.5 hambre/s); termina si `cs2<=0` o `hu>=100` → `ma=null`, dice `'Que rica lata!'`. (Un pez en casino con `hu<70` va a la expendedora con prob 40% en L48, y por necesidad `hu<11` vía `needs2`.)
- `vendDraw()` (L601): máquina 40×72 en `(W-56, round(H*.06))`: marco `#10101c`, cuerpo `#1d3f7a`, techo `#ffd35a`, 3×3 latas de colores `['#e8412f','#4cd964','#ffb347']`, bandeja `#000`, luz parpadeante verde `#4cd964`/`#2a6b3a`.

### 9.7 `ball()` (L603) — bola de espejos de FIESTA
Se dibuja si `pp>.01` (progreso de la fiesta): `bx=round(W/2)`, `by=round(-45+125*pp)` (baja desde arriba), cuerda `#c9d0de` 2 px desde y=0 a `by-18`; bola de celdas de 4 px dentro de radio² ≤ 26 con patrón de destellos que depende de `r=T*5|0` (colores `#fff`, `#8f99ad`, `#c9d0de`).

---

## 10. Creador de peces — L604–631 (+ handlers L618–623, L638–639)

Hay dos modos: **laboratorio** (`LABM!=null`, usa la sala LAB, cuesta **LIC=4000 TGPESOS**, L797) y modo "libre" (fuera del lab; el botón `#bm` "+ PEZ" ahora está inhabilitado y muestra el cartel `'Los peces personalizados se crean en el laboratorio'` 4 s, L620). Por eso el flujo normal de crear peces es: lab → `LABM=id`.
- `cur={...TP[0]}`: especificación del pez en edición `{n,b(cuerpo),f(aletas),p(patrón),pt,sh,sz}`; `TP` (L11) son plantillas (Payaso, Azulito, Globo, Neón, …) que se cargan con los botones `#tp` (L617): `cur={...t}; #nm=t.n; sync()`.
- `opts` (L606): `sh` **Forma** `['Ovalada','Larga','Globo','Ángel','Tiburón','Manta']`; `pt` **Patrón** `['Liso','Rayas','Puntos','Vientre','Diagonal','Cuadros','Lomo','Cabeza','Corazon','Estrella']`; `sz` **Tamaño** `['Chico','Medio','Grande']` con valores **i+2 (2,3,4)** (`v=k=='sz'?i+2:i`). En modo lab solo están disponibles las opciones contenidas en `LAB[k]` (por defecto `LAB={sh:[0,1,2],pt:[0,1,2,3],sz:[2,3],co:[]}`, L797; se amplían con el progreso del lab); las demás se ven como `'???'` deshabilitadas (opacidad .35).
- `pv()` (L608): vista previa en `#pv` con fondo `#165595`, escala entera máxima que entra.
- `sync()`: `og(); pal(); pv()`.
- Paleta: `BC=['#ff4d4d','#ff8a1f','#ffe14d','#4cd964','#2f7bff','#b266ff','#ff4fa3','#ffffff']` (8 colores base); `fl` ('b','f','p') = parte que se está coloreando (Cuerpo/Aletas/Patrón; botones con muestra del color actual). En modo lab se agregan los colores desbloqueados `LAB.co` en filas de 8; fuera del lab se muestran colores recientes `rc` y un botón `+` que abre el selector nativo `#cx` (`oninput` aplica en vivo; `onchange` guarda en `acuario8c`, máx. 8).
- `#dd` 🎲 DADO (L639): lab → `sh,pt,sz` al azar de `LAB.*` y colores al azar de `[...BC,...LAB.co]`; sin lab → forma `R(SH.length)`, patrón `R(10)`, tamaño `2+R(3)`, colores `#RRGGBB` con cada canal `40+R(200)` (40–239); **nombre** = uno de `['Burbu','Chispa','Nemo','Coral','Mora','Luna','Pipo','Tito','Gota','Kiwi','Fresa','Lola','Rufo','Mango','Perla','Zafiro','Neon','Bruno']` + sufijo de `['','','ita','in','ote','ito']`, recortado a **12** caracteres; `sfx('add')`.
- `#ad` AGREGAR (L622): 
  - **Lab**: `L=labOf(LABM)`; si ya hay un huevo `L.eg` → cierra; si `tgp<LIC` → cartel `'Faltan TGPESOS (4000$)'` (3 s); si no: `addT(-LIC)` y crea `L.eg={spec:{...cur}, name:(nombre||'Pececito').slice(0,12), t:80}` (**huevo que eclosiona en 80 s**), `sfx('add')`, `save()`, `closeCreator()`.
  - **No-lab**: crea el pez con `mk({...cur}, nombre||'Pececito')`; con prob **70%** y si hay peces solteros se lo empareja con uno al azar (`setMate`); `sfx('add'); save();` cierra `#m`.
- `#rm` QUITAR ÚLTIMO PEZ (L623): `brk(último); fish.pop(); save()` (rompe la pareja).
- `#cn` CERRAR → `closeCreator()` (L838: `LABM=null`, oculta `#m`, restaura título 'Nuevo pez', botón 'AGREGAR' y muestra `#rm`).

---

## 11. Cableado de la interfaz (handlers) — L624–669

| Línea | Elemento | Acción |
|---|---|---|
| 624 | `#bp` FIESTA | alterna `party`; si se activa: `rd()` (los peces se ponen a bailar, ver `rd` L ~) y `sfx('party')`. Durante la fiesta `misc` suma `fu += dt*.68` a todos (L352). |
| 625–626 | `#bs` AJUSTES / `#cs` | `#bs`: oculta `#mc`, muestra `#ms` en el modal `#m` y vuelve el scroll a 0; `#cs` cierra `#m`. |
| 627–630 | `#vm` / `#vs` | Volumen música `vol.m` y efectos `vol.s` = valor/100; `setV(); sv()`; `#vs.onchange` reproduce `sfx('eat')` de prueba. Se inicializan los sliders. |
| 631, 668 | `ss(id,arr,get,set)` | Constructor genérico de grupos de botones de opción; al pulsar `set(i); save();` y re-dibuja. Usos: `ss('gn', GK→GN[k].n)` género musical (`GK=['jazz','rock','pop','tango','lofi']`; al cambiar: `vol.g=i; gn=GK[i]; st=0; vol.bp=vol.tn=vol.va=vol.md=null; sv(); mcf()`); `ss('bg', BG.map(n))` fondo (`bgi`); `ss('dc',['Algas','Coral','Castillo'])` decoración (`dci`). |
| 632 | `#sd` ENVIAR / `#tx` | `send()` (chat con los peces); `Enter` en `#tx` también envía. (`#tx maxlength=60`, placeholder "Habla con los peces...") |
| 633 | `#bv` COFRE / `#zc` | abre `cofre()` y `#mv`; `#zc` cierra. |
| 634 | `#kv` MANDAR AL COFRE | rompe pareja, saca el pez de `fish`, lo agrega a `cof`, `sfx('add')`, `save()`, muestra la carta del siguiente (o cierra `#kd` si no quedan). |
| 635 | `#kl`/`#kr` | carta anterior / siguiente (circular). |
| 636–638 | `#ex` DESCARGAR, `#ld` CARGAR, `#fi`, `#is`, `#ic` | exportar (`ex()`), cargar un archivo JSON (`impo()`), "Archivo no valido" si falla el parse. `#is` (importar seleccionados): por cada entrada `on` crea el pez con `mk(e.s,e.n,{v,t,p,g,g2…g8,h,a,kn:e.kn||{leg:1}})` — los `g..g8` son estadísticas de juegos (c4,ttt,hk,pr,bn,bj,pg,an), `h`=[hu,sq,fu], `a`=array de datos (workshop `a[5]`, sombreros `a[6]`, sombrero actual `a[7]`); reconstruye parejas (`om`), padres (`pi`) y afinidades `AF[ak(a,b)]` (clamp 0–1e6). |
| 639 | `#dd` | DADO del creador (ver §10). |
| 640 | `#br` RANKING / `#rc` | `rank()` y abre `#mr`. |
| 641 | `#kg`/`#kt3` en la carta | `hg(k)`: el humano juega **4 en línea** o **Ta te ti** contra el pez de la carta: `HG={k,p:[null,f],bd:E(k),turn:1,t:0,w:0,ph:'play',sy:5,e:0,msg:['','Listo para jugar!'],hum:1}; spec(HG)`. |
| 642 | `#gx` CERRAR | cierra el overlay de juego (ignora clics durante 800 ms después de terminar); `HG=null` si era `HG`; `OV=null`. |
| 643 | `#gc.onpointerdown` | en `bn` → `bnPtr`; en c4/ttt, solo si humano, `turn==1`, `ph=='play'`, y tipo ≠ hk/pr/pg/an: ttt → celda `min(2,floor(y/h*3))*3+min(2,floor(x/w*3))`; c4 → columna `clamp(floor(x/w*7),0,6)` → `play(g,col)`. |
| 644, 656 | `#rt1…#rt8` (tabs de ranking) | `rk = ['c4','ttt','hk','pr','bn','bj','pg','an'][i]`; activa el botón y `rank()`. (L644 define rt1/rt2 antiguos; **L656 los reasigna** y manda.) Etiquetas en el HTML: 4 EN LINEA, TA TE TI, HOOKED UP, PEZ-RACE, BAT.NAVAL, BLACKJACK, PONG, ANGUILA. |
| 645–648 | Tema | `TV=[['--ink','Fondo','#081530'],['--sea','Botones','#1d3f7a'],['--paper','Texto','#f4f0dc'],['--gold','Acento','#ffd35a'],['--coral','Activo','#ff5d4d']]`; `thm()` aplica variables CSS (`tcx[k]||default`); `thu()` crea un `<input type=color>` por variable (guarda en `acuario8t` al cambiar); `#thr` RESTABLECER. |
| 649 | `#bj` (**JUGUETES**, no es blackjack) | alterna `box`: guarda los juguetes de **todas las salas excepto la 5** (casino) en una caja (`hid=true`, guarda `sx,sy`, vel 0); al sacarlos restaura posición; si se guardan, los peces sueltan el juguete (`f.pl=null`) y `td=null` (arrastre). |
| 650 | `#lg` REGISTRO | alterna panel `#lgp` y `lgr()` (log de mensajes `ML`, máx. 30). |
| 651 | `#bph`/`#fc` FOTOS | `photos()`/cerrar `#mf`. |
| 652 | `#bls`/`#lc` PECES | `lst()` y `#ml`. |
| 653 | `#gr` REVANCHA | solo humano y `ph=='end'` (guardia de 800 ms). **bj**: salta la espera. Otros: `bd=E(k); ph='play'; w=0; st=3-(st||1)` (alterna quién empieza); `turn=st; t=1`; reset específico (`hkReset`, `prReset`, `bnReset` (vuelve a 'place'), `pgReset`, `anReset`); mensaje `pk2(['Dale, revancha!','Preparate...','Esta vez te gano'])`. |
| 654 | `#kh2` SOMBREROS / `#hc2` | `hf=cf; hats(); #mh` (ver `hats()` L384); cerrar vuelve a la carta `card(hf)`. |
| 655 | `#qy`/`#qn` | diálogo de confirmación genérico (`#qa`): SI ejecuta el callback `qf`, NO lo descarta. |
| 657 | `#ha`/`#hd`/`#xc` | atacar/defender en hk; `#xc` cierra el modal de desafío. |
| 658 | `#he` HUEVO (carta) | requiere pareja, **ambos satisfechos** (`sat(f)`: `hu,sq,fu ≥ 50`) y `eg<=0`; `eggs.push({x:W*(.3+rand*.4), y:H*.15, vy:0, t:40, a:f, b:m})` (**eclosiona en 40 s**, cae al fondo); `f.eg=m.eg=90` (**enfriamiento 90 s**); corazón, `sfx('add')`, cartel `'<A> y <B> pusieron un huevito en el acuario'` (4 s). Al eclosionar (`hatch`, L246): bebé `'Bebe'` con `mix(a.s,b.s)` y velocidad `(a.spd+b.spd)/2*(.85+rand*.3)`, padres registrados. |
| 659–663 | Visor de árbol | ver §6.2. |
| 664 | `#bt`/`#tc` | ARBOLES / VOLVER (ver §6.2). |
| 665 | `#jh`,`#js`,`#jj` | blackjack (ver §9.4). |
| 666 | `#bn1`,`#bn2`, punteros | batalla naval (ver §8). |
| 667 | `#r0…#r3` | respuestas de Pez-Race. |
| 669 | **clic global** (fase de captura) | Para cualquier `.b:not(.nd)` o `select`: si pasaron **<400 ms** desde el último clic de botón (`lbt`) → `stopPropagation + preventDefault` (anti doble toque); si no, `au()` (activa audio) y `sfx('click')`. (Los botones con clase `nd` no suenan.) |

---

## 12. Variables/estado global tocado en este rango (y qué significa)

- Colecciones: `fish` (peces vivos), `cof` (cofre), `GAS` (partidas automáticas de la sala/contexto actual, vive en la "bolsa" de cada sala), `HG` (partida del humano), `OV` (partida mostrada en el overlay `#gv`), `G` (partida común del acuario), `PDS` (citas de juego pactadas), `eggs`, `hearts`, `toys`, `food`, `rq` (cola de respuestas diferidas `{f,t,d}`), `ann` (cartel `{t,l}` sobre la pantalla), `RM` (salas `{id,t,gx,gy}`), `CTX` (sala/contexto actual), `WA` (todos los peces de todas las salas), `me` (stats del humano `me.<juego>=[jugadas,ganadas]`).
- Desbloqueos: `U1` cafetería, `U2` centro comercial, `U3` arcade, `U4` tienda de colchones, `U5` PEZ-RACE (≥20 peces), `U6` BATALLA NAVAL (≥26 peces), `U7` casino, `U8` cine, `U9` laboratorio, `U10` ciber (los de sala dependen de tener la sala colocada: `syncU`, L673; guardados en `d.ul[0..9]` = U2,U3,U1,U4,U5,U6,U7,U8,U9,U10).
- Propiedades de pez usadas aquí: `hu` (hambre), `sq` (sueño/energía), `fu` (diversión), `sl` (durmiendo), `sr`/`sri`/`slot` (dónde duerme), `cn`/`cnt` (necesidad actual), `ct` (estado cafetería), `ma` (acción misc: `eat,shop,vs,ve,cs`), `cs2` (timer expendedora), `job` (`deal`,`inv`,cafetería), `jri`, `wk` (tiempo trabajado), `rcw` (cooldown de cambio de sala), `gm` (partida actual), `gs` (posición de juego), `trip`/`dest`/`dri`/`ti` (viaje/destino entre salas), `mt` (tiempo restante en sala), `keep`, `pl`/`plt` (juguete/tiempo jugando), `rt` (tiempo acumulado de lectura), `kn` (conocimientos), `pa`/`par`/`mate`, `eg` (cooldown de huevo), `bjc` (manos seguidas de blackjack), estadísticas `gp/gw` (c4), `tp/tw` (ttt), `kp/kw` (hk), `rp/rw` (pr), `np/nw` (bn), `jp/jw` (bj), `xp/xw` (pong), `yp/yw` (anguila).
- Ranking (`rank()`, L273, fuera de rango): ordena por victorias desc y luego por jugadas asc; muestra `J jugadas G ganadas`; fila fija `TU (jugador)` con `me[rk]`.

## 13. Dudas / rarezas detectadas

1. **Peleadores aleatorios**: en `hk` y `pr`, `g.fs=hkPick()` elige dos peces al azar que no son los jugadores; las estadísticas van a `g.p`. Si hay 1 solo pez, `hkPick` devuelve el mismo dos veces. Puede ser intencional (diálogo "Mi peleador siempre es un pez al azar") pero el nombre mostrado ≠ jugador real.
2. `chal()` usa `GNM[k]` pero `GNM` (L415) no tiene `pg` ni `an`; al desafiar PONG/ANGUILA el título del modal sería `undefined: a quien desafias?` (no hay `GNM.pg/an` visible en mi rango; revisar L415).
3. Diálogo de Pez-Race dice "Tres segundos no alcanzan" pero el límite por pregunta es 5 s (`t:5`).
4. En `hkAtk` el golpe que dispara el agotamiento igualmente se aplica.
5. `rt1`/`rt2` tienen handlers duplicados (L644 y L656); gana L656.
6. El botón `#bj` es JUGUETES (caja de juguetes), no tiene relación con blackjack (`bj` = clave del juego).
7. `#bm` (+ PEZ) está deshabilitado visualmente; el flujo de creación real pasa por el laboratorio (`LABM`), aunque `#ad` conserva la rama "no-lab" (70% de emparejar al agregar).
8. `jp` (jugadas de blackjack) cuenta también los empates; `jw` solo victorias.
9. En blackjack el dealer con 21 no-natural pierde contra un natural, pero empata contra otro natural solo si el dealer también tiene natural; no hay pagos ni apuestas.
10. `bnShoot` mantiene el turno al acertar (tocado/hundido) y solo cede el turno con "AGUA".
11. `bnAI` excluye casillas alrededor de barcos hundidos pero **no** del tocado aún no hundido; no hace uso del largo de barcos restantes (solo paridad de ajedrez).
12. `arw5` agrega `'/20'` al número de peces de **cualquier sala vecina de tipo 2** (centro comercial) → capacidad 20 en el mall; en el título del propio mall se agrega `' '+n(ri)` (también con `/20`).

## 14. Funciones principales (nombre — qué hace)

- `hkPick` — baraja y devuelve 2 peces para pelear/correr (no necesariamente los jugadores).
- `hkReset / hkNew` — inicializa estado de partida Hooked Up (HP 200, timers, IA).
- `hkAtk / hkDef` — ataque (15, crítico 30 al 20%, cooldown .5 s, agotamiento a 5 ataques/3 s) y defensa (3 s, alterna).
- `endH / endR / bnEnd` — cierran partida: stats pez y humano, +25 diversión, corazones, `sfx('party')`.
- `stepH / stepR / stepB / stepJ` — avanzan el tiempo/IA de hk, pr, bn y blackjack.
- `drawH / drawR / drawB / drawJ` — dibujan cada minijuego en el canvas `#gc`.
- `mach / machBusy / mOk / freeM` — máquinas del arcade, ocupación, desbloqueo y búsqueda de libres.
- `startA` — arranca una partida automática entre dos peces del arcade en una máquina libre.
- `arcPick` — decide el destino de un pez en el arcade (máquina, paseo, casino 12%, cine 10%, salir).
- `arcTalk / casTalk` — charla entre peces en arcade/casino (diálogos o intercambio de opiniones).
- `arcDraw / casinoDraw / vendDraw / storeDraw / ball` — dibujos de salas y objetos.
- `chal / diffAsk` — el jugador desafía a un pez en una máquina (y elige dificultad en Pez-Race).
- `arw5` — flechas de navegación entre salas con conteo de peces y rótulo de la sala actual.
- `bedXY / bedPos / atBed / slpStore / slp` — camas, tienda de colchones y reglas para dormir.
- `needs2` — decide qué necesidad atender (hu/sq/fu <11 → objetivo ≥60) y manda al pez a comer/dormir/jugar/leer.
- `recon / famModel / layT / drawLay / trees / openTree / tvSize / tvDraw / tvFit / tvZoom` — árboles genealógicos: reparación de datos, modelo, diseño, dibujo, listado y visor con zoom/pan.
- `prGen / prNew / prReset / prQ / prAns` — generador de cuentas y reglas de Pez-Race.
- `bnCells / bnOk / bnFleet / bnRand / bnBuild / bnReset / bnNew / bnInv / bnAll / bnSnap / bnStart / bnShoot / bnAI / bnDock / bnPtr / bnX` — batalla naval completa (colocación táctil, disparos, IA).
- `bjDeck / bjVal / bjNat / bjSeat / bjLobby / bjNew / bjNext / bjHit / bjStand / bjRes / bjAbort / staffD / bjTick / bjOpen / bjAct / bjSt / cardS / cardD` — blackjack completo (mesa, reparto, turnos, crupier por turnos de 1 h).
- `vendXY / vendGo / vendTick` — expendedora de latas del casino (+1.5 hambre/s durante 40 s).
- `padOn` — decide si mostrar el panel de botones del minijuego.
- `og / pv / sync / sw / pal` — creador de peces (opciones, vista previa, paleta).
- `ss` — constructor de grupos de botones de opción (música, fondo, decoración).
- `thm / thu` — aplica/edita el tema de colores (`acuario8t`).
- `hg` — el humano juega 4 en línea o ta te ti contra el pez de la carta.
