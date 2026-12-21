# TGPECES · dudas, rarezas y posibles bugs detectados (consolidado)

Extraído de las 6 partes de la referencia técnica. Lo documentado es lo que hace el juego **hoy** (v42), aunque sea raro. Nada de esto se modificó (regla del dueño: no hacer cambios no pedidos). Cada punto fue verificado leyendo el código por quien lo anotó; los marcados "no probado" no se ejecutaron. Antes de arreglar algo, confirmar con el dueño.

**Los más importantes (prioridad sugerida):**
- **Chat sobre laboratorio/ciber:** en `rp` (≈ L190) se busca con `s.includes(q[2])`, pero los patrones de `TPN` para laboratorio y ciber llevan `|` (`laborat|escaner|incubadora`, `ciber|red social|vidrio`), así que la opinión del pez sobre esos temas **nunca se dispara** por chat (sí funcionan las frases fijas de `has(...)`). Bug introducido en v42.
- **Pong humano vs pez:** `g.wt` no se inicializa cuando `p[0]` es null, la paleta del pez queda en NaN y no devuelve la bola (comprobado con stubs en Node: el humano ganó 7–2 con la paleta quieta). Pez contra pez funciona.
- **Título del desafío de PONG/ANGUILA:** `GNM` no tiene `pg` ni `an` → el título sería "undefined".
- `worlds(dt)` no tiene `try/catch`: un error en cualquier `tick` congela el bucle.
- El código secreto `aguantetgp` da +2000 tgpesos sin límite de canjes (ya está en el HTML público).


---
## Fuente: R1-nucleo-peces-ui-creador-ia-pensamientos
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

---
## Fuente: R2-chat-mesa-huevos-necesidades-cafeteria-centro-biblioteca-dialogos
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

---
## Fuente: R3-minijuegos-arcade-casino-dormir-arboles-creador-botones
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

---
## Fuente: R4-habitaciones-mapa-reorganizar-sonidos-partida-completa-laboratorio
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

---
## Fuente: R5-ciber-red-social-compras-tgpesos-taller-mundos-por-habitacion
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

---
## Fuente: R6-dialogos-juguetes-taller-pong-anguila-cine-guardado-warm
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
