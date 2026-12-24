# Contexto para Claude · sitio TGPONELE ONDA

Memoria compartida del proyecto, para poder trabajar desde cualquier compu o desde el celular.
Este repo es **público**: no anotar acá contraseñas, claves privadas, mails ni datos personales.

## Cómo trabajar con quien administra el sitio
- Responder en español rioplatense (voseo). Los textos del sitio y de los juegos también.
- **Publicar sin preguntar:** después de probar, subir a `main` y comprobar que el deploy terminó bien. Si la sesión solo puede subir a otra rama, decirlo claro: no se publica hasta que llegue a `main`.
- Las contraseñas, claves y el SQL en Supabase los carga esa persona, a mano.
- Tocar solo lo que se pidió y verificar cada cambio. Contar qué se probó y qué no.

## Qué es cada cosa
- Sitio: https://tgponeleonda.neocities.org. Se publica solo con cada push a `main` (`.github/workflows/deploy.yml`, secreto `NEOCITIES_API_KEY` ya cargado). El deploy no borra archivos online.
- `public/index.html`: portada. La grilla de juegos sale de `public/juegos.json`.
- `public/juegos/`: un HTML por juego. Detalles de cuentas y cómo sumar o actualizar juegos: ver `README.md`.
- Los juegos se abren en iframe desde el mismo origen (comparten la sesión). No cargarlos desde otro dominio.
- Supabase: la URL y la clave publicable están en `public/tgp-config.js`. La clave `service_role` nunca va al repo. `supabase/schema.sql`, `supabase/social.sql` y `supabase/actividad.sql` ya se corrieron.

## Reglas que evitan romper cosas
- No escribir código de cuentas dentro de los juegos: lo agrega el deploy (`.github/scripts/conectar.js` + `public/tgp-juego.js`). Así un juego se puede reemplazar por una versión nueva.
- Si un juego cambia las claves de `localStorage` donde guarda récords, actualizar `tgp-juego.js` sin perder lo que la gente ya tiene guardado. El modo sin cuenta tiene que seguir andando.
- Físicas por cuadro: limitar a 60 pasos por segundo (ver `palomaloca.html` y `cumbiastack.html`), o se aceleran en pantallas de 144 Hz.
- El deploy agrega `<meta charset="utf-8">` a los juegos que no lo declaran (si faltaba, se rompían las tildes).

## Antes de subir
- `node .github/scripts/revisar.js public` revisa la sintaxis de los scripts.
- Después del push: mirar la pestaña Actions del repo y, si hay red, la página publicada.

