# TGPECES — Parte 6 (game.js líneas 1011–1262)

Cubre: diálogos modales (`dlg`), compras (`askBuy`, `buyFish`, `buyRooms`), juguetes (`toyMenu`), TALLER (recetas), PONG, ANGUILA, CINE, tablas de diálogo añadidas (DL/CND), opiniones (`opFix`), secretitos (código), persistencia (`savew`/`acuario8w`/`acuario8x`), restauración de lab (`LABD`), `warm()` y el cierre del script (`tagAll();warm();`).

Convenciones: "línea N" = número de línea de `game.js`. Las líneas 1003–1010 (coinC/hud/addT/toyC/newToy/toyHide) y 979–983 (tgp/WS/RP/NT/NMT) son del tramo anterior pero se resumen aquí porque esta parte las usa. Todo se verificó leyendo el código; donde dice "SIMULADO" ejecuté las funciones reales aisladas con stubs en Node.

---------------------------------------------------------------------------
## 0. Mapa rápido de IDs de sala (tipo `t` de habitación, `RFn`, línea 714)
`0` Acuario, `1` Biblioteca, `2` Centro comercial, `3` Arcade, `4` Tienda de colchones, `5` Casino, `6` Cine, `7` Laboratorio, `8` Ciber, `-1` Cafetería.
Precios de habitación `RP` (línea 981): `{0:1000, 1:1200, -1:1500, 2:2000, 3:2000, 4:1500, 5:3000, 6:5000, 7:8000, 8:6000}`. Las compras fijas: `PRT=500` (pez plantilla), `PRR=800` (pez aleatorio).
`tick(dt)` (línea 255) llama por cada sala colocada: `wsTick` si t==0, `cafeTick` si -1, `cinTick` si t==6, `labTick` si 7, `cybTick` si 8, `bjTick` si 5.
`worlds(dt)` (línea 969-970): `ids = RM.filter(r=>r.gx!=null)` (solo salas colocadas en la grilla); cada frame llama `pdsStep, recruit, recruitW, cinFilm` UNA vez (globales) y luego, por cada sala `id`, `ctxSet(id); fish=grp[id]; tick(dt)`.

---------------------------------------------------------------------------
## 1. Dinero (TGPESOS) — variables y funciones base (líneas 979–1008)
- `tgp` (línea 979): `let tgp=1000;` y si NO existen ni `localStorage.acuario8` ni `acuario8w` (juego totalmente nuevo) → `tgp=500`. Luego `savew()` carga/pisa el valor guardado (línea 1244).
- `addT(n)` (1005): `tgp=Math.max(0,tgp+n); hud(); savew()`. (Nunca baja de 0.)
- `hud()` (1004): escribe `tgp` en `#tgn`.
- `coinDraw(k)`/`coinC(sz)` (1002–1003): moneda 16x16 pixel-art, `coinC(sz)` devuelve canvas con estilo `sz`px.
- `tgLine()` (1006): fila "TGPESOS: N" con moneda 22px (pie de menús de compra).
- Ingresos de TGPESOS dentro de esta parte: recompensa del taller (200–350 por trabajo, ver §4), vender juguete reciclado (+200), código secreto (+2000, repetible), y (fuera de mi tramo) laboratorio/escáner etc. Pong y Anguila NO dan TGPESOS.
- Gastos dentro de esta parte: comprar peces (`PRT`/`PRR`), comprar habitaciones (`RP[t]`).

---------------------------------------------------------------------------
## 2. Diálogo modal `dlg(v0)` (líneas 1012–1018) y compras

### 2.1 `dlg(v0)` — ATENCIÓN: sombrea a otra función `dlg()`
- **Hay DOS `function dlg`**: la de línea 281 (`dlg()` sin args, charla de peces con DL) y esta modal (línea 1012, `dlg(v0)`). Las declaraciones de función se elevan y la ÚLTIMA gana ⇒ en ejecución `dlg` = el modal. La de la línea 281 es **código muerto** (nada la llama sin args; la charla real de peces la hace `dlg2()` línea 310). No renombrar sin cuidado.
- Crea overlay `div#cf` + `div.bx` en `document.body`; devuelve `d={cl, show}`. `cl()` cancela `requestAnimationFrame` y elimina el overlay.
- `d.show(v)`: `v.h` → `<h2>`; `v.star` → canvas 140x140 con estrella amarilla giratoria (dos estrellas de 10 puntas: `#d89b00` ro=68/ri=30, `#ffd21f` 60/27, `#fff2a0` 36/16; ángulo = tiempo_s*1.6 rad) y, si `v.img` tiene `.width`, la dibuja centrada (ancho = `min(96, w*(w<60?3:1))`, escala `min(1, 62/max(w,h))`); `v.lines` → `<p>` por texto; `v.btns` → `[{t:texto, fn:(d)=>…}]` botones `.b`.
- `#cf` figura en `MENUS` (ver §10): mientras un diálogo está abierto se considera "menú abierto".

### 2.2 `askBuy(nm, doBuy, after, price)` (línea 1019)
1. Si `price>tgp` → dlg "Sin fondos": "No te alcanzan los TGPESOS: tienes {tgp} y cuesta {price}." botón ACEPTAR.
2. Si alcanza: "Seguro que quieres comprar {nm}[ por {price} TGPESOS]?" Botones `CANCELAR` / `SI, COMPRAR`.
3. Al confirmar: si `price` → `tgp-=price; hud(); savew()`; `LASTB=null`; `im=doBuy()` (devuelve canvas/imagen); muestra "Felicidades!" con estrella + `im` y "Compraste " + (`LASTB`? `'a '+LASTB.name` : `nm`). `LASTB` lo setea `buyOne()` (línea 945, no es de esta parte). `ACEPTAR` → cierra y llama `after()` (normalmente reabre el menú de compra).

### 2.3 `buyFish()` (línea 1021) — menú "Comprar peces" (se abre con `#vb1`)
- `first = fish.length+cof.length==0` (no hay ningún pez/ni en cofre).
- Sección 1: texto "Elige uno de estos 4 peces plantilla y ponle nombre." — 4 tarjetas `TP.slice(0,4)` (plantillas de `TP`, línea 11) con preview `pvC(t,72)` y nombre; input de nombre `maxLength:12`, valor inicial = nombre de plantilla (se actualiza al elegir tarjeta). Botón `COMPRAR 500$` (`PRT`) → `askBuy('este pez', ()=>{buyOne(t0,n0); return pvC(t0,110)}, ()=>buyFish(), 500)`.
- Si `first` (sin peces) solo se muestra esa sección + CERRAR + tgLine (preserva scroll `MP.scrollTop`).
- Si no es el primero: además "Peces aleatorios" — `OFF` (línea 944, no persiste) se rellena hasta 6 con `{o:rndFish(), n:rndName()}`; cada tarjeta con input de nombre (maxLength 12) y botón `COMPRAR 800$` (`PRR`) → `askBuy('a '+(nombre||'este pez'), …, 800)`; al comprar ese slot se repone con otro aleatorio. Botón `NUEVOS PECES` (vacía `OFF` y reabre).

### 2.4 `buyRooms(msg)` (línea 1032) — menú "Habitaciones" (`#vb2`)
- Texto por defecto: "Puedes tener varias de cada una. Las nuevas van a la bandeja de REORGANIZAR."
- Lista fija de tipos, en orden: `[1,-1,2,3,4,5,6,7,8]` = Biblioteca, Cafetería, Centro comercial, Arcade, Tienda de colchones, Casino, Cine, Laboratorio, Ciber. (El Acuario tipo 0 NO se vende acá aunque `RP[0]=1000` exista.)
- Cada fila: preview 64x64 `roomPrev`, texto "{Nombre} (tienes N)" (N = cantidad `RM.filter(r=>r.t==t)`), botón `COMPRAR {RP[t]}$`.
- Al comprar: `askBuy(RFn[t], ()=>{RM.push({id:++rid,t,gx:null,gy:null}); save(); sfx('add'); return preview 96px}, ()=>buyRooms(RFn[t]+' comprada: esta en la bandeja de REORGANIZAR'), RP[t])`. La sala nueva queda sin colocar (`gx/gy:null`) hasta REORGANIZAR.
- `$('#vb1').onclick=buyFish; $('#vb2').onclick=buyRooms` (línea 1038).

