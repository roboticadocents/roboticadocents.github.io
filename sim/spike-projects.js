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

  return {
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
      note:t('Motors A/F: 0° tancada · 90° oberta. Entrades: força B, color C (verd/roig) i distància D < 10 cm.'),
      program:()=>{
        const upArrow='0010001110101010010000100';
        const openCycle=[
          light('green'),matrix(upArrow),beep(67,.2),position(90,'A'),wait(2),
          block('matrixOff'),beep(60,.2),position(0,'A'),light('none'),
        ];
        const accessOk={
          type:'or',
          left:{type:'force',state:'pressed'},
          right:{type:'or',left:{type:'distance',port:'D',compare:'<',threshold:10,unit:'cm'},right:colour('green','C')},
        };
        return [speed(60,'A'),forever(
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
      approximateModel:true,
      title:t('Carretó de repartiment'),guide:'carreto',motor:'A',extraMotors:['E','C'],distance:'B',
      sensors:{distance:true,force:false,color:false,buttons:false},
      environment:{present:true,distance:95},
      task:t('Executa amb la zona de descàrrega al davant. Canvia la distància inicial i comprova on s’atura.'),
      note:t('El carretó avança en línia recta amb els motors E i A. Quan el sensor B llig menys de 15 cm s’atura i avisa.'),
      program:()=>[position(0,'C'),speed(60,'E'),speed(60,'A'),
        block('motorStart',{port:'E',direction:'clockwise'}),block('motorStart',{port:'A',direction:'counterclockwise'}),
        block('waitUntil',{threshold:15,distancePort:'B'}),
        block('motorStop',{port:'E'}),block('motorStop',{port:'A'}),light('green'),beep(72,.3)],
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
});
