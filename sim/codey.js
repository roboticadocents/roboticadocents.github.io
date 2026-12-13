(function () {
  'use strict';
  const t = globalThis.RoboticsTranslate;
  const root = document.querySelector('[data-codey-workspace]');
  if (!root || !window.CodeySimulation) return;
  const { Engine, WIDTH, HEIGHT, R, COLORS, trackPreset, cleanExpression } = window.CodeySimulation;
  const $ = q => root.querySelector(q);
  const scene3d=window.RoboticsScene3D;
  const view=scene3d?.mount(root,'codey-rocky');
  const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const activitiesURL=new URL('./codey-activities.json',document.currentScript.src);
  let activities=[];
  const blankPattern = () => Array(8).fill('0000000000000000');
  const numeric = (v,min,max,fallback) => Number.isFinite(Number(v)) ? Math.max(min,Math.min(max,Number(v))) : fallback;
  const colorNames={black:t('Negre'),white:t('Blanc'),red:t('Roig'),green:t('Verd'),blue:t('Blau'),yellow:t('Groc'),cyan:t('Cian'),purple:t('Morat')};
  const sensorOptions=[['infrared',t('IR reflectit (0–100)')],['gray',t('Grisos (0–100)')],['color',t('Color de la superfície')],['light',t('Llum')],['sound',t('So')]];
  const {blocks: blockStyles} = window.CodeyBlocks;
  const names=Object.fromEntries(Object.entries(blockStyles).map(([type,b])=>[type,b.label]));
  let counter=0;
  function block(type,extra={}) {
    return {id:`cr-${++counter}`,type,power:30,left:10,right:10,seconds:1,count:3,sensor:'infrared',compare:'>',threshold:50,value:type==='face'?'happy':type==='rgb'?'#22c55e':'Hola',pattern:blankPattern(),body:[],then:[],else:[],...extra};
  }
  function example(name) {
    const program={start:[],A:[block('face')],B:[block('face',{value:'sad'})],C:[block('stop')]};
    if(name==='obstacle')program.start=[block('drive',{power:15}),block('waitUntil',{condition:{kind:'obstacle'}}),block('stop')];
    if(name==='while')program.start=[block('until',{sensor:'infrared',compare:'>',threshold:60,body:[block('forward',{seconds:.2})]}),block('stop'),block('face',{value:'surprise'})];
    if(name==='line')program.start=[block('forever',{body:[block('if',{sensor:'gray',compare:'<',threshold:50,then:[block('tracks',{left:10,right:6})],else:[block('tracks',{left:6,right:10})]})]})];
    if(name==='color')program.start=[block('until',{sensor:'color',compare:'=',value:'red',body:[block('forward',{power:15,seconds:.1})]}),block('stop'),block('rgb',{value:'#ef4444'})];
    if(name==='light')program.start=[block('forever',{body:[block('if',{sensor:'light',compare:'<',threshold:40,then:[block('rgb',{value:'#facc15'})],else:[block('rgbOff')]}),block('wait',{seconds:.1})]})];
    if(name==='route')program.start=[block('forward'),block('right'),block('forward')];
    if(name==='buttons'){program.start=[block('text',{value:t('Prem A, B o C')})];program.A=[block('faceTimed',{value:'happy',seconds:1})];}
    return name==='blank'?{start:[],A:[],B:[],C:[]}:program;
  }
  function cleanProgram(value) {
    if(!value||typeof value!=='object')throw new Error('Falta el programa.');let total=0;
    function clean(list,depth=0) {
      if(!Array.isArray(list)||list.length>150||(depth>8&&list.length))throw new Error(t('Estructura de blocs no vàlida.'));
      return list.map(b=>{
        if(!b||!names[b.type]||++total>300)throw new Error(t('Bloc desconegut o programa massa llarg.'));
        const legacy=b.sensor==='obstacle';
        return block(b.type,{value:String(b.value||'').slice(0,40),hasElse:b.hasElse!==false,direction:['forward','backward','turn_left','turn_right'].includes(b.direction)?b.direction:'forward',condition:b.condition?cleanExpression(b.condition):undefined,expression:b.expression?cleanExpression(b.expression):undefined,bindings:b.bindings?Object.fromEntries(Object.entries(b.bindings).filter(([key])=>['power','left','right','seconds','count'].includes(key)).map(([key,value])=>[key,cleanExpression(value)])):undefined,pattern:Array.isArray(b.pattern)&&b.pattern.length===8&&b.pattern.every(r=>/^[01]{16}$/.test(r))?b.pattern:blankPattern(),power:numeric(b.power,0,100,30),left:numeric(b.left,-100,100,10),right:numeric(b.right,-100,100,10),seconds:numeric(b.seconds,0,3600,1),count:Math.round(numeric(b.count,0,10000,3)),sensor:legacy?'infrared':sensorOptions.some(([v])=>v===b.sensor)?b.sensor:'infrared',compare:legacy?(b.obstacleValue==='false'?'<':'>'):['<','>','<=','>=','=','!='].includes(b.compare)?b.compare:'>',threshold:legacy?60:numeric(b.threshold,0,100,50),body:clean(b.body||[],depth+1),then:clean(b.then||[],depth+1),else:clean(b.else||[],depth+1)});
      });
    }
    return {start:clean(value.start||[]),A:clean(value.A||[]),B:clean(value.B||[]),C:clean(value.C||[])};
  }
  let stored=null,program=example('obstacle');
  try {stored=JSON.parse(localStorage.getItem('robotica-codey-v2')||localStorage.getItem('robotica-codey-v1'));if(stored&&[1,2].includes(stored.version))program=cleanProgram(stored.program);}catch(_){stored=null;}
  const engine=new Engine(program);
  let tool='obstacle',nativeEditor=null;
  let workspaceXml={};
  let activeActivity=stored?.activity||null;
  function cleanWorkspaces(value){const result={};if(value&&window.CodeyNativeBlocks)for(const key of ['all','start','A','B','C'])if(value[key]){window.CodeyNativeBlocks.validateXml(value[key]);result[key]=value[key];}return result;}
  try{workspaceXml=cleanWorkspaces(stored?.workspaceXml);}catch(_){workspaceXml={};}
  let startPose={...engine.pose},cursor={x:320,y:250},keyboardCursor=false;
  let lineWidth=24,surfaceColor='black',drawing=null;
  function cleanEnvironment(value={}) {
    const rects=(items,patch=false)=>(Array.isArray(items)?items:[]).slice(0,60).map(b=>({x:numeric(b.x,0,WIDTH-5,100),y:numeric(b.y,0,HEIGHT-5,100),w:numeric(b.w,5,WIDTH,50),h:numeric(b.h,5,HEIGHT,50),...(patch?{color:COLORS[b.color]?b.color:'black'}:{})}));
    return {light:numeric(value.light,0,100,70),sound:numeric(value.sound,0,100,20),orientation:value.orientation==='down'?'down':'front',obstacles:rects(value.obstacles),patches:rects(value.patches,true),lines:(Array.isArray(value.lines)?value.lines:[]).slice(0,80).map(l=>({width:numeric(l.width,8,60,24),color:COLORS[l.color]?l.color:'black',points:(Array.isArray(l.points)?l.points:[]).slice(0,1200).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)).map(p=>({x:numeric(p.x,0,WIDTH,0),y:numeric(p.y,0,HEIGHT,0)}))}))};
  }
  function restoreScene(data) {
    if(data.environment)engine.environment=cleanEnvironment(data.environment);
    if(data.startPose){startPose={x:numeric(data.startPose.x,25,WIDTH-25,160),y:numeric(data.startPose.y,25,HEIGHT-25,250),angle:numeric(data.startPose.angle,0,360,0)};engine.pose={...startPose};}
  }
  if(stored)restoreScene(stored);
  const world = $('[data-cr-world]'), ctx = world.getContext('2d');
  const led = $('[data-cr-led]'), ledCtx = led.getContext('2d');
  const status=$('[data-cr-status]');
  function project() {return {type:'robotica-codey',version:2,program,environment:engine.environment,startPose,workspaceXml,activity:activeActivity};}
  let sceneRevision=0;
  function save() {sceneRevision++;try {localStorage.setItem('robotica-codey-v2',JSON.stringify(project()));}catch(_){}}
  function syncSceneControls() {
    drawing=null;
    $('.cr-sensors').dataset.orientation=engine.environment.orientation;
    $(`[data-cr-orientation][value="${engine.environment.orientation}"]`).checked=true;
    $('[data-cr-line-width]').value=lineWidth;
    for(const sensor of ['light','sound']){$(`[data-cr-sensor="${sensor}"]`).value=engine.environment[sensor];$(`[data-cr-${sensor}-value]`).textContent=engine.environment[sensor];}
  }
  function loadTrack(name) {
    halt();engine.environment.lines=name==='none'?[]:[trackPreset(name,lineWidth)];engine.environment.patches=[];engine.environment.obstacles=[];engine.environment.orientation='down';
    startPose=name==='circuit'?{x:400,y:100+lineWidth/2,angle:0}:name==='curve'?{x:70,y:250+lineWidth/2,angle:40}:{x:100,y:250+lineWidth/2,angle:0};
    if(name==='curve') {const first=engine.environment.lines[0].points;startPose={x:first[0].x-Math.sin(40*Math.PI/180)*lineWidth/2,y:first[0].y+Math.cos(40*Math.PI/180)*lineWidth/2,angle:40};}
    engine.reset();engine.pose={...startPose};syncSceneControls();save();
  }
  function halt() { engine.stop(); engine.active = null; }
  function editorError(message){
    const notice=$('[data-cr-error]');
    notice.hidden=!message;
    notice.textContent=message;
  }
  function selectedActivity(){return activities.find(a=>a.slug===$('[data-cr-activity]').value);}
  function updateActivity(){
    const activity=selectedActivity(),exercise=$('[data-cr-exercise]');
    $('[data-cr-exercise-row]').hidden=!activity;
    exercise.replaceChildren();exercise.disabled=!activity;
    for(const [i,item] of (activity?.exercises||[]).entries()){const option=document.createElement('option');option.value=String(i);option.textContent=`${i+1}. ${item.title}`;exercise.append(option);}
    updateExercise();
  }
  function updateExercise(){
    const activity=selectedActivity(),exercise=activity?.exercises[Number($('[data-cr-exercise]').value)];
    $('[data-cr-load-activity]').hidden=!exercise&&!$('[data-cr-activity]').value.startsWith('example:');
    $('.cr-exercise-info').hidden=!activity;
    $('[data-cr-activity-prompt]').textContent=exercise?.prompt||'';
    const link=$('[data-cr-activity-link]');
    link.hidden=!activity;
    if(activity){
      const directory=document.documentElement.lang==='es'?'actividad':'activitat';
      link.href=new URL(`../${directory}/${activity.slug}/`,activitiesURL).href;
    }
  }
  function loadExample(name){
      halt();activeActivity=null;program=example(name);workspaceXml={};engine.program=program;
      if(name==='line')loadTrack('circuit');
      else if(name==='color'){loadTrack('none');engine.environment.patches=[{x:430,y:210,w:80,h:80,color:'red'}];startPose={x:160,y:250,angle:0};}
      else if(['obstacle','while'].includes(name)){engine.environment={...engine.environment,orientation:'front',lines:[],patches:[],obstacles:[{x:430,y:190,w:65,h:120}]};startPose={x:160,y:250,angle:0};}
      engine.reset();engine.pose={...startPose};engine.trace=t('Exemple carregat. Executa el programa o prem A, B o C.');syncSceneControls();save();renderProgram();
  }
  function loadActivity(){
    const activity=selectedActivity(),index=Number($('[data-cr-exercise]').value),exercise=activity?.exercises[index];if(!exercise)return;
    activeActivity={slug:activity.slug,exercise:index+1};
    halt();program=cleanProgram(exercise.starter);workspaceXml={};engine.program=program;
    restoreScene(exercise);engine.reset();engine.pose={...startPose};
    syncSceneControls();save();renderProgram();
    engine.trace=t('Exercici carregat. Prediu el resultat abans d’executar.');
  }

  function renderProgram(){
    if(nativeEditor)nativeEditor.setProgram(program,workspaceXml);
    else $('[data-cr-program]').textContent=t('No s’ha pogut carregar l’editor de blocs. Torna a carregar la pàgina.');
  }
  function setWidth(value){
    lineWidth=value===''?lineWidth:Math.round(numeric(value,8,60,lineWidth));
    $('[data-cr-line-width]').value=lineWidth;
    $('[data-cr-width-display]').textContent=lineWidth+' px';
    $('[popovertarget="cr-width-picker"]').setAttribute('aria-label',t('Amplària: ')+lineWidth+' px');
    for(const option of root.querySelectorAll('[data-cr-width-option]')){
      option.setAttribute('aria-pressed',String(Number(option.dataset.crWidthOption)===lineWidth));
    }
  }
  for(const picker of root.querySelectorAll('.cr-picker')){
    const trigger=$(`[popovertarget="${picker.id}"]`);
    function positionPicker(){
      const rect=trigger.getBoundingClientRect();
      picker.style.left=Math.max(6,Math.min(rect.left,window.innerWidth-picker.offsetWidth-6))+'px';
      picker.style.top=(rect.top>=picker.offsetHeight+6?rect.top-picker.offsetHeight-4:rect.bottom+4)+'px';
    }
    picker.addEventListener('toggle',()=>{
      if(picker.matches(':popover-open')){
        positionPicker();
        window.addEventListener('resize',positionPicker);
        window.addEventListener('scroll',positionPicker,true);
      }else{
        window.removeEventListener('resize',positionPicker);
        window.removeEventListener('scroll',positionPicker,true);
      }
    });
    picker.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&event.target.matches('[data-cr-line-width]')){
        setWidth(event.target.value);
        picker.hidePopover();
        trigger.focus();
      }
    });
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.hasAttribute('data-cr-width-option')){
      setWidth(button.dataset.crWidthOption);
      $('#cr-width-picker').hidePopover();
      $('[popovertarget="cr-width-picker"]').focus();
    }
    if(button.hasAttribute('data-cr-color-option')){
      surfaceColor=button.dataset.crColorOption;
      $('[data-cr-color-swatch]').style.setProperty('--swatch',COLORS[surfaceColor]);
      $('[data-cr-color-display]').textContent=colorNames[surfaceColor];
      const trigger=$('[popovertarget="cr-color-picker"]');
      trigger.setAttribute('aria-label','Color: '+colorNames[surfaceColor]);
      for(const option of root.querySelectorAll('[data-cr-color-option]'))option.setAttribute('aria-pressed',String(option===button));
      $('#cr-color-picker').hidePopover();
      trigger.focus();
    }
    if(nativeEditor&&['data-cr-run','data-cr-step','data-cr-export','data-cr-new','data-cr-clear-scene','data-cr-event'].some(key=>button.hasAttribute(key))){const valid=nativeEditor.flush();if(valid===false&&(button.hasAttribute('data-cr-run')||button.hasAttribute('data-cr-step')||button.hasAttribute('data-cr-event')))return;}
    if(button.hasAttribute('data-cr-open'))$('[data-cr-import]').click();
    if(button.hasAttribute('data-cr-load-activity')){
      const choice=$('[data-cr-activity]').value;
      if(choice.startsWith('example:'))loadExample(choice.slice(8));
      else loadActivity();
    }
    if(button.hasAttribute('data-cr-new')){
      $('[data-cr-activity]').value='';
      updateActivity();
      loadExample('blank');
    }
    if (button.hasAttribute('data-cr-run')) { engine.reset();engine.pose={...startPose};engine.trigger('start'); }
    if (button.hasAttribute('data-cr-step')) engine.step();
    if (button.hasAttribute('data-cr-stop')) { halt();engine.trace=t('Programa aturat.'); }
    if (button.hasAttribute('data-cr-event')) engine.trigger(button.dataset.crEvent);
    if (button.hasAttribute('data-cr-reset')) { engine.reset();engine.pose={...startPose};engine.trace=t('Robot retornat a la posició inicial; es conserva la pista.'); }
    if (button.hasAttribute('data-cr-rotate')) { halt();startPose.angle=(startPose.angle+90)%360;engine.pose={...startPose};save(); }
    if(button.hasAttribute('data-cr-clear-scene')){
      engine.environment.obstacles=[];
      engine.environment.lines=[];
      engine.environment.patches=[];
      engine.reset();
      engine.pose={...startPose};
      engine.trace=t('Escenari buit. Es conserva el programa i la posició inicial.');
      syncSceneControls();
      save();
    }
    if(button.hasAttribute('data-cr-export')) {
      const url=URL.createObjectURL(new Blob([JSON.stringify(project(),null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='projecte-codey-rocky.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    if (button.hasAttribute('data-cr-tool')) { keyboardObstacle=null; drawing=null; tool=button.dataset.crTool;root.querySelectorAll('[data-cr-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b===button))); }
  });
  root.addEventListener('change', async event => {
    const input = event.target;
    if(input.hasAttribute('data-cr-activity')){updateActivity();return;}
    if(input.hasAttribute('data-cr-exercise')){updateExercise();return;}
    if(input.hasAttribute('data-cr-import')) {
      const file=input.files[0];if(!file)return;
      try{
        if(file.size>1500000)throw new Error(t('Fitxer massa gran.'));const data=JSON.parse(await file.text());
        if(data.type!=='robotica-codey'||data.version!==2)throw new Error(t('No és un projecte de Codey Rocky compatible.'));
        const nextProgram=cleanProgram(data.program);const nextWorkspaces=cleanWorkspaces(data.workspaceXml);cleanEnvironment(data.environment);
        halt();activeActivity=data.activity&&activities.some(a=>a.slug===data.activity.slug&&a.exercises[Number(data.activity.exercise)-1])?{slug:data.activity.slug,exercise:Number(data.activity.exercise)}:null;program=nextProgram;workspaceXml=nextWorkspaces;engine.program=program;restoreScene(data);engine.reset();engine.pose={...startPose};syncSceneControls();save();renderProgram();
        engine.trace=t('Projecte obert: programa i escenari restaurats.');
      }catch(error){editorError(t('No s’ha pogut obrir el projecte: ')+error.message);}
      input.value='';return;
    }
    if(input.hasAttribute('data-cr-orientation')){halt();engine.environment.orientation=input.value;syncSceneControls();save();}
    if(input.hasAttribute('data-cr-line-width'))setWidth(input.value);

  });
  root.querySelectorAll('[data-cr-sensor]').forEach(input=>input.addEventListener('input',()=>{
    engine.environment[input.dataset.crSensor]=Number(input.value);
    $(`[data-cr-${input.dataset.crSensor}-value]`).textContent=input.value;save();
  }));
  let draggedObstacle=null, keyboardObstacle=null;

  function obstacleAt(x,y) {
    const obstacles=engine.environment.obstacles;
    for(let index=obstacles.length-1;index>=0;index--){
      const b=obstacles[index];
      if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return index;
    }
    return -1;
  }

  function moveObstacle(obstacle,x,y) {
    const nextX=Math.max(0,Math.min(WIDTH-obstacle.w,x));
    const nextY=Math.max(0,Math.min(HEIGHT-obstacle.h,y));
    const overlaps=pose=>pose.x>=nextX-R&&pose.x<=nextX+obstacle.w+R&&
      pose.y>=nextY-R&&pose.y<=nextY+obstacle.h+R;
    if(overlaps(startPose)||overlaps(engine.pose)){
      engine.trace=t('Deixa espai al voltant del robot i de la seua posició inicial.');
      return false;
    }
    obstacle.x=nextX;obstacle.y=nextY;
    engine.trace=t('Obstacle mogut.');
    return true;
  }

  function removeObstacle(x,y) {
    const index=obstacleAt(x,y);
    if(index===-1)return;
    halt();
    engine.environment.obstacles.splice(index,1);
    engine.trace=t('Obstacle llevat.');
    save();
  }

  function editWorld(x,y) {
    x=numeric(x,25,WIDTH-25,25);y=numeric(y,25,HEIGHT-25,25);
    if(tool==='robot') {
      halt();if(engine.environment.obstacles.some(b=>x>=b.x-20&&x<=b.x+b.w+20&&y>=b.y-20&&y<=b.y+b.h+20)){engine.trace=t('La posició inicial ha de quedar fora dels obstacles.');return;}
      startPose={x,y,angle:startPose.angle};engine.pose={...startPose};
    }else if(tool==='obstacle'){
      if(engine.environment.obstacles.length<30)engine.environment.obstacles.push({x:Math.min(WIDTH-60,x-25),y:Math.min(HEIGHT-60,y-25),w:50,h:50});
    }
    save();
  }
  const drawingTools=new Set(['line','straight','curve','ellipse','rectangle']);
  let origin=null;
  function startDrawing(point){
    if(engine.environment.lines.length>=80)return;
    halt();
    origin=point;
    drawing={points:[point],width:lineWidth,color:surfaceColor};
  }
  function extendDrawing(end){
    const {x,y}=origin;
    const dx=end.x-x,dy=end.y-y;
    if(tool==='line'){
      const last=drawing.points.at(-1);
      if(drawing.points.length<1200&&Math.hypot(end.x-last.x,end.y-last.y)>1)drawing.points.push(end);
    }else if(tool==='straight'){
      drawing.points=[origin,end];
    }else if(tool==='rectangle'){
      drawing.points=[origin,{x:end.x,y},end,{x,y:end.y},origin];
    }else if(tool==='ellipse'){
      drawing.points=Array.from({length:65},(_,i)=>{
        const angle=i*Math.PI/32;
        return {x:x+dx*(1+Math.cos(angle))/2,y:y+dy*(1+Math.sin(angle))/2};
      });
    }else{
      drawing.points=Array.from({length:33},(_,i)=>{
        const t=i/32,bend=t*(1-t);
        return {x:numeric(x+t*dx-bend*dy,0,WIDTH,x),y:numeric(y+t*dy+bend*dx,0,HEIGHT,y)};
      });
    }
  }
  function finishDrawing(){
    engine.environment.lines.push(drawing);
    drawing=null;
    save();
  }
  function worldPoint(e){const r=world.getBoundingClientRect();return {x:numeric((e.clientX-r.left)*WIDTH/r.width,0,WIDTH,0),y:numeric((e.clientY-r.top)*HEIGHT/r.height,0,HEIGHT,0)};}
  world.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    keyboardCursor=false;
    drawing=null;
    const p=worldPoint(e);
    if(tool==='remove'){removeObstacle(p.x,p.y);return;}
    const obstacle=engine.environment.obstacles[obstacleAt(p.x,p.y)];
    if(obstacle){
      keyboardObstacle=null;
      halt();
      draggedObstacle={obstacle,dx:p.x-obstacle.x,dy:p.y-obstacle.y};
      world.setPointerCapture(e.pointerId);
      return;
    }
    if(drawingTools.has(tool)){
      startDrawing(p);
      if(drawing)world.setPointerCapture(e.pointerId);
    }else editWorld(p.x,p.y);
  });
  world.addEventListener('pointermove',e=>{
    if(!world.hasPointerCapture(e.pointerId))return;
    const p=worldPoint(e);
    if(draggedObstacle){
      const {obstacle,dx,dy}=draggedObstacle;
      if(engine.environment.obstacles.includes(obstacle))moveObstacle(obstacle,p.x-dx,p.y-dy);
      return;
    }
    if(drawing)extendDrawing(p);
  });
  world.addEventListener('pointerup',e=>{
    if(drawing&&world.hasPointerCapture(e.pointerId)){
      extendDrawing(worldPoint(e));
      finishDrawing();
    }
  });
  world.addEventListener('lostpointercapture',()=>{
    drawing=null;
    if(draggedObstacle){draggedObstacle=null;save();}
  });
  world.addEventListener('keydown',e=>{
    const dirs={ArrowUp:[0,-20],ArrowDown:[0,20],ArrowLeft:[-20,0],ArrowRight:[20,0]};
    if(dirs[e.key]) {e.preventDefault();keyboardCursor=true;cursor.x=Math.max(25,Math.min(WIDTH-25,cursor.x+dirs[e.key][0]));cursor.y=Math.max(25,Math.min(HEIGHT-25,cursor.y+dirs[e.key][1]));}
    if(dirs[e.key]&&drawing)extendDrawing({...cursor});
    if(e.key==='Escape'){keyboardObstacle=null;drawing=null;}
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault();
      if(tool==='remove'){removeObstacle(cursor.x,cursor.y);return;}
      if(drawing){finishDrawing();return;}
      if(keyboardObstacle&&engine.environment.obstacles.includes(keyboardObstacle)){
        if(moveObstacle(keyboardObstacle,cursor.x-keyboardObstacle.w/2,cursor.y-keyboardObstacle.h/2)){
          keyboardObstacle=null;
          save();
        }
      }else{
        keyboardObstacle=engine.environment.obstacles[obstacleAt(cursor.x,cursor.y)]||null;
        if(!keyboardObstacle){
          if(drawingTools.has(tool))startDrawing({...cursor});
          else editWorld(cursor.x,cursor.y);
          return;
        }
        halt();
        engine.trace=t('Obstacle seleccionat.');
      }
    }
  });
  const pixelText=document.createElement('canvas');pixelText.width=16;pixelText.height=8;const textCtx=pixelText.getContext('2d',{willReadFrequently:true});
  const faces={
    happy:['0000000000000000','0001100000011000','0001100000011000','0000000000000000','0010000000000100','0001000000001000','0000111111110000','0000000000000000'],
    sad:['0000000000000000','0001100000011000','0001100000011000','0000000000000000','0000111111110000','0001000000001000','0010000000000100','0000000000000000'],
    surprise:['0000000000000000','0001100000011000','0001100000011000','0000000000000000','0000001111000000','0000010000100000','0000001111000000','0000000000000000'],
    blank:Array(8).fill('0000000000000000')
  };
  function drawGround(ctx) {
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,WIDTH,HEIGHT);ctx.strokeStyle='#e2e8f0';ctx.lineWidth=1;
    for(let x=0;x<WIDTH;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,HEIGHT);ctx.stroke();}
    for(let y=0;y<HEIGHT;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WIDTH,y);ctx.stroke();}
    for(const b of engine.environment.patches){ctx.fillStyle=COLORS[b.color]||COLORS.white;ctx.fillRect(b.x,b.y,b.w,b.h);}
    for(const line of drawing?[...engine.environment.lines,drawing]:engine.environment.lines){
      if(!line.points.length)continue;ctx.strokeStyle=COLORS[line.color]||COLORS.black;ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=line.width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(line.points[0].x,line.points[0].y);for(const p of line.points.slice(1))ctx.lineTo(p.x,p.y);ctx.stroke();
      if(line.points.length===1){ctx.beginPath();ctx.arc(line.points[0].x,line.points[0].y,line.width/2,0,Math.PI*2);ctx.fill();}
    }
  }
  const sceneOptions={width:WIDTH,height:HEIGHT,drawGround};
  // El frontal apunta cap avall al dibuix i cap a +X en les coordenades de Rocky.
  function createRockySprite(){
    const canvas=document.createElement('canvas');
    canvas.width=240;canvas.height=280;
    const paint=canvas.getContext('2d');
    paint.scale(4,4);
    paint.translate(30,35);

    const ink='#202b38';
    function shape(path,fill,stroke){
      paint.fillStyle=fill;
      paint.fill(path);
      if(stroke){
        paint.strokeStyle=stroke;
        paint.lineWidth=1.6;
        paint.lineJoin='round';
        paint.stroke(path);
      }
    }
    function roundedBox(x,y,width,height,radius,fill,stroke){
      const path=new Path2D();
      path.roundRect(x,y,width,height,radius);
      shape(path,fill,stroke);
    }

    for(const x of [-26,18])roundedBox(x,-23,8,53,3,ink);
    roundedBox(-23,-25,46,54,8,'#f8fafc',ink);
    // Les orelles sobreïxen del visor i marquen el frontal.
    shape(new Path2D('M-21 -20 Q-22 -34 -14 -31 L-6 -25 V-20 Z'),ink);
    shape(new Path2D('M21 -20 Q22 -34 14 -31 L6 -25 V-20 Z'),ink);
    roundedBox(-21,-25,42,46,7,'#ffffff','#526273');
    roundedBox(-19,-22,38,22,5,ink);

    paint.fillStyle='#5ba6ff';
    for(const x of [-9,9]){
      for(let row=-1;row<=1;row++){
        for(const dx of [-1.7,1.7]){
          paint.beginPath();
          paint.arc(x+dx,-11+row*3.5,1.48,0,2*Math.PI);
          paint.fill();
        }
      }
    }
    // Dos botons redons i el botó C horitzontal, com en el comandament.
    for(const x of [-11,11])roundedBox(x-3,5,6,6,3,'#dce6ed','#8495a4');
    roundedBox(-4,13,8,3.5,1.7,'#dce6ed','#8495a4');
    for(const x of [-2,1])for(const y of [5,8])roundedBox(x,y,1.6,1.6,.8,'#677989');
    return canvas;
  }
  const rockySprite=createRockySprite();
  function drawPlan() {
    drawGround(ctx);
    ctx.lineWidth=1;
    for(const b of engine.environment.obstacles){ctx.fillStyle='#cbd5e1';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeStyle='#64748b';ctx.strokeRect(b.x,b.y,b.w,b.h);}
    const p=engine.pose;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle*Math.PI/180);
    if(engine.environment.orientation==='front'){ctx.fillStyle=engine.sensor('infrared')>60?'#fca5a566':'#38bdf833';ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(224,-28);ctx.lineTo(224,28);ctx.closePath();ctx.fill();}
    ctx.rotate(-Math.PI/2);
    ctx.drawImage(rockySprite,-24,-28,48,56);
    ctx.restore();
    if(engine.environment.orientation==='down'){const point=engine.sensorPoint();ctx.strokeStyle='#0284c7';ctx.fillStyle='#38bdf8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(point.x,point.y,5,0,Math.PI*2);ctx.fill();ctx.stroke();}
    if(keyboardCursor){ctx.strokeStyle='#2563eb';ctx.lineWidth=3;ctx.strokeRect(cursor.x-15,cursor.y-15,30,30);}
  }
  const sensorPanel=$('.cr-readings');
  const irReading=$('[data-cr-ir]'),grayReading=$('[data-cr-gray]'),colorReading=$('[data-cr-color]');
  function renderSensorReadings(){
    if(engine.environment.orientation==='front'){
      const ir=String(engine.sensor('infrared'));
      if(irReading.textContent!==ir){
        irReading.textContent=ir;
        sensorPanel.style.setProperty('--ir',ir+'%');
      }
      return;
    }
    const gray=String(engine.sensor('gray'));
    if(grayReading.textContent!==gray){
      grayReading.textContent=gray;
      sensorPanel.style.setProperty('--gray',gray+'%');
    }
    const color=engine.sensor('color');
    if(colorReading.textContent!==colorNames[color]){
      colorReading.textContent=colorNames[color];
      sensorPanel.style.setProperty('--detected-color',COLORS[color]);
    }
  }
  function draw(now) {
    if(root.dataset.simView!=='3d')drawPlan();
    let pattern=engine.output.face==='custom'&&engine.output.pattern?engine.output.pattern:faces[engine.output.face]||faces.happy;
    if(engine.output.text){textCtx.clearRect(0,0,16,8);textCtx.fillStyle='white';textCtx.font='8px monospace';const length=engine.output.text.length*5;const offset=16-(Math.floor(now/140)%(length+20));textCtx.fillText(engine.output.text,offset,7);const pixels=textCtx.getImageData(0,0,16,8).data;pattern=Array.from({length:8},(_,y)=>Array.from({length:16},(_,x)=>pixels[(y*16+x)*4+3]>80?'1':'0').join(''));}
    view?.draw('codey-rocky',engine,{pattern,revision:sceneRevision},sceneOptions);
    ledCtx.fillStyle='#0f172a';ledCtx.fillRect(0,0,320,160);
    for(let y=0;y<8;y++)for(let x=0;x<16;x++){ledCtx.fillStyle=pattern[y][x]==='1'?'#38bdf8':'#1e293b';ledCtx.beginPath();ledCtx.arc(x*20+10,y*20+10,6,0,Math.PI*2);ledCtx.fill();}
    led.setAttribute('aria-label',engine.output.text?'Pantalla: '+engine.output.text:'Pantalla LED: '+({happy:t('cara feliç'),sad:t('cara trista'),surprise:'cara de sorpresa',blank:t('buida'),custom:t('cara personalitzada')}[engine.output.face]||''));
    const rgb=$('[data-cr-rgb]');rgb.style.backgroundColor=engine.output.rgb;rgb.setAttribute('aria-label','Indicador RGB: '+({'#22c55e':t('verd'),'#ef4444':t('roig'),'#3b82f6':t('blau'),'#facc15':t('groc'),'#000000':t('apagat')}[engine.output.rgb]||engine.output.rgb));
    renderSensorReadings();
    if(status.textContent!==engine.trace)status.textContent=engine.trace;
    if(nativeEditor)nativeEditor.highlight(engine.active);
    $('[data-cr-run]').setAttribute('aria-pressed',String(engine.running));
  }
  document.addEventListener('simrobotchange',event=>{
    if(event.detail.robot!=='codey-rocky'){
      if(nativeEditor){
        nativeEditor.flush();
        window.Blockly.hideChaff(true);
        nativeEditor.workspace.getToolbox()?.clearSelection();
      }
      halt();
      engine.trace=t('Simulació aturada en canviar de robot.');
      return;
    }
    initNativeEditor();
    renderProgram();
    requestAnimationFrame(()=>nativeEditor?.resize());
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  function initNativeEditor(){
    if(nativeEditor||!window.CodeyNativeBlocks)return;
    root.classList.add('cr-native-active');
    nativeEditor=window.CodeyNativeBlocks.create({element:$('[data-cr-program]'),onChange(scripts,xml){halt();program=scripts;engine.program=program;workspaceXml={all:xml};editorError('');save();},onDraft(xml){workspaceXml={all:xml};save();},onError(message){halt();editorError(message);}});
    const editor=$('[data-cr-program]'),fullscreen=$('[data-cr-editor-fullscreen]');
    fullscreen.hidden=!document.fullscreenEnabled;
    fullscreen.addEventListener('click',()=>editor.requestFullscreen().catch(error=>editorError(error.message)));
    document.addEventListener('fullscreenchange',()=>requestAnimationFrame(()=>nativeEditor.resize()));
  }
  if(!root.hidden)initNativeEditor();
  syncSceneControls();if(nativeEditor)renderProgram();
  fetch(activitiesURL).then(response=>{if(!response.ok)throw new Error(t('Activitats no disponibles'));return response.json();}).then(data=>{
    activities=data.activities||[];const select=$('[data-cr-activity]');
    for(const activity of activities){const option=document.createElement('option');option.value=activity.slug;option.textContent=activity.title;$('[data-cr-activity-options]').append(option);}
    const params=new URLSearchParams(location.search),slug=params.get('activity');
    if(activities.some(activity=>activity.slug===slug)){select.value=slug;updateActivity();const index=Number(params.get('exercise')||1)-1;if(Number.isInteger(index)&&index>=0&&index<selectedActivity().exercises.length)$('[data-cr-exercise]').value=String(index);updateExercise();if(activeActivity?.slug!==slug||activeActivity?.exercise!==index+1)loadActivity();}
  }).catch(()=>{$('.cr-exercise-info').hidden=false;$('[data-cr-activity-prompt]').textContent=t('No s’han pogut carregar les activitats. Torna a carregar la pàgina.');});
  let last=performance.now();
  function frame(now){
    if(!root.hidden){const speed=Number(document.querySelector('[data-speed-select]').value)||520;engine.tick(Math.min((now-last)/1000,.1)*(520/speed),.08);draw(now);}
    last=now;requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