---------------------------------------------------------------------------
## 3. Juguetes — `toyMenu()` (línea 1040) y utilidades (líneas 1007–1010)
- Juguetes (`toys[]`): objetos `{k, rm, x,y,vx,vy,w,h, cr?, hid?, sx?, sy?, held?, ri?}`. `cr:1` = juguete "reciclado/creado" (de taller). No creados (hueso, tronco, pelota, harina, vodka, whisky) no tienen `cr`.
- `newToy(k,hid)` (1009): `w=cols*3, h=filas*3`, pos x=`W*(.2+rand*.5)`, y=`H*.25`, `cr:1`; si `hid` → `hid=true, sx=x, sy=H-SAND-20`; llama `boxUpd(); savew()`.
- `toyHide(o,h)` (1010): ocultar/guardar (`hid=true`, guarda `sx,sy`, anula `f.pl`) o liberar (restaura a `sx,sy` o pos aleatoria); si `td` (toy arrastrado) era `o`, se suelta; `boxUpd()` (setea flag global `box` = hay juguetes ocultos en rm 0).
- `toyC(k,s)` (1007): canvas del sprite `TG[k]` a escala s.
- `toyMenu()`: lista los toys con `(o.rm||0)==0` (acuario). Cada fila: sprite (escala 3) + `NMT[k]` (+ " (guardado)" si `hid`) + botón `LIBERAR`/`GUARDAR` (toggle `toyHide`, `savew`) + botón `VENDER 200$` solo para `o.cr` (si no, `VENDER --` deshabilitado, opacidad .4). Vender: "Seguro que quieres vender {nombre} por 200 TGPESOS?" → `CANCELAR`/`SI, VENDER`: quita de `toys`, limpia `f.pl`, `td`, `boxUpd()`, `addT(200)`.
- Botones: `#bj` abre `#mj` (menú juguetes), `#jx` cierra, `#jg` guarda todos los toys rm==0 no ocultos, `#jl` libera todos los ocultos de rm==0.

---------------------------------------------------------------------------
## 4. TALLER (recetas) — líneas 1048–1079 (+ datos en 979–1001)

### 4.1 Datos
- `NT` (línea 982) = 15 recetas: `cangrejo, sonajero, aro, barco, medusa, cd, zapa, cometa, tambor, redpez, faro, rpelota, molino, robot, pulpo`.
- `NMT` (983) nombres: Cangrejo de lata, Sonajero de botella, Aro de anillas, Barquito de tapitas, Medusa de bolsa, Trompo de CD, Zapatilla navegante, Cometa de bolsa, Tambor de latas, Pez de red, Faro de botella, Pelota de redes, Molinillo de tapas, Robot de latas, Pulpo de guantes (+ los base: Hueso, Tronco, Pelota, Harina, Vodka, Whisky).
- `TG[k]` (línea 984+): `[ filas de pixeles, paleta ]` para cada juguete creado. Tamaños (cols x filas): cangrejo 10x6, sonajero 6x8, aro 12x8, barco 9x6, medusa 9x7, cd 8x5, zapa 8x6, cometa 9x10, tambor 9x7, redpez 10x5, faro 6x9, rpelota 8x7, molino 7x7, robot 7x10, pulpo 9x7. Tamaño en mundo = cols*3 × filas*3 px.
- `TH[k]` (línea 1001): pensamiento del pez al jugar con cada juguete creado (cangrejo "Un cangrejo de lata! Clanc clanc", sonajero "Suena sonajero, me encanta", aro "Un aro hecho de anillas del mar", barco "Navego en mi barquito de tapitas", medusa "Una medusa que no pica", cd "Mira como gira este CD!", zapa "Una zapatilla navegante, que idea", cometa "Vuela, cometita!", tambor "Rataplan, rataplan", redpez "Un pez de red, somos amigos", faro "Mi faro me guia a casa", rpelota "Pelota de redes, rebota raro", molino "Gira, molinillo, gira", robot "Beep boop, soy un robot de latas", pulpo "Un pulpo con guantes, jiji").
- Línea 1076: `Object.assign(TN, …NT→NMT)` (nombres para el sistema de "pensamientos por objeto").
- Línea 1077: `STOPW` += `taller, invent, inventar, inventando, inventen, receta, recetas, fabricar, fabrican, reciclada, basura, cangrejo, sonajero, aro, barquito, medusa, trompo, zapatilla, cometa, tambor, faro, molinillo, robot, pulpo` (palabras que NO se aprenden como "temas" del chat).
- Estado `WS` (línea 980): `{rec:[], job:null, paused:false, w:null, sh:0, rc:0, rt:0, pend:[], shown:false}`.
  - `rec`: recetas descubiertas (subconjunto de NT). `job`: trabajo actual `{ty:'d'|'f', k, p:0..1, who:[{i,n}]}`. `paused`. `w`: pez trabajador. `sh`: segundos hasta re-elegir trabajador (staff). `rc`: enfriamiento del pedido de reemplazo (lo usa `needs2` línea 451). `rt`: temporizador de reclutamiento. `pend`: cola de resultados a mostrar. `shown`: hay diálogo de resultado abierto.
- Posición del banco: `WSX()=W-116`, `WSY()=H-SAND-58` (línea 1049). Tocar el banco (solo sala tipo 0, `!room`) abre el menú (`wsOpen`, línea 103).

### 4.2 Elección del trabajo — `wsPick()` (1050)
`un = NT.filter(no descubiertas)`. Si `un.length && (WS.rec vacío || Math.random()<.4)` → trabajo de **descubrimiento** `{ty:'d', k: receta no descubierta al azar}`; si no → **fabricación** `{ty:'f', k: receta descubierta al azar}`. (Con rec vacío siempre descubre; con las 15 descubiertas siempre fabrica; en el medio 40% descubre / 60% fabrica.) `wsTick` le agrega `{p:0, who:[]}`.

### 4.3 Elección de trabajador — `staffW()` (1051–1052)
- `mn(f)=min(hu,sq,fu)`; `base(f)`: `f!==w actual && f.rm==0 && !f.job && !f.gm && !(f.sl>0) && f.ct!='eat'`; `good`= base y `!f.cn` y hu,sq,fu todos ≥60; `okay` = base y `mn>=30`.
- Candidatos = good; si ninguno → okay; si ninguno → `WS.sh = w?8:3` y no hace nada.
- Se ordena por `a.wk-b.wk+(rand-.5)*30` (prefiere quien menos trabajó; `wk` = segundos trabajados acumulados) y se toma el primero: `n.job='inv'; n.jri=1; n.sl=0; n.ct=null; n.rcw=0; WS.w=n; WS.sh=3600` (re-evaluar a la hora). Si había trabajador previo con job 'inv' → `job=null`.
- El taller está atado a la instancia de habitación id 1 (`jri=1` y `dri=1` en `recruitW`).

### 4.4 `wsTick(dt)` (1053–1057) — corre por cada sala tipo 0 colocada, cada frame
1. `WS.rc-=dt; WS.sh-=dt`. Si `WS.w` no está en `fish` (del contexto) o ya no tiene `job=='inv'` → se limpia (`job=null; WS.w=null`).
2. Si `WS.paused`: libera al trabajador y sale.
3. Si no hay `WS.job` → crea uno con `wsPick()`.
4. Si `fish.length>=2 && (WS.sh<=0 || (!w && WS.sh>3))` → `staffW()`.
5. Si hay trabajador `job=='inv'`: `w.wk+=dt`; si `w.rm==0` y `hypot(w.x-WSX(), w.y-WSY())<50` → registra participante `{i:w.id, n:w.name}` (sin duplicar por id) y avanza: `j.p=min(1, j.p + dt/180*ef)` donde `ef = 1+min(1,(w.rt||0)/1200)` (`rt` = segundos leídos). Base 180 s por trabajo; con 1200+ s de lectura el trabajador es ×2 (90 s). Al llegar a 1 → `wsFinish()`.
6. La conducta de ir al banco está en la lógica de movimiento (línea 53: `f.job=='inv' && f.rm==0 → tx=WSX(), ty=WSY()`).

### 4.5 `wsFinish()` (1058)
`rw = 200 + (rand*151|0)` ⇒ **200..350 TGPESOS**. `WS.job=null; addT(rw)` (se cobra YA); si `ty=='d'` y no estaba, `rec.push(k)`. `WS.pend.push({ty,k,who:[nombres],rw}); savew(); sfx('party')`. El resultado se muestra después con `wsShow` (cola).

### 4.6 `recruitW(dt)` (1059–1061) — global, una vez por frame
Si `WS.paused` o `fish.length<2` → nada. Temporizador `WS.rt` (se resetea a 6 s). Cada 6 s: si el trabajador actual existe, tiene job 'inv' y `mn>11` → no hace nada. `free(f)`: `!gm && !(sl>0) && !job && !pd && !cn && ct!='eat' && mn>=30`. Si algún pez ya va hacia la sala 0 inst 1 (`dest===0 && dri===1`) y está libre → no hace nada; si algún pez libre ya está en rm 0 → nada. Si no: busca un pez `rm!=0 && free && dest==null && trip==null` (ordena primero los de `mn>=60`, luego azar) y lo manda: `c.dest=0; c.dri=1`.
Relacionado (fuera de mi tramo): `needs2` (línea 451): si el trabajador tiene alguna necesidad <11, pide reemplazo (`WS.sh=0; WS.rc=25`). Línea 394 (otra parte): peces dicen "Voy a ver el taller"/"Inventemos algo!" y se hacen `job='inv'`.

