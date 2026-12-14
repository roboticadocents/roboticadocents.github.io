'use strict';
const {Document}=require('../layout/document');

const guideStudio=`
 <section class="sp-guide-studio" data-sp-guide-app aria-label="Visor 3D pas a pas">
  <div class="sp-guide-tabs" role="group" aria-label="Tria un muntatge" data-sp-guide-tabs></div>
  <div class="sp-guide-grid">
   <div class="sp-guide-stage">
    <div class="sp-guide-toolbar">
     <div class="sp-guide-camera" role="group" aria-label="Controls de càmera 3D">
      <button type="button" data-view-step title="Torna a la càmera recomanada del pas" aria-label="Vista del pas">Vista del pas</button>
      <button type="button" data-view-preset="front" title="Vista frontal" aria-label="Vista frontal">Davant</button>
      <button type="button" data-view-preset="back" title="Vista posterior" aria-label="Vista posterior">Darrere</button>
      <button type="button" data-view-preset="side" title="Vista lateral" aria-label="Vista lateral">Costat</button>
      <button type="button" data-view-top title="Vista superior" aria-label="Vista superior">Dalt</button>
      <button type="button" data-view-turn="-1" title="Gira a l’esquerra" aria-label="Gira a l’esquerra">↺</button>
      <button type="button" data-view-turn="1" title="Gira a la dreta" aria-label="Gira a la dreta">↻</button>
      <button type="button" data-view-zoom="1" title="Apropa" aria-label="Apropa">+</button>
      <button type="button" data-view-zoom="-1" title="Allunya" aria-label="Allunya">−</button>
     </div>
     <div class="sp-guide-aids" role="group" aria-label="Ajuda visual">
      <label class="sp-toggle"><input type="checkbox" data-sp-toggle-highlight checked><span>Ressalta peces noves</span></label>
      <label class="sp-toggle"><input type="checkbox" data-sp-toggle-autocam checked><span>Càmera automàtica</span></label>
      <button type="button" class="sp-replay-btn" data-view-replay title="Torna a animar l’encaix de les peces noves (tecla R)" aria-label="Repeteix encaix">Repeteix encaix</button>
     </div>
    </div>
    <div class="sp-canvas-wrap">
     <canvas width="960" height="560" data-sp-guide-canvas aria-label="Vista 3D interactiva del pas de muntatge"></canvas>
     <p class="sp-sub-badge" data-sp-sub-badge hidden></p>
     <p class="sp-guide-status" data-sp-guide-status role="status">Carregant visor 3D…</p>
    </div>
    <div class="sp-progress-track" aria-hidden="true"><div class="sp-progress-fill" data-sp-progress></div></div>
    <div class="sp-guide-stepbar">
     <button type="button" class="sp-step-btn" data-sp-step-prev>◀ Pas anterior</button>
     <div class="sp-step-pills" data-sp-step-pills role="group" aria-label="Passos del muntatge"></div>
     <button type="button" class="sp-step-btn" data-sp-step-next>Pas següent ▶</button>
     <button type="button" class="sp-step-btn sp-step-all" data-sp-step-all>Model complet</button>
    </div>
   </div>
   <aside class="sp-guide-sidebar">
    <div class="sp-step-meta" data-sp-step-meta></div>
    <h2 class="sp-guide-step-title" data-sp-step-title>Passos de muntatge</h2>
    <p class="sp-guide-step-desc" data-sp-step-desc></p>
    <p class="sp-guide-step-check" data-sp-step-check hidden></p>
    <h3>Peces d’aquest pas</h3>
    <ul class="sp-parts-list" data-sp-step-parts></ul>
    <details class="sp-bom-details">
     <summary data-sp-bom-summary>Inventari complet de peces</summary>
     <ul class="sp-parts-list" data-sp-bom-list></ul>
    </details>
    <p class="sp-guide-sim-action">
     <a class="btn-primary" href="../?robot=spike" data-sp-guide-sim-link>Obri al simulador</a>
     <a class="sp-guide-pdf-btn" href="https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0072_E40_SPIKE_PRI_Entrenamiento_de_astronautas.pdf" target="_blank" rel="noopener" data-sp-guide-pdf-link>Guia original (PDF · Escola 4.0)</a>
    </p>
   </aside>
  </div>
 </section>
 <script type="module" src="../spike-guide.js?v=20"></script>`;

