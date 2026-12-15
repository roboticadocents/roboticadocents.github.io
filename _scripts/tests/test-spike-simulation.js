'use strict';
const assert=require('node:assert/strict');
const {Engine,block:b,cleanProgram}=require('../../sim/spike-engine');
const run=(e,seconds)=>{for(let t=0;t<seconds;t+=.02)e.tick(Math.min(.02,seconds-t));};
const cycle=()=>[b('forever',{body:[b('waitUntil'),b('motor'),b('waitUntil',{compare:'>',threshold:40}),
 b('wait'),b('motor',{angle:0})]})];
// La barrera espera l'aproximació i només tanca després d'allunyar-se i esperar.
{
 const e=new Engine(cycle());e.start();run(e,2);assert.equal(e.angle,0);assert.equal(e.pending.type,'condition');
 e.environment={present:true,distance:20};run(e,3);assert.equal(e.angle,90);assert.equal(e.pending.type,'condition');
 run(e,3);assert.equal(e.angle,90);
 e.environment.distance=35;run(e,2);assert.equal(e.angle,90);
 e.environment.distance=40;run(e,1);assert.equal(e.angle,90);
 e.environment.distance=60;run(e,.5);assert.equal(e.angle,90);run(e,3);assert.equal(e.angle,0);assert.equal(e.pending.type,'condition');
 e.environment.distance=10;run(e,3);assert.equal(e.angle,90);
 e.environment.present=false;run(e,4);assert.equal(e.angle,0);run(e,2);assert.equal(e.angle,0);
}
// El motor es desplaça gradualment i Atura conserva exactament l'angle actual.
{
 const e=new Engine([b('motor',{angle:90,speed:50})]);e.start();run(e,.6);assert.ok(e.angle>40&&e.angle<55);
 e.stop();const angle=e.angle,clock=e.clock;run(e,5);assert.equal(e.angle,angle);assert.equal(e.clock,clock);
 e.reset();assert.equal(e.angle,0);e.step();assert.equal(e.angle,90);assert.equal(e.running,false);
}
// Després d’acabar o d’aturar l’execució, Pas a pas torna a començar.
{
 const e=new Engine([b('motor',{angle:70})]);
 e.start();run(e,3);
 assert.equal(e.running,false);
 e.step();
 assert.equal(e.angle,70);
 assert.equal(e.active,e.program[0].id);
 e.stop();
 assert.equal(e.angle,70);
 e.step();
 assert.equal(e.active,e.program[0].id);
}
// Pas a pas no es bloqueja esperant un sensor; les esperes finites s'acaben.
{
 const e=new Engine([b('waitUntil'),b('motor',{angle:70}),b('wait',{seconds:2}),b('motor',{angle:0})]);
 e.step();assert.equal(e.pending.type,'condition');e.step();assert.equal(e.angle,0);
 e.environment={present:true,distance:10};e.step();assert.equal(e.pending,null);e.step();assert.equal(e.angle,70);e.step();assert.equal(e.angle,70);e.step();assert.equal(e.angle,0);
}
// Branques, repeticions, bucles i lectures noves en cada iteració.
{
 const e=new Engine([b('repeat',{count:2,body:[b('motor'),b('motor',{angle:0})]}),b('while',{compare:'<',threshold:30,body:[b('motor',{angle:45}),b('wait',{seconds:.1})]}),b('if',{compare:'>',threshold:40,then:[b('motor',{angle:80})],else:[b('motor',{angle:10})]})]);
 e.environment={present:true,distance:10};e.start();run(e,10);assert.equal(e.angle,45);e.environment.distance=70;run(e,3);assert.equal(e.angle,80);assert.equal(e.running,false);
 const empty=new Engine([b('forever')]);empty.start();run(empty,1);assert.equal(empty.running,false);
}
// Límits del model i de l’esquema dels projectes.
{
 const e=new Engine();e.environment={present:false,distance:10};assert.equal(e.distance(),null);assert.equal(e.test(b('if')),false);assert.equal(e.test(b('if',{compare:'>'})),true);
 e.environment={present:true,distance:500};assert.equal(e.distance(),200);e.environment.distance=0;assert.equal(e.distance(),5);
 const clean=cleanProgram([b('motor',{angle:0,speed:0})]);assert.equal(clean[0].angle,0);assert.equal(clean[0].speed,1);
 assert.throws(()=>cleanProgram([{type:'vehicle'}]));assert.throws(()=>cleanProgram(Array.from({length:151},()=>b('wait'))));
 let nested=b('wait');for(let i=0;i<10;i++)nested=b('repeat',{body:[nested]});assert.throws(()=>cleanProgram([nested]));
 const restored=cleanProgram(cycle());const ids=[];function visit(list){for(const b of list){ids.push(b.id);['body','then','else'].forEach(k=>visit(b[k]));}}visit(restored);assert.equal(ids.length,new Set(ids).size);
}
// Quatre repeticions d’una seqüència.
{
 const program=[b('repeat',{count:4,body:[b('motor',{angle:45}),b('motor',{angle:0}),b('wait',{seconds:.5})]})];
 const e=new Engine(program);e.start();run(e,15);assert.equal(e.angle,0);assert.equal(e.running,false);assert.equal(e.budget,13);
}
// Les unitats del bloc es converteixen des de la lectura del mateix sensor.
{
 const e=new Engine();
 e.environment={present:true,distance:50};
 assert.equal(e.test(b('if',{compare:'=',threshold:25,unit:'%'})),true);
 assert.equal(e.test(b('if',{compare:'=',threshold:19.685,unit:'inches'})),true);
 assert.equal(e.test(b('if',{compare:'<',threshold:50,unit:'cm'})),false);
 e.environment.present=false;
 assert.equal(e.test(b('if',{compare:'=',threshold:100,unit:'%'})),true);
 assert.equal(e.test(b('if',{compare:'>',threshold:200,unit:'cm'})),false);
}
// El mateix angle final pot requerir recorreguts diferents segons el sentit.
{
 const [shortest,clockwise,counterclockwise]=['shortest','clockwise','counterclockwise'].map(direction=>{
   const [motor]=cleanProgram([b('motor',{angle:270,direction,speed:50})]);
   const e=new Engine([motor]);
   e.step();
   assert.equal(e.angle,270);
   return e.clock;
 });
 assert.equal(shortest,1);
 assert.equal(clockwise,3);
 assert.equal(counterclockwise,1);
}
console.log('SPIKE Prime: motors, sensors, 9 exemples, esdeveniments concurrents, missatges, compatibilitat de projectes i validació.');

