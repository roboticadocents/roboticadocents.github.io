'use strict';
const {ViewControls,Preview3D,sceneButton}=require('./sim-view');
const {definitions,colors,motorPort}=require('../../sim/spike-engine');
const projects=require('../../sim/spike-projects');
const {icon}=require('../../sim/codey-blocks');
function SpikeWorkspace({ guide = 'muntatges-spike/' } = {}){
  const categories={event:'Esdeveniments',motion:'Motor',movement:'Moviment',lights:'Llums',sound:'So',graph:'Gràfic',control:'Control',sensor:'Sensors'};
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
        <label class="sp-port-reading sp-tilt-control">Inclinació del hub <select aria-label="Inclinació del hub" data-sp-tilt><option value="faceup">Cap amunt</option><option value="facedown">Cap avall</option><option value="up">Amunt</option><option value="down">Avall</option><option value="left">Esquerra</option><option value="right">Dreta</option></select></label>
        <div class="sp-instruments">
      <div class="sp-readings">
        <div class="sp-port-reading">Motor <select aria-label="Port del motor" data-sp-motor-port>${motorPort.options.map(([label,key])=>`<option value="${key}">${label}</option>`).join('')}</select> <strong data-sp-angle>0°</strong></div>
        <div data-sp-wheel-reading hidden>Embarcament <strong data-sp-boarding>Cabina 1</strong></div>
        <div data-sp-centrifuge-reading hidden>Centrifugadora <strong data-sp-centrifuge-state>Aturada</strong></div>
        <div data-sp-cart-reading hidden>Recorregut <strong data-sp-cart-travel>0 cm</strong></div>
        <div data-sp-sorter-reading hidden>Inventari <strong data-sp-sorter-total>0 peces</strong></div>
        <div data-sp-airlock-reading hidden>Comporta <strong data-sp-airlock-state>Tancada</strong></div>
        <div data-sp-distance-reading><span data-sp-distance-title>Distància D</span> <strong data-sp-distance-value>Sense objecte</strong></div>
      </div>
          <div class="sp-sensor-inputs" data-sp-sensor-inputs>
            <div class="sp-force-control" data-sp-force-control><button type="button" class="sp-force-btn" data-sp-force-press>Prem B</button><label>Força B <input type="range" min="0" max="10" step="1" value="0" data-sp-force><output data-sp-force-label>0 N</output></label></div>
            <div class="sp-port-reading" data-sp-color-control>Color <select aria-label="Port del sensor de color" data-sp-color-port>${Array.from('ABCDEF',port=>`<option value="${port}">${port}</option>`).join('')}</select><i class="sp-color-sample" aria-hidden="true"></i><select aria-label="Color de la peça" data-sp-color>${colors.map(([label,key])=>`<option value="${key}">${key==='none'?'Sense peça':label}</option>`).join('')}</select></div>
            <div class="sp-port-reading" data-sp-capsule-control hidden>Càpsula <select aria-label="Posició de la càpsula al braç" data-sp-capsule-pos><option value="far">Extrem (14 cm)</option><option value="near">Prop del centre (7 cm)</option></select></div>
          </div>
        </div>
      </div>
      <div class="cr-preview sp-preview">
        ${ViewControls()}
        ${Preview3D('Vista 3D del muntatge de SPIKE Prime',{width:960,height:600})}
      <div class="sp-scene" data-sp-panel="" data-view-planar><svg viewBox="0 0 720 300" role="img" aria-labelledby="sp-scene-title">
        <title id="sp-scene-title">Vista superior del banc de proves amb motor, sensor de força B i sensor de distància</title>
        <rect x="1" y="1" width="718" height="298" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
        <g data-sp-force-press role="button" tabindex="0" aria-label="Prem el sensor de força B" style="cursor:pointer">
          <rect x="28" y="108" width="44" height="38" rx="6" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
          <circle cx="50" cy="127" r="10" fill="#dc2626" data-sp-bench-force/>
        </g>
        <text x="50" y="164" text-anchor="middle" class="sp-svg-label">Força B</text>
        <circle cx="170" cy="135" r="74" fill="#ebf5fd" stroke="#94a3b8" stroke-dasharray="4 5"/>
        <g data-sp-rotor><path d="M170 135v-55" stroke="#2563eb" stroke-width="10" stroke-linecap="round"/><circle cx="170" cy="135" r="14" fill="#155e75"/></g>
        <text x="170" y="248" text-anchor="middle" class="sp-svg-label" data-sp-motor-label>Motor A</text>
        <rect x="249" y="115" width="40" height="40" rx="8" fill="#fff" stroke="#0891b2" stroke-width="2"/>
        <circle cx="276" cy="127" r="5" fill="#0891b2"/><circle cx="276" cy="143" r="5" fill="#0891b2"/>
        <text x="270" y="184" text-anchor="middle" class="sp-svg-label">Sensor D</text>
        <line x1="289" y1="135" x2="412" y2="135" stroke="#0891b2" stroke-width="2" stroke-dasharray="5 5" data-sp-beam/>
        <g data-sp-object><rect x="0" y="113" width="61" height="44" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="30" y="140" text-anchor="middle" class="sp-svg-label">Objecte</text></g>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="centrifuge" data-view-planar hidden><svg viewBox="0 0 520 300" role="img" aria-label="Centrifugadora d’entrenament d’astronautes">
        <rect x="1" y="1" width="518" height="298" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
        <circle cx="260" cy="155" r="104" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5 5"/>
        <circle cx="260" cy="155" r="56" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 4"/>
        <text x="260" y="45" text-anchor="middle" class="sp-svg-label">14 cm</text>
        <text x="260" y="93" text-anchor="middle" class="sp-svg-label">7 cm</text>
        <circle cx="212" cy="112" r="20" fill="#1e293b" stroke="#06b6d4" stroke-width="4"/><circle cx="308" cy="112" r="20" fill="#1e293b" stroke="#06b6d4" stroke-width="4"/>
        <circle cx="212" cy="198" r="20" fill="#1e293b" stroke="#06b6d4" stroke-width="4"/><circle cx="308" cy="198" r="20" fill="#1e293b" stroke="#06b6d4" stroke-width="4"/>
        <rect x="218" y="114" width="84" height="82" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
        <rect x="234" y="128" width="52" height="54" rx="6" fill="#ffffff" stroke="#eab308" stroke-width="2"/>
        <g data-sp-centrifuge-arm>
          <rect x="252" y="147" width="122" height="16" rx="5" fill="#1e293b"/>
          <circle cx="260" cy="155" r="12" fill="#a21caf" stroke="#ffffff" stroke-width="2"/>
          <g transform="translate(260 155)"><g data-sp-centrifuge-capsule transform="translate(104 0)">
            <rect x="-13" y="-17" width="26" height="34" rx="6" fill="#ec4899" stroke="#831843" stroke-width="1.5"/>
            <rect x="-1" y="-12" width="11" height="24" rx="3" fill="#facc15" stroke="#a16207" stroke-width="1.2"/>
            <circle cx="-4" cy="0" r="7" fill="#fde047" stroke="#1e293b" stroke-width="1.5"/>
          </g></g>
        </g>
        <text x="260" y="284" text-anchor="middle" class="sp-svg-label">Motor gran D · Braç giratori · Càpsula astronauta</text>
        <rect x="16" y="14" width="188" height="30" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="110" y="34" text-anchor="middle" class="sp-svg-label" data-sp-centrifuge-badge>Aturada · r=14 cm</text>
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
      <div class="sp-project-scene" data-sp-panel="cart" data-view-planar hidden><svg viewBox="0 0 650 280" role="img" aria-label="Base motriu SPIKE Prime en el corredor de proves">
        <rect x="24" y="55" width="597" height="160" rx="11" fill="#ebf5fd"/>
        <path d="M30 135h586" stroke="#94a3b8" stroke-width="2" stroke-dasharray="12 8"/>
        <line x1="141" y1="230" x2="600" y2="230" stroke="#94a3b8" stroke-width="1.5"/>
        ${[0,25,50,75,100,125,150].map(cm=>`<g transform="translate(${141+cm*2.15} 230)"><line y1="-4" y2="4" stroke="#64748b" stroke-width="1.5"/><text y="18" text-anchor="middle" class="sp-svg-label">${cm}</text></g>`).join('')}
        <text x="530" y="248" class="sp-svg-label">cm</text>
        <rect x="109" y="55" width="32" height="160" fill="#fef3c7" opacity=".7" data-sp-cart-zone/>
        <line x1="141" y1="135" x2="240" y2="135" stroke="#0891b2" stroke-width="2" stroke-dasharray="5 5" data-sp-cart-beam/>
        <g data-sp-cart-target><rect x="0" y="70" width="14" height="130" rx="4" fill="#1e293b"/><rect x="14" y="102" width="10" height="66" rx="3" fill="#a21caf"/></g>
        <g data-sp-cart-body><rect x="8" y="96" width="82" height="78" rx="9" fill="#a21caf"/>
          <rect x="34" y="84" width="34" height="14" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="34" y="172" width="34" height="14" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <rect x="14" y="106" width="66" height="58" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
          <rect x="82" y="114" width="19" height="42" rx="5" fill="#ffffff" stroke="#0891b2" stroke-width="2"/>
          <circle cx="95" cy="126" r="3.5" fill="#0891b2"/><circle cx="95" cy="144" r="3.5" fill="#0891b2"/>
        </g>
        <rect x="24" y="14" width="190" height="30" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="119" y="34" text-anchor="middle" class="sp-svg-label" data-sp-cart-gap>Separació: 95 cm</text>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="sorter" data-view-planar hidden><svg viewBox="0 0 520 300" role="img" aria-label="El guardià del magatzem de peces">
        <rect x="34" y="96" width="120" height="106" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/><text x="94" y="153" text-anchor="middle" class="sp-svg-label">Verd</text><text x="94" y="224" text-anchor="middle" class="sp-svg-label">90° · Esquerra</text>
        <rect x="366" y="96" width="120" height="106" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/><text x="426" y="153" text-anchor="middle" class="sp-svg-label">Roig</text><text x="426" y="224" text-anchor="middle" class="sp-svg-label">270° · Dreta</text>
        <rect x="196" y="40" width="128" height="202" rx="10" fill="#fef9c3" stroke="#eab308" stroke-width="2"/>
        <circle cx="260" cy="142" r="46" fill="#e0f2fe" stroke="#0891b2" stroke-width="2" stroke-dasharray="4 4"/>
        <g data-sp-guardian-head>
          <rect x="232" y="114" width="56" height="56" rx="8" fill="#ffffff" stroke="#eab308" stroke-width="3"/>
          <rect x="242" y="100" width="36" height="16" rx="4" fill="#0f172a"/>
          <circle cx="260" cy="108" r="5" fill="#38bdf8"/>
          <path d="M260 100v-18" stroke="#0891b2" stroke-width="5" stroke-linecap="round"/>
          <circle data-sp-guardian-piece cx="260" cy="74" r="10" fill="#cbd5e1" stroke="#334155" stroke-width="1.5" style="display:none"/>
        </g>
        <g data-sp-force-press role="button" tabindex="0" aria-label="Prem el sensor de força B" style="cursor:pointer">
          <rect x="238" y="196" width="44" height="36" rx="6" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
          <circle cx="260" cy="214" r="9" fill="#dc2626" data-sp-guardian-force/>
        </g>
        <text x="260" y="258" text-anchor="middle" class="sp-svg-label">Motor E · Sensor A · Botó B</text>
        <rect x="16" y="14" width="214" height="30" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="123" y="34" text-anchor="middle" class="sp-svg-label" data-sp-sorter-badge>Esperant peça</text>
      </svg></div>
      <div class="sp-project-scene" data-sp-panel="airlock" data-view-planar hidden><svg viewBox="0 0 520 300" role="img" aria-label="Comporta espacial automàtica">
        <rect x="1" y="1" width="518" height="298" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
        <line x1="60" y1="252" x2="460" y2="252" stroke="#94a3b8" stroke-width="2"/>
        <rect x="148" y="64" width="224" height="188" rx="8" fill="#e0f2fe" stroke="#94a3b8" stroke-dasharray="5 4"/>
        <rect x="130" y="54" width="24" height="198" rx="4" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
        <rect x="366" y="54" width="24" height="198" rx="4" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
        <rect x="126" y="42" width="268" height="24" rx="5" fill="#ec4899" stroke="#be185d" stroke-width="1.5"/>
        <rect x="200" y="20" width="120" height="24" rx="5" fill="#ffffff" stroke="#64748b" stroke-width="1.5"/>
        <text x="260" y="36" text-anchor="middle" class="sp-svg-label">Hub · Motors A / F</text>
        <g data-sp-airlock-door>
          <rect x="156" y="72" width="208" height="148" rx="6" fill="#1e293b" stroke="#0891b2" stroke-width="4"/>
          <rect x="172" y="92" width="176" height="20" rx="4" fill="#facc15" opacity=".9"/>
          <line x1="176" y1="148" x2="344" y2="148" stroke="#38bdf8" stroke-width="3" stroke-dasharray="8 6"/>
        </g>
        <g data-sp-force-press role="button" tabindex="0" aria-label="Prem el sensor de força B" style="cursor:pointer">
          <rect x="76" y="196" width="44" height="38" rx="6" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
          <circle cx="98" cy="215" r="10" fill="#dc2626" data-sp-airlock-force/>
        </g>
        <text x="98" y="248" text-anchor="middle" class="sp-svg-label">Força B</text>
        <rect x="400" y="196" width="44" height="38" rx="6" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
        <circle cx="422" cy="215" r="10" fill="#cbd5e1" data-sp-airlock-color/>
        <text x="422" y="248" text-anchor="middle" class="sp-svg-label">Color C</text>
        <rect x="234" y="226" width="52" height="26" rx="5" fill="#ffffff" stroke="#0891b2" stroke-width="2"/>
        <circle cx="249" cy="239" r="4" fill="#0891b2"/><circle cx="271" cy="239" r="4" fill="#0891b2"/>
        <text x="260" y="274" text-anchor="middle" class="sp-svg-label" data-sp-airlock-dist>Distància D</text>
        <rect x="12" y="12" width="178" height="28" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="101" y="30" text-anchor="middle" class="sp-svg-label" data-sp-airlock-badge>Comporta tancada</text>
      </svg></div>
        <div class="sp-world-bar">
          <div class="sp-environment">
      <div class="sp-object-controls" data-sp-distance-controls><label><input type="checkbox" data-sp-present> Objecte</label><label><span data-sp-range-label>Distància de l’objecte</span> <output data-sp-distance-label>80 cm</output><input type="range" min="5" max="200" step="1" value="80" data-sp-distance></label></div>
          </div>
          <div class="sp-world-actions" role="group" aria-label="Escenari">
            ${sceneButton('data-sp-reset','Reinicia el muntatge','M4 5v6h6 M4 11a8 8 0 1 1 1 7')}
            ${sceneButton('data-sp-clear-scene','Restableix l’escenari','M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7')}
          </div>
        </div>
      </div>
      <div class="sp-barchart" data-sp-barchart hidden aria-label="Gràfic de barres de l’inventari">
        <div class="sp-barchart-head">Gràfic de barres · Inventari</div>
        <div class="sp-barchart-cols">
          ${[['green','Verd','#22c55e'],['red','Roig','#ef4444'],['blue','Blau','#2563eb'],['yellow','Groc','#eab308'],['violet','Violeta','#8b5cf6'],['azure','Blau cel','#38bdf8']].map(([key,label,hex])=>`<div class="sp-barchart-col"><output data-sp-bar-val="${key}">0</output><div class="sp-barchart-track"><i data-sp-bar="${key}" style="background:${hex};height:0%"></i></div><span>${label}</span></div>`).join('')}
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