const modelGuides=`
 <section id="indicador-torns">
  <h2>Indicador de torns</h2>
  <p>Per construir l’indicador de vent de LEGO Education, segueix els dos llibrets originals. L’activitat de torns i el seu model al simulador estan pendents de revisió.</p>
  <ul id="indicador-vent">
   <li><a href="https://assets.education.lego.com/v3/assets/blt293eea581807678a/blt4d46952fff51cf5f/5ec9093e15b57c6108323939/wind-speed-bi-pdf-book1of2.pdf">Llibret 1 · Base i placa (PDF)</a></li>
   <li><a href="https://assets.education.lego.com/v3/assets/blt293eea581807678a/blta3fdb404bd9b85a8/5ec909545b71b945b1213bb1/wind-speed-bi-pdf-book2of2.pdf">Llibret 2 · Agulla (PDF)</a></li>
  </ul>
 </section>
 <section id="entrenament-astronautes">
  <h2>Entrenament d’astronautes</h2>
  <p>Centrifugadora d’entrenament espacial adaptada 100 % al kit SPIKE Prime 45678 del recurs <a href="https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0072_E40_SPIKE_PRI_Entrenamiento_de_astronautas.pdf" target="_blank" rel="noopener">Entrenamiento de astronautas</a> d’Escola 4.0 (Generalitat Valenciana, CC BY-SA 4.0): base estable amb quatre rodes i marc 11×15, motor angular gran al port D, braç doble de 15M i càpsula desplaçable amb minifigura astronauta.</p>
  <p class="sp-guide-ports"><span>Ports: Port D</span><span>7 passos</span></p>
   <ol class="sp-build-steps">
    <li data-step="1"><span class="sp-step-head">Base estable amb quatre rodes i marc 11×15</span><p class="sp-step-body">Col·loca les quatre rodes cian i negres planes damunt la taula i acobla-les als cantons del marc blau cel 11×15 amb quatre passadors-eix beix apuntant cap amunt.</p><p class="sp-step-check">Comprova: les quatre rodes recolzen planes i el marc queda anivellat i molt estable.</p></li>
    <li data-step="2"><span class="sp-step-head">Dues bigues blau cel 13M de reforç</span><p class="sp-step-body">Fixa les dues bigues blau cel de 13M transversalment damunt dels dos extrems del marc 11×15 amb quatre passadors negres perquè l’estructura no flexione.</p><p class="sp-step-check">Comprova: cada biga de 13M sobreïx un forat per cada costat del marc.</p></li>
    <li data-step="3"><span class="sp-step-head">Hub gran SPIKE Prime al centre</span><p class="sp-step-body">Situa el Hub gran al centre de la base amb la matriu 5×5 cap amunt i assegura’l als laterals del marc mitjançant dos connectors perpendiculars gris clar, dos passadors negres i dos passadors blaus 3M.</p><p class="sp-step-check">Comprova: el Hub queda ben centrat i les connexions dels ports laterals resten accessibles.</p></li>
    <li data-step="4"><span class="sp-step-head">Suports laterals i motor angular gran al port D</span><p class="sp-step-body">Aixeca quatre bigues en L blau cel 3×5 des dels laterals sobre dos connectors gris clar 48989 i subjecta el motor angular gran connectat al port D al centre superior, amb el rotor blau mirant cap amunt.</p><p class="sp-step-check">Comprova: el rotor blau del motor D apunta verticalment cap amunt i gira sense fregar el Hub.</p></li>
    <li data-step="5"><span class="sp-step-head">Submuntatge: braç giratori doble 15M</span><p class="sp-step-body">En un espai lliure de la taula, uneix dues bigues negres de 15M en paral·lel amb un connector magenta 3×3 a dalt en un extrem i un altre a baix cap a la meitat del braç, travessant el centre del rotor amb l’eix negre 4M.</p><p class="sp-step-check">Comprova: tota la cara superior de la meitat exterior del braç queda plana per poder desplaçar la càpsula.</p></li>
    <li data-step="6"><span class="sp-step-head">Submuntatge: càpsula de l’astronauta</span><p class="sp-step-body">Munta la base magenta de 5M, els quatre connectors perpendiculars gris clar, els pilars grocs de 3M amb el respatller groc 2×4, la barra frontal amb l’eix 4M i dos casquets gris clar, i col·loca la minifigura astronauta dreta mirant cap al centre.</p><p class="sp-step-check">Comprova: l’astronauta queda subjectat dins la càpsula i els dos passadors inferiors apunten cap avall.</p></li>
    <li data-step="7"><span class="sp-step-head">Acoblament del braç i la càpsula al motor D</span><p class="sp-step-body">Encaixa l’eix vertical del braç doble al centre del rotor blau del motor D i fixa la càpsula a l’extrem exterior del braç (o més prop del centre al repte 4 per comparar el recorregut).</p><p class="sp-step-check">Comprova: el braç gira els 360° sense col·lisionar amb el Hub ni amb la base.</p></li>
   </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#entrenament-astronautes">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=centrifuge">Obri la centrifugadora al simulador</a> · <a href="https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0072_E40_SPIKE_PRI_Entrenamiento_de_astronautas.pdf" target="_blank" rel="noopener">Guia original (PDF · Escola 4.0)</a></p>
 </section>

 <section id="sinia">
  <h2>Sínia de sis cabines</h2>
  <p>Sínia de sis cabines adaptada 100 % al kit SPIKE Prime 45678, amb bastidor estabilitzador, motor mitjà al port F, caixa reductora composta 1:9 (dues etapes 12T → 36T) i sensor de distància esquerre al port D.</p>
  <p class="sp-guide-ports"><span>Ports: Port D · Port F</span><span>10 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Hub frontal groc i bastidor base</span><p class="sp-step-body">Col·loca el Hub dret amb la cara groga cap endavant i fixa al front la biga horitzontal superior magenta d’11M, les dues magenta de 5M, les dues en L blau cel 3×5, la biga magenta inferior d’11M, els dos braços grocs angulats 3×7 i la columna frontal magenta d’11M al centre.</p><p class="sp-step-check">Comprova: la biga magenta inferior i els extrems grocs estabilitzen el Hub pla damunt la taula.</p></li>
   <li data-step="2"><span class="sp-step-head">Torre vertical i ancoratge superior</span><p class="sp-step-body">Travessa el centre amb la biga d’empalme magenta de 5M i tres passadors blaus llargs, fixa dalt del Hub el travesser negre de 9M amb la L blau cel 3×5, la biga groga de 3M i el bloc negre 3×3, i aixeca la torre vertical negra de 15M amb les bigues magenta d’11M i 5M.</p><p class="sp-step-check">Comprova: la torre queda ancorada al Hub pel davant i per dalt per rebre els eixos de la reductora i de la roda.</p></li>
   <li data-step="3"><span class="sp-step-head">Motor mitjà port F i suports en L</span><p class="sp-step-body">Fixa el motor angular mitjà del port F darrere de la torre central amb el rotor cap endavant, ancorat mitjançant el connector negre 3×3 i les dues bigues en L blau cel 3×5.</p><p class="sp-step-check">Comprova: la sortida del motor queda alineada horitzontalment amb l’eix inferior de la reductora.</p></li>
   <li data-step="4"><span class="sp-step-head">Caixa reductora composta 1:9 (12T → 36T ×2)</span><p class="sp-step-body">Munta el primer pinyó negre 12T sobre l’eix 4M del motor fins a una corona 36T negra en l’eix intermedi 4M, acobla un segon 12T al davant i enllaça’l amb la segona corona 36T negra sobre l’eix 8M superior entre dos casquets gris clar.</p><p class="sp-step-check">Comprova: en girar el motor F a mà, cada volta completa de la roda necessita nou voltes del motor.</p></li>
   <li data-step="5"><span class="sp-step-head">Sensor de distància al port D (esquerra)</span><p class="sp-step-body">Fixa la biga blau cel de 7M al costat esquerre del Hub amb passadors negres i connecta-hi el sensor de distància del port D mirant horitzontalment cap a l’esquerra.</p><p class="sp-step-check">Comprova: les dues finestres del sensor apunten cap a fora a l’esquerra sense obstacles al davant.</p></li>
   <li data-step="6"><span class="sp-step-head">Polia negra i sis passadors</span><p class="sp-step-body">Inserix a l’eix 8M la polia negra de 6 forats arran dels braços i col·loca-hi els sis passadors negres apuntant cap endavant.</p><p class="sp-step-check">Comprova: la polia gira solidària amb l’eix 8M i els sis passadors apunten nets endavant.</p></li>
   <li data-step="7"><span class="sp-step-head">Braços radials blau cel 7M i eixos-passador</span><p class="sp-step-body">Encaixa els sis braços radials blau cel de 7M sobre els sis passadors de la polia negra i inserix a cada punta un eix-passador negre 2M.</p><p class="sp-step-check">Comprova: els sis radis queden repartits cada 60° amb els eixos lliures per penjar les cabines.</p></li>
   <li data-step="8"><span class="sp-step-head">Anell hexagonal groc i disc central</span><p class="sp-step-body">Uneix els braços veïns formant un anell hexagonal amb les sis bigues grogues de 3M alternades en dos plans i fixades amb sis passadors blaus llargs; apila els dos maons rodons blancs 2×2 sobre la punta de l’eix 8M i encaixa-hi al davant el disc transparent 6×6 amb la rajola d’espiral.</p><p class="sp-step-check">Comprova: l’anell groc trava els sis radis i el disc transparent queda subjectat a la columna blanca sobre l’eix.</p></li>
   <li data-step="9"><span class="sp-step-head">Submuntatge: cabina (×6)</span><p class="sp-step-body">Construeix sis cabines unint un connector perpendicular gris clar 3M i dos passadors-eix beix a dos maons Technic 2×4 apilats (verd, roig, groc, magenta, blau i magenta-groc).</p><p class="sp-step-check">Comprova: el forat central del connector gris 3M queda lliure per bascular sobre l’eix de la roda.</p></li>
   <li data-step="10"><span class="sp-step-head">Col·locació de les sis cabines</span><p class="sp-step-body">Penja cada cabina sobre el seu eix-passador negre a l’extrem dels braços blau cel i trava-la pel davant amb un casquet gris clar 1M perquè no isca en girar.</p><p class="sp-step-check">Comprova: fes girar la roda i verifica que totes sis cabines es mantenen verticals per gravetat sense fregar el Hub ni els radis.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#sinia">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=wheel">Obri la sínia al simulador</a> · <a href="https://blog.naver.com/subeen40/223212140282" target="_blank" rel="noopener">Guia original (subeen40)</a> · <a href="https://education.lego.com/v3/assets/blt293eea581807678a/blt28cad37f1f002fd3/5f8801b982eaa522ca601c89/le_spike_prime_element_overview.pdf" target="_blank" rel="noopener">Inventari de peces (PDF · LEGO)</a></p>
 </section>

 <section id="carreto">
  <h2>Base motriu SPIKE Prime</h2>
  <p>Base motriu oficial de LEGO Education SPIKE Prime (<em>Driving Base 1</em>, kit 45678) amb dos motors mitjans de tracció als ports C (esquerre) i D (dret), roda boja esfèrica posterior i sensor de distància frontal al port F davant del suport d’obstacle.</p>
  <p class="sp-guide-ports"><span>Ports: Port C · Port D · Port F</span><span>8 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Bastidor magenta 7×11, motors C/D i eixos 3M</span><p class="sp-step-body">Fixa els sis passadors negres damunt del marc magenta 7×11 i acobla els dos motors mitjans enfrontats (port C a l’esquerra i port D a la dreta), inserint un eix groc de 3M a cada rotor.</p><p class="sp-step-check">Comprova: les dues sortides d’eix queden alineades i paral·leles al davant del bastidor.</p></li>
   <li data-step="2"><span class="sp-step-head">Hub gran sobre els motors</span><p class="sp-step-body">Inserix vuit passadors negres damunt les carcasses dels motors i assenta-hi el Hub gran centrat amb els cables C i D connectats als laterals.</p><p class="sp-step-check">Comprova: el Hub reposa pla damunt dels motors i deixa els ports lliures pels dos costats.</p></li>
   <li data-step="3"><span class="sp-step-head">Submuntatge: roda boja esfèrica posterior</span><p class="sp-step-body">Encaixa a pressió la bola blanca de 19 mm dins del cossiol del suport blau cel 5×3 fins que gire lliurement sense caure.</p><p class="sp-step-check">Comprova: la bola roda suaument en totes les direccions.</p></li>
   <li data-step="4"><span class="sp-step-head">Acoblament de la roda boja sota el Hub</span><p class="sp-step-body">Subjecta el connector magenta 3×3 sota la part posterior del Hub i travessa’l fins al suport de la roda boja amb dos passadors blaus llargs de 3M.</p><p class="sp-step-check">Comprova: la bola posterior queda alineada a la part posterior sense fregar el bastidor magenta.</p></li>
   <li data-step="5"><span class="sp-step-head">Dues bigues laterals negres de 15M</span><p class="sp-step-body">Fixa quatre passadors negres a cada vora lateral del Hub i acobla-hi les dues bigues negres de 15M sobresortint cap endavant.</p><p class="sp-step-check">Comprova: totes dues bigues queden simètriques i sense obstruir els ports laterals ni els cables.</p></li>
   <li data-step="6"><span class="sp-step-head">Rodes motrius grans de 56 mm</span><p class="sp-step-body">Introdueix les dues rodes de 56 mm amb pneumàtic blau cel sobre els eixos grocs dels motors C i D.</p><p class="sp-step-check">Comprova: el robot recolza estable sobre les dues rodes motrius i la bola posterior al mateix nivell.</p></li>
   <li data-step="7"><span class="sp-step-head">Sensor de distància frontal al port F</span><p class="sp-step-body">Fixa la biga blau cel de 7M transversalment sobre el front del Hub amb dos passadors negres i acobla-hi al damunt el sensor de distància (port F) mirant cap endavant.</p><p class="sp-step-check">Comprova: les dues finestres del sensor apunten al front per damunt del bastidor sense obstacles al davant.</p></li>
   <li data-step="8"><span class="sp-step-head">Element a part: suport d’obstacle</span><p class="sp-step-body">Construeix el suport vertical unint la base magenta d’11M, dues L-bigues blau cel 3×5, el masteler negre de 15M, el reforç groc de 3M i els dos panells negres 3×11 davant de la trajectòria.</p><p class="sp-step-check">Comprova: el panell vertical s’alça ferm damunt la taula a l’alçada del sensor frontal.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#carreto">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=cart">Obri la base motriu al simulador</a> · <a href="https://assets.education.lego.com/v3/assets/blt293eea581807678a/blt06873e1b438a0d7e/5ec8e66f033ad5045f4c79a6/driving-base-bi-pdf-book1of1.pdf" target="_blank" rel="noopener">Guia original (PDF · LEGO Education)</a></p>
 </section>

 <section id="classificador">
  <h2>El guardià del magatzem de peces</h2>
  <p>Guardià giratori amb motor a la base (port E), sensor de color al cap (port A) i sensor de força frontal (port B) entre dos contenidors laterals. Adaptació 100 % al kit SPIKE Prime 45678 del recurs <a href="https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0124_E40_SPIKE_El_guardian_del_almacen_de_piezas.pdf" target="_blank" rel="noopener">El guardián del almacén de piezas</a> d’Escola 4.0 (Generalitat Valenciana, CC BY-SA 4.0).</p>
  <p class="sp-guide-ports"><span>Ports: Port E · Port A · Port B</span><span>6 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Base central i marcs dels contenidors</span><p class="sp-step-body">Uneix els dos marcs blau cel 11×15 als costats de la placa base groga 11×19 mitjançant quatre passadors negres.</p><p class="sp-step-check">Comprova: tota la base recolza plana sobre la taula amb els dos contenidors simètrics.</p></li>
   <li data-step="2"><span class="sp-step-head">Contenidors verd i roig amb pilars posteriors</span><p class="sp-step-body">Construeix els laterals dels contenidors amb quatre bigues magenta d’11M, dues bigues negres de 15M i els dos panells verticals negres 3×11 al darrere; posa un maó verd (2×4) a l’esquerre i un de roig al dret.</p><p class="sp-step-check">Comprova: cada contenidor queda tancat amb els colors de referència al centre.</p></li>
   <li data-step="3"><span class="sp-step-head">Motor giratori al port E i corona 36T</span><p class="sp-step-body">Fixa el motor mitjà del port E al centre de la placa groga amb tres passadors negres i encaixa l’eix negre 4M amb la corona dentada de 36 dents damunt.</p><p class="sp-step-check">Comprova: la corona 36T gira lliurement damunt la placa base.</p></li>
   <li data-step="4"><span class="sp-step-head">Submuntatge: cos del guardià</span><p class="sp-step-body">Munta a part el cos del guardià unint dues bigues blau cel de 7M a la base, el Hub gran en vertical amb la matriu LED mirant endavant, dos braços laterals blau cel de 7M, la biga magenta de 5M al coll i el sensor de color (port A) coronant el cap.</p><p class="sp-step-check">Comprova: la matriu LED i el sensor de color apunten junts cap al front i tot el conjunt és estable.</p></li>
   <li data-step="5"><span class="sp-step-head">Acoblament del guardià a la base</span><p class="sp-step-body">Encaixa el cos del guardià damunt la corona 36T del motor E amb la cara orientada cap endavant (0°).</p><p class="sp-step-check">Comprova: en girar el motor E, tot el guardià rota a esquerra (90°) i dreta (270°) sense topar amb els contenidors.</p></li>
   <li data-step="6"><span class="sp-step-head">Sensor de força al port B</span><p class="sp-step-body">Fixa el sensor de força (port B) davant del guardià sobre la placa groga amb dos passadors negres i remata el polsador amb l’eix roig 2M, la placa rodona blau cel 2×2 i la rajola blanca d’espiral.</p><p class="sp-step-check">Comprova: el botó frontal queda accessible per buidar l’inventari sense destorbar el gir del guardià.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#classificador">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=sorter">Obri el guardià al simulador</a> · <a href="https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0124_E40_SPIKE_El_guardian_del_almacen_de_piezas.pdf" target="_blank" rel="noopener">Guia original (PDF · Escola 4.0)</a></p>
 </section>

 <section id="comporta-espacial">
  <h2>Comporta espacial</h2>
  <p>Comporta corredissa vertical accionada per dos motors als ports A i F amb sensors de força (port B), color (port C) i distància (port D). Adaptació 100 % al kit SPIKE Prime 45678 del recurs <a href="https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0079_E40_SPIKE_PRI_Compuertas_espaciales.pdf" target="_blank" rel="noopener">Compuertas espaciales</a> d’Escola 4.0 (Generalitat Valenciana, CC BY-SA 4.0).</p>
  <p class="sp-guide-ports"><span>Ports: Port A · Port F · Port B · Port C · Port D</span><span>8 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Parets laterals i marcs del sostre</span><p class="sp-step-body">Uneix les dues parets verticals grogues 11×19 amb els dos marcs magenta 7×11 del sostre posterior i el marc blau cel 11×15 del sostre frontal mitjançant passadors negres.</p><p class="sp-step-check">Comprova: el pòrtic recolza pla sobre la taula i deixa un passadís central simètric.</p></li>
   <li data-step="2"><span class="sp-step-head">Carrils inferiors i brancals frontals</span><p class="sp-step-body">Reforça la base exterior amb les dues bigues negres de 15M i munta els brancals frontals amb quatre connectors magenta 3×3 i dues bigues blau cel de 7M.</p><p class="sp-step-check">Comprova: l’estructura queda rígida amb brancals simètrics sense obstruir el buit de pas.</p></li>
   <li data-step="3"><span class="sp-step-head">Hub gran al sostre</span><p class="sp-step-body">Fixa el Hub gran centrat damunt els marcs magenta del sostre amb quatre passadors negres i la matriu LED orientada cap amunt.</p><p class="sp-step-check">Comprova: tots sis ports queden accessibles des dels laterals del pòrtic.</p></li>
   <li data-step="4"><span class="sp-step-head">Motors angulars mitjans als ports A i F</span><p class="sp-step-body">Muntem el motor del port A a la cantonada superior esquerra i el del port F a la dreta, fixant-los amb quatre passadors negres cadascun i els discos giratoris mirant cap enfora.</p><p class="sp-step-check">Comprova: tots dos rotors queden alineats a la mateixa alçada per accionar la fulla alhora.</p></li>
   <li data-step="5"><span class="sp-step-head">Submuntatge: fulla de la comporta i sensor D</span><p class="sp-step-body">Munta a part la fulla unint els dos braços blau cel de 7M, els connectors grisos, dues bigues negres de 9M, dos connectors negres 3×3, el marc obert negre 5×7, dos panells negres 3×11, quatre reforços grocs de 3M i el sensor de distància (port D) fixat amb dos passadors negres al centre frontal dels panells perquè puge amb la comporta.</p><p class="sp-step-check">Comprova: la fulla forma un panell compacte amb el sensor D centrat al davant i els braços preparats als laterals.</p></li>
   <li data-step="6"><span class="sp-step-head">Acoblament de la comporta als motors A i F</span><p class="sp-step-body">Acobla els braços blau cel de la comporta sobre els rotors exteriors dels motors A i F en posició vertical tancada (0°). Configura la parella A i F al programa i mou-la 90° cap avant per obrir i cap arrere per tancar.</p><p class="sp-step-check">Comprova els sentits amb els braços desacoblats abans de connectar-los. En el simulador, A gira en sentit antihorari i F en sentit horari per obrir.</p></li>
   <li data-step="7"><span class="sp-step-head">Sensor de força al port B</span><p class="sp-step-body">Acobla el sensor de força (port B) al lateral frontal esquerre amb passadors blaus llargs i remata el polsador amb l’eix roig 2M, la placa rodona 2×2 blau cel i la rajola blanca d’espiral.</p><p class="sp-step-check">Comprova: el polsador frontal sobresurt net al costat esquerre sense interferir amb la fulla.</p></li>
   <li data-step="8"><span class="sp-step-head">Sensor de color al port C</span><p class="sp-step-body">Fixa el sensor de color (port C) al lateral frontal dret mirant cap endavant amb dos passadors blaus llargs.</p><p class="sp-step-check">Comprova: el sensor de color apunta net al davant i el pas inferior queda completament lliure quan la comporta puja.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#comporta-espacial">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=airlock">Obri la comporta al simulador</a> · <a href="https://portal.edu.gva.es/escola40/wp-content/uploads/sites/2024/2026/12/0079_E40_SPIKE_PRI_Compuertas_espaciales.pdf" target="_blank" rel="noopener">Guia original (PDF · Escola 4.0)</a></p>
 </section>

 <section id="banc">
  <h2>Banc de proves</h2>
  <p>Muntatge base per practicar angles, velocitats, polsacions i lectures de distància amb el motor al port A, el sensor de força al port B i el sensor de distància al port D.</p>
  <p class="sp-guide-ports"><span>Ports: Port A · Port B · Port D</span><span>7 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Placa base i passadors de fixació</span><p class="sp-step-body">Col·loca la placa base groga 11×19 plana damunt la taula i inserix quatre passadors negres al costat esquerre.</p><p class="sp-step-check">Comprova: els passadors guien el muntatge exacte del Hub sobre la placa.</p></li>
   <li data-step="2"><span class="sp-step-head">Hub gran a l’esquerra</span><p class="sp-step-body">Encaixa el Hub gran a l’esquerra de la placa base aprofitant els quatre passadors, amb la matriu 5×5 i els botons cap amunt.</p><p class="sp-step-check">Comprova: tota la meitat dreta de la placa base queda lliure per a l’actuador i el sensor.</p></li>
   <li data-step="3"><span class="sp-step-head">Motor angular mitjà al port A</span><p class="sp-step-body">Connecta el motor mitjà al port A i fixa’l sobre la placa base amb tres passadors negres i el disc giratori orientat cap amunt.</p><p class="sp-step-check">Comprova: el cable queda dirigit cap al Hub sense molestar el gir.</p></li>
   <li data-step="4"><span class="sp-step-head">Submuntatge: braç indicador</span><p class="sp-step-body">Munta a part el braç indicador travessant la biga negra de 9M amb l’eix 4M i el casquet gris, i fixa la punta groga de 3M amb dos passadors negres.</p><p class="sp-step-check">Comprova: l’eix sobresurt per sota per connectar-lo al motor A i la punta groga marca clarament l’angle.</p></li>
   <li data-step="5"><span class="sp-step-head">Acoblament del braç sobre el motor A</span><p class="sp-step-body">Inserix l’eix del braç indicador al disc central del motor A en posició frontal de referència.</p><p class="sp-step-check">Comprova: el braç pot girar completament sense col·lisionar amb el Hub ni amb la placa.</p></li>
   <li data-step="6"><span class="sp-step-head">Sensor D i objecte de prova</span><p class="sp-step-body">Fixa dos connectors negres 3×3 a la vora dreta amb quatre passadors, acobla-hi el sensor de distància (port D) amb dos passadors més i posa la torre blava de maons 2×4 davant.</p><p class="sp-step-check">Comprova: en desplaçar l’objecte davant del sensor, varia la lectura sense interferència del braç.</p></li>
   <li data-step="7"><span class="sp-step-head">Sensor de força al port B</span><p class="sp-step-body">Fixa el sensor de força (port B) al centre frontal de la placa groga amb dos passadors negres, entre el Hub i el motor A, i remata el polsador amb l’eix roig 2M, la placa rodona 2×2 blau cel i la rajola blanca d’espiral.</p><p class="sp-step-check">Comprova: el botó frontal queda accessible per prémer-lo sense interferir amb el gir del braç indicador.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#banc">Mostra en 3D</button> · <a href="../?robot=spike">Obri el banc de proves al simulador</a> · <a href="https://education.lego.com/v3/assets/blt293eea581807678a/blt28cad37f1f002fd3/5f8801b982eaa522ca601c89/le_spike_prime_element_overview.pdf" target="_blank" rel="noopener">Inventari de peces (PDF · LEGO)</a></p>
 </section>`;