// Les piles d'esdeveniment s'executen en paral·lel i conserven la compatibilitat amb programes antics.
{
 const programs=cleanProgram([
  {type:'script',id:'start-a',trigger:{type:'start'},body:[b('motorFor',{port:'A',amount:90,motionUnit:'degrees'})]},
  {type:'script',id:'start-b',trigger:{type:'start'},body:[b('motorFor',{port:'B',amount:180,motionUnit:'degrees'})]},
  {type:'script',id:'button-left',trigger:{type:'button',button:'left'},body:[b('hubLight',{color:'blue'}),b('barChange',{color:'red',delta:1})]},
  {type:'script',id:'color-green',trigger:{type:'color',port:'C',color:'green'},body:[b('barChange',{color:'yellow',delta:1}),b('hubLight',{color:'green'})]},
  {type:'script',id:'tilt-right',trigger:{type:'tilt',direction:'right'},body:[b('barChange',{color:'green',delta:1}),b('hubLight',{color:'yellow'})]},
  {type:'script',id:'force-rising-edge',trigger:{type:'condition',predicate:{type:'force',state:'pressed'}},body:[b('barChange',{color:'blue',delta:1})]},
  {type:'script',id:'receive-check',trigger:{type:'receive',message:'rebut'},body:[b('wait',{seconds:.2}),b('hubLight',{color:'red'})]},
  {type:'script',id:'receive-check-2',trigger:{type:'receive',message:'rebut'},body:[b('barChange',{color:'violet',delta:1})]},
  {type:'script',id:'send-check',trigger:{type:'start'},body:[b('broadcastWait',{message:'rebut'}),b('hubLight',{color:'blue'})]},
 ]);
 const engine=new Engine(programs);engine.extraMotors=['B'];engine.reset();engine.start();run(engine,4.5);
 assert.equal(engine.motorAt('A').angle,90);assert.equal(engine.motorAt('B').angle,180);
 // The message wait resumes only after the receiving stack finishes.
 assert.equal(engine.hubColor,'blue');
 engine.environment.left=true;run(engine,.2);assert.equal(engine.hubColor,'blue');assert.equal(engine.bars.red,1);
 run(engine,.2);assert.equal(engine.bars.red,1);
 engine.environment.color='green';run(engine,.2);assert.equal(engine.hubColor,'green');assert.equal(engine.bars.yellow,1);
 run(engine,.2);assert.equal(engine.bars.yellow,1,'un color mantingut no ha de tornar a disparar el bloc');
 engine.environment.color='none';run(engine,.2);engine.environment.color='green';run(engine,.2);assert.equal(engine.bars.yellow,2,'el canvi fora i de nou al color ha de disparar una vegada més');
 engine.environment.tilt='right';run(engine,.2);assert.equal(engine.hubColor,'yellow');assert.equal(engine.bars.green,1);
 run(engine,.2);assert.equal(engine.bars.green,1,'una inclinació mantinguda no ha de tornar a disparar el bloc');
 engine.environment.force=2;run(engine,.4);assert.equal(engine.bars.blue,1);
 engine.environment.force=0;run(engine,.2);engine.environment.force=2;run(engine,.2);assert.equal(engine.bars.blue,2);
 engine.environment.left=false;run(engine,.2);engine.environment.left=true;run(engine,.2);assert.equal(engine.hubColor,'blue');assert.equal(engine.bars.red,2);
 assert.equal(engine.bars.violet,1,'un missatge ha d’activar tots els receptors coincidents');
 engine.stop();assert.equal(engine.running,false);
 const legacy=new Engine(cleanProgram([b('hubLight',{color:'red'})]));legacy.start();run(legacy,.2);assert.equal(legacy.hubColor,'red');
}