### 4.7 Dibujo y menú
- `wsDraw()` (1062): mesa de madera + herramientas, barra de progreso 62x9 (relleno `#ffd35a`, gris `#8a8fa3` si pausa) y rótulo "TALLER" (fuente 6px Press Start 2P). Se dibuja en sala tipo 0 (línea 74: `deco();bedDraw();wsDraw();toysDraw()`).
- Menú `#mk` (`wsOpen`, intervalo 400 ms `wsUpd`): `#zt` estado ("Produccion en pausa" / "Buscando una receta nueva..." / "Fabricando: {nombre}" / "Esperando trabajo..."), barra `#zbf` y `#zpc` ("{p}%  ({round((1-p)*180)}s a eficiencia normal)"), `#zwk` ("Sin trabajador (pausa)" / "Trabajando: {nombre} (eficiencia x{1.00..2.00})" / "Sin trabajador por ahora"), `#zpw` ("Participaron en este trabajo: …" / "…nadie todavia"), `#zrc` ("Recetas descubiertas: n/15"), botón `#zpz` PAUSAR/CONTINUAR, `#zcl` cierra.
- `#zpz`: alterna `WS.paused`; al pausar libera al trabajador; al reanudar `WS.sh=0` (busca trabajador ya). `savew()`.

### 4.8 `wsShow()` (1071–1077) — resultado
Se dispara desde el intervalo de 300 ms (línea 1249) cuando `WS.pend.length && !WS.shown && !anyMenu && !OV` (no hay menú ni partida abierta). Toma `WS.pend[0]`:
- Descubrimiento (`ty=='d'`): título "Descubrimiento!" + estrella + sprite escala 6; "Descubrieron la receta de {nombre}." / "Participaron: {nombres|nadie}" / "Recompensa: +{rw} TGPESOS"; botón ACEPTAR (`pend.shift()`, `shown=false`, `savew`).
- Fabricación: "Creacion lista!" "Fabricaron: {nombre}." + mismos datos; botones `GUARDAR` (`newToy(k,true)` → entra oculto en la caja) o `VENDER 200$` (confirmación; `addT(200)` extra) — con `CANCELAR` vuelve al diálogo base.
- La recompensa `rw` ya se cobró en `wsFinish`; la cola `pend` persiste (se muestra tras recargar).

### 4.9 Otras funciones del taller
- `tcFix()` (1078): para cada pez y cada juguete creado (`o.cr`) sin contador (`f.tc[o.k]==null`) → `f.tc[o.k]=rand*3` (segundos de afinidad iniciales). Se llama cada 300 ms si existen juguetes creados.
- `wsSay(f)` (1079): respuesta de pez cuando el usuario habla de taller/receta (llamada desde línea 199): arma lista y elige una al azar — si `f.job=='inv'`: "Estoy inventando ahora mismo!", "Estoy en el taller, no me distraigas"; si no: "El taller esta en el acuario, a la derecha", "Alli inventan cosas con basura del mar"; si `WS.rec.length`: "Ya descubrimos N recetas" sino "Todavia no descubrimos ninguna receta"; si `WS.job.ty=='f'`: "Estan fabricando: {nombre}"; si `f.rt>600`: "Leer me hace mas rapido inventando".

---------------------------------------------------------------------------
## 5. Resultado común de minijuegos: `endN(g,w,k,a,b)` (línea 1084)
Usado por PONG (`'pg','xp','xw'`) y ANGUILA (`'an','yp','yw'`).
- `g.ph='end'; g.w = w<0 ? -1 : w+1` (⚠ ganador guardado como 1 = jugador 0, 2 = jugador 1, -1 = empate); `g.e=2.8` (segundos de pantalla final).
- Si `g.hum` (partida del usuario vs pez): `me[k]=[jugadas, ganadas]` → `m[0]++` siempre, `m[1]++` si `w==0` (el humano es siempre `p[0]`); `save()`.
- Para cada jugador-pez `f=g.p[i]`: `f[a]++` (jugadas), si ganó `f[b]++`; `f.fu=min(100,f.fu+25)`; frase `g.msg[i]=pk2(PH.draw|PH.win|PH.lose)` según empate/gana/pierde.
- Si hay pez ganador: 3 corazones `hearts.push({x:f.x+(k-1)*14, y:f.y-f.h/2-8, t:1.8, s:1, r:f.rm, ri:f.ri})` + `sfx('party')`.
- No hay premio en TGPESOS. El puntaje de ranking es `xp/xw` (pong) y `yp/yw` (anguila); la función de ranking `rank()` (línea 273) ordena por ganadas desc, luego jugadas asc.
- Nombres: `GNM.pg='Pong'`, `GNM.an='Anguila'` (línea 1082). Frases `PH.pg=['Toma esa!','Buen rebote!','Aqui voy!','No pasas']`, `PH.an=['Sssslurp!','Me estiro!','Ni me toques!','Que hambre tengo']` (línea 1083). `PH.win/lose/draw` están en línea 239 (win: 'Gane! Glub!','Soy un genio'; lose: 'Revancha!','Me distraje...'; draw: 'Empate, que aburrido').
- Integración (otras partes): `pgNew(a,b,0,3)` / `anNew(a,b,0,3)` para peces vs peces en máquinas arcade (línea 436); `pgNew(null,f,1,3)` / `anNew(null,f,1,3)` para usuario vs pez (línea 441); el bucle de partida (línea 251) llama `stepP`/`stepA` cuando `g.ph=='play'`; revancha llama `pgReset/anReset` (líneas 254/653); `drawP/drawA` en `dg2` (línea 268). En `dg2` el canvas `#gc` mide 330 de alto para `pr,bn,bj,pg` y 216 para los demás.

---------------------------------------------------------------------------
## 6. PONG (líneas 1085–1102)
Comentario del código: "PONG: 7 puntos, la bola acelera cada 4 rebotes en barritas" (⚠ el código real acelera cada 2 golpes, ver Dudas).

### 6.1 Estado `g` (de `pgNew(a,b,hum,loc)`, 1088)
`{k:'pg', p:[a,b], hum, loc, bd:E('c4'), turn:1, t:1, w:0, ph: hum?'play':'go', to:14, sy:3, e:0, msg:['', hum?'Listo para jugar!':''], mx:0,my:0}` + `pgReset(g)`. `p[0]` = jugador de abajo (ROJO, el humano cuando `a===null`, dibujado "Tu"), `p[1]` = jugador de arriba (AMARILLO, pez). Nombre en pantalla `nn(i)=p[i]?p[i].name:'Tu'` (se corta a 12).
`pgReset` (1087): `sc=[0,0]; pw=[126,126]` (x de paletas); `er=[0,0]; fl=[0,0]; mv=0; tot=0;` `pgServe(g, ±1 al azar)` y `t0=1.4` (cuenta inicial "LISTOS..." 1.4 s).

### 6.2 Campo y geometría (drawP 252 x 330 px)
- Bola 6x6 (radio 3), pos inicial `(126,165)`. Rebota en paredes `x<3`→`x=3, vx=+|vx|`; `x>249`→`x=249, vx=-|vx|`.
- Paletas de ancho dibujado 44 (±22). Paleta de abajo en y=312..318 (jugador 0), la de arriba en y=12..18 (jugador 1). Rango de `pw`: **22..230**.
- Detección de golpe: abajo: `vy>0 && b.y+3>=312 && b.y<=322 && |b.x-pw[0]|<=25` → `pgHit(g,0)`; arriba: `vy<0 && b.y-3<=18 && b.y>=8 && |b.x-pw[1]|<=25` → `pgHit(g,1)`. Si no: `b.y>336` → punto para jugador 1; `b.y<-6` → punto para jugador 0.
- Paso de física: `stepP` subdivide si `dt>.02` en `ceil(dt/.02)` pasos mientras `ph=='play'`.

### 6.3 Saque — `pgServe(g,dir)` (1086)
`b={x:126,y:165, vx:(rand-.5)*70 (±35), vy:dir*121}`; `hits=0; t0=.9` (pausa tras cada punto; 1.4 en el primer saque por `pgReset`); `er=[(rand-.5)*14, (rand-.5)*14]` (error inicial ±7 para cada IA). `pgPoint(g,w)`: `sc[w]++`; si el ganador es pez, 50% dice frase `PH.win`; si `sc[w]>=7` → `endN(g,w,'pg','xp','xw')` (**a 7 puntos**); si no `pgServe(g, w?1:-1)` ⇒ el saque va hacia el que perdió el punto (w==1 → dir +1 hacia abajo/p0; w==0 → dir −1 hacia arriba/p1).

