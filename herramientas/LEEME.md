# Herramientas de Remate

Esta carpeta guarda lo que se usa para **probar la app y armar los manuales**. No forma parte de la app: el celular no la descarga (`sw.js` no la incluye) y no hace falta para que Remate funcione.

## Qué hay

| Carpeta | Qué es |
| --- | --- |
| `pruebas/` | Pruebas automáticas con Playwright. `troutes.cjs` abre todas las pantallas con los 3 roles; `t3xx.cjs` prueba lo nuevo de cada versión (`t348.cjs` es la de la 3.48); `tmas.cjs` revisa Más. |
| `scripts/` | `assets.py` rehace la lista de archivos de `sw.js`; `pdf.cjs` convierte los manuales a PDF; `reglamento-pdf.mjs` arma `reglamento/cambios-2026.pdf`; `shots3xx.cjs` toman las capturas de los manuales. |
| `manual/` | La fuente de los dos manuales: `content.py` (todo el texto, por secciones y pasos), `build.py` (arma el HTML), `jpg/` (capturas que usa el PDF), `img/` (capturas originales) y `doc/` (capturas para los manuales en línea). `recover.py` y `gen_content.py` sirvieron para reconstruir el texto desde los PDF de la 3.43. |

Todas las rutas se calculan desde la raíz del repositorio. Si lo tienes en otro lado, usa la variable `REMATE_SRC` con la ruta de la raíz.

## Cómo se usa (en una compu con Python 3, Node y Playwright)

1. Instala una vez: `npm i -g playwright` y `npx playwright install chromium`; para los PDF, `pip install pypdf`.
2. Sirve la app desde la raíz del repo: `python3 -m http.server 8123`.
3. Pruebas: `node herramientas/pruebas/troutes.cjs` y `node herramientas/pruebas/t348.cjs`. Cada línea dice `OK` o `FAIL`; al final, `ERRORS []` significa que no hubo errores.
4. Después de agregar o quitar archivos de la app: `python3 herramientas/scripts/assets.py`.
5. Manuales:
   1. Cambia el texto en `manual/content.py` (y agrega la captura a `manual/jpg/` si es nueva).
   2. `python3 herramientas/manual/build.py` y luego `node herramientas/scripts/pdf.cjs`.
   3. Une portada y cuerpo de cada manual (por ejemplo con `pypdf`) y copia el resultado a `manuales/`.

> Las pruebas usan el **modo demo**: no tocan la nube ni los datos reales.