// Les dues peces noves han de conservar les seues branques quan es reobri el projecte.
{
 const program=cleanProgram([
  b('until',{body:[b('wait',{seconds:.2})]}),
  b('ifThen',{then:[b('motor')]}),
 ]);
 const engine=new Engine(program);
 engine.start();
 run(engine,1);
 assert.equal(engine.angle,0);
 engine.environment={present:true,distance:20};
 run(engine,3);
 assert.equal(engine.angle,90);
 const skip=new Engine([b('until',{body:[b('motor')]}),b('ifThen',{compare:'>',threshold:30,then:[b('motor')]})]);
 skip.environment={present:true,distance:20};
 skip.start();
 run(skip,3);
 assert.equal(skip.angle,0);
 assert.equal(skip.running,false);
}

// Les combinacions de blocs funcionen també després de serialitzar el programa.
{
 const matrix='0000000001000101010001000';
 const programs={
  signals:[b('setSpeed'),b('volume',{volume:55}),b('hubLight',{color:'green'}),b('matrixOn',{matrix}),
   b('beepFor',{note:72,seconds:.4}),b('motorFor',{amount:90,motionUnit:'degrees'}),b('wait',{seconds:2}),
   b('motorFor',{amount:90,motionUnit:'degrees',direction:'counterclockwise'}),b('hubLight',{color:'red'}),b('matrixOff')],
  manual:[b('waitUntil',{predicate:{type:'force',state:'pressed'}}),b('motor'),
   b('waitUntil',{predicate:{type:'force',state:'released'}}),b('motor',{angle:0})],
  access:[b('forever',{body:[b('if',{predicate:{type:'and',left:{type:'color',color:'green'},
   right:{type:'button',button:'right',state:'pressed'}},then:[b('matrixOn',{matrix}),b('motor')],
   else:[b('matrixOff'),b('motor',{angle:0})]}),b('wait',{seconds:.2})]})],
  timed:[b('waitUntil',{predicate:{type:'less',left:{type:'distanceNumber',unit:'cm'},right:30}}),b('motor'),
   b('resetTimer'),b('waitUntil',{compare:'>',threshold:40}),b('if',{predicate:{type:'greater',left:{type:'timer'},right:3},
   then:[b('matrixOn',{matrix})],else:[b('matrixOff')]}),b('motor',{angle:0})],
  comparison:[b('setSpeed'),b('motor',{angle:0}),b('if',{predicate:{type:'less',left:8,right:5.5},
   then:[b('motorFor',{amount:30,motionUnit:'degrees'})],else:[b('motorFor',{amount:60,motionUnit:'degrees'})]}),
   b('wait',{seconds:3}),b('motor',{angle:0})],
 };
 const restore=key=>new Engine(cleanProgram(JSON.parse(JSON.stringify(programs[key]))));
 const signal=restore('signals');
 signal.start();
 run(signal,.48);
 assert.equal(signal.hubColor,'green');
 assert.equal(signal.note,72);
 assert.ok(signal.pixels.some(Boolean));
 run(signal,8);
 assert.equal(signal.angle,0);
 assert.equal(signal.hubColor,'red');
 assert.equal(signal.note,null);
 assert.equal(signal.pixels.some(Boolean),false);

 const manual=restore('manual');
 manual.start();
 manual.environment.force=7;
 run(manual,3);
 assert.equal(manual.angle,90);
 manual.environment.force=0;
 run(manual,3);
 assert.equal(manual.angle,0);

 const access=restore('access');
 access.environment.color='green';
 access.start();
 run(access,3);
 assert.equal(access.angle,0);
 const denied=access.pixels.join(',');
 access.environment.right=true;
 run(access,3);
 assert.equal(access.angle,90);
 assert.notEqual(access.pixels.join(','),denied);

 const timedResult=delay=>{
   const engine=restore('timed');
   engine.environment.present=true;
   engine.environment.distance=20;
   engine.start();
   run(engine,delay);
   engine.environment.present=false;
   run(engine,3);
   assert.equal(engine.angle,0);
   return engine.pixels.join(',');
 };
 assert.notEqual(timedResult(2.5),timedResult(6));
 assert.throws(()=>cleanProgram([b('if',{predicate:{type:'greater',left:{type:'unknown'},right:3}})]));

 const wind=restore('comparison');
 wind.start();
 run(wind,2);
 assert.equal(wind.angle,60);
 run(wind,6);
 assert.equal(wind.angle,0);
 wind.program[2].predicate.left=3;
 wind.start();
 run(wind,2);
 assert.equal(wind.angle,30);
}