## Estado (diciembre 2026)
- Hecho: descripción nueva del sitio (portada y meta description, con link a tgp.lat); en Redes, cada carta lleva un ícono propio junto al título (SVG como máscara CSS, `data-ic` en cada carta) y "Equipo para producir" es desplegable (cerrado por defecto); la tienda de la portada muestra solo TGPONELE ONDA, Clase online, Beat a medida y Servicio de Mezcla y mastering (los otros productos se sacaron de `public/index.html`; siguen en la tienda de Sucuchito); al tocar un juego se muestran las opciones Abrir acá / Abrir aparte / Rankings / Cerrar (ya no se abre directo); Bolt Rush y Ritmo ocultos de la grilla con `"oculto":true` en `public/juegos.json` (para volver a mostrarlos, borrar esa marca; los archivos online siguen existiendo porque el deploy no borra); lista de amigos y perfil muestran estado y último juego (`supabase/actividad.sql` ya se corrió; sin esas columnas solo se vería en línea/desconectado y a qué juega quien está conectado); juego Francis y los Chuchos en `public/juegos/francis-y-los-chuchos/` (**su fuente de verdad es el repo `srholisco/francis-y-los-chuchos`: no se edita acá** (no hay carpeta en `public/juegos/`; el deploy de este repo trae su `main` y lo estampa con `?v=<sha>`, y el deploy de ese repo también lo sube ya conectado con `conectar.js`); el deploy lo conecta a las cuentas: partida `fyc_save` en la cuenta y ranking online por nivel (24 modos: 15 del juego base y 9 de mods, definidos en `FYC_MODOS` de `public/tgp-juego.js`); `conectar.js` también conecta juegos en carpeta); botón de Mercado Pago abre la app en Android (intent con fallback a la web; en iPhone usa el link universal); botones táctiles en TGPETRIS (solo en pantallas táctiles; 1 o 2 jugadores, vertical y horizontal); cuentas, partidas guardadas y ranking en los 8 juegos; perfiles, búsqueda, amigos y mensajes; botón "Transferir por Mercado Pago" (copia el alias y abre Mercado Pago) en Redes y en "Apoyá el proyecto".
- Francis y los Chuchos, coop online (diciembre 2026): al terminar un nivel, cada una de las dos cuentas sube su propia fila con modo `c:<nivel>` (ej. `c:3`, `c:magia:1`) y `extra.partner`/`pav`/`match` (lo manda el juego, no `tgp-juego.js`). El 🏆 del juego las muestra aparte ("COOP ONLINE", `modosCoop`, no entran en la subida automática) y la portada las lista en `juegos.json` como 'Coop online · <nivel>', deduplicadas por pareja. Hasta 5 jugadores: `extra.others` = `[{n,a}]` con las demás cuentas (se muestran tras el partner; la clave de deduplicación es el conjunto ordenado de todos los usuarios).
- TGPETRIS (diciembre 2026): en PC el tablero es más grande (celular igual); JUGAR abre LOCAL / ONLINE. Online: salas con código de 4 caracteres (Supabase Realtime, sin SQL), pide cuenta, corre en quien creó la sala; puntajes en modo `coop-online` (pestaña "Coop online" y rankings de la portada, con las dos cuentas). Probado en navegador, incluidas las salas contra el Supabase real; el guardado de puntajes solo con Supabase simulado. Falta confirmarlo jugando entre dos compus.
- TGPETRIS online con lobby: de 2 a 5 jugadores, empieza quien creó la sala; con 3 o más el tablero pasa a 18 columnas; los puntajes guardan `extra.team` (la portada lo muestra). Probado con 5 en navegador (también contra el Supabase real); falta probarlo entre compus distintas.
- TGPETRIS (`public/juegos/tgpetris.html`): **no se edita acá**. Su fuente de verdad es el repo privado `srholisco/tgpetris` (con sus pruebas); un push a `main` de ese repo copia el HTML a este archivo (workflow "Sincronizar con el sitio"). El secreto `SITIO_TOKEN_TGPETRIS` ya está cargado en tgpetris (a mano; si vence, el workflow falla y hay que renovarlo).
- Ideas sin pedir todavía: monedas compartidas entre juegos, subir foto de perfil, bloquear o denunciar usuarios. Si se crea un link de pago de monto abierto, va en el botón de Mercado Pago.
- Pendiente de confirmar por quien administra: que el ranking y las físicas anden bien en su compu.

- TGPECES (`public/juegos/tgpeces.html`, un solo HTML): **no se edita acá**. Su fuente de verdad es el repo privado `srholisco/tgpeces` (docs y pruebas también); un push a `main` de ese repo copia el HTML a este archivo (workflow "Sincronizar con el sitio", secreto `SITIO_TOKEN` cargado a mano en tgpeces) y el deploy de este repo lo publica. Guarda en `localStorage` (claves `acuario8*`); sin ranking online todavía. Desde v54 la partida también va a la cuenta (tabla `saves`, filas `tgpeces:<dispositivo>` y `tgpeces-d:<dispositivo>`, sin SQL nuevo): al abrir con sesión carga sola la más avanzada y, si hay partidas distintas, deja elegir con vista previa; lo maneja el propio juego (no `tgp-juego.js`). Desde v43 (fase 1 de amigos) sube una copia pública del acuario a la tabla `public_aquariums` (`supabase/acuario.sql`, ya corrido; la leen solo amigos aceptados; interruptor en Ajustes) y tiene menú de amigos con vista previa.

Al terminar un cambio importante, actualizar "Estado" en este archivo.
