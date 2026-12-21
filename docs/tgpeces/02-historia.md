# TGPECES · historia del desarrollo

El juego se fue armando por "tandas" de pedidos del dueño, siempre sobre el mismo HTML. Este resumen sirve para entender **por qué** existe cada cosa. Los números `vNN` son las versiones internas de trabajo (cada una se actualizó en el artefacto; el número de versión del artefacto es otro, solo cuenta publicaciones).

## Tandas 1 a 8 (bases del juego)
- **Base:** acuario con peces, latita de comida movible (después segunda lata), botón "los peces siguen el dedo", creador de peces (plantillas o diseño propio: colores, formas, patrones), nombre por pez con etiqueta que lo sigue y botón para ocultar nombres. Estilo 8 bit. Nombre del juego: **TGPECES**.
- **Audio:** música 8 bit calmada tipo jazz/ascensor en menores; después géneros (jazz, rock, pop, tango, hip-hop lofi); efectos (comer, tocar, botones); volumen separado de música y efectos.
- **Fondos y colores:** varios fondos/diseños; selector de 8 colores base + últimos 8 personalizados + color nuevo; personalización de colores de la interfaz en Ajustes (tema).
- **Fiesta:** bola disco, luces, fondo oscuro, peces bailando; parejas bailan juntas.
- **Juguetes:** hueso, tronco, pelota, ziploc con harina (efecto "enharinado": más veloz, 10 s), botella de vodka (efecto "bebido": más lento y confuso, 10 s), movibles por el jugador, con gravedad, caja para guardarlos; juguete favorito; pases corto/medio/largo de pelota.
- **Cartas:** tocar un pez abre su carta (foto, nombre, pareja editable, mejores amigos, lo que piensa, necesidades, juego favorito, autor favorito, edad, de quién es hijo, estado); flechas para ciclar peces; mandar al **cofre**; lista de peces; fotos de los peces.
- **Chat:** barra para hablarle al acuario; algunos peces responden escalonados; registro de los últimos 15 mensajes.
- **Necesidades:** hambre, sueño, diversión (barras con íconos); dormir en la cama grande (hasta 8 peces); comida más llenadora y compartible.
- **Reproducción:** parejas ponen huevitos que caen al fondo y nacen (40 s) como mezcla de los padres; el jugador le pone nombre; apareamientos espaciados.
- **Minijuegos entre peces (y jugador):** 4 en línea, Ta Te Ti (con revancha, espectar, leaderboards de partidas jugadas/ganadas).
- **Guardado de peces:** descarga/carga de peces en archivo de texto eligiendo cuáles sumar.
- **Habitaciones:** biblioteca (leer divierte y vuelve elocuentes, citas de autores), cafetería (2 peces trabajan 1 h rotando: cocinero/mesero; fila, comida), centro comercial (sombreros), arcade, colchonería, casino (blackjack con crupier), cine; mapa, compuertas entre salas, reorganizar habitaciones; mundos independientes por habitación (`worlds`, `BAG`, `CTX`).
- **Taller, tgpesos, juguetes fabricados, secretitos:** moneda **tgpesos**, taller de recetas con un pez trabajador, objetos fabricados, "secretitos".
- **Otros juegos:** Hooked Up, Pez-Race (cálculo mental), Batalla Naval, Pong (7 puntos), Anguila (snake 1v1), Blackjack.

## Tramo reciente (versiones internas v28 a v42)
- **v28** Al abrir, se simula unos minutos (`warm`) para que los peces ya estén repartidos en sus actividades y salas.
- **v29** Pedido: abrir el juego no hace pasar el tiempo (no avanza taller/huevos/recompensas; sin notificación de "objeto terminado"). Se restauran WS/tgp/emt y se silencian sfx durante `warm`.
- **v30** El primer pez que se compra solo puede ser plantilla; los aleatorios se habilitan tras la primera compra. Por el chat se puede mandar a un pez con nombre al taller.
- **v31** Pong: la IA se mueve de forma natural al posicionarse (sin cambiar probabilidades de ganar). Casino: un solo crupier por mesa (guardia en `bjTick`).
- **v32** Apertura más rápida (`warm` 720 pasos × 0,25 s, sin el bucle O(n²) de afinidad, preconnect de fuentes), restaurando edad/AF/ag/ac.
- **v33** Guardar/cargar **partida completa** en `.txt` desde Ajustes (todas las claves `acuario8*` + posiciones de juguetes/latas). Caja registradora en "reorganizar habitaciones": arrastrar una habitación a la caja la vende por 1/3 de su precio (con confirmar/deshacer).
- **v34** Primer pez de pago (500$ de inicio). **Sistema de conocimiento**: los peces solo hablan de salas/juegos/juguetes/etc. una vez que los conocieron. `+PEZ` queda gris y desactivado (creación pasa al laboratorio). **Laboratorio** (8000$): escáner e incubadora; el creador solo ofrece lo desbloqueado por escaneos. Música procedural configurable en Ajustes (presets intactos).
- **v35–v37** Música: tempo (BPM) y densidad de melodía con slider + casilla; escala con nota base y variante (Menor/Mayor) en desplegables; botón PRESET al lado de cada variable; luz que parpadea con el tempo.
- **v38–v39** Ajustes: enlaces de texto a tgp.lat y tgponeleonda.neocities.org bajo el aviso de donación.
- **v40** Laboratorio: escaneo 2000$ y 2 min; incubadora 4000$ y 80 s.
- **v41** **Ciber** (6000$) con 10 PCs y la red social **MÁS ALLÁ DEL VIDRIO** (posts con imagen y texto según personalidad, likes, comentarios; el jugador puede navegar, dar like y comentar).
- **v42** Opiniones y diálogos nuevos de laboratorio y ciber (con el sistema de conocimiento); tilde en el nombre de la red.
- **Después de v42:** el juego se subió al repo del sitio (`public/juegos/tgpeces.html`) y a Neocities; se decidió pasar el desarrollo a Claude Code con este paquete de documentación.

## Pedidos pendientes / ideas (no implementados)
- **Amigos y "Visitar acuario"** (pedido grande del dueño, cancelado por ahora): botón de amigos (dos personitas abrazándose, arriba a la derecha) con agregar/eliminar/visitar; visitar el acuario de un amigo con un pez propio controlado por el jugador (chat, desafíos, espectar partidas, tienda, cafetería, cama, fiesta, biblioteca), scores de "jugador online", hijo entre pez visitante y pez soltero del acuario visitado, botón de puerta arriba a la izquierda para volver. Requiere cuentas del sitio (Supabase) y SQL nuevo; se acordó hacerlo **por fases en el repo con Claude Code**. Ver `03-pendiente-amigos-y-visitas.md`.
- Posiciones de juguetes en el guardado automático (hoy solo en la partida completa).
- Ranking online y partida en la cuenta del sitio para TGPECES.