// Els blocs han de respectar els ports connectats al banc.
{
 const turns=[b('setSpeed',{port:'F',speed:75}),b('repeat',{count:5,body:[
  b('motorFor',{port:'F',amount:2,motionUnit:'seconds'}),
  b('motorFor',{port:'F',direction:'counterclockwise',amount:2,motionUnit:'seconds'}),
 ]})];
 const thing=new Engine(cleanProgram(turns));
 thing.motorPort='F';
 thing.step();
 assert.equal(thing.motorSpeed,75);
 thing.step();
 thing.step();
 assert.equal(thing.angle,270);
 thing.step();
 assert.equal(thing.angle,0);
 const disconnected=new Engine(turns);
 disconnected.start();
 run(disconnected,.2);
 assert.match(disconnected.trace,/port F/);
 assert.equal(disconnected.angle,0);

 const kiki=new Engine(cleanProgram([b('volume',{volume:55}),
  b('waitUntil',{predicate:{type:'button',button:'left',state:'pressed'}}),
  ...[['blue',60],['yellow',67],['green',72]].flatMap(([color,note])=>[
   b('waitUntil',{predicate:{type:'color',port:'B',color}}),b('beepFor',{note,seconds:.45}),
  ]),
 ]));
 kiki.colorPort='B';
 kiki.environment.left=true;
 kiki.start();
 kiki.environment.color='yellow';
 run(kiki,1);
 assert.equal(kiki.pending.block.predicate.color,'blue');
 for(const [color,note] of [['blue',60],['yellow',67],['green',72]]){
   kiki.environment.color=color;
   run(kiki,.35);
   assert.equal(kiki.note,note);
   run(kiki,.65);
 }
 assert.equal(kiki.running,false);
}