const barrierGuide=` <section id="barrera"><h2>Barrera de taula</h2>
 <p>Material propi del taller anterior. El motor mou un braç de cartó i el sensor detecta una capsa que s’hi acosta. Connecta el <strong>motor al port A</strong> i el <strong>sensor de distància al D</strong>.</p>
 <h3>Peces i materials</h3><ul>
 <li>1 hub SPIKE Prime carregat, 1 motor angular gran i 1 sensor de distància.</li>
 <li>1 eix Technic de 4 mòduls i 1 roda dentada cònica de 36 dents amb forat en creu. La roda fa de suport del cartó.</li>
 <li>1 base de cartó rígid de 30 × 20 cm, 1 capsa rígida de 8 × 6 × 5 cm per elevar el motor i 1 braç de cartolina de 14 × 2 cm.</li>
 <li>2 gomes amples, cinta de paper, cinta de doble cara, regle i 1 capsa menuda per fer d’objecte de prova.</li>
 </ul>
 <figure><svg viewBox="0 0 760 360" role="img" aria-labelledby="build-title build-desc"><title id="build-title">Esquema de muntatge i connexions</title><desc id="build-desc">Hub fix a l’esquerra. El port A va al motor del suport central. El braç s’uneix directament a l’eix horitzontal i gira cap amunt. El port D va al sensor frontal, fora de la trajectòria del braç.</desc>
 <rect x="1" y="1" width="758" height="358" rx="16" fill="#f8fafc" stroke="#cbd5e1"/><path d="M50 300H710" stroke="#94a3b8" stroke-width="4"/>
 <rect x="75" y="215" width="115" height="85" rx="14" fill="#fde047" stroke="#a16207" stroke-width="2"/><text x="100" y="247">Hub fix</text><text x="100" y="278">A · D</text>
 <path d="M190 250C230 180 270 250 315 205M190 275C260 320 330 330 345 265" stroke="#64748b" stroke-width="4" fill="none"/>
 <rect x="290" y="210" width="50" height="90" rx="8" fill="#fde047" stroke="#a16207" stroke-width="2"/><rect x="315" y="195" width="230" height="20" rx="5" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/>
 <path d="M315 205V45" stroke="#64748b" stroke-dasharray="5 5" stroke-width="2"/><path d="M315 100a105 105 0 0 1 105 105" stroke="#0891b2" fill="none" stroke-width="2"/><circle cx="315" cy="205" r="21" fill="#06b6d4" stroke="#155e75" stroke-width="2"/><path d="M302 205h26M315 192v26" stroke="#fff" stroke-width="5"/>
 <rect x="328" y="248" width="35" height="30" rx="6" fill="#fff" stroke="#0891b2" stroke-width="2"/><circle cx="351" cy="258" r="5" fill="#0891b2"/><circle cx="351" cy="270" r="5" fill="#0891b2"/><path d="M368 264H650" stroke="#0891b2" stroke-dasharray="5 5" stroke-width="2"/>
 <text x="345" y="65">90° · oberta</text><text x="485" y="180">Braç lleuger · 0°</text><text x="50" y="60">A → motor angular</text><text x="50" y="88">D → distància</text><text x="470" y="295">Sensor frontal lliure</text><text x="270" y="332">Base i suport rígids</text></svg>
 <figcaption>Vista lateral del muntatge. L’eix queda horitzontal i el braç s’alça en el pla del dibuix.</figcaption></figure>
 <h3>Passos de muntatge</h3><ol class="sp-build-steps">
 <li><p>Col·loca la base amb el costat llarg davant teu. Fixa la capsa de suport al centre amb cinta de doble cara. Situa el hub a l’esquerra, amb els botons accessibles.</p></li>
 <li><p>Posa el motor damunt de la capsa amb el disc giratori orientat cap a tu i arran de la cara anterior del suport. Passa les dues gomes al voltant del suport i del cos del motor. Deixa lliure el disc. Connecta el cable al port A i fixa el sobrant a la base amb cinta.</p></li>
 <li><p>Amb el motor aturat, introdueix l’eix en creu al centre del disc i posa la roda dentada a l’extrem lliure. Deixa un xicotet espai entre la roda i la carcassa. Enganxa 2 cm del braç de cartolina a la cara exterior de la roda amb cinta de doble cara. La roda i el braç han de girar junts, sense tocar el suport.</p></li>
 <li><p>Fixa el sensor a la dreta del suport, per davall del braç, amb les dues obertures mirant cap a on s’acostarà la capsa de prova. Connecta’l al port D. Mesura les marques de 20, 30 i 40 cm des de la cara del sensor.</p></li>
 <li><p>En l’app SPIKE, obri la lectura del motor A i fes un gir curt a velocitat baixa. Identifica el valor quan el braç està horitzontal i quan està vertical. Anota els dos angles i usa’ls al programa de blocs. Si el braç baixa quan hauria de pujar, revisa el sentit de gir.</p></li>
 <li><p>Programa una espera fins que el sensor detecte una distància menor de 30 cm i, a continuació, mou el motor a la posició oberta. La capsa a 40 cm ha de mantindre el braç horitzontal. En situar-la a 20 cm, el braç ha de pujar. Comprova també que la lectura del sensor es manté estable amb el braç a les dues posicions.</p></li>
 </ol>
 <p><a href="https://education.lego.com/v3/assets/blt293eea581807678a/blt28cad37f1f002fd3/5f8801b982eaa522ca601c89/le_spike_prime_element_overview.pdf">Identifica les peces del kit (PDF de LEGO)</a></p></section>
 <section id="avis-obertura"><h2>Avís d’obertura amb llum i so</h2>
 <ol class="sp-build-steps">
 <li><p>Munta la base i el braç de la guia amb el motor a <strong>A</strong>. Col·loca el hub amb la matriu de 5 × 5 cap amunt i el botó central visible. El programa usa l’altaveu integrat.</p></li>
 <li><p>Posa el braç en la posició tancada abans d’executar. Fixa una velocitat baixa i prova un gir relatiu curt. Si el braç baixa, intercanvia els dos sentits de gir del programa.</p></li>
 <li><p>Comprova la seqüència amb el muntatge aturat al principi. El hub mostra la marca i fa sonar la nota abans d’obrir. En tornar a tancar, la matriu s’apaga i la llum del botó es posa roja.</p></li>
 </ol></section>
 <section id="sensor-forca"><h2>Barrera manual amb sensor de força</h2>
 <ol class="sp-build-steps">
 <li><p>Conserva el motor a <strong>A</strong>. Fixa el sensor de força al lateral de la base i connecta’l a <strong>B</strong>. Orienta el polsador perquè es puga prémer còmodament amb un dit des de fora del recorregut del braç.</p></li>
 <li><p>En l’app SPIKE, comprova que la lectura del sensor puja quan prems i torna a zero quan soltes. Ajusta les posicions tancada i oberta del motor amb les marques de la guia.</p></li>
 <li><p>Executa. Mantín la pressió fins que s’òbriga completament i solta per tornar a tancar. Repetix amb la condició de pressió forta i compara la resposta.</p></li>
 </ol></section>
 <section id="color-boto"><h2>Control d’accés amb color i botó</h2>
 <ol class="sp-build-steps">
 <li><p>Conserva el motor a <strong>A</strong>. Connecta el sensor de color a <strong>C</strong> i fixa’l amb la finestra mirant a la zona de lectura de les targetes. Deixa el botó dret del hub accessible i allunyat del braç.</p></li>
 <li><p>Prepara una peça LEGO verda i una d’un altre color. Fes una guia amb dues bigues perquè les dues peces passen a la mateixa distància del sensor. Comença a uns 16 mm i ajusta-ho mirant la lectura en directe de l’app.</p></li>
 <li><p>Comprova les quatre combinacions de targeta verda o d’un altre color i botó dret premut o alliberat. La marca apareix i la barrera s’obri quan totes dues condicions es compleixen.</p></li>
 </ol></section>
 <section id="temps-pas"><h2>Compta el temps de pas</h2>
 <ol class="sp-build-steps">
 <li><p>Munta la barrera amb el motor a <strong>A</strong> i el sensor de distància a <strong>D</strong>. Posa el hub amb la matriu visible i el sensor frontal paral·lel a la taula.</p></li>
 <li><p>Mesura 30 i 40 cm des de la cara del sensor i marca les dues distàncies. Usa una capsa amb una cara plana i comprova en l’app que el braç deixa la lectura lliure quan s’obri.</p></li>
 <li><p>Acosta la capsa a menys de 30 cm i espera que s’òbriga la barrera. Compta des que s’acaba d’obrir. Allunya la capsa més enllà dels 40 cm abans de tres segons i després repetix la prova esperant-ne més de tres. Compara les dues figures de la matriu.</p></li>
 </ol></section>
 <section><h2>SdA relacionades</h2><p><a href="../../situacio/sp-python-motors/">Moviment amb motiu</a>, lliçó 3, proposa alçar una barrera de cartó i comprovar l’acció i el retorn. El simulador prepara la lògica amb blocs; la SdA continua amb Python i les proves físiques.</p><p>El braç pot servir d’indicador per practicar quatre anades i tornades, com a preparació de la lliçó 1 d’<a href="../../situacio/sp-python-bucles/">Un mosaic de moviments repetits</a>.</p></section>

 <p id="indicador-vent"><a href="../muntatges-spike/#entrenament-astronautes">Guia 3D d’entrenament d’astronautes</a></p>`;

