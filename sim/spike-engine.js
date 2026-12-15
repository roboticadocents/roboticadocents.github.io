/* Mecanismes SPIKE Prime. Model didàctic: motor directe, sense inèrcia ni càrrega. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;else root.SpikeSimulation=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const t = typeof module === 'object' && module.exports
    ? require('./locale').createTranslator() : globalThis.RoboticsTranslate;
  const number=(value,min,max,fallback)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
  const directions=[[t('pel camí més curt'),'shortest'],[t('en sentit horari'),'clockwise'],[t('en sentit antihorari'),'counterclockwise']];
  const comparisons=[[t('més prop de'),'<'],[t('exactament a'),'='],[t('més lluny de'),'>']];
  const legacyComparisons=[[t('menor o igual'),'<='],[t('major o igual'),'>='],[t('diferent de'),'!=']];
  const units=[['cm','cm'],[t('polzades'),'inches'],['%','%']];
  const normalizeAngle=angle=>((angle%360)+360)%360;
  const distanceScale={cm:1,inches:.3937,'%':.5};
  const choice=(options,value,fallback)=>options.some(([,key])=>key===value)?value:fallback;
  const numberField=(name,value,min,max,precision=1)=>({name,value,min,max,precision,type:'field_number'});
  const menuField=(name,options)=>({name,options,value:options[0][1],type:'field_dropdown'});
  const textField=(name,value)=>({name,value,type:'field_input'});
  const motorDirection=menuField('direction',directions.slice(1));
  const motorPort=menuField('port',Array.from('ABCDEF',port=>[port,port]));
  const motionUnits=[[t('voltes'),'rotations'],[t('graus'),'degrees'],[t('segons'),'seconds']];
  const colorPort={...menuField('port',Array.from('ABCDEF',port=>[port,port])),value:'C'};
  const distancePort={...menuField('port',Array.from('ABCDEF',port=>[port,port])),value:'D'};
  const colors=[[t('roig'),'red'],[t('verd'),'green'],[t('blau'),'blue'],[t('groc'),'yellow'],[t('blanc'),'white'],
    [t('negre'),'black'],[t('blau cel'),'azure'],['violeta','violet'],['rosa','magenta'],[t('apagat'),'none']];
  const barColors=[[t('verd'),'green'],[t('roig'),'red'],[t('blau'),'blue'],[t('groc'),'yellow'],['violeta','violet'],[t('blau cel'),'azure']];
  const heart='0101011111111110111000100';
  const dark='0'.repeat(25);
  const matrix={type:'field_matrix',name:'matrix',value:heart};
  const seconds=numberField('seconds',1,.1,30,.1);
  const note={...numberField('note',60,36,96),type:'field_note',note:60};
  const extraCommands={
    motorFor:[t('%1 · gira %2 durant %3 %4'),[motorPort,motorDirection,numberField('amount',1,0,3600,.01),menuField('motionUnit',motionUnits)],'motor','right'],
    motorStart:[t('%1 · engega el motor %2'),[motorPort,motorDirection],'motor','right'],
    motorStop:[t('%1 · atura el motor'),[motorPort],'motor','right'],
    setMovementMotors:[t('fixa els motors de moviment a %1 + %2'),[
      {...motorPort,name:'leftPort'},{...motorPort,name:'rightPort',value:'B'}],'movement','right'],
    setMovementSpeed:[t('fixa la velocitat de moviment al %1 %'),[
      numberField('movementSpeed',75,-100,100)],'movement','right'],
    moveFor:[t('mou %1 durant %2 %3'),[menuField('direction',[[t('cap avant'),'forward'],[t('cap arrere'),'backward']]),
      numberField('amount',90,0,3600,.01),{...menuField('motionUnit',motionUnits),value:'degrees'}],'movement','right'],
    matrixOn:[t('encén %1'),[matrix],'lights','event'],
    matrixFor:[t('encén %1 durant %2 segons'),[matrix,seconds],'lights','event'],
    matrixOff:[t('apaga els píxels'),[],'lights','event'],
    pixel:[t('fixa el píxel %1 , %2 al %3 %'),[numberField('x',1,1,5),numberField('y',1,1,5),numberField('brightness',100,0,100)],'lights','event'],
    hubLight:[t('fixa la llum del botó central a %1'),[menuField('color',colors)],'lights','event'],
    beep:[t('comença a tocar la nota %1'),[note],'sound','event'],
    beepFor:[t('toca la nota %1 durant %2 segons'),[note,seconds],'sound','event'],
    soundStop:[t('atura tots els sons'),[],'sound','event'],
    volume:[t('fixa el volum al %1 %'),[numberField('volume',70,0,100)],'sound','event'],
    barChange:[t('canvia la barra %1 en %2'),[menuField('color',barColors),numberField('delta',1,-99,99,1)],'graph','event'],
    barSet:[t('fixa la barra %1 a %2'),[menuField('color',barColors),numberField('value',0,0,99,1)],'graph','event'],
    barClear:[t('esborra el gràfic de barres'),[],'graph','event'],
    resetTimer:[t('reinicia el cronòmetre'),[],'sensor','wait'],
    broadcast:[t('emet el missatge %1'),[textField('message',t('missatge1'))],'event','event'],
    broadcastWait:[t('emet el missatge %1 i espera'),[textField('message',t('missatge1'))],'event','event'],
  };
  const booleanInput=name=>({type:'input_value',name,check:'Boolean'});
  const numericInput=name=>({type:'input_value',name,check:'Number'});
  const pair=[numericInput('left'),numericInput('right')];
  const forceStates=[[t('premut'),'pressed'],[t('premut amb força'),'hard'],[t('alliberat'),'released']];
  const buttonStates=[[t('premut'),'pressed'],[t('alliberat'),'released']];
  const buttons=[[t('esquerre'),'left'],[t('dret'),'right']];
  const predicates={
    color:[t('%1 · és de color %2?'), [colorPort,menuField('color',colors)], 'sensor'],
    force:[t('B · està %1?'), [menuField('state',forceStates)], 'sensor'],
    button:[t('el botó %1 està %2?'), [menuField('button',buttons),menuField('state',buttonStates)], 'sensor'],
    and:[t('%1 i %2'),[booleanInput('left'),booleanInput('right')],'operators'],
    or:['%1 o %2',[booleanInput('left'),booleanInput('right')],'operators'],
    not:['no %1',[booleanInput('left')],'operators'],
    less:['%1 < %2',pair,'operators'],
    greater:['%1 > %2',pair,'operators'],
    equals:['%1 = %2',pair,'operators'],
  };
  const reporters={
    position:[t('%1 · posició'),[motorPort],'motor'],
    speed:[t('%1 · velocitat'),[motorPort],'motor'],
    distanceNumber:[t('%1 · distància en %2'),[distancePort,menuField('unit',units)],'sensor'],
    pressure:[t('B · pressió en %1'),[menuField('unit',[['newtons','N'],['%','%']])],'sensor'],
    barValue:[t('valor de la barra %1'),[menuField('color',barColors)],'graph'],
    timer:[t('cronòmetre'),[],'sensor'],
    add:['%1 + %2',pair,'operators'],
    subtract:['%1 − %2',pair,'operators'],
    multiply:['%1 × %2',pair,'operators'],
    divide:['%1 ÷ %2',pair,'operators'],
    round:[t('arredonix %1'),[numericInput('left')],'operators'],
  };
  function readField(arg,value){
    if(arg.type==='field_dropdown')return choice(arg.options,value,arg.value);
    if(arg.type==='field_matrix')return typeof value==='string'&&/^[01]{25}$/.test(value)?value:arg.value;
    if(arg.type==='field_input')return String(value??arg.value).slice(0,40);
    return number(value??arg.value,arg.min,arg.max,arg.value);
  }
  function cleanPredicate(predicate,depth=0){
    if(depth>8||!predicate)throw new Error(t('Condició SPIKE no vàlida.'));
    if(predicate.type==='distance')return {type:'distance',port:readField(distancePort,predicate.port),compare:choice(comparisons,predicate.compare,'<'),
      threshold:number(predicate.threshold,0,1000000,30),unit:choice(units,predicate.unit,'cm')};
    if(!Object.hasOwn(predicates,predicate.type))throw new Error(t('Condició SPIKE no vàlida.'));
    const [,args]=predicates[predicate.type];
    return {type:predicate.type,...Object.fromEntries(args.map(arg=>[arg.name,
      arg.check==='Number'?cleanNumber(predicate[arg.name],depth+1):
        arg.check==='Boolean'?cleanPredicate(predicate[arg.name],depth+1):readField(arg,predicate[arg.name])]))};
  }
  function cleanNumber(expression,depth){
    if(typeof expression==='number'&&Number.isFinite(expression))return expression;
    if(depth>8||!expression||!Object.hasOwn(reporters,expression.type))throw new Error(t('Expressió numèrica SPIKE no vàlida.'));
    const [,args]=reporters[expression.type];
    return {type:expression.type,...Object.fromEntries(args.map(arg=>[arg.name,
      arg.check==='Number'?cleanNumber(expression[arg.name],depth+1):readField(arg,expression[arg.name])]))};
  }
  const definitions={motor:{label:t('Ves a la posició'),category:'motion',icon:'right'},setSpeed:{label:t('Fixa la velocitat'),category:'motion',icon:'right'},wait:{label:'Espera',category:'control',icon:'wait'},waitUntil:{label:t('Espera fins que'),category:'control',icon:'reading'},ifThen:{label:'Si',category:'control',icon:'if'},until:{label:t('Repeteix fins que'),category:'control',icon:'until'},if:{label:t('Si / si no'),category:'control',icon:'if'},while:{label:t('Mentre'),category:'control',icon:'while'},repeat:{label:t('Repeteix'),category:'control',icon:'repeat'},forever:{label:t('Per sempre'),category:'control',icon:'forever'}};
  for(const [type,[label,,category,icon]] of Object.entries(extraCommands)){
    definitions[type]={label:label.replace(/%\d/g,'…'),category:category==='motor'?'motion':category,icon};
  }
  let counter=0;
  function block(type,extra={}){
    const defaults=Object.fromEntries((extraCommands[type]?.[1]??[]).map(arg=>[arg.name,arg.value]));
    return {type,angle:90,direction:'shortest',speed:type==='motor'?null:30,seconds:1,count:3,compare:'<',threshold:30,unit:'cm',body:[],then:[],else:[],...defaults,...extra,id:`sp-${++counter}`};
  }
  function cleanProgram(program){
    let count=0;
    const cleanTrigger=trigger=>{
      if(!trigger||!['start','button','color','tilt','receive','condition'].includes(trigger.type))throw new Error(t('Esdeveniment SPIKE no vàlid.'));
      if(trigger.type==='button')return {type:'button',button:choice(buttons,trigger.button,'left')};
      if(trigger.type==='color')return {type:'color',port:readField(colorPort,trigger.port),color:choice(colors.filter(([,key])=>key!=='none'),trigger.color,'red')};
      if(trigger.type==='tilt')return {type:'tilt',direction:choice([[t('amunt'),'up'],[t('avall'),'down'],[t('esquerra'),'left'],[t('dreta'),'right'],[t('cap amunt'),'faceup'],[t('cap avall'),'facedown']],trigger.direction,'up')};
      if(trigger.type==='receive')return {type:'receive',message:String(trigger.message||t('missatge1')).slice(0,40)};
      if(trigger.type==='condition')return {type:'condition',predicate:cleanPredicate(trigger.predicate)};
      return {type:'start'};
    };
    function clean(list,depth=0,rootList=false){
      if(!Array.isArray(list)||list.length>150)throw new Error(t('Llista de blocs no vàlida.'));
      return list.map(b=>{
        if(rootList&&b?.type==='script'){
          if(++count>150||depth!==0||!Array.isArray(b.body))throw new Error(t('Programa no vàlid: màxim 150 blocs i 8 nivells.'));
          return {type:'script',id:String(b.id||`sp-script-${count}`).slice(0,80),trigger:cleanTrigger(b.trigger),body:clean(b.body,depth,false)};
        }
        if(!b||!Object.hasOwn(definitions,b.type)||++count>150||depth>8)throw new Error(t('Programa no vàlid: màxim 150 blocs i 8 nivells.'));
        const parameters=Object.fromEntries((extraCommands[b.type]?.[1]??[]).map(arg=>[arg.name,readField(arg,b[arg.name])]));
        return block(b.type,{port:readField(motorPort,b.port),angle:number(b.angle,0,359,90),direction:choice(directions,b.direction,'shortest'),speed:b.type==='motor'&&b.speed==null?null:number(b.speed,1,100,30),seconds:number(b.seconds,.1,30,1),count:Math.round(number(b.count,1,100,3)),compare:choice([...comparisons,...legacyComparisons],b.compare,'<'),threshold:number(b.threshold,0,1000000,30),distancePort:readField(distancePort,b.distancePort),unit:choice(units,b.unit,'cm'),body:clean(b.body||[],depth+1,false),then:clean(b.then||[],depth+1,false),else:clean(b.else||[],depth+1,false),...parameters,...(b.predicate?{predicate:cleanPredicate(b.predicate)}:{})});
      });
    }
    const scripts=Array.isArray(program)&&program.length>0&&program.every(item=>item?.type==='script');
    return clean(program,0,scripts);
  }
  class Engine{
    constructor(program=[]){
      this.program=program;this.motorPort='A';this.colorPort='C';this.distancePort='D';
      this.extraMotors=[];this.project='';this.environment={present:false,distance:80,force:0,color:'none',left:false,right:false,capsulePos:'far'};this.reset();
    }
    motorAt(port){return this.motors[port];}
    get angle(){return this.motorAt(this.motorPort)?.angle??0;}
    get motorSpeed(){return this.motorAt(this.motorPort)?.speed??30;}
    get centrifugeMoving(){
      const m=this.motorAt(this.motorPort);
      return Boolean((m&&m.spin!==0)||(this.pending?.type==='motor'&&this.pending.port===this.motorPort));
    }
    get centrifugeG(){
      if(!this.centrifugeMoving)return 0;
      const radius=this.environment.capsulePos==='near'?0.5:1;
      return Number((0.4+radius*(this.motorSpeed/25)**1.3).toFixed(1));
    }
    get centrifugeState(){
      if(!this.centrifugeMoving)return t('Aturada');
      if(this.motorSpeed<=30)return t('Baixa');
      if(this.motorSpeed<=60)return t('Mitjana');
      return t('Alta');
    }
    get airlockState(){return this.airlockAngle>=45?t('Oberta'):t('Tancada');}
    reset(){
      this.motors=Object.fromEntries([this.motorPort,...this.extraMotors].map(port=>[port,{angle:0,speed:30,spin:0}]));
      this.travel=0;this.wheelAngle=0;this.airlockAngle=0;this.delivery='';this.deliveryColor='';
      this.movementPorts=['A','B'];this.movementSpeed=75;
      this.bars={green:0,red:0,blue:0,yellow:0,violet:0,azure:0};this.showGraph=false;this.guardianTarget='';
      this.stop();this.clock=0;this.timerStart=0;this.active=null;this.lastCondition='';
      this.trace=t('Preparat.');this.budget=0;this.accumulator=0;this.started=false;this.hubColor='none';this.volume=100;this.setMatrix(dark);
      this._lastConditions=new Map();
      this._threadCounter=0;
    }
    stop(){this.running=false;this.started=false;this.frames=[];this.pending=null;this._threads=[];this._activeThread=null;for(const motor of Object.values(this.motors))motor.spin=0;this.note=null;}
    _launch(blocks,eventName=''){
      this._threads=this._threads.filter(thread=>!thread.finished);
      if(this._threads.length>=64){this.trace=t('S’ha pausat un esdeveniment perquè hi ha massa piles actives.');return null;}
      const thread={id:`sp-thread-${++this._threadCounter}`,eventName,frames:[{blocks,index:0,remaining:1}],pending:null,budget:0,finished:false};
      this._threads.push(thread);return thread;
    }
    _activate(thread){this._activeThread=thread;this.frames=thread.frames;this.pending=thread.pending;this.budget=thread.budget;}
    _saveThread(thread){thread.frames=this.frames;thread.pending=this.pending;thread.budget=this.budget;}
    _matchesTrigger(trigger,event){
      if(trigger.type!==event.type)return false;
      if(trigger.type==='button')return trigger.button===event.button;
      if(trigger.type==='color')return trigger.port===event.port&&trigger.color===event.color;
      if(trigger.type==='tilt')return trigger.direction===event.direction;
      if(trigger.type==='receive')return trigger.message===event.message;
      return trigger.type==='start';
    }
    dispatch(event){
      for(const script of this._eventScripts||[])if(this._matchesTrigger(script.trigger,event))this._launch(script.body,event.type);
      this.running=Boolean(this._threads.some(thread=>!thread.finished)||(this._eventScripts?.length));
    }
    _refreshEvents(){
      if(!this._eventScripts?.length)return;
      const current={left:Boolean(this.environment.left),right:Boolean(this.environment.right),color:this.environment.color||'none',tilt:this.environment.tilt||'faceup'};
      const previous=this._lastEventState||current;this._lastEventState=current;
      for(const button of ['left','right'])if(current[button]&&!previous[button])this.dispatch({type:'button',button});
      if(current.color!==previous.color&&current.color!=='none')this.dispatch({type:'color',port:this.colorPort,color:current.color});
      if(current.tilt!==previous.tilt)this.dispatch({type:'tilt',direction:current.tilt});
      this._lastConditions??=new Map();
      for(const script of this._eventScripts){
        if(script.trigger.type!=='condition')continue;
        const now=Boolean(this.evaluate(script.trigger.predicate)),was=this._lastConditions.get(script.id)??false;
        this._lastConditions.set(script.id,now);
        if(now&&!was)this._launch(script.body,'condition');
      }
    }
    start(){
      this.reset();this.started=true;this._eventScripts=this.program.filter(item=>item.type==='script');
      if(this._eventScripts.length){
        this._lastEventState={left:Boolean(this.environment.left),right:Boolean(this.environment.right),color:this.environment.color||'none',tilt:this.environment.tilt||'faceup'};
        for(const script of this._eventScripts)if(script.trigger.type==='condition')this._lastConditions.set(script.id,false);
        this.running=true;
        for(const script of this._eventScripts)if(script.trigger.type==='start')this._launch(script.body,'start');
      }else this._launch(this.program,'start');
      this.running=true;
      this.trace=t('Programa iniciat.');
    }
    distance(){
      if(!this.environment.present)return null;
      return Math.max(5,number(this.environment.distance,5,200,80)-(this.project==='cart'?this.travel:0));
    }
    test(b){
      if(!b.predicate)return this.testDistance({...b,port:b.distancePort??'D'});
      const result=this.evaluate(b.predicate);
      this.lastCondition=t("Condició → {0}", result?t('cert'):t('fals'));
      return result;
    }
    evaluate(predicate){
      const {type,button,color,state,left,right}=predicate;
      switch(type){
        case 'distance':return this.testDistance(predicate);
        case 'force':return state==='hard'?this.environment.force>5:state==='pressed'?this.environment.force>0:!this.environment.force;
        case 'color':return (predicate.port??'C')===this.colorPort&&this.environment.color===color;
        case 'button':return Boolean(this.environment[button])===(state==='pressed');
        case 'and':return this.evaluate(left)&&this.evaluate(right);
        case 'or':return this.evaluate(left)||this.evaluate(right);
        case 'not':return !this.evaluate(left);
        case 'less':return this.numeric(left)<this.numeric(right);
        case 'greater':return this.numeric(left)>this.numeric(right);
        case 'equals':return this.numeric(left)===this.numeric(right);
      }
    }
    numeric(expression){
      if(typeof expression==='number')return expression;
      const {type,left,right,unit}=expression;
      switch(type){
        case 'position':return this.motorAt(expression.port??'A')?.angle??0;
        case 'speed':{
          const port=expression.port??'A',motor=this.motorAt(port);
          if(!motor)return 0;
          const move=this.pending;
          if(move?.type==='motor'){
            const speed=Math.sign(move.remaining)*move.speed/1.8;
            if(move.port===port)return speed;
            if(move.pairedPort===port)return -speed;
          }
          return motor.spin*motor.speed;
        }
        case 'distanceNumber':return this.distanceIn(unit,expression.port??'D');
        case 'pressure':return (this.environment.force||0)*(unit==='%'?10:1);
        case 'barValue':return this.bars[expression.color]??0;
        case 'timer':return this.clock-this.timerStart;
        case 'add':return this.numeric(left)+this.numeric(right);
        case 'subtract':return this.numeric(left)-this.numeric(right);
        case 'multiply':return this.numeric(left)*this.numeric(right);
        case 'divide':return this.numeric(left)/this.numeric(right);
        case 'round':return Math.round(this.numeric(left));
      }
    }
    distanceIn(unit,port=this.distancePort){return Number((((port===this.distancePort?this.distance():null)??200)*distanceScale[unit]).toFixed(4));}
    testDistance(b){
      const distance=this.distance(),unit=b.unit??'cm',threshold=number(b.threshold,0,1000000,30);
      const value=this.distanceIn(unit,b.port??'D');
      const legacy=legacyComparisons.some(([,operator])=>operator===b.compare);
      const result=legacy&&distance===null?b.compare==='>=':
        ({'<':()=>value<threshold,'>':()=>value>threshold,'<=':()=>value<=threshold,'>=':()=>value>=threshold,
          '=':()=>Math.abs(value-threshold)<1e-8,'!=':()=>value!==threshold}[b.compare]||(()=>false))();
      const reading=`${value} ${unit==='inches'?t('polzades'):unit}`;
      this.lastCondition=t("Distància {0}: {1}{2} {3} {4} → {5}", b.port??'D', reading, distance===null?t(' (sense objecte)'):'', b.compare, threshold, result?t('cert'):t('fals'));
      return result;
    }
    setMatrix(pattern){this.pixels=Array.from(pattern,pixel=>Number(pixel)*100);}
    move(port,travel,speed,pairedPort){
      const motor=this.motorAt(port);motor.spin=0;
      const paired=this.motorAt(pairedPort);
      if(paired)paired.spin=0;
      const commandedPorts=new Set([port,pairedPort].filter(Boolean));
      for(const thread of this._threads||[])if(thread.pending?.type==='motor'&&
        [thread.pending.port,thread.pending.pairedPort].some(value=>value&&commandedPorts.has(value)))thread.pending=null;
      if(travel&&speed)this.pending={type:'motor',port,remaining:travel,target:normalizeAngle(motor.angle+travel),speed,
        pairedPort,pairedTarget:paired?normalizeAngle(paired.angle-travel):null};
    }
    next(){
      while(this.frames.length){
        const f=this.frames.at(-1);
        if(f.index>=f.blocks.length){
          if(f.whileBlock){this.frames.pop();return f.whileBlock;}
          if(f.blocks.length&&f.remaining>1){f.index=0;f.remaining--;}else{this.frames.pop();continue;}
        }
        return f.blocks[f.index++];
      }
      return null;
    }
    executeOne(){
      if(this.pending){if(this.pending.type==='condition'){if(this.test(this.pending.block)){this.pending=null;this.trace=t('Condició complida; continuem.');}}return;}
      const b=this.next();
      if(!b){
        if(this._activeThread){this._activeThread.finished=true;this._saveThread(this._activeThread);}
        this.running=Boolean((this._threads||[]).some(thread=>!thread.finished)||this._eventScripts?.length);
        if(!this._eventScripts?.length)this.running=false;
        this.trace=t('Programa acabat.');return;
      }
      if(++this.budget>10000){this.stop();this.trace=t('Pausa després de 10.000 blocs. Torna a executar per continuar.');return;}
      this.active=b.id;this.trace=definitions[b.type].label;
      const port=b.port??'A',motor=this.motorAt(port);
      if(definitions[b.type].category==='motion'&&!motor){
        this.stop();this.trace=t('El muntatge no té cap motor al port ')+(b.port??'A')+'.';return;
      }
      switch(b.type){
        case 'setSpeed':motor.speed=number(b.speed,1,100,30);break;
        case 'motor':{
          const target=number(b.angle,0,359,90);
          const clockwise=normalizeAngle(target-motor.angle);
          const anticlockwise=normalizeAngle(motor.angle-target);
          const travel=b.direction==='counterclockwise'?-anticlockwise:
            b.direction==='clockwise'||clockwise<=anticlockwise?clockwise:-anticlockwise;
          this.move(port,travel,number(b.speed??motor.speed,1,100,30)*1.8);
          break;
        }
        case 'motorFor':{
          const speed=motor.speed*1.8;
          const scale={degrees:1,rotations:360,seconds:speed};
          this.move(port,(b.direction==='counterclockwise'?-1:1)*b.amount*scale[b.motionUnit],speed);
          break;
        }
        case 'motorStart':motor.spin=b.direction==='counterclockwise'?-1:1;break;
        case 'motorStop':motor.spin=0;break;
        case 'setMovementMotors':this.movementPorts=[b.leftPort,b.rightPort];break;
        case 'setMovementSpeed':this.movementSpeed=b.movementSpeed;break;
        case 'moveFor':{
          const [left,right]=this.movementPorts;
          if(left===right||!this.motorAt(left)||!this.motorAt(right)){
            this.stop();this.trace=t('Tria dos ports diferents amb motor per al moviment.');return;
          }
          const speed=Math.abs(this.movementSpeed)*1.8;
          const scale={degrees:1,rotations:360,seconds:speed};
          const direction=(b.direction==='backward'?1:-1)*Math.sign(this.movementSpeed);
          this.move(left,direction*b.amount*scale[b.motionUnit],speed,right);
          break;
        }
        case 'matrixOn':this.setMatrix(b.matrix);break;
        case 'matrixFor':this.setMatrix(b.matrix);this.pending={type:'wait',remaining:b.seconds,after:'matrix'};break;
        case 'matrixOff':this.setMatrix(dark);break;
        case 'pixel':this.pixels[(Math.round(b.y)-1)*5+Math.round(b.x)-1]=b.brightness;break;
        case 'hubLight':this.hubColor=b.color;break;
        case 'beep':this.note=b.note;break;
        case 'beepFor':this.note=b.note;this.pending={type:'wait',remaining:b.seconds,after:'sound'};break;
        case 'soundStop':this.note=null;break;
        case 'volume':this.volume=b.volume;break;
        case 'barChange':this.bars[b.color]=Math.max(0,(this.bars[b.color]||0)+b.delta);this.showGraph=true;break;
        case 'barSet':this.bars[b.color]=Math.max(0,b.value);this.showGraph=true;break;
        case 'barClear':for(const key of Object.keys(this.bars))this.bars[key]=0;this.showGraph=true;this.delivery='';this.deliveryColor='';break;
        case 'resetTimer':this.timerStart=this.clock;break;
        case 'broadcast':case 'broadcastWait':{
          const before=new Set(this._threads);
          this.dispatch({type:'receive',message:b.message});
          const launched=this._threads.filter(thread=>!before.has(thread));
          if(b.type==='broadcastWait'&&launched.length)this.pending={type:'messageWait',threads:launched};
          break;
        }
        case 'wait':this.pending={type:'wait',remaining:number(b.seconds,.1,30,1)};break;
        case 'waitUntil':if(!this.test(b))this.pending={type:'condition',block:b};break;
        case 'ifThen':if(this.test(b))this.frames.push({blocks:b.then,index:0,remaining:1});break;
        case 'if':this.frames.push({blocks:this.test(b)?b.then:b.else,index:0,remaining:1});break;
        case 'until':if(!this.test(b))this.frames.push({blocks:b.body,index:0,remaining:1,whileBlock:b});break;
        case 'while':if(this.test(b))this.frames.push({blocks:b.body,index:0,remaining:1,whileBlock:b});break;
        case 'repeat':case 'forever':this.frames.push({blocks:b.body,index:0,remaining:b.type==='forever'?Infinity:number(b.count,1,100,3)});break;
      }
    }
    elapse(dt){
      this.clock+=dt;
      const wheelDelta={};
      for(const [port,motor] of Object.entries(this.motors)){
        const delta=motor.spin*motor.speed*1.8*dt;
        if(delta){motor.angle=normalizeAngle(motor.angle+delta);wheelDelta[port]=delta;}
      }
      const threads=this._threads?.length?this._threads:[{pending:this.pending}];
      for(const thread of threads){
       const p=thread.pending;
       if(p?.type==='motor'){
        const motor=this.motorAt(p.port),change=Math.min(Math.abs(p.remaining),p.speed*dt);
        const delta=Math.sign(p.remaining)*change;
        wheelDelta[p.port]=(wheelDelta[p.port]||0)+delta;
        p.remaining-=delta;
        motor.angle=normalizeAngle(motor.angle+delta);
        const paired=this.motorAt(p.pairedPort);
        if(paired){
          wheelDelta[p.pairedPort]=(wheelDelta[p.pairedPort]||0)-delta;
          paired.angle=normalizeAngle(paired.angle-delta);
        }
        if(Math.abs(p.remaining)<=1e-8){
          motor.angle=p.target;
          if(paired)paired.angle=p.pairedTarget;
          thread.pending=null;
        }
      }else if(p?.type==='wait'){
        p.remaining-=dt;
        if(p.remaining<=1e-8){
          if(p.after==='matrix')this.setMatrix(dark);
          if(p.after==='sound')this.note=null;
          thread.pending=null;
        }
       }else if(p?.type==='messageWait'&&p.threads.every(waiting=>waiting.finished))thread.pending=null;
      }
      if(this.project==='airlock'){
        // Els rotors estan encarats en sentits oposats. La fulla seguix l'angle que correspon als dos.
        const left=normalizeAngle(-(this.motorAt('A')?.angle??0));
        const right=this.motorAt('F')?.angle??0;
        if(Math.abs(left-right)<=1e-8)this.airlockAngle=Math.max(0,Math.min(90,left<=180?left:left-360));
      }
      if(this.project==='sorter'){
        const base=this.motorAt(this.motorPort)?.angle??0;
        if(Math.abs(base-90)<=20)this.guardianTarget='green';
        else if(Math.abs(base-270)<=20)this.guardianTarget='red';
        else if(base<20||base>340)this.guardianTarget='';
      }
      if(this.project==='wheel'){
        // Transmissió composta 1:9 en dues etapes (12T -> 36T ×2).
        this.wheelAngle=normalizeAngle(this.wheelAngle+(wheelDelta[this.motorPort]??0)/9);
      }
      if(this.project==='cart'){
        // Base motriu: motor esquerre C (antihorari = avant) i motor dret D (horari = avant).
        const delta=((wheelDelta.D??0)-(wheelDelta.C??0))*.055;
        const limit=this.environment.present?this.environment.distance-5:200;
        this.travel=Math.max(0,Math.min(Math.max(0,limit),this.travel+delta));
      }
      if(this._activeThread)this.pending=this._activeThread.pending;
    }
    tick(dt){
      if(!this.running)return;let remaining=number(dt,0,.25,0);
      while(remaining>1e-8&&this.running){
        const slice=Math.min(.02,remaining);remaining-=slice;this.elapse(slice);this._refreshEvents();this.accumulator+=slice;
        if(this.accumulator>=.08){
          this.accumulator=0;
          for(const thread of [...(this._threads||[])])if(!thread.finished){this._activate(thread);this.executeOne();this._saveThread(thread);}
          this.running=Boolean((this._threads||[]).some(thread=>!thread.finished)||this._eventScripts?.length);
        }
      }
    }
    step(){
      if(!this.started)this.start();
      this._refreshEvents();
      const threads=this._threads?.filter(item=>!item.finished)||[];if(!threads.length)return;
      this.running=false;
      for(const thread of threads){
        this._activate(thread);
        if(this.pending&&this.pending.type!=='condition'&&this.pending.type!=='messageWait')this.finishPending();
        this.executeOne();this._saveThread(thread);
        if(this.pending&&this.pending.type!=='condition'&&this.pending.type!=='messageWait')this.finishPending();
        this._activate(thread);this._saveThread(thread);
      }
      this.running=Boolean(this._eventScripts?.length);
    }
    finishPending(){const p=this.pending;if(p?.type==='motor')this.elapse(Math.abs(p.remaining)/p.speed);else if(p?.type==='wait')this.elapse(p.remaining);}
  }
  return {Engine,definitions,block,cleanProgram,directions,comparisons,legacyComparisons,units,extraCommands,predicates,reporters,colors,barColors,colorPort,motorPort,distancePort};
});
