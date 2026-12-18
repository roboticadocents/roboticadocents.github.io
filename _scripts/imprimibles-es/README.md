# Fuentes de las fichas imprimibles en castellano

Los JSON conservan la lógica y los datos de las actividades: Codey utiliza los programas y mensajes del simulador castellano, y SPIKE mantiene la estructura original con los textos editoriales traducidos. Los mensajes literales de los ejercicios deben coincidir con el simulador, por ejemplo `FIN` en la actividad de movimiento de Codey.

Los PDF de `_assets/activitats/kits/` están generados y se incluyen en el repositorio. Cada ficha tiene cuatro páginas y cada ejercicio del solucionario ocupa una página. No se regeneran automáticamente en el build web. Los diagramas iniciales y de solución están en `_assets/activitats/codey/` y `_assets/activitats/spike/`.

Para regenerar los PDF a partir de esos diagramas:

```sh
python3 _scripts/imprimibles-es/generate-spike-pdfs.py
python3 _scripts/imprimibles-es/generate-codey-pdfs.py
```

Se necesitan Python, ReportLab, pypdf, Pillow y CairoSVG (o Inkscape para SPIKE), y las fuentes de `_assets/sessions/marp/fonts/`. Los scripts escriben en `output/pdf/` y `_assets/activitats/kits/`. Los SVG se generan con los scripts `render-*-activity-blocks.js` de esta carpeta. El de Codey necesita Playwright, Chromium y el simulador bilingüe actualizado servido en `CODEY_SIM_URL`; acepta `--playwright-module` y `--activity`. Revisad la salida visual y los literales del programa después de regenerar. Los guiones y cuadernos adicionales de sesiones no forman parte de esta traducción.
