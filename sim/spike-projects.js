(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./spike-engine'));
  else root.SpikeProjects=factory(root.SpikeSimulation);
})(globalThis,function({block}){
  const t = typeof module === 'object' && module.exports
    ? require('./locale').createTranslator() : globalThis.RoboticsTranslate;
  const position=(angle,port='A')=>block('motor',{angle,port});
  const wait=seconds=>block('wait',{seconds});
  const when=predicate=>block('waitUntil',{predicate});
  const button=(side,state)=>({type:'button',button:side,state});
  const colour=(color,port='D')=>({type:'color',port,color});
  const light=color=>block('hubLight',{color});
  const matrix=pattern=>block('matrixOn',{matrix:pattern});
  const beep=(note,seconds)=>block('beepFor',{note,seconds});
  const speed=(value,port)=>block('setSpeed',{speed:value,port});
  const forever=(...body)=>block('forever',{body});
  const iconCheck='0000000001000101010001000';
  const iconPlay='0100001100011100110001000';
  const iconExcl='0010000100001000000000100';

  const force=state=>({type:'force',state});
  const projects={
    centrifuge:{
      title:t('Entrenament d’astronautes'),guide:'entrenament-astronautes',motor:'D',
      sensors:{distance:false,force:false,color:false,buttons:false,capsule:true},
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false,capsulePos:'far'},
      task:t('Executa la seqüència de tres velocitats progressives (20 %, 50 % i 75 %) amb avisos sonors. Després acosta la càpsula al centre i observa el canvi de recorregut i força G.'),
      note:t('Motor gran D: 2 rotacions a cada velocitat amb notes 60, 67 i 72. En acostar la càpsula al centre, el cercle és menor i la velocitat lineal baixa.'),
      program:()=>[
        beep(60,.2),speed(20,'D'),block('motorFor',{port:'D',direction:'clockwise',amount:2,motionUnit:'rotations'}),
        beep(67,.2),speed(50,'D'),block('motorFor',{port:'D',direction:'clockwise',amount:2,motionUnit:'rotations'}),
        beep(72,.2),speed(75,'D'),block('motorFor',{port:'D',direction:'clockwise',amount:2,motionUnit:'rotations'}),
      ],
    },
    airlock:{
      title:t('Comporta espacial'),guide:'comporta-espacial',motor:'A',extraMotors:['F'],color:'C',distance:'D',
      sensors:{distance:true,force:true,color:true,buttons:false},
      environment:{present:true,distance:35,force:0,color:'none'},
      task:t('Prem el sensor de força B, acosta un objecte a menys de 10 cm (D) o mostra verd al sensor C per obrir 90° amb llums i sons. El roig denega el pas.'),
      note:t('La parella A + F gira en sentits oposats. La fulla està a 0° quan es tanca i a 90° quan s’obri.'),
      program:()=>{
        const upArrow='0010001110101010010000100';
        const swing=direction=>block('moveFor',{direction,amount:90,motionUnit:'degrees'});
        const openCycle=[
          light('green'),matrix(upArrow),beep(67,.2),swing('forward'),wait(2),
          block('matrixOff'),beep(60,.2),swing('backward'),light('none'),
        ];
        const accessOk={
          type:'or',
          left:{type:'force',state:'pressed'},
          right:{type:'or',left:{type:'distance',port:'D',compare:'<',threshold:10,unit:'cm'},right:colour('green','C')},
        };
        return [block('setMovementMotors',{leftPort:'A',rightPort:'F'}),block('setMovementSpeed',{movementSpeed:60}),forever(
          block('if',{predicate:accessOk,then:openCycle,else:[
            block('if',{predicate:colour('red','C'),then:[light('red'),beep(55,.3),light('none')],else:[]}),
          ]}),
          wait(.08),
        )];
      },
    },
    wheel:{
      title:t('Sínia de sis cabines'),guide:'sinia',motor:'F',distance:'D',
      sensors:{distance:true,force:false,color:false,buttons:false},
      task:t('Prem Executa. Posa un objecte davant del sensor D i situa’l a menys de 15 cm per frenar la sínia.'),
      note:t('Transmissió composta 1:9 (12T→36T ×2): la velocitat baixa del 100% al 20% quan el sensor D llig menys de 15 cm.'),
      phases:angle=>Array.from({length:6},(_,index)=>(angle-index*60)*Math.PI/180),
      program:()=>[block('motorStart',{port:'F',direction:'clockwise'}),forever(
        block('if',{predicate:{type:'distance',port:'D',compare:'<',threshold:15,unit:'cm'},
          then:[speed(20,'F')],else:[speed(100,'F')]}),
        wait(.1),
      )],
    },
    cart:{
      title:t('Base motriu SPIKE Prime'),guide:'carreto',motor:'D',extraMotors:['C'],distance:'F',
      sensors:{distance:true,force:false,color:false,buttons:false},
      environment:{present:true,distance:95},
      task:t('Executa amb l’obstacle al davant. Canvia la distància inicial i comprova on s’atura la base motriu.'),
      note:t('Base motriu oficial LEGO Education: motors C (antihorari) i D (horari) avancen en línia recta fins que el sensor F llig menys de 15 cm.'),
      program:()=>[speed(60,'C'),speed(60,'D'),
        block('motorStart',{port:'C',direction:'counterclockwise'}),block('motorStart',{port:'D',direction:'clockwise'}),
        block('waitUntil',{threshold:15,distancePort:'F'}),
        block('motorStop',{port:'C'}),block('motorStop',{port:'D'}),light('green'),beep(72,.3)],
    },
    sorter:{
      title:t('El guardià del magatzem de peces'),guide:'classificador',motor:'E',color:'A',
      sensors:{distance:false,force:true,color:true,buttons:false},
      environment:{present:false,distance:80,force:0,color:'none'},
      task:t('Mostra una peça verda o roja al sensor A perquè el guardià gire cap al contenidor corresponent i la compte al gràfic de barres. Prem B per buidar l’inventari.'),
      note:t('Motor E gira el guardià (90° esquerra verd · 270° dreta roig), sensor A llig el color i botó B reinicia el gràfic. Canvia o retira la peça entre lectures.'),
      program:()=>{
        const matrixFor=(pattern,sec)=>block('matrixFor',{matrix:pattern,seconds:sec});
        const force=state=>({type:'force',state});
        const not=predicate=>({type:'not',left:predicate});
        const leftArrow='0010001000111110100000100';
        const rightArrow='0010000010111110001000100';
        const fullMatrix='1'.repeat(25);
        const releaseGreen={type:'or',left:force('pressed'),right:not(colour('green','A'))};
        const releaseRed={type:'or',left:force('pressed'),right:not(colour('red','A'))};
        return [speed(55,'E'),forever(
          block('ifThen',{predicate:force('pressed'),then:[
            block('barClear'),light('blue'),matrixFor(fullMatrix,.5),beep(72,.2),light('none'),when(force('released')),
          ]}),
          block('if',{predicate:colour('green','A'),then:[
            block('barChange',{color:'green',delta:1}),light('green'),position(90,'E'),
            matrixFor(leftArrow,1),beep(67,.2),position(0,'E'),light('none'),when(releaseGreen),
          ],else:[
            block('if',{predicate:colour('red','A'),then:[
              block('barChange',{color:'red',delta:1}),light('red'),position(270,'E'),
              matrixFor(rightArrow,1),beep(64,.2),position(0,'E'),light('none'),when(releaseRed),
            ],else:[
              block('ifThen',{predicate:not(colour('none','A')),then:[
                light('yellow'),beep(55,.25),light('none'),wait(.6),
              ]}),
            ]}),
          ]}),
          wait(.08),
        )];
      },
    },
  };
  Object.defineProperty(projects,'benchExamples',{value:[
    {
      id:'bench-button-barrier',
      title:t('Botó B · Barrera manual (motor i llum)'),
      prompt:t('Prem el sensor de força B (a l’escenari o al botó Prem B) per obrir el motor A a 90° amb llum verda i so. En soltar-lo, torna a 0°.'),
      note:t('Usa un bucle per sempre amb el sensor de força B: premut → 90° i verd; alliberat → 0° i roig.'),
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false},
      program:()=>[
        speed(50,'A'),
        forever(
          block('if',{
            predicate:force('pressed'),
            then:[light('green'),matrix(iconCheck),beep(67,.2),position(90,'A'),when(force('released'))],
            else:[light('red'),block('matrixOff'),position(0,'A')],
          }),
          wait(.08),
        ),
      ],
    },
    {
      id:'bench-hub-buttons',
      title:t('Botons del hub · Avança 90° i reinicia'),
      prompt:t('Prem el botó esquerre ◀ del hub per fer avançar el motor A 90° cada vegada. Prem el botó dret ▶ per tornar a 0°.'),
      note:t('Comprova com cada polsació espera l’alliberament del botó perquè un sol clic no repetisca el gir.'),
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false},
      program:()=>[
        speed(60,'A'),
        forever(
          block('ifThen',{
            predicate:button('left','pressed'),
            then:[light('blue'),beep(64,.15),block('motorFor',{port:'A',direction:'clockwise',amount:90,motionUnit:'degrees'}),when(button('left','released'))],
          }),
          block('ifThen',{
            predicate:button('right','pressed'),
            then:[light('green'),beep(72,.2),position(0,'A'),light('none'),when(button('right','released'))],
          }),
          wait(.08),
        ),
      ],
    },
    {
      id:'bench-button-counter',
      title:t('Botó B · Comptador al gràfic de barres'),
      prompt:t('Prem el sensor de força B per sumar peces al gràfic de barres blau i girar el motor A 45°. Prem el botó dret ▶ del hub per posar el comptador a zero.'),
      note:t('Combina el polsador B, el gràfic de barres i el botó dret del hub com a botó de reinici.'),
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false},
      program:()=>[
        speed(65,'A'),
        forever(
          block('ifThen',{
            predicate:force('pressed'),
            then:[block('barChange',{color:'blue',delta:1}),light('azure'),beep(72,.15),block('motorFor',{port:'A',direction:'clockwise',amount:45,motionUnit:'degrees'}),light('none'),when(force('released'))],
          }),
          block('ifThen',{
            predicate:button('right','pressed'),
            then:[block('barClear'),light('yellow'),beep(60,.2),position(0,'A'),light('none'),when(button('right','released'))],
          }),
          wait(.08),
        ),
      ],
    },
    {
      id:'bench-button-or-distance',
      title:t('Botó B o distància D · Obertura automàtica'),
      prompt:t('Prem el botó B o acosta l’objecte a menys de 20 cm del sensor D per alçar el braç a 90° amb fletxa a la matriu 5×5.'),
      note:t('Condició composta amb «o»: qualsevol dels dos sensors activa l’obertura del motor A.'),
      environment:{present:true,distance:35,force:0,color:'none',left:false,right:false},
      program:()=>[
        speed(60,'A'),
        forever(
          block('if',{
            predicate:{type:'or',left:force('pressed'),right:{type:'distance',port:'D',compare:'<',threshold:20,unit:'cm'}},
            then:[light('green'),matrix(iconPlay),position(90,'A')],
            else:[light('none'),block('matrixOff'),position(0,'A')],
          }),
          wait(.08),
        ),
      ],
    },
    {
      id:'bench-color-traffic',
      title:t('Color C · Semàfor amb motor i so'),
      prompt:t('Tria verd, groc o roig al sensor de color C i observa com el motor A gira a 90°, 45° o 0° amb la llum i el to corresponents.'),
      note:t('Estructura condicional encadenada (si / si no) sobre el sensor de color al port C.'),
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false},
      program:()=>[
        speed(55,'A'),
        forever(
          block('if',{
            predicate:colour('green','C'),
            then:[light('green'),position(90,'A'),beep(72,.15)],
            else:[
              block('if',{
                predicate:colour('yellow','C'),
                then:[light('yellow'),position(45,'A'),beep(64,.15)],
                else:[block('ifThen',{predicate:colour('red','C'),then:[light('red'),position(0,'A'),beep(55,.2)]})],
              }),
            ],
          }),
          wait(.15),
        ),
      ],
    },
    {
      id:'bench-motor-positions',
      title:t('Motor A · Posicions i pauses'),
      prompt:t('Fes que el motor A visite 0°, 90° i 180° amb una pausa d’un segon en cada posició. Canvia l’ordre i comprova el recorregut.'),
      note:t('Primer exemple de moviment discret. El motor arriba a una posició concreta i després continua amb el bloc següent.'),
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false},
      program:()=>[speed(40,'A'),position(0,'A'),wait(1),position(90,'A'),wait(1),position(180,'A'),wait(1),position(0,'A')],
    },
    {
      id:'bench-motor-continuous',
      title:t('Motor A · Gir continu i aturada'),
      prompt:t('Engega el motor A durant tres segons i atura’l. Prova el sentit contrari i compara el moviment amb l’exemple de posicions.'),
      note:t('El motor gira mentre l’execució avança. L’ordre d’aturada és necessària per acabar el moviment continu.'),
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false},
      program:()=>[speed(35,'A'),block('motorStart',{port:'A',direction:'clockwise'}),wait(3),block('motorStop',{port:'A'})],
    },
    {
      id:'bench-distance-stop',
      title:t('Distància D · Atura abans de l’objecte'),
      prompt:t('Inicia el motor A i espera fins que l’objecte estiga a menys de 20 cm del sensor D. Aleshores, atura el motor i encén la llum verda.'),
      note:t('L’espera del sensor bloqueja aquesta seqüència fins que la lectura compleix la condició.'),
      environment:{present:true,distance:45,force:0,color:'none',left:false,right:false},
      program:()=>[speed(45,'A'),block('motorStart',{port:'A',direction:'clockwise'}),block('waitUntil',{predicate:{type:'distance',port:'D',compare:'<',threshold:20,unit:'cm'}}),block('motorStop',{port:'A'}),light('green')],
    },
    {
      id:'bench-force-light',
      title:t('Força B · Premut i alliberat'),
      prompt:t('Espera que es prema el sensor B, encén la llum blava i gira el motor A 45°. Després espera que s’allibere.'),
      note:t('Compara l’estat premut amb l’estat alliberat. El simulador permet variar la pressió amb el control B.'),
      environment:{present:false,distance:80,force:0,color:'none',left:false,right:false},
      program:()=>[block('waitUntil',{predicate:force('pressed')}),light('blue'),block('motorFor',{port:'A',direction:'clockwise',amount:45,motionUnit:'degrees'}),block('waitUntil',{predicate:force('released')}),light('none')],
    },
  ]});
  return projects;
});
