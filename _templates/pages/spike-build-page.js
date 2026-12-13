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
    <p class="sp-guide-sim-action"><a class="btn-primary" href="../?robot=spike" data-sp-guide-sim-link>Obri al simulador</a></p>
   </aside>
  </div>
 </section>
 <script type="module" src="../spike-guide.js?v=7"></script>`;

const modelGuides=`
 <section id="indicador-torns">
  <h2>Indicador de torns</h2>
  <p>Model sobre placa base 11×19 amb hub i motor angular al port A subjectats amb passadors negres, i tres postes Technic fixos a 0°, 30° i 60°.</p>
  <p class="sp-guide-ports"><span>Ports: Port A</span><span>8 passos</span></p>
   <ol class="sp-build-steps">
    <li data-step="1"><span class="sp-step-head">Placa base 11×19</span><p class="sp-step-body">Col·loca la placa base groga 11×19 plana damunt la taula en orientació horitzontal.</p><p class="sp-step-check">Comprova: la placa reposa estable i amb els forats alineats davant teu.</p></li>
    <li data-step="2"><span class="sp-step-head">Hub gran SPIKE Prime</span><p class="sp-step-body">Assenta el Hub gran al costat posterior de la placa base fixant-lo amb quatre passadors negres, amb la matriu 5×5 cap amunt i el botó central visible.</p><p class="sp-step-check">Comprova: queda espai lliure davant del Hub per al motor i les torres.</p></li>
    <li data-step="3"><span class="sp-step-head">Motor angular mitjà al port A</span><p class="sp-step-body">Connecta el motor mitjà al port A i fixa’l sobre la placa base amb tres passadors negres (dos al davant i un darrere), amb el disc giratori cap amunt.</p><p class="sp-step-check">Comprova: el disc giratori queda alineat amb el 0° cap amunt i lliure per girar.</p></li>
    <li data-step="4"><span class="sp-step-head">Post verd de referència (0°)</span><p class="sp-step-body">Fixa un connector negre 3×3 en vertical davant del motor amb dos passadors negres a la base i corona’l amb un maó Technic verd 2×4 subjectat amb dos passadors-eix beix.</p><p class="sp-step-check">Comprova: el post queda rígid sobre la placa base al nivell just sota l’agulla.</p></li>
    <li data-step="5"><span class="sp-step-head">Post blau de referència (30°)</span><p class="sp-step-body">Construeix el segon post amb un connector negre 3×3 i dos passadors negres inferiors i corona’l amb un maó Technic blau 2×4 a l’esquerra del verd (30°).</p><p class="sp-step-check">Comprova: té exactament la mateixa alçada que el post verd.</p></li>
    <li data-step="6"><span class="sp-step-head">Post groc de referència (60°)</span><p class="sp-step-body">Munta el tercer post amb un connector negre 3×3 girat a 90° fixat amb passadors negres i corona’l amb un maó Technic groc 2×4 encara més a l’esquerra (60°).</p><p class="sp-step-check">Comprova: els tres postes formen un arc uniforme de 0° a 60° tots fixats a la placa base.</p></li>
    <li data-step="7"><span class="sp-step-head">Submuntatge: agulla indicadora</span><p class="sp-step-body">En un espai lliure de la taula, travessa el disc transparent 6×6 amb un eix negre de 4M, fixa la biga magenta d’11M i subjecta la punta groga de 3M amb dos passadors negres.</p><p class="sp-step-check">Comprova: la punta groga queda travada per dos passadors i l’eix sobresurt per davall.</p></li>
    <li data-step="8"><span class="sp-step-head">Acoblament de l’agulla al motor A</span><p class="sp-step-body">Introdueix l’eix de l’agulla muntada al centre del disc del motor A, orientant la punta groga cap al post verd (0°).</p><p class="sp-step-check">Comprova: en girar suaument el motor a mà, l’agulla passa rasant per damunt dels tres postes sense tocar-los.</p></li>
   </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#indicador-torns">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=dial">Obri l’indicador al simulador</a></p>
 </section>

 <section id="pinca">
  <h2>Pinça per recollir peces</h2>
  <p>Pinça simètrica accionada per un trio d’engranatges doble cònics de 12 dents a 90° connectats al motor del port F. Recull una torre groga i blanca de prova davant el xassís.</p>
  <p class="sp-guide-ports"><span>Ports: Port F</span><span>9 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Marcs base 7×11</span><p class="sp-step-body">Uneix els dos marcs magenta 7×11 plans damunt la taula encaixant tres passadors negres pel front comú.</p><p class="sp-step-check">Comprova: tots dos marcs queden paral·lels i plans sobre la taula.</p></li>
   <li data-step="2"><span class="sp-step-head">Llerguers laterals negres de 15M</span><p class="sp-step-body">Trava els dos marcs pel mig col·locant les dues bigues negres de 15M als costats esquerre i dret amb quatre passadors negres per banda.</p><p class="sp-step-check">Comprova: el xassís forma un sol bloc ferm sense joc entre els dos marcs.</p></li>
   <li data-step="3"><span class="sp-step-head">Hub gran al marc posterior</span><p class="sp-step-body">Assenta el Hub gran damunt del marc posterior fixant-lo amb quatre passadors negres, els botons accessibles i la zona frontal buida.</p><p class="sp-step-check">Comprova: la base del marc davanter queda oberta davant del Hub.</p></li>
   <li data-step="4"><span class="sp-step-head">Motor port F i pont superior de 9M</span><p class="sp-step-body">Fixa el motor mitjà (port F) horitzontalment a l’esquerra damunt dos connectors 3×3 plans, un tercer connector 3×3 a la dreta amb una biga groga de 3M i uneix-los dalt amb la biga pont negra de 9M.</p><p class="sp-step-check">Comprova: la sortida del motor apunta al centre entre els dos forats verticals del pont de 9M.</p></li>
   <li data-step="5"><span class="sp-step-head">Eix del motor i parell d’eixos verticals</span><p class="sp-step-body">Introdueix l’eix negre de 4M al motor F i passa els dos eixos negres de 8M en vertical pels forats del pont de 9M i el marc davanter.</p><p class="sp-step-check">Comprova: tots dos eixos verticals queden simètrics, paral·lels i lliures per girar.</p></li>
   <li data-step="6"><span class="sp-step-head">Trio d’engranatges doble cònics 12T</span><p class="sp-step-body">Encaixa un engranatge negre 12T doble cònic a l’eix del motor F i els altres dos engranatges 12T en vertical sobre els dos eixos de les mordasses.</p><p class="sp-step-check">Comprova: en girar el motor a mà, les dues rodes verticals giren a la vegada en sentits oposats.</p></li>
   <li data-step="7"><span class="sp-step-head">Submuntatge: parell de mordasses</span><p class="sp-step-body">Construeix a part cada mordassa unint la biga corba groga 3×7 a una biga groga de 3M mitjançant un passador negre i un casquet gris clar.</p><p class="sp-step-check">Comprova: totes dues mordasses són simètriques i apunten en forma de V cap al centre.</p></li>
   <li data-step="8"><span class="sp-step-head">Acoblament de les mordasses</span><p class="sp-step-body">Fixa la mordassa esquerra i la dreta dalt dels dos eixos verticals de 8M, centrades davant del pont.</p><p class="sp-step-check">Comprova: en tancar els engranatges, les dues mordasses s’ajunten de manera simètrica.</p></li>
   <li data-step="9"><span class="sp-step-head">Torre groga i blanca de prova</span><p class="sp-step-body">Apila tres maons Technic grocs 2×4 i dos maons rodons blancs 2×2 i posa la torre just al davant, centrada entre les mordasses obertes.</p><p class="sp-step-check">Comprova: quan la pinça es tanca, les mordasses abracen la torre pel centre sense tombar-la.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#pinca">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=claw">Obri la pinça al simulador</a></p>
 </section>

 <section id="sinia">
  <h2>Sínia de sis cabines</h2>
  <p>Sínia de sis cabines adaptada 100 % al kit SPIKE Prime 45678, amb bastidor estabilitzador, motor mitjà al port F, caixa reductora composta 1:9 (dues etapes 12T → 36T) i sensor de distància esquerre al port D.</p>
  <p class="sp-guide-ports"><span>Ports: Port D · Port F</span><span>10 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Hub frontal groc i bastidor base</span><p class="sp-step-body">Col·loca el Hub dret amb la cara groga cap endavant i fixa al front les dues bigues magenta d’11M, les dues magenta de 5M, les dues en L blau cel 3×5 i els dos braços grocs angulats 3×7 amb eixos rojos de 2M.</p><p class="sp-step-check">Comprova: la biga magenta inferior i els extrems grocs estabilitzen el Hub pla damunt la taula.</p></li>
   <li data-step="2"><span class="sp-step-head">Torre vertical i ancoratge superior</span><p class="sp-step-body">Assegura dalt del Hub el travesser negre de 9M i el suport en L blau cel 3×5, aixeca al centre la columna vertical negra de 15M amb el reforç groc frontal de 3M i allarga-la per dalt amb les bigues magenta d’11M i 5M.</p><p class="sp-step-check">Comprova: la torre puja ben perpendicular per rebre els eixos de la reductora i de la roda.</p></li>
   <li data-step="3"><span class="sp-step-head">Motor mitjà port F i suports en L</span><p class="sp-step-body">Fixa el motor angular mitjà del port F darrere de la torre central amb el rotor cap endavant, ancorat mitjançant el connector negre 3×3 i les dues bigues en L blau cel 3×5.</p><p class="sp-step-check">Comprova: la sortida del motor queda alineada horitzontalment amb l’eix inferior de la reductora.</p></li>
   <li data-step="4"><span class="sp-step-head">Caixa reductora composta 1:9 (12T → 36T ×2)</span><p class="sp-step-body">Munta el primer pinyó negre 12T sobre l’eix 4M del motor fins a una corona 36T negra en l’eix intermedi 4M, acobla un segon 12T al davant i enllaça’l amb la segona corona 36T negra sobre l’eix 8M superior entre dos casquets gris clar.</p><p class="sp-step-check">Comprova: en girar el motor F a mà, cada volta completa de la roda necessita nou voltes del motor.</p></li>
   <li data-step="5"><span class="sp-step-head">Sensor de distància al port D (esquerra)</span><p class="sp-step-body">Fixa la biga blau cel de 7M al costat esquerre del Hub amb passadors negres i connecta-hi el sensor de distància del port D mirant horitzontalment cap a l’esquerra.</p><p class="sp-step-check">Comprova: les dues finestres del sensor apunten cap a fora a l’esquerra sense obstacles al davant.</p></li>
   <li data-step="6"><span class="sp-step-head">Polia negra i disc central transparent</span><p class="sp-step-body">Inserix a l’eix 8M la polia negra de 6 forats amb sis passadors negres, i fixa al davant el disc transparent 6×6 amb la rajola rodona blanca d’espiral.</p><p class="sp-step-check">Comprova: la rajola d’espiral queda centrada al davant i els sis passadors apunten endavant.</p></li>
   <li data-step="7"><span class="sp-step-head">Braços radials blau cel 7M i taps 2×2</span><p class="sp-step-body">Encaixa els sis braços radials blau cel de 7M sobre la polia negra, inserix a cada punta un eix-passador negre 2M i assegura cada extrem amb una placa rodona blau cel 2×2.</p><p class="sp-step-check">Comprova: els sis radis queden repartits cada 60° amb els eixos lliures per penjar les cabines.</p></li>
   <li data-step="8"><span class="sp-step-head">Anell hexagonal groc 3M</span><p class="sp-step-body">Uneix els braços veïns formant un anell hexagonal amb les sis bigues grogues de 3M alternades en dos plans i fixades amb sis passadors blaus llargs.</p><p class="sp-step-check">Comprova: l’anell groc trava rígidament els sis radis sense col·lisions entre bigues.</p></li>
   <li data-step="9"><span class="sp-step-head">Submuntatge: cabina (×6)</span><p class="sp-step-body">Construeix sis cabines unint un connector perpendicular gris clar 3M i dos passadors-eix beix a dos maons Technic 2×4 apilats (verd, roig, groc, magenta, blau i magenta-groc).</p><p class="sp-step-check">Comprova: el forat central del connector gris 3M queda lliure per bascular sobre l’eix de la roda.</p></li>
   <li data-step="10"><span class="sp-step-head">Col·locació de les sis cabines</span><p class="sp-step-body">Penja cada cabina sobre el seu eix-passador negre a l’extrem dels braços blau cel abans del tap rodó 2×2 perquè bascule lliurement.</p><p class="sp-step-check">Comprova: fes girar la roda i verifica que totes sis cabines es mantenen verticals per gravetat sense fregar el Hub.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#sinia">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=wheel">Obri la sínia al simulador</a></p>
 </section>

 <section id="carreto">
  <h2>Carretó de repartiment</h2>
  <p>Vehicle de tracció diferencial amb dos motors als ports E i A, roda boja posterior (eix C) i sensor de distància frontal al port B.</p>
  <p class="sp-guide-ports"><span>Ports: Port E · Port A · Port B</span><span>9 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Motors de tracció ports E i A</span><p class="sp-step-body">Col·loca els dos motors mitjans cara a cara (esquerre al port E i dret al port A) amb les sortides d’eix alineades lateralment cap a l’exterior.</p><p class="sp-step-check">Comprova: tots dos motors estan a la mateixa alçada i orientats en direcció d’avanç.</p></li>
   <li data-step="2"><span class="sp-step-head">Eixos curts i rodes motrius</span><p class="sp-step-body">Inserix un eix roig de 2M a cada motor i fixa les dues rodes grans de 56 mm a banda i banda fins a tocar els punts d’eixida.</p><p class="sp-step-check">Comprova: les rodes giren lliurement i tenen exactament el mateix diàmetre exterior.</p></li>
   <li data-step="3"><span class="sp-step-head">Placa base superior 11×19</span><p class="sp-step-body">Fixa sis passadors negres dalt dels motors i assenta-hi la placa groga 11×19 centrada per formar el xassís pla.</p><p class="sp-step-check">Comprova: el pla queda horitzontal respecte a terra gràcies a l’alçada de les rodes.</p></li>
   <li data-step="4"><span class="sp-step-head">Baranes laterals de 15M</span><p class="sp-step-body">Fixa una biga negra de 15M al llarg de cada vora lateral amb tres passadors negres per costat per protegir la càrrega.</p><p class="sp-step-check">Comprova: les dues baranes paral·leles deixen un corredor central net sobre la placa.</p></li>
   <li data-step="5"><span class="sp-step-head">Submuntatge: doble roda boja posterior</span><p class="sp-step-body">Construeix a part la doble roda muntant dues politges negres i dos pneumàtics petits als extrems d’un eix de 4M separat per una biga central groga de 3M.</p><p class="sp-step-check">Comprova: totes dues rodes giren lliures damunt el mateix eix horitzontal.</p></li>
   <li data-step="6"><span class="sp-step-head">Acoblament sota la part posterior</span><p class="sp-step-body">Subjecta el connector negre 3×3 sota la part posterior de la placa amb dos passadors negres i passa l’eix vertical de 4M fins a la doble roda boja.</p><p class="sp-step-check">Comprova: les rodes posteriors toquen el terra al mateix nivell que les rodes motrius del davant.</p></li>
   <li data-step="7"><span class="sp-step-head">Hub gran i bloc groc de càrrega</span><p class="sp-step-body">Fixa el Hub gran damunt la part posterior amb quatre passadors negres i situa la càrrega groga (maó Technic 2×4) davant entre les baranes.</p><p class="sp-step-check">Comprova: els botons del Hub queden accessibles i la càrrega no bloqueja el moviment.</p></li>
   <li data-step="8"><span class="sp-step-head">Sensor de distància al port B</span><p class="sp-step-body">Subjecta dos connectors negres 3×3 sota la vora davantera de la placa amb quatre passadors negres i connecta-hi al davant el sensor de distància (port B) amb dos passadors més.</p><p class="sp-step-check">Comprova: la cara frontal del sensor apunta al front sense obstacle cap davant.</p></li>
   <li data-step="9"><span class="sp-step-head">Element a part: barrera de descàrrega</span><p class="sp-step-body">Munta a banda, sobre la línia d’arribada, la barrera vertical unint les dues plaques magenta de 2×16 sobre maons verds i blaus 2×4.</p><p class="sp-step-check">Comprova: la barrera queda dreta i estable a una distància clara davant del carretó.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#carreto">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=cart">Obri el carretó al simulador</a></p>
 </section>

 <section id="classificador">
  <h2>Classificador de peces per color</h2>
  <p>Braç giratori (port A) amb elevació (port F) i sensor de color superior (port D) que dirigeix les peces a dues safates laterals (90° i 270°).</p>
  <p class="sp-guide-ports"><span>Ports: Port A · Port F · Port D</span><span>10 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Xassís central estret</span><p class="sp-step-body">Uneix els dos marcs magenta 7×11 en línia longitudinal amb tres passadors negres centrals damunt la taula.</p><p class="sp-step-check">Comprova: els marcs queden completament plans i centrats deixant lliures els dos laterals.</p></li>
   <li data-step="2"><span class="sp-step-head">Travessers frontals de suport</span><p class="sp-step-body">Fixa les dues bigues negres de 9M sobre la vora frontal amb quatre passadors negres per travar-hi la biga transversal negra de 15M recolzada a terra.</p><p class="sp-step-check">Comprova: la biga de 15M sobreïx simètricament a esquerra i dreta per suportar el pòrtic.</p></li>
   <li data-step="3"><span class="sp-step-head">Hub gran al marc posterior</span><p class="sp-step-body">Assenta el Hub gran damunt del marc posterior fixant-lo amb quatre passadors negres, allunyat de la zona d’escombratge.</p><p class="sp-step-check">Comprova: queda tot el marc davanter lliure per a la base giratòria.</p></li>
   <li data-step="4"><span class="sp-step-head">Motor base port A i corona 36T</span><p class="sp-step-body">Fixa dues bigues pont blau cel de 7M amb passadors negres sobre el xassís central, assenta-hi el motor base (port A) amb tres passadors més i corona l’eix amb la corona negra 36T.</p><p class="sp-step-check">Comprova: la corona 36T queda horitzontal i pot girar lliurement.</p></li>
   <li data-step="5"><span class="sp-step-head">Submuntatge: braç classificador</span><p class="sp-step-body">Construeix a part el braç doble unint dues bigues negres de 9M en paral·lel amb una biga groga de 3M fixada per dos passadors i un eix 4M darrere.</p><p class="sp-step-check">Comprova: les dues bigues negres queden paral·leles amb la peça groga d’empenta a la punta.</p></li>
   <li data-step="6"><span class="sp-step-head">Torreta elevadora i motor port F</span><p class="sp-step-body">Fixa dues bigues grogues de 3M i dos travessers blau cel de 7M amb passadors damunt la corona 36T, subjecta el motor horitzontal F amb quatre passadors i acobla-hi el braç classificador.</p><p class="sp-step-check">Comprova: el motor A gira tot el conjunt a esquerra i dreta i el motor F eleva i baixa el braç.</p></li>
   <li data-step="7"><span class="sp-step-head">Submuntatge: columna del pòrtic (×2)</span><p class="sp-step-body">Construeix dues columnes idèntiques unint una biga vertical magenta d’11M entre dos connectors negres 3×3 (inferior i superior) amb quatre passadors negres per columna.</p><p class="sp-step-check">Comprova: totes dues columnes tenen la mateixa alçada i una base perpendicular estable.</p></li>
   <li data-step="8"><span class="sp-step-head">Muntatge del pòrtic lateral</span><p class="sp-step-body">Fixa les dues columnes sobre la biga frontal de 15M amb quatre passadors negres i uneix-les dalt amb la segona biga negra de 15M mitjançant quatre passadors més.</p><p class="sp-step-check">Comprova: l’arc del pòrtic té prou amplada perquè el braç classificador passe per davall sense topar-hi.</p></li>
   <li data-step="9"><span class="sp-step-head">Sensor de color al port D</span><p class="sp-step-body">Fixa el sensor de color (port D) directament sota el centre del travesser superior amb dos passadors negres i la finestra mirant cap avall.</p><p class="sp-step-check">Comprova: la lectura apunta verticalment damunt del pas del braç frontal.</p></li>
   <li data-step="10"><span class="sp-step-head">Safates laterals groga i magenta</span><p class="sp-step-body">Construeix la safata groga (90°, esquerra) i la magenta (270°, dreta) cadascuna amb dos maons Technic 2×4, i separa-les del xassís central.</p><p class="sp-step-check">Comprova: cap safata toca l’estructura central i totes dues recullen bé les peces classificades.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#classificador">Mostra en 3D</button> · <a href="../?robot=spike&amp;project=sorter">Obri el classificador al simulador</a></p>
 </section>

 <section id="banc">
  <h2>Banc de proves</h2>
  <p>Muntatge base per practicar angles, velocitats i lectures del sensor de distància amb el motor al port A i el sensor al port D.</p>
  <p class="sp-guide-ports"><span>Ports: Port A · Port D</span><span>6 passos</span></p>
  <ol class="sp-build-steps">
   <li data-step="1"><span class="sp-step-head">Placa base i passadors de fixació</span><p class="sp-step-body">Col·loca la placa base groga 11×19 plana damunt la taula i inserix quatre passadors negres al costat esquerre.</p><p class="sp-step-check">Comprova: els passadors guien el muntatge exacte del Hub sobre la placa.</p></li>
   <li data-step="2"><span class="sp-step-head">Hub gran a l’esquerra</span><p class="sp-step-body">Encaixa el Hub gran a l’esquerra de la placa base aprofitant els quatre passadors, amb la matriu 5×5 i els botons cap amunt.</p><p class="sp-step-check">Comprova: tota la meitat dreta de la placa base queda lliure per a l’actuador i el sensor.</p></li>
   <li data-step="3"><span class="sp-step-head">Motor angular mitjà al port A</span><p class="sp-step-body">Connecta el motor mitjà al port A i fixa’l sobre la placa base amb tres passadors negres i el disc giratori orientat cap amunt.</p><p class="sp-step-check">Comprova: el cable queda dirigit cap al Hub sense molestar el gir.</p></li>
   <li data-step="4"><span class="sp-step-head">Submuntatge: braç indicador</span><p class="sp-step-body">Munta a part el braç indicador travessant la biga negra de 9M amb l’eix 4M i el casquet gris, i fixa la punta groga de 3M amb dos passadors negres.</p><p class="sp-step-check">Comprova: l’eix sobresurt per sota per connectar-lo al motor A i la punta groga marca clarament l’angle.</p></li>
   <li data-step="5"><span class="sp-step-head">Acoblament del braç sobre el motor A</span><p class="sp-step-body">Inserix l’eix del braç indicador al disc central del motor A en posició frontal de referència.</p><p class="sp-step-check">Comprova: el braç pot girar completament sense col·lisionar amb el Hub ni amb la placa.</p></li>
   <li data-step="6"><span class="sp-step-head">Sensor D i objecte de prova</span><p class="sp-step-body">Fixa dos connectors negres 3×3 a la vora dreta amb quatre passadors, acobla-hi el sensor de distància (port D) amb dos passadors més i posa la torre blava de maons 2×4 davant.</p><p class="sp-step-check">Comprova: en desplaçar l’objecte davant del sensor, varia la lectura sense interferència del braç.</p></li>
  </ol>
  <p class="sp-build-actions"><button type="button" class="sp-step-btn" data-sp-select-guide="#banc">Mostra en 3D</button> · <a href="../?robot=spike">Obri el banc de proves al simulador</a></p>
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

 <p id="indicador-vent"><a href="../muntatges-spike/#indicador-torns">Guia 3D de l’indicador de torns</a></p>`;

function SpikeBuildPage({legacy=false,document=Document}={}){
 const title=legacy?'Barrera de taula · Guia de muntatge':'Guies de muntatge 3D · SPIKE Prime';
 return document({
  title,root:'../../',description:'Guies de muntatge interactives en 3D pas a pas i llista de peces per als projectes de SPIKE Prime.',
  extraHead:'<link rel="stylesheet" href="../../_css/spike-build.css?v=3">',
  body:`<article class="sp-build${legacy?'':' sp-build-wide'}"><a href="../?robot=spike">← Torna al simulador de SPIKE Prime</a>
  <header><h1>${title}</h1></header>
  ${legacy
   ?'<nav aria-label="Guies" class="sp-build-index"><a href="#barrera">Peces i muntatge de la barrera</a><a href="../muntatges-spike/">Muntatges de SPIKE Prime</a></nav>'+barrierGuide
   :'<nav aria-label="Muntatges" class="sp-build-index"><a href="#indicador-torns">Indicador de torns</a><a href="#pinca">Pinça</a><a href="#sinia">Sínia</a><a href="#carreto">Carretó</a><a href="#classificador">Classificador</a><a href="#banc">Banc de proves</a></nav>'+guideStudio+modelGuides}
  </article>`
 });
}
module.exports={SpikeBuildPage};
