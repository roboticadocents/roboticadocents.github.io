(function(){
  'use strict';
  const t = globalThis.RoboticsTranslate;
  const root=document.querySelector('[data-spike-workspace]');if(!root||!window.SpikeSimulation)return;
  const scriptSrc=document.currentScript?.src||location.href;
  const activitiesURL=new URL('spike-activities.json?v=7',scriptSrc);
  const {Engine,definitions,block,cleanProgram,directions,comparisons,legacyComparisons,units,extraCommands,predicates,reporters,colors,colorPort,motorPort,distancePort}=window.SpikeSimulation;
  const {icon}=window.CodeyBlocks;
  const projects=window.SpikeProjects;
  const projectKey=value=>Object.hasOwn(projects,value)?value:'';
  const $=selector=>root.querySelector(selector);
  const guide=$('[data-sp-guide]');
  const guidePath=guide.getAttribute('href');
  const scene3d=window.RoboticsScene3D;
  const view=scene3d?.mount(root,'spike-prime');
  // Keep the previous drafts intact when a retired setup is opened on the test bench.
  const storageKey='robotica-spike-prime-v3';
  const previousStorageKey='robotica-spike-prime-v2';
  const recoveryPrefix=storageKey+'-recovery-';
  const legacySetups={
    dial:{title:t('Indicador de torns'),motor:'A'},
    claw:{title:t('Pinça per recollir peces'),motor:'F'},
    sorter:{title:t('Classificador de peces per color'),motor:'A',color:'D',extraMotors:['F']},
    cart:{title:t('Carretó de repartiment'),motor:'A',distance:'B',extraMotors:['E','C']},
  };
  const recoveries=new Map();
  const projectSelect=$('[data-sp-project]');
  const recoveryNotice=document.createElement('p');
  recoveryNotice.setAttribute('role','status');
  recoveryNotice.hidden=true;
  $('[data-sp-native-status]').before(recoveryNotice);
  const backup=$('[data-sp-backup]');
  function readText(key){
    try{return localStorage.getItem(key);}catch(_){return null;}
  }
  function readSaved(key){
    try{return JSON.parse(readText(key));}catch(_){return null;}
  }
  const previousKey='robotica-spike-prime-v1',previous=readSaved(previousKey);
  const previousCopy=previous?.type==='robotica-spike-prime'&&previous.program?.length?readText(previousKey):null;
  let program=[];
  let activities=[];
  const benchExamplesSlug='sp-exemples-banc';
  const benchExamplesGroup=projects.benchExamples?.length?{
    slug:benchExamplesSlug,
    title:t('Exemples amb botó, motor i sensors'),
    isExampleGroup:true,
    exercises:projects.benchExamples.map(item=>({
      id:item.id,
      title:item.title,
      prompt:item.prompt,
      note:item.note,
      project:'',
      ports:item.ports||{motor:'A',color:'C',distance:'D'},
      environment:item.environment,
      starter:item.program(),
      solution:item.program(),
    })),
  }:null;
  const allActivities=()=>benchExamplesGroup?[benchExamplesGroup,...activities]:activities;
  const matchingExercises=(activity,proj=engine.project)=>activity.exercises.map((exercise,index)=>({exercise,index})).filter(({exercise})=>projectKey(exercise.project||'')===proj);
  const matchingActivities=(proj=engine.project)=>allActivities().filter(a=>matchingExercises(a,proj).length>0);
  const stripBlockIds=list=>JSON.stringify(list,(key,value)=>key==='id'?undefined:value);
  const programDiffers=(a,b)=>stripBlockIds(a)!==stripBlockIds(b);
  let activeActivity=null;
  let recovery=null,retiredNotice='',activityNotice='';
  const engine=new Engine();
  const colorNames=Object.fromEntries(colors.map(([label,key])=>[key,label]));
  function legacyScenario(data){
    const {scenario,ports}=data;
    if(scenario==='dial'||scenario==='claw')return scenario;
    if(scenario==='sorter'&&(ports?.motor==='A'||ports?.color==='D'))return scenario;
    if(scenario==='cart'&&(ports?.motor==='A'||ports?.distance==='B'))return scenario;
    return '';
  }
  function addRecovery(slot,scenario,sourceKey){
    if(recoveries.has(slot))return;
    recoveries.set(slot,{scenario,sourceKey});
    const option=document.createElement('option');
    option.value='recovery-'+slot;
    option.textContent=t('Recupera {0}',legacySetups[scenario].title);
    projectSelect.append(option);
  }
  function readProject(data,original,slot){
    if(data?.type!=='robotica-spike-prime'||![1,2].includes(data.version))throw new Error(t('No és un projecte del simulador de SPIKE Prime.'));
    const legacy=legacyScenario(data),setup=legacySetups[legacy];
    const motor=data.version===1?(data.model==='thing'?'F':'A'):data.ports?.motor;
    const color=data.version===1?(data.model==='kiki'?'B':'C'):data.ports?.color;
    const distance=data.ports?.distance;
    return {program:cleanProgram(data.program),environment:data.environment,scenario:legacy?'':projectKey(data.scenario),
      motor:motorPort.options.some(([,key])=>key===motor)?motor:setup?.motor,
      color:colorPort.options.some(([,key])=>key===color)?color:setup?.color,
      distance:distancePort.options.some(([,key])=>key===distance)?distance:setup?.distance,
      recovery:legacy?{scenario:legacy,original,slot}:null,
      activity:data.activity||null};
  }
  function loadProject(data){
    program=engine.program=data.program;
    engine.project=data.scenario??'';
    recovery=data.recovery??null;
    const setup=projects[engine.project];
    engine.motorPort=engine.project==='wheel'&&data.motor==='A'?'A':setup?.motor??data.motor??'A';
    engine.colorPort=setup?.color??data.color??'C';
    engine.extraMotors=(recovery?legacySetups[recovery.scenario].extraMotors:setup?.extraMotors)??[];
    engine.distancePort=setup?.distance??data.distance??'D';
    activeActivity=data.activity||null;
    restoreEnvironment(data.environment);
    engine.reset();
  }
  function restoreDraft(key,slot,allowRecovery=true){
    const original=readText(key);
    if(!original)return false;
    let data;
    try{
      const record=JSON.parse(original),saved=record.project??record;
      const legacy=legacyScenario(saved);
      if(legacy&&!allowRecovery)return false;
      const setup=projects[projectKey(saved.scenario)];
      data=readProject(setup&&saved.program==null&&!legacy?{...saved,program:setup.program()}:saved,
        record.original??original,record.slot??slot);
    }catch(_){return false;}
    if(data.scenario==='wheel'&&!data.activity){
      // Update only the previous starter, preserving edited and imported programs.
      const turn=block('motorFor',{port:'A',direction:'clockwise',amount:90,motionUnit:'degrees'});
      const buttonWait=state=>block('waitUntil',{predicate:{type:'button',button:'left',state}});
      const oldStarters=[
        [block('setSpeed',{speed:25,port:'A'}),block('forever',{body:[buttonWait('pressed'),turn,buttonWait('released')]})],
        [block('setSpeed',{speed:25,port:'A'}),block('forever',{body:[turn,block('wait',{seconds:2})]})],
      ];
      const signature=list=>JSON.stringify(list,(key,value)=>key==='id'?undefined:value);
      if(oldStarters.some(starter=>signature(data.program)===signature(cleanProgram(starter)))){
        data.program=projects.wheel.program();
        data.motor=projects.wheel.motor;
      }
    }
    if(data.recovery)addRecovery(data.recovery.slot,data.recovery.scenario,key);
    loadProject(data);
    return true;
  }
  for(const [slot,key] of [['active',previousStorageKey],...Object.keys(legacySetups).map(name=>[name,previousStorageKey+'-project-'+name])]){
    const saved=readSaved(key),scenario=saved&&legacyScenario(saved);
    if(scenario)addRecovery(slot,scenario,key);
  }
  try{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!key?.startsWith(recoveryPrefix))continue;
      const record=readSaved(key),scenario=record?.project&&legacyScenario(record.project);
      if(scenario)addRecovery(key.slice(recoveryPrefix.length),scenario,key);
    }
  }catch(_){}
  if(!restoreDraft(storageKey,'active'))restoreDraft(previousStorageKey,'active');
  function chooseProject(key){
    if(key.startsWith('recovery-')){
      const slot=key.slice('recovery-'.length),entry=recoveries.get(slot);
      return Boolean(entry&&(restoreDraft(recoveryPrefix+slot,slot)||restoreDraft(entry.sourceKey,slot)));
    }
    if(restoreDraft(storageKey+'-project-'+key,key,false)||restoreDraft(previousStorageKey+'-project-'+key,key,false))return true;
    const setup=projects[key];
    loadProject({scenario:key,program:setup?.program()??[],environment:setup?.environment});
    return true;
  }
  const url=new URL(location.href),requested=url.searchParams.get('project');
  let requestedDraft=false;
  if(!url.searchParams.get('activity')){
    if(requested==='dial'||requested==='claw'){
      const slot=[...recoveries].find(([,entry])=>entry.scenario===requested)?.[0];
      if(recovery?.scenario!==requested){
        requestedDraft=slot?chooseProject('recovery-'+slot):false;
        if(!requestedDraft)retiredNotice=t('El muntatge {0} s’ha retirat. Si en tens el fitxer, obri’l per recuperar el programa.',legacySetups[requested].title);
      }
    }else if(projectKey(requested)&&(recovery||engine.project!==requested)){
      requestedDraft=chooseProject(requested);
      url.searchParams.delete('project');
      history.replaceState(history.state,'',url);
    }
  }
  function restoreEnvironment(data){
    engine.environment={present:data?.present===true,distance:Math.max(5,Math.min(200,Number(data?.distance)||80)),
      force:Math.max(0,Math.min(10,Number(data?.force)||0)),color:colors.some(([,key])=>key===data?.color)?data.color:'none',
      left:data?.left===true,right:data?.right===true,capsulePos:data?.capsulePos==='near'?'near':'far',
      tilt:['faceup','facedown','up','down','left','right'].includes(data?.tilt)?data.tilt:'faceup'};
  }
  let nativeEditor=null;
  let audioContext,oscillator,gain;
  const matrix=$('[data-sp-matrix]'),pixels=[...matrix.children];
  const status=$('[data-sp-status]');
  const cssColors={red:'#ef4444',green:'#22c55e',blue:'#2563eb',yellow:'#facc15',white:'#fff',
    black:'#111827',azure:'#38bdf8',violet:'#8b5cf6',magenta:'#ec4899',none:'#e2e8f0'};
  let target=program,targetIndex=null,movingId=null,lists=new Map();
  function project(){return {type:'robotica-spike-prime',version:2,scenario:recovery?.scenario??engine.project,ports:{motor:engine.motorPort,color:engine.colorPort,distance:engine.distancePort},activity:activeActivity,program,emptyProgram:program.length===0,environment:{...engine.environment}};}
  function save(){
    try{
      const data=project();
      const content=JSON.stringify(recovery?{project:data,original:recovery.original,slot:recovery.slot}:data);
      localStorage.setItem(storageKey,content);
      if(recovery)localStorage.setItem(recoveryPrefix+recovery.slot,content);
      else if(!activeActivity)localStorage.setItem(storageKey+'-project-'+engine.project,content);
    }catch(_){}
  }
  if(requestedDraft)save();
  function airlockUsesSingleMotor(){
    const ports=new Set();
    function visit(list){
      for(const item of list){
        if(['motor','motorFor','motorStart'].includes(item.type))ports.add(item.port??'A');
        if(item.type==='moveFor')ports.add('F');
        visit(item.body||[]);visit(item.then||[]);visit(item.else||[]);
      }
    }
    visit(program);
    return ports.has('A')&&!ports.has('F');
  }
  function syncRecoveryNotice(){
    const notice=recovery?t('El muntatge {0} s’ha retirat. El programa s’ha obert al banc de proves amb els ports originals. Pots descarregar la còpia original.',legacySetups[recovery.scenario].title):'';
    const airlockNotice=engine.project==='airlock'&&airlockUsesSingleMotor()?t('Aquest programa només mou el motor A. La comporta necessita que es moguen junts els motors A i F.'):'';
    const message=[notice,retiredNotice,activityNotice,airlockNotice].filter(Boolean).join(' ');
    if(recoveryNotice.textContent!==message)recoveryNotice.textContent=message;
    recoveryNotice.hidden=!message;
    const label=recovery?t('Descarrega la còpia original'):t('Descarrega el programa anterior');
    backup.hidden=!(recovery?.original||previousCopy);
    backup.title=label;
    backup.setAttribute('aria-label',label);
  }
  function halt(){engine.stop();engine.started=false;engine.active=null;if(gain)gain.gain.value=0;}
  function selectedActivity(){return allActivities().find(a=>a.slug===$('[data-sp-activity]').value);}
  function activityLink(slug){
    const isEs=document.documentElement.lang==='es';
    return new URL((isEs?'../../activitat/':'../activitat/')+slug+'/',activitiesURL).href;
  }
  function syncBrief(){
    const selected=selectedActivity();
    const selIndex=Number($('[data-sp-exercise]').value);
    const activeObj=activeActivity?allActivities().find(a=>a.slug===activeActivity.slug):null;
    const activeEx=activeObj?.exercises[activeActivity.exercise-1];
    const previewEx=selected&&projectKey(selected.exercises[selIndex]?.project||'')===engine.project?selected.exercises[selIndex]:null;
    const setup=projects[engine.project];
    const brief=$('[data-sp-brief]'),briefTitle=$('[data-sp-brief-title]'),briefPrompt=$('[data-sp-brief-prompt]'),briefNote=$('[data-sp-brief-note]'),briefLink=$('[data-sp-brief-link]');
    if(selected&&previewEx){
      const proj=projects[previewEx.project];
      const noteText=selected.isExampleGroup?(previewEx.note||''):(proj?.note||'');
      brief.hidden=false;
      briefTitle.textContent=`${selected.title} · ${selIndex+1}. ${previewEx.title}`;
      briefPrompt.textContent=previewEx.prompt;
      briefNote.hidden=!noteText;
      briefNote.textContent=noteText;
      briefLink.hidden=false;
      briefLink.textContent=selected.isExampleGroup?t('Guia de muntatge'):t('Guia i fitxa');
      briefLink.href=selected.isExampleGroup?(guidePath+'#banc'):activityLink(selected.slug);
    }else if(activeObj&&activeEx){
      const noteText=activeObj.isExampleGroup?(activeEx.note||''):(setup?.note||'');
      brief.hidden=false;
      briefTitle.textContent=`${activeObj.title} · ${activeActivity.exercise}. ${activeEx.title}`;
      briefPrompt.textContent=activeEx.prompt;
      briefNote.hidden=!noteText;
      briefNote.textContent=noteText;
      briefLink.hidden=false;
      briefLink.textContent=activeObj.isExampleGroup?t('Guia de muntatge'):t('Guia i fitxa');
      briefLink.href=activeObj.isExampleGroup?(guidePath+'#banc'):activityLink(activeObj.slug);
    }else if(setup){
      brief.hidden=false;
      briefTitle.textContent=setup.title;
      briefPrompt.textContent=setup.task;
      briefNote.hidden=!setup.note;
      briefNote.textContent=setup.note||'';
      briefLink.hidden=false;
      briefLink.textContent=t('Guia de muntatge');
      briefLink.href=guidePath+'#'+setup.guide;
    }else{
      brief.hidden=true;
    }
  }
  function populateActivitySelect(preserveValue=true){
    const select=$('[data-sp-activity]');
    const prev=preserveValue?select.value:'';
    const list=matchingActivities(engine.project);
    const appendOptions=(container,items)=>{
      for(const activity of items){
        const option=document.createElement('option');
        option.value=activity.slug;
        option.textContent=activity.title;
        container.append(option);
      }
    };
    select.replaceChildren();
    const empty=document.createElement('option');
    empty.value='';
    empty.textContent=engine.project?t('Tria una activitat'):t('Activitats i exemples');
    select.append(empty);
    if(!engine.project&&benchExamplesGroup){
      const exGroup=document.createElement('optgroup');
      exGroup.label=t('Exemples interactius');
      appendOptions(exGroup,[benchExamplesGroup]);
      select.append(exGroup);
      const guided=list.filter(a=>!a.isExampleGroup);
      if(guided.length){
        const actGroup=document.createElement('optgroup');
        actGroup.label=t('Activitats guiades');
        appendOptions(actGroup,guided);
        select.append(actGroup);
      }
    }else{
      appendOptions(select,list);
    }
    select.value=prev&&list.some(a=>a.slug===prev)?prev:'';
    updateActivitySelect();
  }
  function updateActivitySelect(){
    const activity=selectedActivity(),exercise=$('[data-sp-exercise]');
    const items=activity?matchingExercises(activity,engine.project):[];
    exercise.hidden=!activity||items.length===0;
    exercise.replaceChildren();
    exercise.disabled=!activity||items.length===0;
    for(const {exercise:item,index} of items){
      const option=document.createElement('option');
      option.value=String(index);
      option.textContent=`${index+1}. ${item.title}`;
      exercise.append(option);
    }
    updateExerciseSelect();
  }
  function updateExerciseSelect(){
    const activity=selectedActivity(),selIndex=Number($('[data-sp-exercise]').value);
    const rawEx=activity?.exercises[selIndex];
    const exercise=rawEx&&projectKey(rawEx.project||'')===engine.project?rawEx:null;
    const setup=projects[engine.project];
    $('[data-sp-load-activity]').hidden=!exercise;
    const hasBenchExample=!setup&&!recovery&&Boolean(exercise?.solution?.length&&programDiffers(exercise.starter,exercise.solution));
    $('[data-sp-load-example]').hidden=!(setup||hasBenchExample);
    syncBrief();
  }
  function loadExercise(activity,index){
    const exercise=activity?.exercises[index];
    if(!exercise)return;
    halt();
    retiredNotice=activityNotice='';
    const scenario=projectKey(exercise.project||'');
    const setup=projects[scenario];
    loadProject({
      scenario,
      program:cleanProgram(exercise.starter),
      environment:exercise.environment||setup?.environment,
      motor:exercise.ports?.motor??setup?.motor??'A',
      color:exercise.ports?.color??setup?.color??'C',
      distance:exercise.ports?.distance??setup?.distance??'D',
      activity:{slug:activity.slug,exercise:index+1},
    });
    target=program;targetIndex=null;movingId=null;
    syncProject();
    $('[data-sp-activity]').value=activity.slug;
    updateActivitySelect();
    $('[data-sp-exercise]').value=String(index);
    updateExerciseSelect();
    syncEnvironment();save();render();
    engine.trace=activity.isExampleGroup?t('Programa d’exemple carregat.'):t('Exercici carregat. Prediu el resultat abans d’executar.');
  }
  function loadActivity(){
    const activity=selectedActivity(),index=Number($('[data-sp-exercise]').value);
    loadExercise(activity,index);
  }
  function syncProject(){
    const key=engine.project,setup=projects[key];
    const sensors=setup?.sensors??{distance:true,force:true,color:true,buttons:true};
    root.dataset.spScenario=key;
    projectSelect.value=recovery?'recovery-'+recovery.slot:key;
    guide.hidden=Boolean(recovery);
    guide.href=guidePath+'#'+(setup?setup.guide:'banc');
    for(const panel of root.querySelectorAll('[data-sp-panel]'))panel.hidden=panel.dataset.spPanel!==key;
    $('[data-sp-distance-reading]').hidden=!sensors.distance;
    $('[data-sp-distance-controls]').hidden=!sensors.distance;
    $('[data-sp-force-control]').hidden=!sensors.force;
    $('[data-sp-color-control]').hidden=!sensors.color;
    $('[data-sp-capsule-control]').hidden=!sensors.capsule;
    $('[data-sp-sensor-inputs]').hidden=!sensors.force&&!sensors.color&&!sensors.capsule;
    $('[data-sp-buttons-group]').hidden=false;
    $('[data-sp-wheel-reading]').hidden=key!=='wheel';
    $('[data-sp-centrifuge-reading]').hidden=key!=='centrifuge';
    $('[data-sp-cart-reading]').hidden=key!=='cart';
    $('[data-sp-sorter-reading]').hidden=key!=='sorter';
    $('[data-sp-airlock-reading]').hidden=key!=='airlock';
    $('[data-sp-distance-title]').textContent=t('Distància ')+engine.distancePort;
    $('[data-sp-range-label]').textContent=key==='cart'?t('Distància inicial de la zona'):t('Distància de l’objecte');
    $('[data-sp-motor-port]').disabled=Boolean(setup||recovery);
    $('[data-sp-color-port]').disabled=Boolean(setup?.color||recovery);
    populateActivitySelect(true);
    syncRecoveryNotice();
  }
  function syncEnvironment(){
    $('[data-sp-motor-port]').value=engine.motorPort;
    $('[data-sp-color-port]').value=engine.colorPort;
    $('[data-sp-motor-label]').textContent='Motor '+engine.motorPort;
    const {present,distance,force,color,left,right,tilt}=engine.environment;
    $('[data-sp-present]').checked=present;
    $('[data-sp-distance]').value=distance;
    $('[data-sp-distance-label]').textContent=distance+' cm';
    $('[data-sp-force]').value=force;
    $('[data-sp-force-label]').textContent=force+' N';
    root.querySelectorAll('[data-sp-force-press]').forEach(el=>el.classList.toggle('is-pressed',force>0));
    $('[data-sp-color]').value=color;
    $('.sp-color-sample').style.background=cssColors[color];
    $('[data-sp-capsule-pos]').value=engine.environment.capsulePos||'far';
    $('[data-sp-button="left"]').checked=left;
    $('[data-sp-button="right"]').checked=right;
    $('[data-sp-tilt]').value=tilt||'faceup';
  }
  function find(id,list=program){if(!Array.isArray(list))return null;for(let index=0;index<list.length;index++){const b=list[index];if(b.id===id)return {block:b,list,index};for(const key of ['body','then','else'])if(Array.isArray(b[key])){const found=find(id,b[key]);if(found)return found;}}return null;}
  function contains(b,list){return ['body','then','else'].some(key=>Array.isArray(b[key])&&(b[key]===list||b[key].some(child=>contains(child,list))));}
  function fits(){let total=0;function visit(list,depth=0){return Array.isArray(list)&&list.every(b=>{if(++total>150||depth>8)return false;return ['body','then','else'].every(key=>!Array.isArray(b[key])||visit(b[key],depth+1));});}return visit(program);}
  function copy(b){return block(b.type,{...b,body:(b.body||[]).map(copy),then:(b.then||[]).map(copy),else:(b.else||[]).map(copy)});}
  function numeric(field,value,min,max,step,label){return `<label>${label} <input type="number" data-sp-field="${field}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;}
  function select(field,value,options,label){
    return `<label>${label} <select data-sp-field="${field}">${options.map(([text,key])=>`<option value="${key}"${key===value?' selected':''}>${text}</option>`).join('')}</select></label>`;
  }
  function fields(b){
    if(b.type==='motor')return select('port',b.port??'A',motorPort.options,t('Port'))+select('direction',b.direction,directions,t('Sentit'))+numeric('angle',b.angle,0,359,1,t('Posició °'))+(b.speed==null?'':numeric('speed',b.speed,1,100,1,t('Velocitat del projecte antic %')));
    if(b.type==='setSpeed')return select('port',b.port??'A',motorPort.options,t('Port'))+numeric('speed',b.speed,1,100,1,t('Velocitat %'));
    if(b.type==='wait')return numeric('seconds',b.seconds,.1,30,.1,t('Segons'));
    if(b.type==='repeat')return numeric('count',b.count,1,100,1,t('Vegades'));
    if(extraCommands[b.type]){
      const labels={port:t('Port'),leftPort:t('Motor esquerre'),rightPort:t('Motor dret'),movementSpeed:t('Velocitat %'),direction:t('Sentit'),amount:t('Quantitat'),motionUnit:t('Unitat'),seconds:t('Segons'),note:'Nota MIDI',
        x:'Columna',y:'Fila',brightness:t('Brillantor %'),color:'Color',volume:t('Volum %'),delta:t('Increment'),value:t('Valor')};
      return extraCommands[b.type][1].map(a=>{
        if(a.type==='field_dropdown')return select(a.name,b[a.name],a.options,labels[a.name]);
        if(a.type==='field_matrix')return `<label>${t('Matriu (25 zeros o uns)')} <input type="text" data-sp-field="matrix" value="${b.matrix}" maxlength="25" pattern="[01]{25}"></label>`;
        return numeric(a.name,b[a.name],a.min,a.max,a.precision,labels[a.name]);
      }).join('');
    }
    if(['waitUntil','if','ifThen','while','until'].includes(b.type)){
      if(b.predicate)return `<p class="sp-distance-condition">${t('Condició: {0}', predicateText(b.predicate))}</p>`;
      const oldComparison=legacyComparisons.filter(([,key])=>key===b.compare);
      return `<div class="sp-distance-condition">${select('distancePort',b.distancePort??'D',distancePort.options,t('Port'))}${select('compare',b.compare,[...comparisons,...oldComparison],'Sensor D')}${numeric('threshold',b.threshold,0,1000000,.0001,t('Llindar'))}${select('unit',b.unit,units,t('Unitat'))}</div>`;
    }
    return '';
  }
  function predicateText(p){
    if(typeof p==='number')return String(p);
    if(p.type==='distance')return `${p.port??'D'} ${p.compare==='<'?'&lt;':p.compare==='>'?'&gt;':'='} ${p.threshold} ${p.unit}`;
    const [message,args]=predicates[p.type]??reporters[p.type];
    return message.replace(/</g,'&lt;').replace(/%(\d)/g,(_,n)=>{
      const arg=args[Number(n)-1];
      return arg.options?arg.options.find(([,key])=>key===p[arg.name])?.[0]:`(${predicateText(p[arg.name])})`;
    });
  }
  function renderList(list){
    const key=`sp-list-${lists.size}`;lists.set(key,list);const moving=movingId&&find(movingId)?.block,blocked=moving&&contains(moving,list);
    function insertion(index){const selected=list===target&&index===(targetIndex??list.length);if(!moving&&!selected&&index!==list.length)return '';return `<button type="button" class="cr-insert" data-sp-target="${key}" data-sp-index="${index}" aria-pressed="${selected}" aria-label="${t('{0} ací: posició {1}', moving?t('Mou'):t('Afegir'), index+1)}"${blocked?' disabled':''}>${selected?'✓ ':'+ '}${moving?t('Mou ací'):t('Afegir ací')}</button>`;}
    return `<div class="cr-block-list${target===list?' is-target':''}">${list.map((b,index)=>{
      const d=definitions[b.type];return `${insertion(index)}<div class="cr-block cr-category-${d.category}${movingId===b.id?' is-moving':''}" data-sp-block="${b.id}"><div class="cr-block-heading"><strong class="cr-block-title">${icon(d.icon)}<span>${d.label}</span></strong><details class="cr-block-menu" name="sp-block-actions"><summary aria-label="${t('Opcions de {0}', d.label)}" title="${t('Opcions del bloc')}">⋯</summary><div class="cr-block-actions"><button type="button" data-sp-action="before">${t('Afig abans')}</button><button type="button" data-sp-action="after">${t('Afig després')}</button><button type="button" data-sp-action="duplicate">${t('Duplica')}</button><button type="button" data-sp-action="move">${t('Mou…')}</button><button type="button" data-sp-action="up"${index===0?' disabled':''}>${t('↑ Puja')}</button><button type="button" data-sp-action="down"${index===list.length-1?' disabled':''}>${t('↓ Baixa')}</button><button type="button" data-sp-action="delete">${t('Lleva')}</button></div></details></div><div class="cr-block-fields">${fields(b)}</div>${['if','ifThen'].includes(b.type)?`<p class="cr-branch-label">${t('Aleshores')}</p>${renderList(b.then)}${b.type==='if'?`<p class="cr-branch-label">${t('Si no')}</p>${renderList(b.else)}`:''}`:['while','until','repeat','forever'].includes(b.type)?renderList(b.body):''}</div>`;
    }).join('')}${insertion(list.length)}</div>`;
  }
  function render(){
    syncRecoveryNotice();
    if(nativeEditor){nativeEditor.setProgram(program);return;}
    if(program.some(item=>item.type==='script')){
      $('[data-sp-program]').innerHTML=`<p class="sp-event-required">${t('Aquest programa conté diverses piles d’esdeveniment. Obri l’editor de blocs SPIKE per editar-les.')}</p>`;
      $('[data-sp-cancel-move]').hidden=true;
      return;
    }
    lists=new Map();$('[data-sp-program]').innerHTML=renderList(program);
    $('[data-sp-cancel-move]').hidden=!movingId;
    $('[data-sp-edit-status]').textContent=movingId?t('Tria «Mou ací» a la posició de destí.'):'';
    root.querySelectorAll('[data-sp-add]').forEach(button=>button.disabled=!!movingId);
  }
  function focusTarget(){$('[data-sp-target][aria-pressed="true"]')?.focus({preventScroll:true});}
  function cancelMove(){movingId=null;render();focusTarget();}
  root.addEventListener('click',event=>{
    if(!event.target.closest('.cr-block-menu'))root.querySelectorAll('.cr-block-menu[open]').forEach(menu=>menu.open=false);
    const button=event.target.closest('button');if(!button)return;
    if(button.hasAttribute('data-sp-cancel-move'))cancelMove();
    if(button.hasAttribute('data-sp-target')){
      const destination=lists.get(button.dataset.spTarget);let index=Number(button.dataset.spIndex);
      if(movingId){const entry=find(movingId);if(!entry||contains(entry.block,destination))return;halt();entry.list.splice(entry.index,1);if(entry.list===destination&&entry.index<index)index--;destination.splice(index,0,entry.block);
        if(!fits()){destination.splice(index,1);entry.list.splice(entry.index,0,entry.block);engine.trace=t('No es pot superar la profunditat de 8 nivells.');return;}movingId=null;save();}
      target=destination;targetIndex=index;render();focusTarget();
    }
    if(button.hasAttribute('data-sp-add')){
      if(movingId)return;halt();const b=block(button.dataset.spAdd,{port:engine.motorPort}),index=targetIndex??target.length;target.splice(index,0,b);
      if(!fits()){target.splice(index,1);engine.trace=t('Màxim 150 blocs i 8 nivells.');return;}targetIndex=index+1;
      if(['if','ifThen'].includes(b.type)){target=b.then;targetIndex=null;}else if(['while','until','repeat','forever'].includes(b.type)){target=b.body;targetIndex=null;}save();render();
    }
    if(button.hasAttribute('data-sp-action')){
      const entry=find(button.closest('[data-sp-block]').dataset.spBlock),action=button.dataset.spAction;halt();
      if(action==='move'){movingId=entry.block.id;render();$('[data-sp-cancel-move]').focus();return;}
      movingId=null;target=entry.list;targetIndex=null;
      if(action==='before'||action==='after'){targetIndex=entry.index+(action==='after'?1:0);render();focusTarget();return;}
      if(action==='duplicate'){entry.list.splice(entry.index+1,0,copy(entry.block));if(!fits()){entry.list.splice(entry.index+1,1);engine.trace=t('No es pot superar el límit de 150 blocs.');return;}targetIndex=entry.index+2;}
      else if(action==='delete'){entry.list.splice(entry.index,1);target=program;}
      else{const next=entry.index+(action==='up'?-1:1);if(next>=0&&next<entry.list.length)[entry.list[next],entry.list[entry.index]]=[entry.list[entry.index],entry.list[next]];}
      save();render();if(['up','down'].includes(action))root.querySelector(`[data-sp-block="${entry.block.id}"] > .cr-block-heading summary`)?.focus({preventScroll:true});else focusTarget();
    }
    if(nativeEditor && ['data-sp-run','data-sp-step','data-sp-export'].some(key=>button.hasAttribute(key)) && !nativeEditor.flush())return;
    if(button.hasAttribute('data-sp-run')||button.hasAttribute('data-sp-step'))activateAudio();
    if(button.hasAttribute('data-sp-run'))engine.start();
    if(button.hasAttribute('data-sp-step'))engine.step();
    if(button.hasAttribute('data-sp-stop')){halt();engine.trace=t('Programa aturat. El motor conserva l’angle.');}
    if(button.hasAttribute('data-sp-reset')){engine.reset();engine.trace=t('Motor a 0°. Es conserva el programa.');}
    if(button.hasAttribute('data-sp-open'))$('[data-sp-import]').click();
    if(button.hasAttribute('data-sp-fullscreen')){
      const editor=nativeEditor?$('[data-sp-native]'):$('[data-sp-fallback]');
      editor.requestFullscreen().catch(error=>{$('[data-sp-native-status]').textContent=error.message;});
    }
    if(button.hasAttribute('data-sp-clear-scene')){
      restoreEnvironment(projects[engine.project]?.environment);
      engine.reset();
      engine.trace=t('Escenari buit. Es conserva el programa.');
      syncEnvironment();save();
    }
    if(button.hasAttribute('data-sp-load-activity')){loadActivity();return;}
    if(button.hasAttribute('data-sp-load-example')){
      const setup=projects[engine.project];
      if(!setup){
        const activity=selectedActivity(),index=Number($('[data-sp-exercise]').value),exercise=activity?.exercises[index];
        if(!exercise?.solution?.length||projectKey(exercise.project||'')!=='')return;
        const valid=nativeEditor?.flush()!==false;
        if((program.length||!valid)&&!window.confirm(t('Vols substituir el programa actual pel programa d’exemple?')))return;
        save();halt();retiredNotice=activityNotice='';
        loadProject({scenario:'',program:cleanProgram(exercise.solution),environment:exercise.environment,
          motor:exercise.ports?.motor??'A',color:exercise.ports?.color??'C',distance:exercise.ports?.distance??'D',
          activity:{slug:activity.slug,exercise:index+1,mode:'example'}});
        target=program;targetIndex=null;movingId=null;
        syncProject();
        $('[data-sp-activity]').value=activity.slug;
        updateActivitySelect();
        $('[data-sp-exercise]').value=String(index);
        updateExerciseSelect();
        syncEnvironment();save();render();
        engine.trace=t('Programa d’exemple carregat.');
        return;
      }
      const valid=nativeEditor?.flush()!==false;
      if((program.length||!valid)&&!window.confirm(t('Vols substituir el programa actual pel programa d’exemple?')))return;
      halt();
      activeActivity=null;$('[data-sp-activity]').value='';updateActivitySelect();
      engine.motorPort=setup.motor;
      engine.colorPort=setup.color??engine.colorPort;
      engine.distancePort=setup.distance??engine.distancePort;
      engine.extraMotors=setup.extraMotors??[];
      program=engine.program=setup.program();
      engine.reset();
      target=program;targetIndex=null;movingId=null;
      syncProject();syncEnvironment();save();render();
      engine.trace=t('Programa d’exemple carregat.');
    }
    if(button.hasAttribute('data-sp-clear')){halt();activeActivity=null;$('[data-sp-activity]').value='';updateActivitySelect();program=engine.program=[];target=program;targetIndex=null;movingId=null;syncBrief();save();render();}
    if(button.hasAttribute('data-sp-export'))downloadProject(project(),'projecte-spike.json');
    if(button.hasAttribute('data-sp-backup'))downloadProject(recovery?.original??previousCopy,'programa-spike-anterior.json');
  });
  root.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const menu=event.target.closest('.cr-block-menu[open]');if(menu){menu.open=false;menu.querySelector('summary').focus();}if(movingId){event.preventDefault();cancelMove();}});
  let forceTimer=0,forcePressAt=0;
  let hubButtonTimer=0;
  function pressForce(){clearTimeout(forceTimer);forcePressAt=performance.now();if(engine.environment.force<5)engine.environment.force=5;syncEnvironment();save();}
  function releaseForce(){if(!forcePressAt)return;const wait=Math.max(0,350-(performance.now()-forcePressAt));forcePressAt=0;clearTimeout(forceTimer);forceTimer=setTimeout(()=>{engine.environment.force=0;syncEnvironment();save();},wait);}
  function pressHubButton(button){
    if(!['left','right'].includes(button))return;
    clearTimeout(hubButtonTimer);engine.environment[button]=true;syncEnvironment();save();
    hubButtonTimer=setTimeout(()=>{engine.environment[button]=false;syncEnvironment();save();},180);
  }
  root.addEventListener('spikehubbutton',event=>pressHubButton(event.detail?.button));
  root.addEventListener('pointerdown',event=>{if(event.target.closest('[data-sp-force-press]'))pressForce();});
  window.addEventListener('pointerup',releaseForce);
  window.addEventListener('pointercancel',releaseForce);
  window.addEventListener('blur',releaseForce);
  root.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&!event.repeat&&event.target.closest('[data-sp-force-press]')){event.preventDefault();pressForce();}});
  root.addEventListener('keyup',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.closest('[data-sp-force-press]'))releaseForce();});
  root.addEventListener('input',event=>{
    if(event.target.hasAttribute('data-sp-distance')){engine.environment.distance=Number(event.target.value);engine.environment.present=true;syncEnvironment();save();}
    if(event.target.hasAttribute('data-sp-force')){engine.environment.force=Number(event.target.value);syncEnvironment();save();}
  });
  root.addEventListener('change',async event=>{
    const input=event.target;
    if(input.hasAttribute('data-sp-activity')){updateActivitySelect();return;}
    if(input.hasAttribute('data-sp-exercise')){updateExerciseSelect();return;}
    if(input.hasAttribute('data-sp-present')){engine.environment.present=input.checked;save();}
    if(input.hasAttribute('data-sp-color')){engine.environment.color=input.value;$('.sp-color-sample').style.background=cssColors[input.value];if(input.value!=='none'){engine.delivery='';engine.deliveryColor='';}save();}
    if(input.hasAttribute('data-sp-capsule-pos')){engine.environment.capsulePos=input.value==='near'?'near':'far';save();}
    if(input.hasAttribute('data-sp-button')){engine.environment[input.dataset.spButton]=input.checked;save();}
    if(input.hasAttribute('data-sp-tilt')){engine.environment.tilt=input.value;save();}
    if(input.hasAttribute('data-sp-field')){
      const b=find(input.closest('[data-sp-block]').dataset.spBlock).block,key=input.dataset.spField;
      if(key==='matrix'&&!/^[01]{25}$/.test(input.value)){input.value=b.matrix;return;}
      halt();
      b[key]=input.type==='number'?Math.max(Number(input.min),Math.min(Number(input.max),Number(input.value)||Number(input.min))):input.value;
      if(input.type==='number')input.value=b[key];
      save();
    }
    if(input.hasAttribute('data-sp-project')){
      nativeEditor?.flush();save();halt();
      $('[data-sp-activity]').value='';updateActivitySelect();
      retiredNotice=activityNotice='';
      const key=input.value;
      if(!chooseProject(key.startsWith('recovery-')?key:projectKey(key))){
        retiredNotice=t('No s’ha pogut obrir el programa anterior.');
      }
      target=program;targetIndex=null;movingId=null;
      syncProject();
      const restoredObj=activeActivity?allActivities().find(a=>a.slug===activeActivity.slug):null;
      const restoredEx=restoredObj?.exercises[(activeActivity?.exercise||1)-1];
      if(restoredEx&&projectKey(restoredEx.project||'')===engine.project){
        $('[data-sp-activity]').value=restoredObj.slug;
        updateActivitySelect();
        $('[data-sp-exercise]').value=String((activeActivity.exercise||1)-1);
        updateExerciseSelect();
      }
      syncEnvironment();save();render();
      if(new URL(location.href).searchParams.has('project')){
        url.searchParams.delete('project');
        history.replaceState(history.state,'',url);
      }
    }
    if(input.hasAttribute('data-sp-motor-port')||input.hasAttribute('data-sp-color-port')){
      halt();
      if(input.hasAttribute('data-sp-motor-port'))engine.motorPort=input.value;
      else engine.colorPort=input.value;
      syncEnvironment();save();
    }
    if(input.hasAttribute('data-sp-import')){
      const file=input.files[0];if(!file)return;
      try{
        if(file.size>1500000)throw new Error(t('Fitxer massa gran.'));
        const original=await file.text();
        const next=readProject(JSON.parse(original),original);
        if(next.recovery){
          const prefix='import-'+Date.now();
          let slot=prefix,index=1;
          while(recoveries.has(slot))slot=prefix+'-'+index++;
          next.recovery.slot=slot;
          addRecovery(slot,next.recovery.scenario,recoveryPrefix+slot);
        }
        halt();retiredNotice=activityNotice='';loadProject(next);target=program;targetIndex=null;movingId=null;
        syncProject();syncEnvironment();save();render();engine.trace=t('Projecte obert.');
      }catch(error){$('[data-sp-native-status]').textContent=error instanceof SyntaxError?t('El fitxer no conté un JSON vàlid.'):t('No s’ha pogut obrir: ')+error.message;}
      input.value='';
    }
  });
  function downloadProject(data,filename){
    if(!data)return;
    const url=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;link.download=filename;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const object = $('[data-sp-object]');
  const scene = object.ownerSVGElement;
  const objectOrigin = 300;
  const distanceScale = 1.65;
  let objectDrag = null;
  function sceneX(event) {
    const point = scene.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(scene.getScreenCTM().inverse()).x;
  }
  object.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary)return;
    objectDrag={id:event.pointerId,start:sceneX(event),distance:engine.environment.distance};
    object.setPointerCapture(event.pointerId);
  });
  object.addEventListener('pointermove',event=>{
    if(objectDrag?.id!==event.pointerId)return;
    const distance=objectDrag.distance+(sceneX(event)-objectDrag.start)/distanceScale;
    engine.environment.distance=Math.max(5,Math.min(200,Math.round(distance)));
    syncEnvironment();
  });
  object.addEventListener('lostpointercapture',event=>{
    if(objectDrag?.id!==event.pointerId)return;
    objectDrag=null;
    save();
  });
  function activateAudio(){
    if($('[data-sp-mute]').checked)return;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    try{
      if(!audioContext){
        audioContext=new Context();
        oscillator=audioContext.createOscillator();
        gain=audioContext.createGain();
        gain.gain.value=0;
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start();
      }
      audioContext.resume().catch(()=>{});
    }catch(_){}
  }
  function drawHub(){
    const pattern=engine.pixels.join(',');
    if(matrix.dataset.pattern!==pattern){
      matrix.dataset.pattern=pattern;
      matrix.setAttribute('aria-label',t("Matriu de 5 × 5 amb {0} píxels encesos", engine.pixels.filter(Boolean).length));
      pixels.forEach((pixel,index)=>pixel.style.backgroundColor=engine.pixels[index]?`rgb(190 49 12 / ${engine.pixels[index]/100})`:'');
    }
    const hubLight=$('[data-sp-hub-light]');
    if(hubLight.dataset.color!==engine.hubColor){
      hubLight.dataset.color=engine.hubColor;
      hubLight.style.backgroundColor=cssColors[engine.hubColor];
      hubLight.setAttribute('aria-label',t('Llum del botó central · ')+colors.find(([,key])=>key===engine.hubColor)[0]);
    }
    const sound=$('[data-sp-sound]');
    const caption=engine.note==null?t('Sense so'):`Nota MIDI ${engine.note} · ${engine.volume}%`;
    if(sound.textContent!==caption)sound.textContent=caption;
    if(gain){
      const audible=engine.note!=null&&!$('[data-sp-mute]').checked;
      if(audible)oscillator.frequency.value=440*2**((engine.note-69)/12);
      gain.gain.value=audible ? .07*engine.volume/100 : 0;
    }
  }
  function drawProject(){
    const {project,angle,environment,travel,guardianTarget,bars}=engine;
    if(project==='centrifuge'){
      const near=environment.capsulePos==='near';
      $('[data-sp-centrifuge-arm]').setAttribute('transform',`rotate(${angle} 260 155)`);
      $('[data-sp-centrifuge-capsule]').setAttribute('transform',`translate(${near?56:104} 0)`);
      const label=engine.centrifugeState,g=engine.centrifugeG,speed=Math.round(engine.motorSpeed),cm=near?7:14;
      $('[data-sp-centrifuge-state]').textContent=engine.centrifugeMoving?`${label} · ${speed}% · ${g} G`:label;
      $('[data-sp-centrifuge-badge]').textContent=engine.centrifugeMoving?t('{0}% · r={1} cm · {2} G',speed,cm,g):t('Aturada · r={0} cm',cm);
    }
    if(project==='wheel'){
      const wheelAngle=engine.wheelAngle;
      $('[data-sp-wheel-rim]').setAttribute('transform',`rotate(${wheelAngle} 200 120)`);
      projects.wheel.phases(wheelAngle).forEach((phase,index)=>{
        const x=200-92*Math.sin(phase),y=120+92*Math.cos(phase);
        $(`[data-sp-wheel-cabin="${index}"]`).setAttribute('transform',`translate(${x} ${y})`);
      });
      const cabin=Math.round(wheelAngle/60)%6+1;
      const output=$('[data-sp-boarding]');
      if(output.textContent!==`Cabina ${cabin}`)output.textContent=`Cabina ${cabin}`;
      $('[data-sp-wheel-speed]').textContent=t('Velocitat: {0}%',Math.round(engine.motorSpeed));
      const wheelObj=$('[data-sp-wheel-object]'),wheelBeam=$('[data-sp-wheel-beam]');
      const wx=368+Math.min(125,environment.distance)*1.15;
      wheelObj.style.display=environment.present?'':'none';
      wheelBeam.style.display=environment.present?'':'none';
      if(environment.present){
        wheelObj.setAttribute('transform',`translate(${wx} 0)`);
        wheelBeam.setAttribute('x2',wx);
      }
    }
    if(project==='cart'){
      $('[data-sp-cart-body]').setAttribute('transform',`translate(${40+travel*2.15} 0)`);
      const destination=$('[data-sp-cart-target]');
      destination.setAttribute('transform',`translate(${141+environment.distance*2.15} 0)`);
      destination.style.display=environment.present?'':'none';
      $('[data-sp-cart-travel]').textContent=Math.round(travel)+' cm';
      const noseX=141+travel*2.15,targetX=141+environment.distance*2.15;
      const cartBeam=$('[data-sp-cart-beam]');
      cartBeam.style.display=environment.present?'':'none';
      if(environment.present){
        cartBeam.setAttribute('x1',noseX);
        cartBeam.setAttribute('x2',Math.max(noseX,targetX));
      }
      $('[data-sp-cart-gap]').textContent=environment.present?t('Separació: {0} cm',Math.round(engine.distance())):t('Sense zona al davant');
    }
    if(project==='sorter'){
      $('[data-sp-guardian-head]').setAttribute('transform',`rotate(${-angle} 260 142)`);
      const piece=$('[data-sp-guardian-piece]');
      piece.style.display=environment.color!=='none'?'':'none';
      piece.setAttribute('fill',cssColors[environment.color]||cssColors.none);
      $('[data-sp-guardian-force]').setAttribute('fill',environment.force>0?'#16a34a':'#dc2626');
      const total=Object.values(bars).reduce((sum,n)=>sum+n,0);
      $('[data-sp-sorter-total]').textContent=t('{0} peces',total);
      const badge=$('[data-sp-sorter-badge]');
      if(guardianTarget)badge.textContent=t('Contenidor {0}: {1}',guardianTarget==='green'?t('esquerre'):t('dret'),colorNames[guardianTarget]||guardianTarget);
      else if(environment.color!=='none')badge.textContent=t('Peça detectada: {0}',colorNames[environment.color]||environment.color);
      else badge.textContent=t('Esperant peça');
    }
    if(project==='airlock'){
      const {airlockAngle,airlockState}=engine;
      const openFrac=Math.min(1,Math.max(0,airlockAngle/90));
      $('[data-sp-airlock-door]').setAttribute('transform',`translate(0 ${-Math.round(openFrac*132)})`);
      $('[data-sp-airlock-state]').textContent=airlockState;
      $('[data-sp-airlock-badge]').textContent=t('Comporta: {0} ({1}°)',airlockState,Math.round(airlockAngle));
      $('[data-sp-airlock-force]').setAttribute('fill',environment.force>0?'#16a34a':'#dc2626');
      $('[data-sp-airlock-color]').setAttribute('fill',cssColors[environment.color]||'#cbd5e1');
      $('[data-sp-airlock-dist]').textContent=environment.present?t('Distància D: {0} cm',Math.round(engine.distance())):t('Distància D');
    }
  }
  function draw(){
    drawHub();
    view?.draw(engine.project,engine,cssColors[engine.environment.color]);
    drawProject();
    const barchart=$('[data-sp-barchart]');
    if(barchart){
      const visible=engine.project==='sorter'||engine.showGraph;
      barchart.hidden=!visible;
      if(visible){
        const max=Math.max(5,...Object.values(engine.bars));
        for(const [key,val] of Object.entries(engine.bars)){
          const bar=barchart.querySelector(`[data-sp-bar="${key}"]`);
          const out=barchart.querySelector(`[data-sp-bar-val="${key}"]`);
          if(bar)bar.style.height=`${Math.round((val/max)*100)}%`;
          if(out&&out.textContent!==String(val))out.textContent=String(val);
        }
      }
    }
    $('[data-sp-bench-force]')?.setAttribute('fill',engine.environment.force>0?'#16a34a':'#dc2626');
    $('[data-sp-rotor]').setAttribute('transform',`rotate(${engine.angle} 170 135)`);
    $('[data-sp-angle]').textContent=Math.round(engine.angle)+'°';
    $('[data-sp-distance-value]').textContent=engine.distance()===null?t('Sense objecte'):Math.round(engine.distance())+' cm';
    const x=objectOrigin+engine.environment.distance*distanceScale;
    $('[data-sp-object]').setAttribute('transform',`translate(${x} 0)`);$('[data-sp-object]').style.display=engine.environment.present?'':'none';
    $('[data-sp-beam]').setAttribute('x2',x);$('[data-sp-beam]').style.display=engine.environment.present?'':'none';
    const message=engine.pending?.type==='condition'?t('Esperant que es complisca la condició.'):engine.trace;
    if(status.textContent!==message)status.textContent=message;
    nativeEditor?.highlight(engine.active);
    root.querySelectorAll('[data-sp-block]').forEach(b=>b.classList.toggle('is-executing',b.dataset.spBlock===engine.active));
    $('[data-sp-run]').setAttribute('aria-pressed',String(engine.running));
  }
  function initNativeEditor(){
    if(nativeEditor||!window.SpikeNativeBlocks||root.hidden)return;
    const element=$('[data-sp-native]');
    try{
      element.hidden=false;
      nativeEditor=window.SpikeNativeBlocks.create(element,list=>{
        halt();
        program=list;engine.program=program;save();syncRecoveryNotice();
      }, message=>{$('[data-sp-native-status]').textContent=message;});
      nativeEditor.setProgram(program);
      root.classList.add('sp-native-active');
    }catch(error){
      nativeEditor=null;
      element.hidden=true;
      console.error('Editor de SPIKE Prime:',error);
    }
  }
  document.addEventListener('simrobotchange',event=>{
    if(event.detail.robot==='spike'){initNativeEditor();nativeEditor?.resize();}
    else{halt();engine.trace=t('Simulació aturada en canviar de robot.');}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  $('[data-sp-fullscreen]').hidden=!document.fullscreenEnabled;
  document.addEventListener('fullscreenchange',()=>requestAnimationFrame(()=>nativeEditor?.resize()));
  fetch(activitiesURL).then(response=>{if(!response.ok)throw new Error(t('Activitats no disponibles'));return response.json();}).then(data=>{
    activities=data.activities||[];
    const select=$('[data-sp-activity]');
    const params=new URLSearchParams(location.search),slug=params.get('activity');
    const requestedActivity=allActivities().find(activity=>activity.slug===slug);
    const exercise=Number(params.get('exercise')??1);
    const reqEx=requestedActivity&&Number.isInteger(exercise)&&exercise>=1?requestedActivity.exercises[exercise-1]:null;
    if(reqEx){
      const targetProj=projectKey(reqEx.project||'');
      if(activeActivity?.slug!==slug||activeActivity?.exercise!==exercise||engine.project!==targetProj){
        loadExercise(requestedActivity,exercise-1);
      }else{
        populateActivitySelect(false);
        select.value=slug;
        updateActivitySelect();
        $('[data-sp-exercise]').value=String(exercise-1);
        updateExerciseSelect();
      }
    }else{
      populateActivitySelect(false);
      const activeObj=activeActivity?allActivities().find(a=>a.slug===activeActivity.slug):null;
      const activeEx=activeObj?.exercises[(activeActivity?.exercise||1)-1];
      if(activeObj&&activeEx&&projectKey(activeEx.project||'')===engine.project){
        select.value=activeObj.slug;
        updateActivitySelect();
        $('[data-sp-exercise]').value=String((activeActivity.exercise||1)-1);
        updateExerciseSelect();
      }else{
        syncBrief();
      }
    }
    if(slug&&!requestedActivity)activityNotice=t('L’activitat de l’enllaç ja no està disponible.');
    else if(requestedActivity&&!reqEx)activityNotice=t('L’exercici de l’enllaç ja no està disponible.');
    syncRecoveryNotice();
  }).catch(()=>{syncBrief();});
  syncProject();syncEnvironment();render();initNativeEditor();let last=performance.now();
  function frame(now){if(!root.hidden){const speed=Number(document.querySelector('[data-speed-select]').value)||520;engine.tick(Math.min((now-last)/1000,.1)*(520/speed));draw();}last=now;requestAnimationFrame(frame);}requestAnimationFrame(frame);
})();