// La base motriu ha de poder fer girar els motors C i D mentre espera el sensor F.
{
 const projects=require('../../sim/spike-projects');
 const cart=new Engine(cleanProgram(projects.cart.program()));
 Object.assign(cart,{project:'cart',motorPort:'D',extraMotors:['C'],distancePort:'F'});
 Object.assign(cart.environment,projects.cart.environment);
 cart.start();run(cart,12);
 assert.equal(cart.running,false);
 assert.ok(cart.distance()>=5&&cart.distance()<15);
 assert.notEqual(cart.motorAt('C').angle,cart.motorAt('D').angle);
 assert.equal(cart.motorAt('C').spin,0);
 assert.equal(cart.motorAt('D').spin,0);
 const sorter=new Engine(cleanProgram(projects.sorter.program()));
 Object.assign(sorter,{project:'sorter',motorPort:'E',colorPort:'A'});
 sorter.environment={present:false,distance:80,force:0,color:'none'};
 sorter.start();
 sorter.environment.color='green';run(sorter,2.5);
 assert.equal(sorter.bars.green,1);
 assert.equal(sorter.guardianTarget,'green');
 assert.equal(sorter.motorAt('E').angle,90);
 sorter.environment.color='none';run(sorter,2);
 assert.equal(sorter.motorAt('E').angle,0);
 assert.equal(sorter.guardianTarget,'');
 sorter.environment.color='red';run(sorter,2.5);
 assert.equal(sorter.bars.red,1);
 assert.equal(sorter.guardianTarget,'red');
 assert.equal(sorter.motorAt('E').angle,270);
 sorter.environment.color='none';run(sorter,2);
 assert.equal(sorter.motorAt('E').angle,0);
 sorter.environment.force=5;run(sorter,1);sorter.environment.force=0;run(sorter,.5);
 assert.equal(sorter.bars.green,0);
 assert.equal(sorter.bars.red,0);

 // Prem B desbloqueja fins i tot sense passar per "Sense peça", i blau -> roig directe també compta.
 sorter.environment.color='green';run(sorter,3.2);
 assert.equal(sorter.bars.green,1);
 sorter.environment.force=5;run(sorter,.8);sorter.environment.force=0;run(sorter,.4);
 assert.equal(sorter.bars.green,0);
 sorter.environment.color='blue';run(sorter,.4);
 sorter.environment.color='red';run(sorter,2.5);
 assert.equal(sorter.bars.red,1);
 assert.equal(sorter.guardianTarget,'red');
 assert.equal(sorter.motorAt('E').angle,270);

 // Verifica que tots els blocs de motor del guardià usen el port E i que un programa antic amb port A/F es detecta.
 const {definitions}=require('../../sim/spike-engine');
 const hasUnsupportedMotor=list=>list.some(item=>(definitions[item.type]?.category==='motion'&&(item.port??'A')!=='E')
  ||hasUnsupportedMotor(item.body||[])||hasUnsupportedMotor(item.then||[])||hasUnsupportedMotor(item.else||[]));
 assert.equal(hasUnsupportedMotor(cleanProgram(projects.sorter.program())),false);
 assert.equal(hasUnsupportedMotor(cleanProgram([b('setSpeed',{port:'A',speed:55}),b('motor',{port:'F',angle:235})])),true);
}