function SpikeBuildPage({legacy=false,document=Document}={}){
 const title=legacy?'Barrera de taula · Guia de muntatge':'Guies de muntatge 3D · SPIKE Prime';
 return document({
  title,root:'../../',description:'Guies de muntatge interactives en 3D pas a pas i llista de peces per als projectes de SPIKE Prime.',
  extraHead:'<link rel="stylesheet" href="../../_css/spike-build.css?v=5">',
  body:`<article class="sp-build${legacy?'':' sp-build-wide'}"><a href="../?robot=spike">← Torna al simulador de SPIKE Prime</a>
  <header><h1>${title}</h1></header>
  ${legacy
   ?'<nav aria-label="Guies" class="sp-build-index"><a href="#barrera">Peces i muntatge de la barrera</a><a href="../muntatges-spike/">Muntatges de SPIKE Prime</a></nav>'+barrierGuide
   :'<nav aria-label="Muntatges" class="sp-build-index"><a href="#entrenament-astronautes">Entrenament d’astronautes</a><a href="#sinia">Sínia</a><a href="#carreto">Base motriu</a><a href="#classificador">Guardià del magatzem</a><a href="#comporta-espacial">Comporta espacial</a><a href="#banc">Banc de proves</a></nav>'+guideStudio+modelGuides}
  </article>`
 });
}
module.exports={SpikeBuildPage};
