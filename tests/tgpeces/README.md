# Pruebas de TGPECES

Scripts de Node + Playwright (Chromium) que abren `public/juegos/tgpeces.html` por `file://` y ejercitan el juego. **Imprimen resultados para revisar a ojo; no son aserciones estrictas.** Todas deben terminar con 0 errores de página (`pageerror`).

## Cómo correrlas
```
cd tests/tgpeces
bash run-all.sh                       # todas
GAME_HTML=/ruta/otro.html node 05-conocimiento-y-primer-pez.js   # una, contra otro HTML
```
Requiere Node y el paquete `playwright` con Chromium. Los errores de red de `fonts.googleapis.com` (403) son inofensivos. Chequeo de sintaxis aparte: `node ../../.github/scripts/revisar.js public`.

## Qué hace cada una (resultado esperado en v42)
| Prueba | Qué verifica | Esperado |
|---|---|---|
| 01 calentamiento reparto | `warm()` reparte tiempo entre mundos | sin errores |
| 02 calentamiento restaura | restaura necesidades/edad/conocimiento/taller/tgp | valores iguales antes y después |
| 03 calentamiento no avanza taller | abrir el juego no adelanta el taller | taller sin cambios |
| 04 partida completa | exportar/importar partida (vender sala, juguetes, tgp) | **frágil**: puede imprimir `false` si el primer juguete se movió; no es fallo real, repetir |
| 05 conocimiento y primer pez | primer pez 500$, tienda solo plantillas, diálogos solo con conocimiento | tgp0=500; "bad lines" solo `Yo prefiero dormir...`, `Me gustaria ganar en Hooked Up` (deseos, correctos) |
| 06 laboratorio | escáner paga 2000$, desbloqueos del creador | pago 2000, desbloqueos agregados |
| 07 laboratorio guardado | el estado del lab sobrevive a recargar | escaneo ~40 s, huevo ~29 s restantes |
| 08 música escala UI | dropdown de nota base + menor/mayor | `[true,true,2,2,3]` |
| 09 luz de tempo | la luz `#bl` parpadea | encendida ~7/60 muestras |
| 10 ciber red social | posts generados, canvases de la UI | posts > 0, ~33 canvases |
| 11 persistencia red social | posts y comentario del jugador persisten | persisten tras recargar |
| 12 diálogos lab/ciber | gating por conocimiento | quien no sabe solo dice deseos o "Dicen que" |
| 20/21/22 regresión | simulación en nodo (`extract.js` + `h.js`, sin navegador) de versiones anteriores | `errs 0` |

`extract.js` saca el script principal del HTML; `h.js` es el arnés con stubs de DOM/canvas para correr el código en Node.
