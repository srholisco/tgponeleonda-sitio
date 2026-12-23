# tgponeleonda-sitio

Fuente de https://tgponeleonda.neocities.org. Todo lo que está en `public/` se sube solo a Neocities en cada push a `main`.

- `public/juegos/` — un HTML por juego. Para actualizar un juego, reemplazá su archivo y hacé push.
- El deploy **no borra** archivos de Neocities (`cleanup: false`): lo que ya está online y no está en el repo queda como está.
- Requiere el secreto `NEOCITIES_API_KEY` (Settings → Secrets and variables → Actions).
- Cuidado: si agregás `public/index.html`, reemplaza el index online.

## Cuentas (Supabase)

- `supabase/schema.sql`: tablas `profiles`, `scores`, `saves` con RLS. Pegarlo en Supabase → SQL Editor → Run.
- `public/tgp-config.js`: poner la **URL** y la clave **anon** del proyecto (nunca la `service_role`). Vacío = los juegos andan como siempre, sin cuentas.
- `public/tgp-cuentas.js`: expone `window.TGP` (login, perfil, `submitScore`, `topScores`, `saveGame`, `loadGame`). En los juegos lo agrega el deploy.
- En Supabase → Authentication → URL Configuration, poner `https://tgponeleonda.neocities.org` como Site URL (para los mails de confirmación y recuperación).
- Conectados los 8 juegos: puntaje online (ranking desde el index; TGPETRIS además tiene pestaña "Online", y en coop usa la cuenta del jugador 1) y partida guardada en la cuenta con `TGP.sync(id, [claves])`.
- **TGPETRIS coop online:** salas con código de 4 caracteres por Supabase Realtime (broadcast, sin SQL). Cada jugador sube su fila a `scores` con modo `coop-online` y `extra.partner` / `extra.match`; las pestañas y rankings las juntan por partida o por pareja.
- **TGPETRIS** se edita en su repo `srholisco/tgpetris`, que copia el HTML acá; no editarlo en este.
- **Actualizar un juego:** reemplazá su HTML en `public/juegos/` (mismo nombre) y hacé push. No hace falta agregarle nada: el deploy lo conecta (`.github/scripts/conectar.js` + `public/tgp-juego.js`). Sigue conectado mientras guarde sus récords con las mismas claves de `localStorage`.
- Para sumar un juego: su HTML en `public/juegos/`, una entrada en `public/juegos.json` y, para ranking y partida en la cuenta, sus claves en `tgp-juego.js`.

### Perfiles, amigos y mensajes
`public/tgp-social.js` (solo en el index). Necesita correr `supabase/social.sql` en el SQL Editor; hasta entonces no muestra nada. Cada perfil se puede enlazar como `/#u/nombre`. Amigos y mensajes están en el menú del usuario; "en línea" usa Supabase Realtime (presencia).

### Login a nivel sitio
La sesión se guarda en `localStorage` (`tgp.auth`) y los juegos (iframes del mismo origen) la leen y se actualizan solos cuando alguien ingresa en la página principal. Para que el botón "Ingresar" aparezca en el index, agregar antes de `</body>` en `public/index.html`:

```html
<script src="tgp-config.js"></script><script src="tgp-cuentas.js"></script>
```

Dentro de un iframe, los juegos ocultan su propio botón si la página que los contiene carga `tgp-cuentas.js`.
