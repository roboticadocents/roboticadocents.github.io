'use strict';
const {ViewControls,Preview3D}=require('./sim-view');
const { COLORS } = require('../../sim/codey-engine');
const colourLabels = {black:'Negre', white:'Blanc', red:'Roig', green:'Verd', blue:'Blau', yellow:'Groc', cyan:'Cian', purple:'Morat'};
function sceneButton(attribute, label, path, pressed) {
  const state = pressed === undefined ? '' : ` aria-pressed="${pressed}"`;
  return `<button type="button" class="sim-btn sim-btn-outline" ${attribute}${state} title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></button>`;
}

function sceneTools() {
  return `<div class="cr-world-tools" data-view-planar role="group" aria-label="Edició de l’escenari">
    ${sceneButton('data-cr-tool="robot"', 'Posició inicial', 'M5 21V3l14 4-14 5', false)}
    ${sceneButton('data-cr-rotate', 'Orientació inicial · gira 90°', 'M4 20V9h11 M11 5l5 4-5 4 M10 20v-5H5')}
    <span class="cr-tool-divider" aria-hidden="true"></span>
    ${sceneButton('data-cr-tool="obstacle"', 'Afig un obstacle', 'M3 8h12v12H3z M18 3v8 M14 7h8', true)}
    <span class="cr-tool-divider" aria-hidden="true"></span>
    ${sceneButton('data-cr-tool="line"', 'Línia lliure', 'M3 18c6-15 9 8 18-12', false)}
    ${sceneButton('data-cr-tool="straight"', 'Recta', 'M3 19L21 5', false)}
    ${sceneButton('data-cr-tool="curve"', 'Corbes', 'M3 18Q12 -3 21 15', false)}
    ${sceneButton('data-cr-tool="ellipse"', 'El·lipse', 'M21 12a9 6 0 1 1-18 0 9 6 0 1 1 18 0z', false)}
    ${sceneButton('data-cr-tool="rectangle"', 'Rectangle', 'M3 5h18v14H3z', false)}
    <button type="button" class="sim-btn sim-btn-outline cr-picker-trigger" popovertarget="cr-width-picker" aria-label="Amplària: 24 px" title="Amplària"><b data-cr-width-display>24 px</b></button>
    <button type="button" class="sim-btn sim-btn-outline cr-picker-trigger" popovertarget="cr-color-picker" aria-label="Color: Negre" title="Color"><i class="cr-swatch" data-cr-color-swatch style="--swatch:${COLORS.black}"></i><b data-cr-color-display>Negre</b></button>
    <div popover id="cr-width-picker" class="cr-picker" role="group" aria-label="Amplària del traç">
      <div class="cr-width-options">${[8,16,24,40,60].map(width=>`<button type="button" data-cr-width-option="${width}" aria-pressed="${width===24}">${width}</button>`).join('')}</div>
      <label>Amplària (px) <input data-cr-line-width type="number" min="8" max="60" value="24" step="1"></label>
    </div>
    <div popover id="cr-color-picker" class="cr-picker" role="group" aria-label="Color del traç">
      <div class="cr-color-options">${Object.entries(colourLabels).map(([key,label])=>`<button type="button" data-cr-color-option="${key}" aria-pressed="${key==='black'}"><i class="cr-swatch" style="--swatch:${COLORS[key]}"></i>${label}</button>`).join('')}</div>
    </div>
    <span class="cr-tool-divider" aria-hidden="true"></span>
    ${sceneButton('data-cr-reset', 'Reinicia l’escenari', 'M4 5v6h6 M4 11a8 8 0 1 1 1 7')}
    ${sceneButton('data-cr-clear-scene', 'Buida l’escenari', 'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7')}
  </div>`;
}

