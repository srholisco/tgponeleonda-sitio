# tgponeleonda-sitio

Fuente de https://tgponeleonda.neocities.org. Todo lo que está en `public/` se sube solo a Neocities en cada push a `main`.

- `public/juegos/` — un HTML por juego. Para actualizar un juego, reemplazá su archivo y hacé push.
- El deploy **no borra** archivos de Neocities (`cleanup: false`): lo que ya está online y no está en el repo queda como está.
- Requiere el secreto `NEOCITIES_API_KEY` (Settings → Secrets and variables → Actions).
- Cuidado: si agregás `public/index.html`, reemplaza el index online.