### 6.4 Golpe — `pgHit(g,i)` (1090)
`hits++; tot++` (`hits` se resetea cada saque, `tot` = golpes totales del partido, usado por el espectador línea 700). Velocidad `sp=min(340, 121+22*floor(hits/2))` (⇒ +22 px/s cada 2 golpes; tope 340 alcanzado con hits≥20; el HUD muestra "VEL "+(1+floor(hits/2))). Ángulo según dónde pega: `off=clamp((b.x-pw[i])/24,-1,1)`, `an=off*.85` rad; `vx=sp*sin(an)`, `vy=(i?1:-1)*sp*cos(an)` (la bola de la paleta 0 sube; la de 1 baja); reubica `b.y = i?22:308`; `fl[i]=.15` (destello blanco de la paleta). Luego, para el OPONENTE `j=1-i` si es pez: `sk=min(1,(rt||0)/1200)`; `er[j]=(rand-.5)*2*(6+(1-sk)*16)` (error ±(6..22) según experiencia de lectura `rt`: más lectura = menos error); con probabilidad `0.3 + hits*0.025` el error pasa a ser un fallo grande `±(33+rand*10)` (≥33 > 25 de tolerancia ⇒ falla seguro). Y si `g.p[i]` (el que golpeó) es pez, 20% dice `PH.pg`.

### 6.5 Paletas
- Humano (`g.p[i]==null`): `pw[i] += g.mv*170*dt` (`g.mv` = −1/0/+1 desde botones `#pgl`/`#pgr`; 170 px/s).
- Pez (IA): `sk=min(1,rt/1200)`; `to` = la bola se acerca a él (`i==0? vy>0 : vy<0`); `py = i?18:312`; ruido `nz = 5*sin(wt*4.3+i*2.1)*min(1,|b.y-py|/160)`; objetivo `tx = to ? pgPred(b,py)+er[i]+nz : 126+30*sin(wt*1.7+i*3.3)` (en reposo se mece alrededor del centro); velocidad máx `vm = 130+60*sk` px/s; `vt = clamp((tx-pw)*(to?9:3), ±vm)`; suavizado `pv += (vt-pv)*min(1, dt*(to?22:9))`; `pw += pv*dt`; clamp 22..230.
- `pgPred(b,py)` (1089): predice x al llegar a y=`py` con rebotes en paredes (`L=3, w=246`, plegado con periodo `2w`) y devuelve `v+3`.
- `g.wt` (tiempo para ondas) solo se incrementa dentro de la rama `if(!i)` de un pez en la posición 0.

### 6.6 Controles táctiles (línea 1237)
`#pgl`/`#pgr` `onpointerdown`: si `OV.k=='pg' && OV.hum` → `OV.mv=±1` y `setPointerCapture`; al soltar/cancelar/perder captura → `OV.mv=0` (solo si sigue siendo ese valor). (Línea 1236 primero anula los handlers viejos.)

### 6.7 Dibujo `drawP`
Fondo `#0b0f2e`, línea de red punteada `#2a3a8a`, nombres (amarillo arriba y=42, rojo abajo y=300), marcadores grandes (16px) a la derecha: amarillo y=150, rojo y=194; "VEL n" centro; bola con estela; texto "LISTOS..." (si `t0>0 && ph=='play'`) y "EMPATE"/"FIN" (si `ph=='end'`; `g.w<0` es empate pero en pong el empate no ocurre).

---------------------------------------------------------------------------
## 7. ANGUILA (snake 1 vs 1) (líneas 1103–1129)
- Grilla `AGX=21 × AGY=18`, celdas de 12 px (canvas 252x216). `ADR=[[1,0],[-1,0],[0,-1],[0,1]]`.
- `anNew(a,b,hum,loc)` (1107) como pong: `p:[a,b]`, `msg:['', hum?'Listo para nadar!':'']`, `ph: hum?'play':'go'`, `to:14, sy:3`.
- `anReset(g)` (1106): serpiente 0 (ROJA, humano/izquierda): `[(3,6),(2,6),(1,6)]` mirando derecha `[1,0]`; serpiente 1 (AMARILLA): `[(17,11),(18,11),(19,11)]` mirando izquierda `[-1,0]`; `fd=[]` + 2 comidas (`anFood` ×2); `stt=.2` (primer temporizador de paso), `t0=1.4` (cuenta inicial), `sp=.24` (**segundos por paso, constante: no acelera**), `eat=0` (comidas totales, usado por espectadores), `dead=[0,0]`.
- `anFood(g)`: hasta 200 intentos de celda aleatoria libre (no en serpientes ni comida existente). Siempre hay 2 comidas (se repone al comer).
- `anSet(g,i,d)` (1113): fija `nd[i]=d` salvo que sea reversa exacta de la dirección actual. Controles: botones `#anu(0,-1) #and(0,1) #anl(-1,0) #anr(1,0)` → `anSet(OV,0,d)` si `OV.k=='an' && OV.hum && OV.ph=='play'` (línea 1238). El humano es siempre la serpiente 0.
- `stepA(g,dt)` (1114): descuenta `t0`; luego `stt-=dt`, cuando `stt<=0` → `stt+=sp` y da un PASO: (1) cada jugador-pez recalcula `nd[i]=anAI(g,i)`; (2) nuevas cabezas (la reversa se ignora); (3) `ate[i]` = índice de comida en la nueva cabeza; (4) ocupación `o` = todos los segmentos de ambas serpientes, quitando la cola de la que no come (puede entrar donde la cola se libera); (5) muere quien sale de la grilla o entra en `o`; si ambas cabezas caen en la misma celda mueren las dos; (6) si alguien muere: las vivas avanzan un paso, `g.dead=[0/1,0/1]`, `endN(g, ambos?-1: dead[0]?1:0, 'an','yp','yw')`; (7) si no: cada una avanza; si come: se quita la comida, `g.eat++`, `anFood(g)`, crece (no se quita cola), 35% frase `PH.an` (si es pez); si no come se quita la cola. No hay límite de largo ni tiempo; gana el que sobrevive. Empate si mueren las dos a la vez.
- `anOcc(g)` (1108): set "x,y" de todos los segmentos excepto el último de cada serpiente.
- `anArea(o,n,lim)` (1109): flood-fill BFS desde `n` contando hasta `lim` celdas libres.
- `anAI(g,i)` (1110–1112), IA de pez: `h` cabeza, `c` dir actual, opciones = seguir recto / girar izq / girar der (no revierte); `sk=min(1,rt/1200)`; `len` largo propio; `e` cabeza enemiga. Por opción válida (dentro de grilla y no ocupada): `ar=anArea(o,n,70)`; puntaje `s = min(ar,45)*2`; `if(ar<len+3) s-=200`; `s -= md*(1.4+sk*1.6)` con `md` = distancia Manhattan mínima a una comida (más lectura = más agresivo hacia la comida); `s-=40` si la celda queda a distancia ≤1 de la cabeza enemiga; `+1.5` si es seguir recto; `+rand*3`. Elige el mayor. Con 3% de probabilidad (si hay opciones seguras) elige una opción segura al azar (error humano). Si no hay opciones devuelve la dirección actual (muere).
- `drawA(g,k)` (1120): fondo `#0a1a3a` con damero `#0c2048`; comida celeste `#3df5c8` con 4 puntitos y centro blanco; serpientes rojas (`#ff4d4d/#d93030/#ff8f8f`) y amarillas (`#ffe14d/#e0bd10/#fff3a0`) con cabeza con ojos y "lengua"; si murió parpadea gris y boca roja; HUD "{nombre(8)} {largo}" arriba izq (rojo) y der (amarillo); "LISTOS..." / "EMPATE"/"FIN" (en anguila `g.w<0` = empate).

---------------------------------------------------------------------------
## 8. CINE (líneas 1130–1230)

### 8.1 Películas — `FMS` (1131), 5 películas
| id | título | género |
|---|---|---|
| acc | OPERACION ABISMO | accion |
| rom | AMOR DE MAREA | romance |
| pol | CASO CORAL NEGRO | policial |
| com | GLUB EN APUROS | comedia |
| ter | LA NOCHE DEL ABISMO | terror |
Opinión de cada pez: `f.op['m'+id]` ∈ {−1,0,+1} (`macc,mrom,mpol,mcom,mter`); además `op.cine` (general).

### 8.2 Estado y reloj — `FM` (1140) y `cinFilm` (1143)
`FM={i: pelicula al azar 0..4, t: rand*220 (segundos ya transcurridos al arrancar), n:0 (contador de proyección), cast:null, bt:null}`.
- Duración de cada película: **240 s**. `cinFilm(dt)` (global, se llama una vez por frame desde `worlds`, siga o no alguien en el cine): inicializa si falta `cast`, `FM.t+=dt`; al llegar a 240 elige OTRA película al azar (≠ actual) y `fmStart(i,0)`.
- `fmStart(i,t)` (1142): `FM.i=i; FM.t=t; FM.n++` (n distingue proyecciones: los peces detectan el cambio con `mfn`); `cast` = 4 actores = 4 peces aleatorios nuevos (`rndFish()` → sprite `spr(s)` y tamaño `sz`); `bt = fmGen(i)`.
- `fmGen(i)` (1141): 16 "planos" (beats) de 15 s (`bi=min(15, floor(t/15))`). Fase `ph`: beats 0–2 → fase 0 (0–45 s), 3–9 → fase 1 (45–150 s), 10–13 → fase 2 (150–210 s), 14–15 → fase 3 (210–240 s). Cada beat: `{bg: fondo al azar de FBG[id], sh: plano de cámara al azar de FSH[id][ph], pose: al azar de FPS[id][ph], ph, a: (50%) [0,1] o [2,3] (cuáles 2 actores actúan), tx: subtítulo al azar de FTX[id][ph], r: rand*10 (semilla)}`.