function CodeyWorkspace({ root }) {
  return `<section class="cr-workspace" id="panel-controls-codey-rocky" role="tabpanel" aria-labelledby="tab-codey-rocky" data-codey-workspace hidden>
    <div class="cr-stage-panel">
      <div class="cr-device">
        <div class="cr-device-face"><canvas width="320" height="160" data-cr-led aria-label="Pantalla LED de 16 per 8 punts"></canvas><span class="cr-rgb" data-cr-rgb role="img" aria-label="Indicador RGB verd"></span></div>
        <div class="cr-device-buttons"><button type="button" data-cr-event="A">A</button><button type="button" data-cr-event="B">B</button><button type="button" data-cr-event="C">C</button></div>
        <div class="cr-sensors cr-readings" data-orientation="front" role="group" aria-label="Sensor de Rocky">
          <div class="cr-direction" role="radiogroup" aria-label="Orientació del sensor">
            <label><input type="radio" name="cr-direction" data-cr-orientation value="front" checked><span><b aria-hidden="true">→</b> Frontal</span></label>
            <label><input type="radio" name="cr-direction" data-cr-orientation value="down"><span><b aria-hidden="true">↓</b> Terra</span></label>
          </div>
          <div class="cr-front-reading">
            <div class="cr-signal-head">IR reflectit <strong data-cr-ir>0</strong></div>
            <div class="cr-ir-track" aria-hidden="true"><i></i></div>
          </div>
          <div class="cr-ground-reading">
            <div class="cr-gray-reading">
              <div class="cr-signal-head">Grisos <strong data-cr-gray>—</strong></div>
              <div class="cr-gray-track" aria-hidden="true"><i></i></div>
            </div>
            <div class="cr-detected-color" aria-label="Color detectat"><i aria-hidden="true"></i><strong data-cr-color>—</strong></div>
          </div>
        </div>
      </div>
      <div class="cr-preview">
      ${ViewControls()}
      <div class="cr-world-viewport" data-view-planar><canvas class="cr-world" width="800" height="500" data-cr-world tabindex="0" aria-label="Escenari de Rocky. Usa les fletxes per moure el cursor i Espai per aplicar l’eina seleccionada."></canvas></div>
      ${Preview3D('Vista 3D del moviment de Codey Rocky',{id:'cr',showHelp:false})}
      <p class="sim-view-help" data-view-status role="status" hidden></p>
      ${sceneTools()}
        <div class="cr-ambient" role="group" aria-label="Ambient de l’escenari">
          <label title="Nivell de llum ambiental (0–100)">Llum <input aria-label="Llum ambiental" data-cr-sensor="light" type="range" min="0" max="100" value="70"><output data-cr-light-value>70</output></label>
          <label title="Nivell de so ambiental (0–100)">So <input aria-label="So ambiental" data-cr-sensor="sound" type="range" min="0" max="100" value="20"><output data-cr-sound-value>20</output></label>
        </div>
      </div>
    </div>
    <div class="cr-program-panel">
      <div class="cr-section-heading cr-project-bar">
        <div class="cr-project-actions" role="group" aria-label="Projecte">
          ${sceneButton('data-cr-new', 'Programa nou', 'M5 3h9l5 5v13H5z M14 3v5h5 M9 14h6 M12 11v6')}
          ${sceneButton('data-cr-open', 'Obri un projecte', 'M3 18V5h6l2 2h9v3 M3 19l3-9h16l-3 9z')}
          ${sceneButton('data-cr-export', 'Descarrega el projecte', 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5')}
          <select aria-label="Projecte predefinit" data-cr-activity><option value="">Tria un projecte</option><optgroup label="Activitats" data-cr-activity-options></optgroup><optgroup label="Exemples"><option value="example:line">Segueix la vora de la línia</option><option value="example:color">Atura’t sobre el roig</option><option value="example:obstacle">Atura’t davant d’un obstacle</option><option value="example:while">Repeteix fins a trobar un obstacle</option><option value="example:buttons">Botons i cares</option><option value="example:light">Si baixa la llum…</option><option value="example:route">Moviment amb temps</option><option value="example:blank">Programa nou</option></optgroup></select>
          <select aria-label="Exercici" data-cr-exercise-row hidden data-cr-exercise disabled><option value="0">Tria primer l’activitat</option></select>
          <button type="button" class="sim-btn sim-btn-primary" data-cr-load-activity hidden>Carrega</button>
          <input type="file" accept=".json,application/json" data-cr-import hidden>
        </div>
        ${sceneButton('data-cr-editor-fullscreen hidden', 'Pantalla completa', 'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6')}
      </div>
      <div class="cr-exercise-info" hidden>
        <span data-cr-activity-prompt></span>
        <a data-cr-activity-link hidden>Guia i fitxa</a>
      </div>
      <div class="cr-program" data-cr-program></div>
      <div class="cr-execution"><div class="cr-run-controls"><button type="button" class="sim-btn sim-btn-primary" data-cr-run>▶ Executa</button><button type="button" class="sim-btn sim-btn-secondary" data-cr-step>Pas a pas</button><button type="button" class="sim-btn sim-btn-outline" data-cr-stop>■ Atura</button></div>
      <p class="cr-condition-reading" data-cr-condition></p>
      <p class="cr-program-error" data-cr-error role="alert" hidden></p>
      </div>

    </div>
  </section>`;
}
module.exports = { CodeyWorkspace };