// La sínia gira amb la reducció composta 1:9 (dues etapes 12T -> 36T) i respon al llindar del sensor D.
{
 const wheel=require('../../sim/spike-projects').wheel;
 const engine=new Engine(cleanProgram(wheel.program()));
 engine.project='wheel';
 engine.motorPort='F';
 engine.start();
 run(engine,2);
 assert.equal(engine.motorSpeed,100);
 assert.ok(engine.wheelAngle>0);
 assert.ok(engine.angle>engine.wheelAngle*8.5);
 engine.environment.present=true;
 engine.environment.distance=15;
 run(engine,1);
 assert.equal(engine.motorSpeed,100);
 engine.environment.distance=14;
 run(engine,1);
 assert.equal(engine.motorSpeed,20);
 const previous=engine.wheelAngle;
 run(engine,1);
 assert.ok(Math.abs(engine.wheelAngle-previous-4)<1e-6);
 engine.environment.present=false;
 run(engine,1);
 assert.equal(engine.motorSpeed,100);
}

 // Nous estats físics de centrifugadora (centrifugeState/G), gràfic de barres (bars) i comporta espacial.
{
 const projects=require('../../sim/spike-projects');

 const centrifuge=new Engine(cleanProgram(projects.centrifuge.program()));
 Object.assign(centrifuge,{project:'centrifuge',motorPort:'D'});
 centrifuge.environment.capsulePos='far';
 centrifuge.start();
 run(centrifuge,.12);assert.equal(centrifuge.note,60);
 run(centrifuge,.4);assert.equal(centrifuge.motorSpeed,20);assert.equal(centrifuge.centrifugeState,'Baixa');
 const gFarLow=centrifuge.centrifugeG;
 centrifuge.environment.capsulePos='near';
 assert.ok(centrifuge.centrifugeG<gFarLow,'La força G prop del centre ha de ser menor que a l’extrem');
 centrifuge.environment.capsulePos='far';
 run(centrifuge,20.0);assert.equal(centrifuge.note,67);
 run(centrifuge,.4);assert.equal(centrifuge.motorSpeed,50);assert.equal(centrifuge.centrifugeState,'Mitjana');
 const gFarMid=centrifuge.centrifugeG;
 assert.ok(gFarMid>gFarLow,'La força G a 50% supera la de 20%');
 run(centrifuge,7.85);assert.equal(centrifuge.note,72);
 run(centrifuge,.4);assert.equal(centrifuge.motorSpeed,75);assert.equal(centrifuge.centrifugeState,'Alta');
 run(centrifuge,6);assert.equal(centrifuge.centrifugeState,'Aturada');assert.equal(centrifuge.centrifugeG,0);

 const customGraph=new Engine(cleanProgram([
  b('barSet',{color:'blue',value:3}),
  b('barChange',{color:'blue',delta:2}),
  b('ifThen',{predicate:{type:'equals',left:{type:'barValue',color:'blue'},right:5},then:[b('hubLight',{color:'blue'})]}),
 ]));
 Object.assign(customGraph,{project:'sorter',motorPort:'E',colorPort:'A'});
 customGraph.start();run(customGraph,1);
 assert.equal(customGraph.bars.blue,5);
 assert.equal(customGraph.showGraph,true);
 assert.equal(customGraph.hubColor,'blue');

 // Comporta espacial: obertura per força B, distància D < 10 cm o color C verd, i alerta roja.
 const airlock=new Engine(cleanProgram(projects.airlock.program()));
 Object.assign(airlock,{project:'airlock',motorPort:'A',extraMotors:['F'],colorPort:'C',distancePort:'D'});
 airlock.environment={present:true,distance:35,force:0,color:'none'};
 assert.equal(airlock.airlockState,'Tancada');
 assert.equal(airlock.airlockAngle,0);
 airlock.start();run(airlock,.3);
 assert.equal(airlock.airlockAngle,0);assert.equal(airlock.airlockState,'Tancada');

 // Polsador de força B obri a 90° amb llum verda i torna a tancar després de la pausa.
 airlock.environment.force=5;run(airlock,.9);
 assert.ok(airlock.airlockAngle>0&&airlock.airlockAngle<90);
 assert.ok(Math.abs(airlock.motorAt('A').angle+airlock.motorAt('F').angle-360)<1e-8);
 assert.equal(airlock.numeric({type:'speed',port:'A'}),-60);
 assert.equal(airlock.numeric({type:'speed',port:'F'}),60);
 run(airlock,1.1);airlock.environment.force=0;
 assert.equal(airlock.motorAt('A').angle,270);
 assert.equal(airlock.motorAt('F').angle,90);
 assert.equal(airlock.airlockAngle,90);assert.equal(airlock.airlockState,'Oberta');assert.equal(airlock.hubColor,'green');
 run(airlock,4);
 assert.equal(airlock.motorAt('A').angle,0);
 assert.equal(airlock.motorAt('F').angle,0);
 assert.equal(airlock.airlockAngle,0);assert.equal(airlock.airlockState,'Tancada');

 // Distància D < 10 cm obri la comporta.
 airlock.environment.distance=8;run(airlock,2);airlock.environment.distance=35;
 assert.equal(airlock.airlockAngle,90);assert.equal(airlock.airlockState,'Oberta');
 run(airlock,4);assert.equal(airlock.airlockAngle,0);

 // Color C verd obri la comporta i color C roig manté 0° amb alerta roja.
 airlock.environment.color='green';run(airlock,2);airlock.environment.color='none';
 assert.equal(airlock.airlockAngle,90);assert.equal(airlock.airlockState,'Oberta');
 run(airlock,4);assert.equal(airlock.airlockAngle,0);
 airlock.environment.color='red';run(airlock,.32);
 assert.equal(airlock.airlockAngle,0);assert.equal(airlock.airlockState,'Tancada');assert.equal(airlock.hubColor,'red');

 const oneMotor=new Engine(cleanProgram([b('motor',{port:'A',angle:270})]));
 Object.assign(oneMotor,{project:'airlock',motorPort:'A',extraMotors:['F']});
 oneMotor.step();
 assert.equal(oneMotor.motorAt('A').angle,270);
 assert.equal(oneMotor.motorAt('F').angle,0);
 assert.equal(oneMotor.airlockAngle,0);

 const invalidPair=new Engine(cleanProgram([
  b('setMovementMotors',{leftPort:'A',rightPort:'A'}),
  b('moveFor',{direction:'forward',amount:90,motionUnit:'degrees'}),
 ]));
 invalidPair.step();
 invalidPair.step();
 assert.equal(invalidPair.angle,0);
 assert.equal(invalidPair.trace,'Tria dos ports diferents amb motor per al moviment.');
}