### 8.3 Datos por género (textos exactos)
- Fondos `FBG`: acc `city,road,lava`; rom `beach,garden,night`; pol `alley,blinds,rain`; com `party,kitchen,stage`; ter `house,forest,cellar`.
- Poses `FPS[id][fase]`: acc `[run] [run,jump,fight,run] [fight,run,jump] [jump]`; rom `[walk] [walk,face,dance] [face,dance] [face]`; pol `[sneak] [sneak,point,freeze] [point,freeze,sneak] [point]`; com `[bounce] [slip,bounce,slip] [slip,bounce] [bounce]`; ter `[shiver] [shiver,flee,ghost] [flee,ghost,flee] [shiver]`.
- Planos `FSH[id][fase]`: acc `[wide,pan] [pan,dutch,zin,wide] [dutch,zin,close,pan] [zout,close]`; rom `[wide,zin] [med,zin,close] [close,zin,med] [zout,wide]`; pol `[wide,pan] [dutch,close,pan,wide] [dutch,close,zin] [zout,wide]`; com `[wide,med] [wide,med,zin] [zin,med,wide] [wide,zout]`; ter `[wide,zin] [zin,dutch,close] [dutch,close,zin] [zout,wide]`.
- Subtítulos `FTX[id][fase]` (4 fases por género):
  - acc: F0 "Una nueva mision...","El abismo nos espera","Todo empieza al amanecer"; F1 "Corre, corre!","Nos persiguen!","Hay que saltar!","No hay tiempo"; F2 "AHORA!","Detenganlo!","Aguanta!","Es la ultima chance","Cuenta regresiva..."; F3 "Lo logramos...","El mar esta a salvo".
  - rom: F0 "El mar susurraba su nombre","Una tarde cualquiera..."; F1 "Sus miradas se cruzaron","Que hermosa tarde","Contigo el agua es tibia","Bailamos?"; F2 "No puedo vivir sin ti","Quedate conmigo","Te esperare siempre"; F3 "Y vivieron felices","Para siempre, glub".
  - pol: F0 "La ciudad duerme... el crimen no","Llovia sobre el arrecife"; F1 "Alguien robo la perla negra","Tenemos una pista","Siguelo sin que te vea","Todos mienten"; F2 "Fuiste tu desde el principio","Las pruebas no mienten","Estas arrestado!"; F3 "Caso cerrado","Otro dia en el arrecife".
  - com: F0 "Hoy nada puede salir mal","Que gran dia!"; F1 "Ay, mi aleta!","Quien dejo esa banana?","Era mi pastel!","Yo no fui!","Glub?!"; F2 "Cuidado con...","NOOOO!","Esto es un desastre!","Perdon, perdon!"; F3 "Y asi termino todo","Todos rieron... menos yo".
  - ter: F0 "Esa casa estuvo vacia...","Nadie vuelve del abismo"; F1 "Escuchaste eso?","Algo nos observa","No te muevas","Las luces se apagaron"; F2 "CORRE!","Detras de ti!","No mires atras","Ya viene!"; F3 "Todo termino... creo","Se apago la ultima vela".

### 8.4 Pantalla — `cineScreen(sx,sy,sw,sh)` (1203)
- Lienzo virtual 160x90 (escala `K=sw/160`). `bi`, `b=FM.bt[bi]`, `u = t - bi*15` (segundos dentro del beat), `pr=u/15`.
- Cámara según `b.sh`: `pan` z=1.35, cx=50+60·pr, cy=48; `zin` z=1+.9·pr (centrado en actor 0, cy=y−6); `zout` z=1.9−.9·pr; `med` z=1.7; `close` z=2.8+.2·sin(pr·3), cy=y−8; `dutch` z=1.5 con rotación ±.12 rad alternando cada 5 s (`floor(pr*3)%2`); `wide` (por defecto) z=1, centro (80,45). cx/cy se limitan para no salir del cuadro.
- Temblor (shake 1.4) solo si `acc` y (`ph>=1` y pose `fight` o fase 2).
- Transición de entrada los primeros 0,7 s de cada beat: `pol` iris circular, `com` cortina horizontal, `acc` flash blanco (alfa `1-u/.25`), `rom` y `ter` fundido desde negro (ter + 50% línea blanca glitch).
- Barras negras de cine arriba/abajo de 7 px; subtítulo `btxt(b.tx, 80, 80, blanco, 5)` visible si `5<t<235` y `1<u<13.5`.
- Títulos: `t<3` negro total; 3–5 s fundido; `t>235` fundido a negro (3 s). `t<4.5`: título de película (80,42) dorado `#ffd35a` tamaño 8, género en mayúsculas (80,56) blanco 5, "UNA PELICULA TGP" (80,70) `#9fc3ff` 4; `t>237`: "FIN" (80,48) tamaño 12.
- `bgDraw(k,u,t)` (1161): 15 fondos pixel-art: city, road, lava, beach, garden, night, alley, blinds, rain, party, kitchen, stage, house, forest, cellar.
- `posOf(b,u,i)` (1179): posición/rotación/dirección de cada actor según pose: `run, fight, jump, walk, face, dance, sneak, point, freeze, slip, bounce, flee, ghost` (+ default `shiver`). `flee`/`ghost` usan alfa .45/.5 para el actor 1 (fantasma); en `ghost` se dibujan ojos amarillos.
- `actDraw(i,p,id,b,hat,sec)` (1194): sombra elíptica, sprite del actor `FM.cast[a]` a escala `.34*sz` (pixelado), sombrero: `pol`→ 1 (fedora negro) y `acc`→ 2 (cinta roja), solo al actor 0 (`i?0:hat`).
- `fxDraw(id,b,u,t)` (1197–1202): efectos por género: acc líneas de velocidad + explosiones "BOOM!/POW!/CRASH!"; rom tinte rosa, corazones flotantes, brillos; pol tinte azul, lluvia, foco circular oscuro en `point/freeze`, relámpago blanco periódico; com confeti, textos "BOING!/SPLAT!/PLAF!" en `slip`; ter oscurecido, parpadeos, niebla, ojos amarillos, líneas de estática.

### 8.5 Sala (dibujo) — `cineDraw()` (1224)
Pantalla ancho 80% de W (16:9) centrada, `sy=WM+26`; marco `#7a1226`; haz de luz translúcido; 30 butacas `cnSeat(i)` = `(W*.12 + (i%10)*(W*.76/9), H*(.5 + floor(i/10)*.12))` (3 filas × 10); rótulo "{TITULO} ({genero})" debajo (dorado); puesto de snacks `cvDraw()` (`cvPos=[8, H-SAND-82]`, punto de atención `cvXY = [x+62, H-SAND-14]`); cartel verde "EXIT" abajo a la derecha. Paleta de sala `CIB` (1223): `w:['#2a0f16','#260e14','#220c12','#1e0a10','#1a080e','#16060b'], s:'#4a0f1e', t:'#6b1226'` (se usa en `phC` línea 355 para fondos/fotos).

### 8.6 Comportamiento de los peces en el cine
Estado por pez: `f.ma` ∈ `null | 'cs'` (yendo a snacks) `| 'mw'` (caminando a butaca) `| 'mv'` (viendo), `f.cs3` (butaca 0–29), `f.sn` (segundos de snack activo), `f.mfn` (nº de proyección `FM.n` en que empezó a ver), `f.mt` (tiempo restante en la sala).
- Al entrar a la sala 6 (línea 59): `f.mt = 200 + rand*220` s (≈3,3–7 min); `mallTick` (línea 387) lo descuenta en salas 3,4,5,6. `learnTick`: al estar en rm 6 aprende `cine` (KRM[6]); al estar viendo (`mv`) aprende `m{id}` de la película actual.
- `cinPick(f)` (1148) — se invoca cuando el pez está en rm 6 sin `dest`, `job`, `gm`, `ma` y despierto:
  1. `mt<=0` → se va: `dest = (U3 && rand<.35) ? 3 : 0` (Arcade si está desbloqueado, si no Acuario).
  2. `lk = f.op['m'+id]`. Si `hu<70 && !(sn>0) && rand<.45` → `ma='cs'` (ir al puesto de snacks).
  3. Si `lk<0 && rand<.85` (no le gusta): con 30% dice "No me gusta el {genero}" (3 s) y vaga (`tx∈[30,W-30]`, `ty=H*(.3..0.7)`, `t=3..7` s).
  4. `cnFree(f)` = butacas 0–29 no usadas por otro pez de la misma sala/instancia en `mw/mv`; si ninguna → vaga; si hay → `cs3` al azar y `ma='mw'`.
