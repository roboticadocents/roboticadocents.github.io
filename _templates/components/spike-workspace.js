'use strict';
const {ViewControls,Preview3D,sceneButton}=require('./sim-view');
const {definitions,colors,motorPort}=require('../../sim/spike-engine');
const projects=require('../../sim/spike-projects');
const {icon}=require('../../sim/codey-blocks');
function SpikeWorkspace({ guide = 'muntatges-spike/' } = {}){
  const categories={motion:'Motor',lights:'Llums',sound:'So',control:'Control',sensor:'Sensors'};
  const palette=Object.entries(categories).map(([category,label])=>`<details class="cr-palette-family cr-category-${category}" name="sp-block-family"><summary><span class="cr-category-dot" aria-hidden="true"></span>${label}</summary><div class="cr-palette">${Object.entries(definitions).filter(([type,d])=>type!=='while'&&d.category===category).map(([type,d])=>`<button type="button" data-sp-add="${type}" class="cr-category-${category}">${icon(d.icon)}<span>${d.label}</span></button>`).join('')}</div></details>`).join('');
  return `<section class="cr-workspace sp-workspace" id="panel-controls-spike" role="tabpanel" aria-labelledby="tab-spike" data-spike-workspace hidden>
    <div class="cr-stage-panel">
      <div class="sp-device">
        <div class="sp-hub-face">
          <div class="sp-led-matrix" role="img" aria-label="Matriu apagada" data-sp-matrix>${'<i></i>'.repeat(25)}</div>
          <span class="sp-hub-light" data-sp-hub-light role="img" aria-label="Llum del botó central apagada"></span>
        </div>
        <div class="sp-hub-buttons" role="group" aria-label="Botons del hub" data-sp-buttons-group>
          <label title="Botó esquerre"><input type="checkbox" data-sp-button="left" aria-label="Botó esquerre"><span aria-hidden="true">◀</span></label>
          <label title="Botó dret"><input type="checkbox" data-sp-button="right" aria-label="Botó dret"><span aria-hidden="true">▶</span></label>
        </div>
        <div class="sp-instruments">
      <div class="sp-readings">
        <div class="sp-port-reading">Motor <select aria-label="Port del motor" data-sp-motor-port>${motorPort.options.map(([label,key])=>`<option value="${key}">${label}</option>`).join('')}</select> <strong data-sp-angle>0°</strong></div>
        <div data-sp-wheel-reading hidden>Embarcament <strong data-sp-boarding>Cabina 1</strong></div>
        <div data-sp-dial-reading hidden>Torn <strong data-sp-dial-state>Lliure</strong></div>
        <div data-sp-claw-reading hidden>Pinça <strong data-sp-claw-state>Oberta</strong></div>
        <div data-sp-cart-reading hidden>Recorregut <strong data-sp-cart-travel>0 cm</strong></div>
        <div data-sp-distance-reading><span data-sp-distance-title>Distància D</span> <strong data-sp-distance-value>Sense objecte</strong></div>
      </div>
          <div class="sp-sensor-inputs" data-sp-sensor-inputs>
            <label data-sp-force-control>Força B <input type="range" min="0" max="10" step="1" value="0" data-sp-force><output data-sp-force-label>0 N</output></label>
            <div class="sp-port-reading" data-sp-color-control>Color <select aria-label="Port del sensor de color" data-sp-color-port><option value="C">C</option><option value="B">B</option><option value="D">D</option></select><i class="sp-color-sample" aria-hidden="true"></i><select aria-label="Color de la peça" data-sp-color>${colors.map(([label,key])=>`<option value="${key}">${key==='none'?'Sense peça':label}</option>`).join('')}</select></div>
          </div>
        </div>
      </div>
      <div class="cr-preview sp-preview">
        ${ViewControls()}
        ${Preview3D('Vista 3D del muntatge de SPIKE Prime',{width:960,height:600})}
      <div class="sp-scene" data-sp-panel="" data-view-planar><svg viewBox="0 0 720 300" role="img" aria-labelledby="sp-scene-title">
        <title id="sp-scene-title">Vista superior del banc de proves amb un motor i un sensor de distància</title>
        <rect x="1" y="1" width="718" height="298" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
        <circle cx="170" cy="135" r="74" fill="#ebf5fd" stroke="#94a3b8" stroke-dasharray="4 5"/>
        <g data-sp-rotor><path d="M170 135v-55" stroke="#2563eb" stroke-width="10" stroke-linecap="round"/><circle cx="170" cy="135" r="14" fill="#155e75"/></g>
        <text x="170" y="248" text-anchor="middle" class="sp-svg-label" data-sp-motor-label>Motor A</text>
        <rect x="249" y="115" width="40" height="40" rx="8" fill="#fff" stroke="#0891b2" stroke-width="2"/>
        <circle cx="276" cy="127" r="5" fill="#0891b2"/><circle cx="276" cy="143" r="5" fill="#0891b2"/>
        <text x="270" y="184" text-anchor="middle" class="sp-svg-label">Sensor D</text>
        <line x1="289" y1="135" x2="412" y2="135" stroke="#0891b2" stroke-width="2" stroke-dasharray="5 5" data-sp-beam/>
        <g data-sp-object><rect x="0" y="113" width="61" height="44" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="30" y="140" text-anchor="middle" class="sp-svg-label">Objecte</text></g>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="dial" data-view-planar hidden><svg viewBox="0 0 520 300" role="img" aria-label="Indicador de torns">
        <circle cx="255" cy="180" r="106" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
        <path d="M255 180 L228 84 A100 100 0 0 1 281 84 Z" fill="#dcfce7" opacity=".85"/>
        <path d="M255 180 L281 84 A100 100 0 0 1 326 109 Z" fill="#dbeafe" opacity=".85"/>
        <path d="M255 180 L326 109 A100 100 0 0 1 352 154 Z" fill="#fef3c7" opacity=".85"/>
        <path d="M255 82v-8M281 85l2-8M305 95l4-7M326 111l6-5M341 132l7-4M351 156l8-2" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
        <text x="255" y="47" text-anchor="middle" class="sp-svg-label">0° · Lliure</text>
        <text x="319" y="72" class="sp-svg-label">30° · En ús</text>
        <text x="369" y="138" class="sp-svg-label">60° · Canvi de torn</text>
        <circle cx="255" cy="91" r="6" fill="#16a34a"/><circle cx="300" cy="102" r="6" fill="#2563eb"/><circle cx="332" cy="135" r="6" fill="#d97706"/>
        <g data-sp-dial-needle><path d="M255 180v-73" stroke="#155e75" stroke-width="11" stroke-linecap="round"/><circle cx="255" cy="180" r="13" fill="#155e75"/></g>
        <rect x="16" y="16" width="128" height="32" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="80" y="37" text-anchor="middle" class="sp-svg-label" data-sp-dial-badge>Estat: Lliure</text>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="claw" data-view-planar hidden><svg viewBox="0 0 520 300" role="img" aria-label="Pinça robòtica">
        <rect x="177" y="34" width="166" height="72" rx="12" fill="#0891b2"/><text x="260" y="77" text-anchor="middle" fill="#fff">Motor F</text>
        <line x1="260" y1="106" x2="260" y2="255" stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="2"/>
        <path data-sp-jaw-left d="M207 98l-35 73v47h35" fill="none" stroke="#2563eb" stroke-width="18" stroke-linejoin="round"/>
        <path data-sp-jaw-right d="M313 98l35 73v47h-35" fill="none" stroke="#2563eb" stroke-width="18" stroke-linejoin="round"/>
        <circle cx="207" cy="98" r="6" fill="#1e293b"/><circle cx="313" cy="98" r="6" fill="#1e293b"/>
        <rect data-sp-claw-piece x="233" y="185" width="54" height="43" rx="6" fill="#facc15" stroke="#a16207" stroke-width="2"/>
        <rect x="16" y="16" width="138" height="32" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="85" y="37" text-anchor="middle" class="sp-svg-label" data-sp-claw-badge>Pinça oberta</text>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="wheel" data-view-planar hidden><svg viewBox="0 0 560 310" role="img" aria-label="Sínia Technic amb sis cabines penjants i sensor de distància">
        <path d="M200 265V120" fill="none" stroke="#2478c7" stroke-width="11" stroke-linejoin="round"/>
        <rect x="106" y="263" width="192" height="12" rx="3" fill="#94a3b8"/>
        <rect x="167" y="250" width="66" height="12" rx="3" fill="#155e75"/>
        <text x="200" y="297" text-anchor="middle" class="sp-svg-label">Zona d’embarcament</text>
        <g data-sp-wheel-rim>
          <polygon points="200,28 221,84 280,74 242,120 280,166 221,156 200,212 179,156 120,166 158,120 120,74 179,84" fill="none" stroke="#eab308" stroke-width="6"/>
          <path d="M200 28v184M120 74l160 92M120 166l160-92" stroke="#0891b2" stroke-width="8"/>
        </g>
        <circle cx="200" cy="120" r="13" fill="#155e75"/>
        ${['#bde8f1','#e9d5ff','#fde68a','#e9d5ff','#bbf7d0','#fecaca'].map((color,index)=>`<g data-sp-wheel-cabin="${index}">
          <path d="M0 0v10" stroke="#334155" stroke-width="3"/><circle r="4" fill="#334155"/>
          <rect x="-18" y="10" width="36" height="24" rx="5" fill="${color}" stroke="#475569" stroke-width="1.5"/>
          <text x="0" y="27" text-anchor="middle" class="sp-svg-label">${index+1}</text>
        </g>`).join('')}
        <rect x="330" y="150" width="38" height="38" rx="8" fill="#ffffff" stroke="#0891b2" stroke-width="2"/>
        <circle cx="356" cy="161" r="4.5" fill="#0891b2"/><circle cx="356" cy="177" r="4.5" fill="#0891b2"/>
        <text x="349" y="206" text-anchor="middle" class="sp-svg-label">Sensor D</text>
        <line x1="385" y1="148" x2="385" y2="192" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3 3"/>
        <text x="385" y="142" text-anchor="middle" class="sp-svg-label">15 cm</text>
        <line x1="368" y1="169" x2="465" y2="169" stroke="#0891b2" stroke-width="2" stroke-dasharray="5 5" data-sp-wheel-beam/>
        <g data-sp-wheel-object><rect x="0" y="149" width="44" height="40" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="22" y="174" text-anchor="middle" class="sp-svg-label">Obj.</text></g>
        <rect x="380" y="16" width="164" height="32" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="462" y="37" text-anchor="middle" class="sp-svg-label" data-sp-wheel-speed>Velocitat: 100%</text>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="cart" data-view-planar hidden><svg viewBox="0 0 650 280" role="img" aria-label="Carretó en el corredor de repartiment">
        <rect x="24" y="55" width="597" height="160" rx="11" fill="#ebf5fd"/>
        <path d="M30 135h586" stroke="#94a3b8" stroke-width="2" stroke-dasharray="12 8"/>
        <line x1="141" y1="230" x2="600" y2="230" stroke="#94a3b8" stroke-width="1.5"/>
        ${[0,25,50,75,100,125,150].map(cm=>`<g transform="translate(${141+cm*2.15} 230)"><line y1="-4" y2="4" stroke="#64748b" stroke-width="1.5"/><text y="18" text-anchor="middle" class="sp-svg-label">${cm}</text></g>`).join('')}
        <text x="530" y="248" class="sp-svg-label">cm</text>
        <rect x="109" y="55" width="32" height="160" fill="#fef3c7" opacity=".7" data-sp-cart-zone/>
        <line x1="141" y1="135" x2="240" y2="135" stroke="#0891b2" stroke-width="2" stroke-dasharray="5 5" data-sp-cart-beam/>
        <g data-sp-cart-target><rect x="0" y="70" width="21" height="130" rx="4" fill="#64748b"/></g>
        <g data-sp-cart-body><rect x="0" y="92" width="101" height="86" rx="12" fill="#0891b2"/>
          <rect x="13" y="84" width="26" height="12" rx="4" fill="#334155"/><rect x="13" y="175" width="26" height="12" rx="4" fill="#334155"/>
          <rect x="60" y="114" width="31" height="42" rx="5" fill="#facc15"/><circle cx="101" cy="135" r="7" fill="#155e75"/>
        </g>
        <rect x="24" y="14" width="190" height="30" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="119" y="34" text-anchor="middle" class="sp-svg-label" data-sp-cart-gap>Separació: 95 cm</text>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="sorter" data-view-planar hidden><svg viewBox="0 0 520 300" role="img" aria-label="Classificador amb dues eixides">
        <rect x="64" y="118" width="96" height="78" rx="8" fill="#fef3c7" stroke="#ca8a04" stroke-width="2"/><text x="112" y="222" text-anchor="middle" class="sp-svg-label">90° · Esquerra</text>
        <rect x="362" y="118" width="96" height="78" rx="8" fill="#fce7f3" stroke="#be185d" stroke-width="2"/><text x="410" y="222" text-anchor="middle" class="sp-svg-label">270° · Dreta</text>
        <rect x="229" y="28" width="62" height="42" rx="7" fill="#0891b2"/><text x="260" y="54" fill="#fff" text-anchor="middle">Sensor D</text>
        <text x="260" y="216" text-anchor="middle" class="sp-svg-label">0° · Motor A</text>
        <g data-sp-sort-arm><path data-sp-arm-line d="M260 160v-79" stroke="#2563eb" stroke-width="17" stroke-linecap="round"/><circle cx="260" cy="160" r="16" fill="#155e75"/></g>
        <rect data-sp-sort-piece x="-17" y="-14" width="34" height="28" rx="5" stroke="#334155" stroke-width="1.5"/>
        <rect x="16" y="246" width="210" height="32" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="121" y="267" text-anchor="middle" class="sp-svg-label" data-sp-sorter-badge>Esperant peça</text>
      </svg></div>
        <div class="sp-world-bar">
          <div class="sp-environment">
      <div class="sp-object-controls" data-sp-distance-controls><label><input type="checkbox" data-sp-present> Objecte</label><label><span data-sp-range-label>Distància de l’objecte</span> <output data-sp-distance-label>80 cm</output><input type="range" min="5" max="200" step="1" value="80" data-sp-distance></label></div>
      <label class="sp-piece-control" data-sp-claw-control hidden><input type="checkbox" data-sp-claw-present> Peça entre les mordasses</label>
          </div>
          <div class="sp-world-actions" role="group" aria-label="Escenari">
            ${sceneButton('data-sp-reset','Reinicia el muntatge','M4 5v6h6 M4 11a8 8 0 1 1 1 7')}
            ${sceneButton('data-sp-clear-scene','Restableix l’escenari','M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7')}
          </div>
        </div>
      </div>
      <div class="sp-utilities"><label title="Silencia el so"><input type="checkbox" data-sp-mute> Silencia</label><output data-sp-sound>Sense so</output>
      <a href="${guide}" data-sp-guide hidden>Guia de muntatge</a></div>
    </div>
    <div class="cr-program-panel">
      <div class="cr-section-heading cr-project-bar">
        <div class="cr-project-actions" role="group" aria-label="Projecte">
          ${sceneButton('data-sp-clear','Programa nou','M5 3h9l5 5v13H5z M14 3v5h5 M9 14h6 M12 11v6')}
          ${sceneButton('data-sp-open','Obri un projecte','M3 18V5h6l2 2h9v3 M3 19l3-9h16l-3 9z')}
          ${sceneButton('data-sp-export','Descarrega el projecte','M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5')}
          <input hidden type="file" accept=".json,application/json" data-sp-import>
          <select aria-label="Muntatge SPIKE" data-sp-project><option value="">Banc de proves</option>${Object.entries(projects).map(([key,project])=>`<option value="${key}">${project.title}</option>`).join('')}</select>
          <select aria-label="Activitat SPIKE" data-sp-activity><option value="">Tria una activitat</option></select>
          <select aria-label="Exercici" data-sp-exercise hidden disabled><option value="0">Tria primer l’activitat</option></select>
          <button type="button" class="sim-btn sim-btn-primary" data-sp-load-activity hidden>Carrega</button>
          <button type="button" class="sim-btn sim-btn-outline" data-sp-load-example hidden title="Carrega el programa d’exemple">Carrega l’exemple</button>
          ${sceneButton('data-sp-backup hidden','Descarrega el programa anterior','M4 5v6h6 M4 11a8 8 0 1 1 1 7 M12 8v5l3 2')}
        </div>
        ${sceneButton('data-sp-fullscreen hidden','Pantalla completa','M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6')}
      </div>
      <div class="cr-exercise-info sp-brief" data-sp-brief hidden>
        <div class="sp-brief-text">
          <strong data-sp-brief-title></strong>
          <span data-sp-brief-prompt></span>
          <small data-sp-brief-note hidden></small>
        </div>
        <a data-sp-brief-link hidden>Guia i fitxa</a>
      </div>
      <div data-sp-native hidden aria-label="Editor de blocs de SPIKE Prime"></div><p data-sp-native-status role="status"></p>
      <div data-sp-fallback>
      <div class="sp-event">${icon('event')} Quan s’inicia el programa</div>
      <div class="cr-palette-families" role="group" aria-label="Blocs de SPIKE Prime">${palette}</div>
      <div class="cr-edit-feedback"><span data-sp-edit-status role="status"></span><button type="button" class="cr-insert" data-sp-cancel-move hidden>Cancel·la el moviment</button></div>
      <div class="cr-program" data-sp-program></div>
      </div>
      <div class="cr-execution"><div class="cr-run-controls"><button type="button" class="sim-btn sim-btn-primary" data-sp-run>▶ Executa</button><button type="button" class="sim-btn sim-btn-secondary" data-sp-step>Pas a pas</button><button type="button" class="sim-btn sim-btn-outline" data-sp-stop>■ Atura</button></div>
      <p class="cr-status" data-sp-status role="status"></p>
      </div>
    </div>
  </section>`;
}
module.exports={SpikeWorkspace};