// Els exemples interactius del banc de proves cobreixen botons, motor i sensors.
{
 const projects=require('../../sim/spike-projects');
 assert.equal(Object.keys(projects).length,5,'projects enumerats han de continuar sent 5');
 assert.equal(projects.benchExamples.length,9,'9 exemples interactius al banc de proves');
 const byId=Object.fromEntries(projects.benchExamples.map(item=>[item.id,item]));

 const barrier=new Engine(cleanProgram(byId['bench-button-barrier'].program()));
 barrier.start();
 run(barrier,1);assert.equal(barrier.angle,0);assert.equal(barrier.hubColor,'red');
 barrier.environment.force=5;run(barrier,3);assert.equal(barrier.angle,90);assert.equal(barrier.hubColor,'green');
 barrier.environment.force=0;run(barrier,2.5);assert.equal(barrier.angle,0);assert.equal(barrier.hubColor,'red');

 const hubBtns=new Engine(cleanProgram(byId['bench-hub-buttons'].program()));
 hubBtns.start();
 hubBtns.environment.left=true;run(hubBtns,2.5);assert.equal(hubBtns.angle,90);
 hubBtns.environment.left=false;run(hubBtns,.5);
 hubBtns.environment.right=true;run(hubBtns,2.5);assert.equal(hubBtns.angle,0);

 const counter=new Engine(cleanProgram(byId['bench-button-counter'].program()));
 counter.start();
 counter.environment.force=5;run(counter,2);counter.environment.force=0;run(counter,.5);
 counter.environment.force=5;run(counter,2);counter.environment.force=0;run(counter,.5);
 assert.equal(counter.bars.blue,2);assert.equal(counter.angle,90);
 counter.environment.right=true;run(counter,2.5);assert.equal(counter.bars.blue,0);assert.equal(counter.angle,0);

 const orGate=new Engine(cleanProgram(byId['bench-button-or-distance'].program()));
 Object.assign(orGate.environment,byId['bench-button-or-distance'].environment);
 orGate.start();
 run(orGate,1);assert.equal(orGate.angle,0);
 orGate.environment.force=5;run(orGate,2.5);assert.equal(orGate.angle,90);
 orGate.environment.force=0;run(orGate,2.5);assert.equal(orGate.angle,0);
 orGate.environment.distance=10;run(orGate,2.5);assert.equal(orGate.angle,90);

 const traffic=new Engine(cleanProgram(byId['bench-color-traffic'].program()));
 traffic.start();
 traffic.environment.color='green';run(traffic,2.5);assert.equal(traffic.angle,90);assert.equal(traffic.hubColor,'green');
 traffic.environment.color='yellow';run(traffic,2.5);assert.equal(traffic.angle,45);assert.equal(traffic.hubColor,'yellow');
 traffic.environment.color='red';run(traffic,2.5);assert.equal(traffic.angle,0);assert.equal(traffic.hubColor,'red');

 const positions=new Engine(cleanProgram(byId['bench-motor-positions'].program()));
 positions.start();run(positions,10);assert.equal(positions.angle,0);assert.equal(positions.running,false);
 const continuous=new Engine(cleanProgram(byId['bench-motor-continuous'].program()));
 continuous.start();run(continuous,3.8);assert.equal(continuous.running,false);assert.equal(continuous.motorAt('A').spin,0);assert.ok(continuous.angle>0);
 const distance=new Engine(cleanProgram(byId['bench-distance-stop'].program()));
 distance.environment.present=true;distance.environment.distance=45;distance.start();run(distance,1);assert.equal(distance.motorAt('A').spin,1);
 distance.environment.distance=15;run(distance,2);assert.equal(distance.motorAt('A').spin,0);assert.equal(distance.hubColor,'green');
 const forceLight=new Engine(cleanProgram(byId['bench-force-light'].program()));
 forceLight.start();run(forceLight,.5);assert.equal(forceLight.pending.type,'condition');
 forceLight.environment.force=3;run(forceLight,1.5);assert.equal(forceLight.angle,45);assert.equal(forceLight.hubColor,'blue');
 forceLight.environment.force=0;run(forceLight,1);assert.equal(forceLight.hubColor,'none');
}

