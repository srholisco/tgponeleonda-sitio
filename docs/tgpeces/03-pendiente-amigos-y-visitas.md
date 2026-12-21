# Pendiente: amigos y "Visitar acuario" (pedido del dueño, todavía NO implementado)

Texto del pedido (resumido fielmente):

- **Lista de amigos** usando la información de los usuarios del sitio TGPONELE ONDA en Neocities (cuentas Supabase del sitio: ver `CLAUDE.md` y `README.md` del repo, tablas `profiles`, `friendships`, `messages`, `scores`, `saves`; scripts `public/tgp-cuentas.js`, `tgp-social.js`, `tgp-juego.js`).
- **Botón del menú de amigos:** ícono de **2 personitas abrazándose**, arriba a la derecha del todo de la interfaz. Desde ahí se puede **agregar, eliminar y visitar** amigos.
- **VISITAR ACUARIO:** llevar a uno de tus peces al acuario de un amigo. Se ve ese acuario con su configuración: fondo y decoración, música y la cultura de sus peces (quizás sirva usar la información del guardado automático). Se pueden ver cartas, lista, sombreros, árboles genealógicos y leaderboards.
- **El pez visitante lo controla el jugador:** emite mensajes y los peces responden, interactúan y hacen caso; puede espectar partidas y desafiar a los otros peces a los juegos.
- **Scores:** las partidas ganadas como visitante suman al ranking de los peces en cuestión y además al score de **"jugador online"** (distinto del score del usuario contra sus propios peces). Ambos scores se ven abajo del todo en el leaderboard.
- **Como visitante** también puede: comprar sombreros del centro comercial, usar la fila y el servicio de la cafetería, dormir en la cama o en la colchonería, iniciar una fiesta, tomar un libro de un mueble de la biblioteca y leer (eligiendo el autor).
- **Hijo entre acuarios:** un pez visitante soltero puede tener un hijito con un pez soltero del acuario visitado (con herencia de propiedades y apareciendo en árboles genealógicos); se decide si vive en el acuario visitado o en el del visitante.
- **Volver:** al estar de visitante hay un botón con una **puerta** en la esquina **arriba a la izquierda** para volver al acuario propio; al tocarlo muestra un cartel preguntando si se está seguro.

## Acuerdos tomados en la conversación
- Hacerlo en el **repo con Claude Code**, **por fases**, subiendo y probando cada una:
  1. Botón de amigos (agregar/quitar/visitar) + copia pública del acuario que se sube con cada guardado.
  2. La visita con el pez visitante (chat, desafíos, espectar, tienda, cafetería, cama, fiesta, biblioteca) + los dos scores + botón de la puerta.
  3. El hijito entre acuarios.
- Privacidad propuesta: la copia del acuario la ven solo los **amigos aceptados**, con un interruptor en Ajustes para apagarla (el dueño no llegó a confirmarlo: preguntar).
- El dueño debe correr el SQL nuevo en Supabase a mano (tabla del acuario público, score online y la bandeja para los hijos). Las claves/contraseñas nunca van al repo (es público).
- El artefacto de Claude **no puede iniciar sesión** en las cuentas del sitio: las funciones online solo se prueban/andan en Neocities. Probar con datos simulados y avisar qué quedó sin verificar con dos cuentas reales.

## Ideas técnicas a considerar
- Escribir el hijo en la bandeja del otro usuario exige una función en el servidor (RLS no permite escribir en datos ajenos).
- El visitante juega sobre una **copia local** del acuario del amigo (simulada en el navegador del visitante a partir de la copia pública); lo único que vuelve al servidor son scores y el hijo.
- Los ids de peces (`f.id`) son locales a cada acuario: al mezclar acuarios usar `usuario+id`.
- Reutilizar el sistema de mundos por habitación (`worlds`, `BAG`) y el archivo de partida completa (`exAll/impAll`) como formato de la copia.
