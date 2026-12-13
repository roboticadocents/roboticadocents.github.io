/* Editor natiu Scratch Blocks per al subconjunt Codey del simulador. */
(function(){
  'use strict';
  const t = globalThis.RoboticsTranslate;
  const B=window.Blockly;if(!B)return;
  const {cleanExpression}=window.CodeySimulation;
  const media=new URL('./vendor/scratch-blocks/media/',document.currentScript.src).href;
  const icon='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="white" stroke-width="1.6"><rect x="4" y="2" width="16" height="14" rx="4"/><path d="M7 8h2m6 0h2M8 12h8M5 18h14l2 4H3z"/></g></svg>');
  const faces={happy:['0000000000000000','0001100000011000','0001100000011000','0000000000000000','0010000000000100','0001000000001000','0000111111110000','0000000000000000'],sad:['0000000000000000','0001100000011000','0001100000011000','0000000000000000','0000111111110000','0001000000001000','0010000000000100','0000000000000000'],surprise:['0000000000000000','0001100000011000','0001100000011000','0000000000000000','0000001111000000','0000010000100000','0000001111000000','0000000000000000'],blank:Array(8).fill('0000000000000000')};
  const defaultImage=["0000000000000000", "0001100000011000", "0011110000111100", "0011110000111100", "0011110000111100", "0011110000111100", "0001100000011000", "0000000000000000"];
  const colourOptions=[[t('vermell'),'red'],[t('verd'),'green'],[t('blau'),'blue'],[t('groc'),'yellow'],['cian','cyan'],['morat','purple'],[t('negre'),'black'],[t('blanc'),'white']];
  const sensorLabels={infrared:t('intensitat de la llum infraroja reflectida del sensor de color'),gray:t('valor en la escala de grisos del sensor de color'),light:t('intensitat de la llum ambiental'),sound:t('sonoritat')};
  const colours={action:['#4c97ff','#2b84ff','#0a71ff'],looks:['#9966ff','#8142ff','#691fff'],lighting:['#b080d5','#a066cd','#904dc4'],sensing:['#4cbfe6','#31b5e2','#1ea8d7']};
  function image(pattern){let svg='<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" viewBox="0 0 80 40"><rect width="80" height="40" rx="3" fill="#323232"/>';for(let y=0;y<8;y++)for(let x=0;x<16;x++)svg+=`<rect x="${x*5+1}" y="${y*5+1}" width="3" height="3" fill="${pattern[y][x]==='1'?'#fff':'#575757'}"/>`;return 'data:image/svg+xml,'+encodeURIComponent(svg+'</svg>');}
  function device(type,message,args,category){
    B.Blocks[type]={init(){this.jsonInit({message0:'%1 '+message.replace(/%(\d+)/g,(_,n)=>'%'+(Number(n)+1)),args0:[{type:'field_image',src:icon,width:28,height:26,alt:'Codey'},...args],inputsInline:true,colour:colours[category][0],colourSecondary:colours[category][1],colourTertiary:colours[category][2],extensions:['shape_statement']});}};
  }
  const numberInput=name=>({type:'input_value',name,check:'Number'});
  for(const [type,label] of [['forward',t('avança')],['back',t('recula')],['left',t("gira a l'esquerra")],['right',t('gira a la dreta')]])device('cr_'+type,t("{0} al %1% de potència durant %2 s", label),[numberInput('POWER'),numberInput('SECONDS')],'action');
  device('cr_drive',t('%1 al %2% de potència'),[{type:'field_dropdown',name:'DIRECTION',options:[[t('mou endavant'),'forward'],[t('mou enrere'),'backward'],[t("gira a l’esquerra"),'turn_left'],[t('gira a la dreta'),'turn_right']]},numberInput('POWER')],'action');
  device('cr_tracks',t('la roda esquerra gira al %1% de potència, la dreta al %2%'),[numberInput('LEFT'),numberInput('RIGHT')],'action');
  device('cr_stop',t('deixa de moure'),[],'action');
  const matrixField={type:'field_image',name:'IMAGE',src:image(defaultImage),width:80,height:40,alt:t('Edita la imatge de 16 × 8')};
  device('cr_face',t('mostra la imatge %1'),[matrixField],'looks');
  device('cr_faceTimed',t('mostra la imatge %1 durant %2 s'),[matrixField,numberInput('SECONDS')],'looks');
  for(const type of ['cr_face','cr_faceTimed']){
    const init=B.Blocks[type].init;
    B.Blocks[type].init=function(){init.call(this);this.appendDummyInput('IMAGE_DATA').appendField(new B.FieldTextInput(''),'PATTERN');this.getInput('IMAGE_DATA').setVisible(false);};
  }
  function storedPattern(block,data){const bits=block.getFieldValue('PATTERN');return /^[01]{128}$/.test(bits||'')?Array.from({length:8},(_,y)=>bits.slice(y*16,y*16+16)):validPattern(data.pattern)?data.pattern:defaultImage.slice();}
  device('cr_show',t('mostra %1'),[{type:'input_value',name:'VALUE'}],'looks');
  device('cr_rgb',t("el led RGB s'encén de %1"),[{type:'input_value',name:'COLOUR',check:'Colour'}],'lighting');
  device('cr_rgbOff',t('apaga el LED RGB'),[],'lighting');
  for(const [name,label] of Object.entries(sensorLabels))B.Blocks['cr_sensor_'+name]={init(){this.jsonInit({message0:'%1 '+label,args0:[{type:'field_image',src:icon,width:28,height:26,alt:'Codey'}],output:'Number',outputShape:B.OUTPUT_SHAPE_ROUND,colour:colours.sensing[0],colourSecondary:colours.sensing[1],colourTertiary:colours.sensing[2]});}};
  B.Blocks.cr_sensor_color={init(){this.jsonInit({message0:t('color detectat · compatibilitat'),output:'String',outputShape:B.OUTPUT_SHAPE_ROUND,colour:colours.sensing[0]});}};
  B.Blocks.cr_obstacle={init(){this.jsonInit({message0:t('%1 hi ha obstacles al davant?'),args0:[{type:'field_image',src:icon,width:28,height:26,alt:'Codey'}],output:'Boolean',outputShape:B.OUTPUT_SHAPE_HEXAGONAL,colour:colours.sensing[0],colourSecondary:colours.sensing[1],colourTertiary:colours.sensing[2]});}};
  B.Blocks.cr_color={init(){this.jsonInit({message0:t('%1 el color detectat és el %2?'),args0:[{type:'field_image',src:icon,width:28,height:26,alt:'Codey'},{type:'field_dropdown',name:'COLOUR',options:colourOptions}],output:'Boolean',outputShape:B.OUTPUT_SHAPE_HEXAGONAL,colour:colours.sensing[0],colourSecondary:colours.sensing[1],colourTertiary:colours.sensing[2]});}};
  B.Blocks.cr_start={init(){this.jsonInit({message0:t("quan s'engega Codey"),extensions:['colours_event','shape_hat']});}};
  B.Blocks.cr_button={init(){this.jsonInit({message0:t('en prémer el botó %1'),args0:[{type:'field_dropdown',name:'BUTTON',options:[['A','A'],['B','B'],['C','C']]}],extensions:['colours_event','shape_hat']});}};
  const allowed=new Set(['cr_start','cr_button','cr_forward','cr_back','cr_left','cr_right','cr_drive','cr_tracks','cr_stop','cr_face','cr_faceTimed','cr_show','cr_rgb','cr_rgbOff','cr_color','cr_obstacle','cr_sensor_color',...Object.keys(sensorLabels).map(s=>'cr_sensor_'+s),'control_wait','control_repeat','control_forever','control_if','control_if_else','control_repeat_until','control_wait_until','operator_lt','operator_gt','operator_equals','operator_not','operator_and','operator_or','math_number','math_whole_number','math_positive_number','text','colour_picker']);
    function escape(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));}
  const field=(name,value)=>`<field name="${name}">${escape(value)}</field>`;
  const shadow=(value,type='math_number')=>`<shadow type="${type}">${field(type==='text'?'TEXT':'NUM',value)}</shadow>`;
  const input=(name,body)=>`<value name="${name}">${body}</value>`;
  function expressionXml(expr){
    if(expr.kind==='number')return shadow(expr.value);
    if(expr.kind==='string')return shadow(expr.value,'text');
    if(expr.kind==='boolean')return expr.value?'<block type="operator_not"></block>':'<block type="operator_not"><value name="OPERAND"><block type="operator_not"></block></value></block>';
    if(expr.kind==='sensor')return `<block type="cr_sensor_${expr.name}"></block>`;
    if(expr.kind==='obstacle')return '<block type="cr_obstacle"></block>';
    if(expr.kind==='color')return `<block type="cr_color">${field('COLOUR',expr.value)}</block>`;
    if(expr.kind==='not')return `<block type="operator_not">${input('OPERAND',expressionXml(expr.value))}</block>`;
    if(expr.kind==='and'||expr.kind==='or')return `<block type="operator_${expr.kind}">${input('OPERAND1',expressionXml(expr.left))}${input('OPERAND2',expressionXml(expr.right))}</block>`;
    return `<block type="operator_${{'<':'lt','>':'gt','=':'equals'}[expr.op]}">${input('OPERAND1',expressionXml(expr.left))}${input('OPERAND2',expressionXml(expr.right))}</block>`;
  }
  function legacyCondition(b){
    if(b.condition)return b.condition;
    if(b.sensor==='color'){const e={kind:'color',value:b.value};return b.compare==='!='?{kind:'not',value:e}:e;}
    let op=b.compare||'>',negate=false;
    if(['<=','>=','!='].includes(op)){op={'<=':'>','>=':'<','!=':'='}[op];negate=true;}
    const e={kind:'compare',op,left:{kind:'sensor',name:b.sensor||'infrared'},right:{kind:'number',value:b.threshold??50}};
    return negate?{kind:'not',value:e}:e;
  }
  function blockXml(b,next=''){
    const types={forward:'cr_forward',back:'cr_back',left:'cr_left',right:'cr_right',drive:'cr_drive',tracks:'cr_tracks',stop:'cr_stop',face:'cr_face',faceTimed:'cr_faceTimed',rgbOff:'cr_rgbOff',text:'cr_show',reading:'cr_show',rgb:'cr_rgb',wait:'control_wait',repeat:'control_repeat',forever:'control_forever',if:b.hasElse===false?'control_if':'control_if_else',until:'control_repeat_until',while:'control_repeat_until',waitUntil:'control_wait_until'};
    let contents='';
    const param=(name,key)=>input(name,expressionXml(b.bindings?.[key]||{kind:'number',value:b[key]}));
    if(['forward','back','left','right','drive'].includes(b.type))contents+=param('POWER','power');
    if(b.type==='drive')contents+=field('DIRECTION',b.direction||'forward');
    if(['forward','back','left','right'].includes(b.type))contents+=param('SECONDS','seconds');
    if(b.type==='tracks')contents+=param('LEFT','left')+param('RIGHT','right');
    if(b.type==='text')contents+=input('VALUE',expressionXml(b.expression||{kind:'string',value:b.value}));
    if(b.type==='reading')contents+=input('VALUE',expressionXml({kind:'sensor',name:b.sensor}));
    if(b.type==='rgb')contents+=input('COLOUR',`<shadow type="colour_picker">${field('COLOUR',b.value)}</shadow>`);
    if(b.type==='wait')contents+=param('DURATION','seconds');
    if(b.type==='repeat')contents+=param('TIMES','count');
    if(['if','until','while','waitUntil'].includes(b.type)){const condition=legacyCondition(b);contents+=input('CONDITION',expressionXml(b.type==='while'?{kind:'not',value:condition}:condition));}
    if(b.type==='if')contents+=`<statement name="SUBSTACK">${listXml(b.then)}</statement>${b.hasElse===false?'':'<statement name="SUBSTACK2">'+listXml(b.else)+'</statement>'}`;
    if(['repeat','forever','while','until'].includes(b.type))contents+=`<statement name="SUBSTACK">${listXml(b.body)}</statement>`;
    if(b.type==='faceTimed')contents+=param('SECONDS','seconds');
    if(['face','faceTimed'].includes(b.type))contents+=`<data>${escape(JSON.stringify({pattern:b.value==='custom'?b.pattern:faces[b.value]||faces.happy,value:b.value}))}</data>`;
    if(b.type==='while')contents+='<data>{"legacyWhile":true}</data>';
    if(b.type==='forever'&&next){detached.push(next);next='';}
    return `<block type="${types[b.type]}" id="${escape(b.id)}">${contents}${next?'<next>'+next+'</next>':''}</block>`;
  }
  let detached=[];
  function listXml(list){let xml='';for(let i=list.length-1;i>=0;i--)xml=blockXml(list[i],xml);return xml;}
  function toolbox(){
    const entry=(type,values={})=>`<block type="${type}">${Object.entries(values).map(([name,value])=>input(name,shadow(value,typeof value==='string'?'text':'math_number'))).join('')}</block>`;
    return `<xml><category name="${t('Esdeveniments')}" id="Esdeveniments" colour="#e6ac00" secondaryColour="#e6ac00">${entry('cr_start')}${['A','B','C'].map(key=>'<block type="cr_button">'+field('BUTTON',key)+'</block>').join('')}</category><category name="${t('Aspecte')}" id="Aspecte" colour="#9966ff" secondaryColour="#9966ff">${entry('cr_face')}${entry('cr_faceTimed',{SECONDS:1})}${entry('cr_show',{VALUE:'hello'})}</category><category name="${t('Il·luminació')}" id="Il·luminació" colour="#b080d5" secondaryColour="#b080d5"><block type="cr_rgb"><value name="COLOUR"><shadow type="colour_picker">${field('COLOUR','#ff0000')}</shadow></value></block>${entry('cr_rgbOff')}</category><category name="${t('Acció')}" id="Acció" colour="#4c97ff" secondaryColour="#4c97ff">${['forward','back','left','right'].map(t=>entry('cr_'+t,{POWER:50,SECONDS:1})).join('')}${entry('cr_drive',{POWER:50})}${entry('cr_tracks',{LEFT:50,RIGHT:50})}${entry('cr_stop')}</category><category name="${t('Detecció')}" id="Detecció" colour="#4cbfe6" secondaryColour="#4cbfe6">${Object.keys(sensorLabels).map(s=>entry('cr_sensor_'+s)).join('')}${entry('cr_obstacle')}${entry('cr_color')}</category><category name="Control" id="Control" colour="#ffab19" secondaryColour="#ffab19">${entry('control_wait',{DURATION:1})}${entry('control_repeat',{TIMES:3})}${entry('control_forever')}${entry('control_if')}${entry('control_if_else')}${entry('control_wait_until')}${entry('control_repeat_until')}</category><category name="${t('Operadors')}" id="Operadors" colour="#59c059" secondaryColour="#59c059">${['lt','gt','equals'].map(s=>'<block type="operator_'+s+'">'+input('OPERAND1',shadow('',s==='equals'?'text':'math_number'))+input('OPERAND2',shadow(50,s==='equals'?'text':'math_number'))+'</block>').join('')}${['and','or','not'].map(s=>entry('operator_'+s)).join('')}</category></xml>`;
  }
  function readExpression(block){
    if(!block)return {kind:'boolean',value:false};
    if(block.type.startsWith('cr_sensor_'))return {kind:'sensor',name:block.type.slice(10)};
    if(block.type.startsWith('math_'))return {kind:'number',value:Number(block.getFieldValue('NUM'))};
    if(block.type==='text')return {kind:'string',value:block.getFieldValue('TEXT')};
    if(block.type==='cr_obstacle')return {kind:'obstacle'};
    if(block.type==='cr_color')return {kind:'color',value:block.getFieldValue('COLOUR')};
    if(block.type==='operator_not')return {kind:'not',value:readExpression(block.getInputTargetBlock('OPERAND'))};
    if(['operator_and','operator_or'].includes(block.type))return {kind:block.type.slice(9),left:readExpression(block.getInputTargetBlock('OPERAND1')),right:readExpression(block.getInputTargetBlock('OPERAND2'))};
    if(['operator_lt','operator_gt','operator_equals'].includes(block.type)){
      const operand=name=>{const target=block.getInputTargetBlock(name);return target?readExpression(target):{kind:'string',value:''};};
      return {kind:'compare',op:{operator_lt:'<',operator_gt:'>',operator_equals:'='}[block.type],left:operand('OPERAND1'),right:operand('OPERAND2')};
    }
    throw new Error(t('Aquest bloc no és una lectura ni una condició compatible.'));
  }
  function flatCondition(expr){
    if(expr.kind==='color')return {sensor:'color',compare:'=',value:expr.value};
    if(expr.kind==='compare'&&expr.left.kind==='sensor'&&expr.right.kind==='number')return {sensor:expr.left.name,compare:expr.op,threshold:expr.right.value};
    return {};
  }
  function readList(first,depth=0,state={count:0}){
    const list=[];for(let current=first;current;current=current.getNextBlock()){
      if(++state.count>150||depth>8)throw new Error(t('Màxim 150 ordres i 8 nivells.'));
      const base={id:current.id,type:current.type.slice(3),power:30,left:10,right:10,seconds:1,count:3,sensor:'infrared',compare:'>',threshold:50,value:'',pattern:faces.blank.slice(),body:[],then:[],else:[]};
      const param=(name,key)=>{const target=current.getInputTargetBlock(name),expr=target?cleanExpression(readExpression(target)):{kind:'number',value:0};if(expr.kind==='number')base[key]=expr.value;else{base.bindings||={};base.bindings[key]=expr;}};
      let data={};try{data=JSON.parse(current.data||'{}');}catch(_){}
      switch(current.type){
        case 'cr_forward':case 'cr_back':case 'cr_left':case 'cr_right':case 'cr_drive':param('POWER','power');if(base.type!=='drive')param('SECONDS','seconds');else base.direction=current.getFieldValue('DIRECTION')||'forward';break;
        case 'cr_tracks':param('LEFT','left');param('RIGHT','right');break;
        case 'cr_stop':break;
        case 'cr_rgbOff':break;
        case 'cr_face':case 'cr_faceTimed':if(base.type==='faceTimed')param('SECONDS','seconds');base.value=current.getFieldValue('PATTERN')?'custom':data.value||'custom';base.pattern=storedPattern(current,data);break;
        case 'cr_show':{const value=current.getInputTargetBlock('VALUE'),expr=value?cleanExpression(readExpression(value)):{kind:'string',value:''};if(expr.kind==='sensor'){base.type='reading';base.sensor=expr.name;}else{base.type='text';if(expr.kind==='string')base.value=expr.value;else base.expression=expr;}break;}
        case 'cr_rgb':base.type='rgb';base.value=current.getInputTargetBlock('COLOUR')?.getFieldValue('COLOUR')||'#22c55e';break;
        case 'control_wait':base.type='wait';param('DURATION','seconds');break;
        case 'control_repeat':base.type='repeat';param('TIMES','count');break;
        case 'control_forever':base.type='forever';break;
        case 'control_if':case 'control_if_else':case 'control_repeat_until':case 'control_wait_until':{
          base.type={control_if:'if',control_if_else:'if',control_repeat_until:'until',control_wait_until:'waitUntil'}[current.type];
          let expr=cleanExpression(readExpression(current.getInputTargetBlock('CONDITION')));
          if(data.legacyWhile&&expr.kind==='not'){base.type='while';expr=expr.value;}
          if(base.type==='if')base.hasElse=current.type==='control_if_else';
          base.condition=expr;Object.assign(base,flatCondition(expr));break;
        }
        default:throw new Error(t('Aquest bloc no està implementat en el simulador.'));
      }
      if(base.type==='if'){base.then=readList(current.getInputTargetBlock('SUBSTACK'),depth+1,state);base.else=readList(current.getInputTargetBlock('SUBSTACK2'),depth+1,state);}
      if(['repeat','forever','until','while'].includes(base.type))base.body=readList(current.getInputTargetBlock('SUBSTACK'),depth+1,state);
      list.push(base);
    }return list;
  }
  function validPattern(pattern){return Array.isArray(pattern)&&pattern.length===8&&pattern.every(row=>typeof row==='string'&&/^[01]{16}$/.test(row));}
  function validateXml(text){
    if(typeof text!=='string'||text.length>500000)throw new Error(t('Editor desat massa gran.'));
    const dom=B.Xml.textToDom(text);const nodes=dom.querySelectorAll('block,shadow');if(nodes.length>900)throw new Error(t('Massa peces.'));
    for(const node of nodes)if(!allowed.has(node.getAttribute('type')))throw new Error(t('El projecte conté una peça desconeguda.'));
    return dom;
  }
  function create({element,onChange,onDraft,onError}){
    element.replaceChildren();element.classList.add('cr-native-workspace');element.setAttribute('aria-label',t('Editor de blocs Codey. Arrossega les peces de la paleta i encaixa-les al programa.'));
    const workspace=B.inject(element,{media,toolbox:toolbox(),scrollbars:true,trashcan:true,sounds:false,zoom:{controls:true,wheel:true,startScale:.8,maxScale:1.5,minScale:.4,scaleSpeed:1.15},grid:{spacing:24,length:1,colour:'#d9d9df',snap:false}});
    const flyout=workspace.getFlyout(),toolboxMenu=workspace.getToolbox();
    const expandedWidth=toolboxMenu.width;
    toolboxMenu.getWidth=()=>flyout.isVisible()?expandedWidth:expandedWidth-flyout.getWidth();
    const setVisible=flyout.setVisible.bind(flyout);
    flyout.setVisible=visible=>{setVisible(visible);requestAnimationFrame(()=>{resize();const metrics=workspace.getMetrics();workspace.translate(workspace.scrollX+metrics.absoluteLeft,workspace.scrollY+metrics.absoluteTop);});};
    let busy=false,timer=null,lastXml=null,lastActive=null;
    function resize(){if(element.offsetWidth&&element.offsetHeight)B.svgResize(workspace);}
    const observer=new ResizeObserver(()=>requestAnimationFrame(resize));observer.observe(element);
    function serialise(){return B.Xml.domToText(B.Xml.workspaceToDom(workspace));}
    function flush(){
      clearTimeout(timer);timer=null;
      if(busy||workspace.isDragging())return false;
      try{
        const xml=serialise();
        if(xml===lastXml)return true;
        onDraft(xml);
        const scripts={start:[],A:[],B:[],C:[]},seen=new Set();
        for(const hat of workspace.getTopBlocks(true)){
          if(hat.type!=='cr_start'&&hat.type!=='cr_button')continue;
          const key=hat.type==='cr_start'?'start':hat.getFieldValue('BUTTON');
          if(seen.has(key))throw new Error(t('Usa un sol bloc d’inici per a cada esdeveniment.'));
          seen.add(key);
          scripts[key]=readList(hat.getNextBlock());
        }
        onChange(scripts,xml);lastXml=xml;
        return true;
      }catch(error){lastXml=null;onError(error.message);return false;}
    }
    function installImages(){for(const block of workspace.getAllBlocks(false))if(['cr_face','cr_faceTimed'].includes(block.type)&&!block.isInsertionMarker()){
      let data={};try{data=JSON.parse(block.data||'{}');}catch(_){}
      const pattern=storedPattern(block,data);
      const field=block.getField('IMAGE');field.setValue(image(pattern));
      if(field.imageElement_&&!field.imageElement_.dataset.editorBound){field.imageElement_.dataset.editorBound='true';field.imageElement_.style.cursor='pointer';field.imageElement_.addEventListener('mousedown',e=>{e.stopPropagation();});field.imageElement_.addEventListener('click',e=>{e.stopPropagation();openMatrix(block,pattern);});}
    }}
    function openMatrix(block){
      let data={};try{data=JSON.parse(block.data||'{}');}catch(_){}
      let pattern=storedPattern(block,data).map(row=>[...row]);
      const dialog=document.createElement('dialog');dialog.className='cr-native-matrix';dialog.innerHTML=`<form method="dialog"><h2>${t('Imatge de Codey · 16 × 8')}</h2><div class="cr-native-presets"></div><div class="cr-native-pixels" role="group" aria-label="${t('Imatge LED')}"></div><div class="cr-native-dialog-actions"><button value="cancel">${t('Cancel·la')}</button><button value="save">Aplica</button></div></form>`;
      const grid=dialog.querySelector('.cr-native-pixels');function paint(){grid.replaceChildren();for(let y=0;y<8;y++)for(let x=0;x<16;x++){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',t('Punt {0}, {1}', x+1, y+1));b.setAttribute('aria-pressed',String(pattern[y][x]==='1'));b.onclick=()=>{pattern[y][x]=pattern[y][x]==='1'?'0':'1';b.setAttribute('aria-pressed',String(pattern[y][x]==='1'));};grid.append(b);}}
      for(const [key,label] of [['happy',t('Feliç')],['sad',t('Trista')],['surprise','Sorpresa'],['blank',t('Buida')]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{pattern=faces[key].map(row=>[...row]);paint();};dialog.querySelector('.cr-native-presets').append(b);}
      dialog.addEventListener('close',()=>{if(dialog.returnValue==='save'){block.setFieldValue(pattern.map(row=>row.join('')).join(''),'PATTERN');installImages();flush();}dialog.remove();});document.body.append(dialog);paint();dialog.showModal();
    }
    workspace.getCanvas().addEventListener('pointerdown',()=>workspace.getFlyout().setVisible(false));
    element.addEventListener('mouseup',()=>setTimeout(flush,0));
    workspace.addChangeListener(event=>{if(busy)return;installImages();if(event.type===B.Events.CREATE)workspace.getFlyout().setVisible(false);clearTimeout(timer);timer=setTimeout(flush,80);});
    return {workspace,flush,resize,validateXml,
      setProgram(program,stored){
        busy=true;clearTimeout(timer);lastActive=null;lastXml=null;
        try{
          workspace.clear();
          if(stored.all){
            B.Xml.domToWorkspace(validateXml(stored.all),workspace);
          }else{
            let column=0;
            for(const key of ['start','A','B','C']){
              const list=program[key];
              if(!stored[key]&&!list.length&&key!=='start')continue;
              let dom;
              if(stored[key]){
                dom=validateXml(stored[key]);
              }else{
                detached=[];
                const chain=listXml(list);
                const loose=detached.map((text,i)=>text.replace('<block ',`<block x="24" y="${450+i*150}" `)).join('');
                dom=B.Xml.textToDom(`<xml><block type="${key==='start'?'cr_start':'cr_button'}" x="24" y="24">${key==='start'?'':field('BUTTON',key)}${chain?'<next>'+chain+'</next>':''}</block>${loose}</xml>`);
              }
              for(const node of dom.children){
                node.setAttribute('x',Number(node.getAttribute('x')||24)+column*380);
                if(['cr_start','cr_button'].includes(node.getAttribute('type'))){
                  node.removeAttribute('deletable');node.removeAttribute('editable');
                }
              }
              B.Xml.domToWorkspace(dom,workspace);
              column++;
            }
          }
          workspace.getToolbox()?.clearSelection();workspace.getFlyout().setVisible(false);
          installImages();
        }catch(error){onError(error.message);return;}finally{busy=false;}
        flush();
        requestAnimationFrame(()=>{resize();const metrics=workspace.getMetrics();workspace.scrollbar.set(-metrics.contentLeft,-metrics.contentTop);});
      },
      highlight(id){if(lastActive!==id){if(lastActive&&workspace.getBlockById(lastActive))workspace.glowBlock(lastActive,false);if(id&&workspace.getBlockById(id))workspace.glowBlock(id,true);lastActive=id;}},
      dispose(){observer.disconnect();workspace.dispose();}
    };
  }
  window.CodeyNativeBlocks={create,validateXml};
})();