- `cinTick(dt)` (1151–1157), por sala tipo 6: por pez en rm 6: `sn>0` → `sn-=dt; hu=min(100,hu+dt*1.5)`; cancela `ma` si duerme/juega/trabaja/viaja/tiene destino; si `mt<=0` y está `mw/mv` → sale (`ma=null,t=0`).
  - `cs`: al llegar a <26 px de `cvXY` → `sn=45` s, `hu+8`, dice una de ["Compre pochoclos!","Una gaseosa y a ver la peli","Snack listo!"] (3 s), `sfx('add')`, y si hay butaca libre y `mt>0` → `mw`.
  - `mw`: al llegar a <10 px de la butaca → `mv`, `mfn=FM.n`.
  - `mv`: `fu=min(100, fu+dt*1.6)` (diversión). Cuando cambia la proyección (`mfn!=FM.n`): con opinión <0 y 80% → se levanta ("Esta peli no me gusta"/"Odio el {genero}"/"Me voy a dar una vuelta"); con opinión >0 dice "Mi genero favorito!" o "Empieza {TITULO}!".
  - Anti-duplicado: si dos peces comparten `cs3`, al segundo se le reasigna butaca o se anula.
- Charla del cine — `CND` (1233, 6 entradas) y `cinTalk()` (1234): llamada desde `misc` (línea 352) cada `alt = 6+rand*5` s: `c = peces con rm==6 sin say`; si <2 → nada; `a`,`b` al azar; `d = pkD(CND,a,b)`; `a.say={t:d[0].replace('{f}', título de la peli actual), l:4.5}`; respuesta de `b` tras 2,4 s (`rq.push({f:b, t:pk2(d[1]), d:2.4})`).

### 8.7 `opFix(f)` (1231) y opiniones
`if(!f.op)f.op=rop()`; luego asegura que existan las claves `['pg','an','cine','macc','mrom','mpol','mcom','mter','laboratorio','ciber']` con valor aleatorio `(rand*3|0)-1` (−1 no le gusta, 0 neutro, +1 le gusta). `rop()` (línea 287) las crea todas: `jazz,rock,tango,harina,vodka,dormir,leer,fiesta,huevos,c4,ttt,pelota,humano,hk,pr,bn,bj,pg,an,cine,macc,mrom,mpol,mcom,mter,laboratorio,ciber`. `opFix` se llama al crear cada pez (`mk`, línea 27) → peces de partidas viejas reciben opiniones nuevas sobre pong/anguila/cine/laboratorio/ciber.
Línea 1232: `STOPW` += `pong, paleta, raqueta, anguila, anguilas, serpiente, culebra, cine, peli, pelicula, peliculas, pochoclo, pochoclos, butaca, accion, romance, policial, comedia, terror, film`.

---------------------------------------------------------------------------
## 9. TABLAS DE DIÁLOGO (DL / AD / CD / CND / MD) y sistema de etiquetas de conocimiento

### 9.1 Formato
Cada entrada: `[ lineaInicial, [respuesta1, respuesta2, …], etiquetas? ]`.
- `{n}` en la línea inicial → nombre del compañero (b); en la respuesta → nombre del que habló (a) (solo en `dlg2`, línea 318). En CND `{f}` → título de la película en cartel.
- `etiquetas` (3er elemento): lista de claves de conocimiento que **ambos** peces deben "saber" (`knows`, línea 292). Si no está, `tagAll()` la genera automáticamente.
- Quien inicia habla `l:4.5` s; quien responde habla a los 2,4 s (`rq`, línea 35: `f.say={t,l:4.5}`).

### 9.2 `pkD(P,a,b)` (línea 298)
`L = P.filter(d => !d[2] || d[2].every(k => knows(a,k) && (!b || knows(b,k))))`; devuelve `pk2(L)`; si `L` queda vacío devuelve `['Glub glub...', ['Glub','Si, glub']]`.

### 9.3 `tagAll()` (línea 297, se ejecuta UNA vez en 1261)
Recorre `[DL,AD,CD,CND,MD]`; si la entrada ya tiene `d[2]` (aunque sea vacía) no la toca; si `d[0]` empieza con `Me gustaria|Algun dia|Dicen que` (rumores/deseos) → `d[2]=[]` (sin requisitos); si no, junta texto `d[0]+' '+respuestas` y agrega la etiqueta de cada regex de `KTG` que coincide.
`KTG` (línea 296 + dos `push` en línea 846): `hooked|critico|peleador|escudo`→`hk`; `4 en linea|cuatro en linea`→`c4`; `ta te ti`→`ttt`; `naval|flota|destructor|portaaviones|hundir`→`bn`; `blackjack|dealer|casino`→`bj`; `pong|goalkeeper`→`pg`; `anguila`→`an`; `pez-race|\brace\b|carrera`→`pr`; `pelota|harina|vodka|whisky|hueso|tronco` → su propia clave; `terror`→`mter`; `romance`→`mrom`; `accion`→`macc`; `comedia`→`mcom`; `policial|culpable|mayordomo`→`mpol`; `\bcine\b|pelicula|\bpeli\b|pochoclo`→`cine`; `biblioteca`→`biblioteca`; `cafeteria|cocinar|cocinen`→`cafeteria`; `centro comercial|sombrero`→`centro`; `taller|receta|invento|inventa`→`taller`; `fiesta`→`fiesta`; `huevo|bebe`→`huevos`; `\bjazz\b`→`jazz`; `\brock\b`→`rock`; `tango`→`tango`; `colchon`→`colchoneria`; (línea 846) `ciber|vidrio|\bpost\b|\bposte|\blikes?\b`→`ciber`; `laboratorio|escane|incubadora`→`laboratorio`.
`knows(f,k)` (línea 292): `f.kn[k]` ya aprendido (o `k=='humano'`); peces legacy (`kn.leg`) saben todo salvo que gating `pr→U5`, `bn→U6`, `bj→U7`, `cine y m*→U8`; jazz/rock/tango según `vol.hd`; juguetes/bebidas según `f.tc[k]>0`; juegos según contadores (`gp,tp,kp,rp,np,jp,xp,yp`>0); `leer`→`rt>0`; `dormir`→`sl>0`. `learnTick` (294) enseña por sala: `KRM={7:['laboratorio'],3:KAR,5:['bj','whisky'],6:['cine'],1:['biblioteca'],2:['centro'],4:['colchoneria'],-1:['cafeteria']}`, y `KRM[8]=['ciber']` (línea 847); también `dormir, leer, fiesta, huevos, taller` y `m{id}` mientras ven una peli.

### 9.4 Tablas y cantidad de entradas (contadas por script sobre el código)
- `DL` (diálogo general, línea 274 + pushes) **= 71 entradas**: 28 base + `.push` en líneas 375 (12, sombreros), 420 (3, arcade), 485 (4, Pez-Race), 506 (4, Batalla Naval), 560 (4, Blackjack), **1235 (5, pong/anguila/cine)**, **1260 (11, laboratorio/ciber)**.
- `AD` (arcade, línea 418): 11 + pushes en 486 (2) y 507 (2) = 15. `CD` (casino, línea 561): 4. `MD` (mall, línea 373): 10. `CND` (cine, línea 1233): 6.
- Quién usa cada tabla: `DL` ← `dlg2` (línea 310–318; 4ª rama: tras 10% "gracias al cocinero", 7% regalo, filosofía/cita si `rt>8`, 40% `opx` opinión, y rama `EL` si `el>.3 && r<.6`) y `cline` (338, 15% de las respuestas del chat con el usuario); `MD` ← `mallTalk` (388, 45%); `AD` ← `arcTalk` (438, 60% vs `opx`); `CD` ← `casTalk` (562, 60%); `CND` ← `cinTalk` (1234). `dlg()` de línea 281 (usa DL) es código muerto (ver §2.1).

### 9.5 Entradas que agrega MI tramo
**`DL.push` línea 1235 (5 entradas) con etiquetas auto-calculadas:**
1. "Jugamos al Pong?" → ["Te voy a ganar 7 a 0","Prefiero la anguila"] — tags `pg, an`.
2. "La anguila crece con cada burbuja" → ["Cuidado con tu propia cola","Yo siempre doy la vuelta justo"] — tag `an`.
3. "Hay cine en el acuario?" → ["Con pochoclos y todo","Quiero ver una pelicula"] — tag `cine`.
4. "Viste una peli de romance?" → ["Llore con el final","Prefiero la accion"] — tags `mrom, macc, cine`.
5. "Hoy quiero ver una de policiales" → ["Yo una de comedia","Mejor una de terror"] — tags `mter, mcom, mpol`.