// Obrir un esborrany antic conserva els blocs i l’original, amb els ports de l’antic muntatge.
{
 const {readFileSync}=require('node:fs');
 const {runInNewContext}=require('node:vm');
 const {join}=require('node:path');
 const engineModule=require('../../sim/spike-engine');
 const oldKey='robotica-spike-prime-v2';
 const original=JSON.stringify({
  type:'robotica-spike-prime',version:2,scenario:'cart',
  ports:{motor:'A',color:'C',distance:'B'},
  activity:{slug:'sp-sinia-i-carreto',exercise:2},
  program:[{type:'repeat',count:3,body:[{type:'motor',port:'E',angle:98},{type:'motor',port:'C',angle:32}]}],
  environment:{present:true,distance:74},
 },null,2)+'\n';
 const entries=new Map([[oldKey,original]]);
 const elements=new Map();
 const makeElement=()=>({
  children:[],dataset:{},style:{},value:'',addEventListener(){},append(){},before(){},
  getAttribute(){return '/sim/muntatges-spike/';},replaceChildren(){},setAttribute(){},
 });
 const element=selector=>{
  if(!elements.has(selector))elements.set(selector,makeElement());
  return elements.get(selector);
 };
 const handlers=new Map();
 Object.assign(element('[data-spike-workspace]'),{
  querySelector:element,querySelectorAll:()=>[],
  addEventListener:(type,fn)=>handlers.set(type,fn),
 });
 const localStorage={
  get length(){return entries.size;},key:i=>[...entries.keys()][i],
  getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),
 };
 runInNewContext(readFileSync(join(__dirname,'../../sim/spike.js'),'utf8'),{
  window:{SpikeSimulation:engineModule,SpikeProjects:require('../../sim/spike-projects'),CodeyBlocks:{icon:()=>''},addEventListener(){}},
  document:{querySelector:element,createElement:makeElement,addEventListener(){}},
  localStorage,location:new URL('https://example.test/sim/'),URL,performance:{now:()=>0},
  fetch:()=>new Promise(()=>{}),requestAnimationFrame(){},
  RoboticsTranslate:(message,...args)=>message.replace(/\{(\d+)\}/g,(_,i)=>args[i]),
 });
 const selection=element('[data-sp-project]');
 assert.equal(selection.value,'recovery-active');
 assert.equal(element('[data-sp-motor-port]').value,'A');
 assert.equal(element('[data-sp-distance-title]').textContent,'Distància B');
 handlers.get('input')({target:{value:'68',hasAttribute:key=>key==='data-sp-distance'}});
 const recovered=JSON.parse(entries.get('robotica-spike-prime-v3'));
 assert.deepEqual(recovered.project.program[0].body.map(item=>item.port),['E','C']);
 assert.deepEqual(recovered.project.activity,{slug:'sp-sinia-i-carreto',exercise:2});
 assert.equal(recovered.project.environment.distance,68);
 assert.equal(recovered.original,original);
 assert.equal(entries.get(oldKey),original);
}