**`DL.push` línea 1260 (11 entradas; laboratorio y ciber), etiquetas por `tagAll`:**
| # | línea inicial | respuestas | tag |
|---|---|---|---|
|1|"Viste el laboratorio? Dicen que crean peces nuevos"|"Si, da un poco de miedo","Quiero que me escaneen"|laboratorio|
|2|"Me escanearon ayer"|"Y que tal?","Se siente raro, glub"|laboratorio|
|3|"Salio un pez nuevo de la incubadora"|"Que ternura","Ojala sea simpatico"|laboratorio|
|4|"Para que sirve el escaner?"|"Para descubrir como somos","Para crear peces con nuestros rasgos"|laboratorio|
|5|"Mis likes no suben"|"Posta mas seguido","Dejame verlo"|ciber|
|6|"Deja de postear tanto"|"Es mi forma de expresarme","Jaja, tenes razon"|ciber|
|7|"Ese post me dio risa"|"Cual? Mostrame","El mio fue mejor"|ciber|
|8|"Cuantos likes tuviste hoy?"|"Muchos, glub","Pocos... pero buenos"|ciber|
|9|"Subi un post en MÁS ALLÁ DEL VIDRIO"|"Lo vi, glub","Dejame un like"|ciber|
|10|"Viste lo que publico {n} en el ciber?"|"Si, estuvo buenisimo","Todavia no lo vi"|ciber (usa `{n}`)|
|11|"Hoy estuve navegando en el ciber"|"Yo tambien, hay cada post...","Que se dice en la red?"|ciber|
- "MÁS ALLÁ DEL VIDRIO" ya lleva tildes (Á) en la entrada 9 (línea 1260) y en línea 217 (`pk(['MÁS AL…`). Es el nombre de la red social del ciber. El resto del juego escribe SIN tildes (convención del código).
- Etiquetas computadas con las regex reales (incluyendo los `KTG.push` de la línea 846): un diálogo de lab solo ocurre entre dos peces que ya pasaron por la sala 7 (o `leg`); uno de ciber entre dos que ya pasaron por la sala 8.
- Los pensamientos/respuestas sobre lab/ciber fuera de las tablas están en otras partes: línea 180–181 (L.push "Dicen que hay un laboratorio…", "Dicen que hay un ciber con una red social"), 217 (respuesta si el usuario menciona ciber/red social/vidrio/posteo/likes), 283 (temas de charla), 381 (mall/ciber), 862 (`cybEv`), 805/907 (`labTick/cybTick` se saltean con `WRM`).

**`CND` línea 1233 (cine, 6 entradas) — etiquetas finales:**
| línea inicial | respuestas | tags |
|---|---|---|
|"Que buena pelicula hoy"|"Shh, que no escucho","Los pochoclos estan ricos"|cine (auto)|
|"Me encanta el cine"|"Y la maquina de snacks!","Las butacas son comodas"|cine (auto)|
|"Quien sera el culpable?"|"Siempre es el mayordomo","No me spoilees"|mpol (explícito)|
|"Vengo por la comedia"|"Yo por la accion","Yo por el romance"|mcom (explícito)|
|"Dan {f} hoy"|"La vi cuatro veces","Esa no me gusta"|[] (ninguna)|
|"Esta de terror me da miedito"|"No mires atras","Agarrate de mi aleta"|mter (explícito)|
(Nota: `tagAll` se salta entradas con 3er elemento explícito.)

---------------------------------------------------------------------------
## 10. Secretitos (línea 1239–1241)
- `#sk` abre `#mq` (limpia `#qm` mensaje y `#qi` input); `#qv` cierra; `#qs` evalúa: `c = #qi.value.trim().toLowerCase()`.
- Código válido: **`aguantetgp`** → `addT(2000)` y diálogo "Codigo secreto!" con estrella y moneda 96px, líneas "Codigo valido." / "Premio: +2000 TGPESOS". Inválido: `#qm`="Codigo invalido"; vacío: "Escribe un codigo".
- ⚠ No hay marca de "ya canjeado": se puede repetir ilimitadamente (+2000 cada vez).

---------------------------------------------------------------------------
## 11. Persistencia y arranque (líneas 1242–1262)

### 11.1 Claves de localStorage del juego (las de mi tramo y las que toca)
| clave | contenido / dónde |
|---|---|
|`acuario8`|partida principal (`save()` línea 28: `savew()` primero, luego `{f:FAL().map(ser), c:cof.map(ser), nm, fm, bgi, dci, me, ph:PHT, ul:[U2,U3,U1,U4,U5,U6,…], lab, rms, rid, …}`)|
|**`acuario8w`**|**billetera + taller + juguetes creados** (esta parte)|
|`acuario8x`|extra de partida importada: posiciones de juguetes y latas (esta parte lo lee y borra)|
|`acuario8v`|volumen/opciones (`vol`, incl. `vol.hd` géneros musicales oídos) línea 121|
|`acuario8c`|colores recientes del creador (611/619)|
|`acuario8t`|tema de interfaz (645–648)|
|`acuario8n`|red social del ciber (`NET`: p, n, c) líneas 843–844|
Importar partida (790–792): copia al storage todas las claves que empiezan con `acuario8` del archivo; `d.extra` → `acuario8x`. `SAVEOFF` (línea 2) bloquea `save/savew/netSave` durante la carga.

### 11.2 `savew()` (línea 1243) — formato `acuario8w`
`{t: tgp, rec: WS.rec, job: WS.job, paused: WS.paused, pend: WS.pend, own: [{k, h:0|1} de cada juguete creado], oh: [claves k de juguetes NO creados, rm==0, ocultos]}`. (Posiciones de los juguetes creados NO se guardan; `WS.w`/`WS.sh` tampoco.)
Se llama desde `addT`, compras, taller, juguetes, `save()` y más.

### 11.3 Carga (línea 1244)
`tgp = d.t` (si es número); `WS.rec = d.rec.filter(k=>NT.includes(k))`; `WS.job={ty,k,p:+p||0, who:[]}` si `TG[d.job.k]`; `WS.paused=!!d.paused`; `WS.pend` filtrado por `TG[p.k]`; `own` → por cada `a` válido (`TG[a.k] && NT.includes(a.k)`) `newToy(a.k,!!a.h)` y `hid=!!a.h`; `oh` → marca oculto (guardando `sx,sy`) al primer juguete no creado de esa clave. Todo en `try/catch` silencioso.
Línea 1245 (`acuario8x`): si existe → se borra de storage y se aplican posiciones: juguetes (se emparejan por `k` y `!!cr`; `x=q.x*W, y=q.y*H, rm, ri`) y latas de comida `cans[i]`.
Línea 1246: `boxUpd(); hud(); coinDraw(#tgc)` (moneda de la HUD).

### 11.4 `MENUS` y `anyMenu()` (1247–1248) y bucle de 300 ms (1249)
`MENUS=['m','mv','mi','mr','mf','ml','mh','mx','mt','kd','gv','tv','qa','mp','mj','mk','mq','cf']` (ids de overlays: menús principales, juguetes `mj`, taller `mk`, secretitos `mq`, diálogos `cf`…). `anyMenu()`: algún elemento con `style.display` distinto de ''/'none' (para `cf` basta con que exista).
`setInterval(…,300)`: `o=anyMenu()`, `ro = MZ && TM=='reorg'` (modo reorganizar), `lg = #lgp.display=='block'`; oculta `#ti` si `o||ro` y `#tg` si `o||ro||lg`; si hay juguetes creados → `tcFix()`; `hud()`; si `WS.pend.length && !WS.shown && !o && !OV` → `wsShow()`. Todo en try/catch.

### 11.5 `warm()` — calentamiento al abrir (línea 1251–1258, "v28")
Objetivo: al abrir, simular unos minutos para que los peces ya estén repartidos en sus actividades/habitaciones.
- No hace nada si `fish.length<2` o hay menos de 2 salas colocadas (`RM.filter(r=>r.gx!=null).length<2`).
- Guarda copias: por pez `K=['hu','sq','fu','rt','wk','gp','gw','tp','tw','kp','kw','rp','rw','np','nw','jp','jw','xp','xw','yp','yw']` + `tc`, `ac`, `ag`, `kn`; además `AF`, `ML.length`, `ri`, `room`, `layEgg`, `sfx`, `tgp`, `WS` (copia JSON sin `w`), `WS.w`, `emt`.
- Silencia `layEgg` (no pone huevos) y `sfx`; `WRM=true` (labTick/cybTick/netTick y la interacción de pares de la línea 37 se saltean); corre **`up(.25)` 720 veces = 180 s (3 min) simulados**.
- Restaura: `layEgg`, `sfx`, `WS` (recupera `WS.w` si sigue siendo trabajador válido), `tgp`, `emt`; llama `savew()`; limpia `job=='inv'` de peces que no son el trabajador; restaura todos los K, `tc`, `ac`, `ag`, `kn` (así no suben stats, ni necesidades, ni conocimiento ni récords), `lrm=undefined`, `say=null`, `lsay=null`; `AF=AF0; ML.length=ml;` vacía `hearts, ptc, zz, rq`; `ri=ri0; room=rm0; ctxSet(ri0)`.
- Efecto neto: posiciones/salas/estados (`dest`, `ma`, `job`, etc.) cambian; estadísticas y dinero no.
- Todo en `try/catch` silencioso.

### 11.6 Restauración del laboratorio (línea 1259)
Si `LABD` (var global, línea 2/29: `LABD=d.lab||null` de la partida): `LABD.u` → para `sh,pt,sz,co` fusiona sin duplicar con `LAB[k]` (desbloqueos del creador; `LAB` base: `sh:[0,1,2], pt:[0,1,2,3], sz:[2,3], co:[]`, línea 798). `LABD.ins` (instancias de lab): por cada `o` cuya sala exista (`RI(o.id)`) y no sea la sala actual `CTX`: `b=BAG[o.id]||newBag()`; si `o.sc` y el pez existe → `f.job='scan'; f.jri=o.id; b.LBG.sc={f,t:o.sc.t}` (escaneo en curso); si `o.eg` → `b.LBG.eg={spec,name,t}` (huevo en incubadora). (La instancia actual se carga por otra vía.)

### 11.7 Cierre del script (líneas 1260–1262)
Línea 1260: `DL.push(...11 entradas lab/ciber...)`. Línea 1261: **`tagAll(); warm();`** (orden: primero etiquetas, luego calentamiento). Línea 1262 vacía. No hay IIFE ni `</script>` dentro de game.js: todo es ámbito global de script.

---------------------------------------------------------------------------
## 12. Dudas / rarezas (verificadas salvo indicación)
1. **BUG probable en Pong humano vs pez (SIMULADO):** `g.wt` solo se incrementa si `g.p[0]` es un pez (`if(!i)g.wt=(g.wt||0)+dt` dentro de `if(g.p[i])`). En partidas del usuario `p[0]=null`, así `g.wt` queda `undefined` ⇒ `nz` y `tx` son `NaN` ⇒ `pw[1]` pasa a `NaN` (la paleta del pez desaparece y nunca devuelve la bola). Simulé `pgNew(null,pez,1,3)`+`stepP` aislados: con la paleta humana quieta el humano igual ganó 7–2 (y con paleta perfecta 7–0). Pez vs pez funciona. Arreglo mínimo: inicializar `g.wt=0` en `pgReset` o contar `wt` fuera del `if`.
2. Comentario "acelera cada 4 rebotes" ≠ código: `sp=121+22*floor(hits/2)` (cada 2 golpes de paleta, tope 340).
3. `dlg` duplicada (línea 281 vs 1012): la última sombrea a la primera; la de 281 es código muerto.
4. Código secreto `aguantetgp` canjeable infinitas veces.
5. El taller está atado a la instancia id 1 (`jri=1`, `dri=1`) y `wsTick` corre una vez por cada sala tipo 0 colocada: con 2+ acuarios (no probado; `buyRooms` no vende tipo 0 pero `RP[0]` existe) los temporizadores del taller correrían más rápido y `wsTick` desasigna `WS.w` en el contexto de otra sala (`fish.includes(w)` falso) — posible reasignación cada cuadro. No verificado en ejecución.
6. `WS.rc` solo se usa para enfriar el pedido de reemplazo en `needs2`; `WS.shown` evita diálogos superpuestos.
7. Posiciones de juguetes creados no se guardan en `acuario8w` (solo `k` y oculto): al recargar reaparecen en posición aleatoria arriba (`newToy`), salvo import con `acuario8x`.
8. `endN`: `g.w = w+1` (1/2) mientras `w` interno es índice 0/1; el empate es −1. En pong no hay empate posible.
9. En `warm()` los contadores de juego `gp…yw` se restauran, pero `LBG`, `NET` etc. se protegen con `WRM`; si `warm` lanza excepción se traga silenciosamente y puede dejar `layEgg/sfx` sustituidos (restauración no está en `finally`; solo `WRM` lo está).
10. `cinFilm` corre aunque no haya cine colocado: `FM.cast` se genera con `rndFish()` en el primer frame y la película avanza siempre (240 s por película; al arrancar `FM.t=rand*220`).
11. En `cinPick`, si el pez ya no tiene butaca libre y no le gusta nada, vaga indefinidamente hasta `mt<=0`; con `lk>=0` y sala llena también vaga.
12. `tagAll` se corre antes que cualquier `DL.push` posterior; todos los `push` conocidos están antes de la línea 1261, así que todas las entradas se etiquetan. (Si en el futuro se agrega `DL.push` DESPUÉS de `tagAll()`, esas entradas quedarán sin etiquetas = las dirá cualquier pez.)

---------------------------------------------------------------------------
## 13. Funciones principales (nombre — qué hace) [línea aprox.]
- `dlg(v0)` [1012] — diálogo modal (título, estrella, imagen, líneas, botones); sombrea al `dlg()` de charla [281].
- `askBuy(nm,doBuy,after,price)` [1019] — confirmación de compra, descuenta TGPESOS, muestra "Felicidades!".
- `buyFish()` [1021] — menú de compra de peces (4 plantillas 500$ + 6 aleatorios 800$).
- `buyRooms(msg)` [1032] — menú de compra de habitaciones (precios `RP`).
- `toyMenu()` [1040] — lista/guardar/liberar/vender juguetes (vender solo creados, 200$).
- `wsPick()` [1050] — decide descubrir (40%) o fabricar receta.
- `staffW()` [1051] — elige trabajador del taller.
- `wsTick(dt)` [1053] — avanza el trabajo del taller (180 s ×ef).
- `wsFinish()` [1058] — paga 200–350, registra receta, encola resultado.
- `recruitW(dt)` [1059] — cada 6 s trae un pez libre al acuario 1 para trabajar.
- `wsDraw()` [1062] — dibuja el banco "TALLER" y su barra.
- `wsUpd()/wsOpen()/wsClose()` [1066–1069] — menú del taller.
- `wsShow()` [1071] — diálogo "Descubrimiento!"/"Creacion lista!".
- `tcFix()` [1078] — inicializa afinidad (`tc`) a juguetes creados.
- `wsSay(f)` [1079] — frases del pez sobre el taller.
- `endN(g,w,k,a,b)` [1084] — cierre común de pong/anguila: contadores, hearts, frases, `me[k]`.
- `pgServe/pgReset/pgNew/pgPred/pgHit/pgPoint/stepP/drawP` [1086–1102] — Pong completo.
- `anFood/anReset/anNew/anOcc/anArea/anAI/anSet/stepA/drawA` [1105–1129] — Anguila completa.
- `fmGen(i)/fmStart(i,t)/cinFilm(dt)` [1141–1143] — generación y reloj de las películas.
- `cnSeat(i)/cvPos()/cvXY()/cnFree(f)` [1144–1147] — butacas, puesto de snacks, butacas libres.
- `cinPick(f)` [1148] — decide qué hace un pez en el cine.
- `cinTick(dt)` [1151] — snacks, caminar a butaca, ver película, reaccionar al cambio de película.
- `cvDraw()` [1158] — dibuja el puesto de pochoclos.
- `btxt(s,px,py,col,sz)` [1160] — texto con contorno para pantalla.
- `bgDraw(k,u,t)` [1161] — 15 fondos de película.
- `posOf(b,u,i)` [1179] — pose/posición de actor.
- `actDraw(...)` [1194] — dibuja actor (sprite de pez) con sombrero opcional.
- `fxDraw(id,b,u,t)` [1197] — efectos de género.
- `cineScreen(sx,sy,sw,sh)` [1203] — renderiza la película (cámara, transiciones, títulos).
- `cineDraw()` [1224] — dibuja sala de cine (pantalla, butacas, snacks, EXIT).
- `opFix(f)` [1231] — completa opiniones faltantes (`pg, an, cine, m*, laboratorio, ciber`).
- `cinTalk()` [1234] — charla entre peces en el cine (tabla `CND`).
- `savew()` [1243] — guarda `acuario8w`.
- `anyMenu()` [1248] — ¿hay algún menú/diálogo abierto?
- `warm()` [1251] — simula 180 s al abrir y restaura stats/dinero.
- Cierre [1261] — `tagAll(); warm();`.
- Referencias cruzadas (definidas fuera de mi tramo): `tagAll`/`KTG`/`pkD` [296–298], `knows`/`learnTick` [292–294], `rop` [287], `dlg2` [310], `misc` [352], `tick` [255], `worlds` [969], `ctxSet` [954], `newBag` [952], `mkEl` [938], `rndFish/rndName/buyOne` [942–945], `save` [28], `sfx` [127], `up` [32], `needs2` [451], `labTick` [805], `cybTick` [907], `RFn/RP` [714/981].
