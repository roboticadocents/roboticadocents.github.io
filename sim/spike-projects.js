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
  const colour=color=>({type:'color',port:'D',color});
  const light=color=>block('hubLight',{color});
  const matrix=pattern=>block('matrixOn',{matrix:pattern});
  const beep=(note,seconds)=>block('beepFor',{note,seconds});
  const speed=(value,port)=>block('setSpeed',{speed:value,port});
  const forever=(...body)=>block('forever',{body});
  const iconCheck='0000000001000101010001000';
  const iconPlay='0100001100011100110001000';
  const iconExcl='0010000100001000000000100';

  return {
    dial:{
      approximateModel:true,
      title:t('Indicador de torns'),guide:'indicador-torns',motor:'A',
      sensors:{distance:false,force:false,color:false,buttons:true},
      task:t('Observa les tres posicions (0°, 30°, 60°) i el canvi de llum i icona. Prova a substituir les pauses pel botó esquerre.'),
      note:t('0° Lliure (verd) → 30° En ús (blau) → 60° Canvi de torn (groc).'),
      program:()=>[speed(45,'A'),forever(
        position(0),light('green'),matrix(iconCheck),wait(2),
        position(30),light('blue'),matrix(iconPlay),wait(3),
        position(60),light('yellow'),matrix(iconExcl),wait(2),
      )],
    },
    claw:{
      approximateModel:true,
      title:t('Pinça per recollir peces'),guide:'pinca',motor:'F',
      sensors:{distance:false,force:true,color:false,buttons:true},
      environment:{present:true},
      task:t('Comprova que la peça queda subjectada en prémer el botó esquerre i s’allibera en soltar-lo. Prova a adaptar-lo al sensor de força B.'),
      note:t('Motor F: 0° oberta · 65° tancada. Els angles es calibren al muntatge físic.'),
      program:()=>[speed(45,'F'),forever(
        when(button('left','pressed')),position(65,'F'),light('green'),beep(72,.2),
        when(button('left','released')),position(0,'F'),light('none'),
      )],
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
      approximateModel:true,
      title:t('Classificador de peces per color'),guide:'classificador',motor:'A',extraMotors:['F'],color:'D',
      sensors:{distance:false,force:false,color:true,buttons:false},
      task:t('Tria una peça groga o rosa i mira a quina safata va. Prova a afegir un tercer color com el blau.'),
      note:t('Motor A gira la base (90° esquerra, 270° dreta), F mou el braç i D llig el color. Retira o canvia la peça abans del següent cicle.'),
      program:()=>{
        const lower=()=>block('motor',{port:'F',angle:25,direction:'counterclockwise'});
        const raise=()=>block('motor',{port:'F',angle:235,direction:'clockwise'});
        const deliver=(angle,color)=>[position(angle),lower(),light(color),wait(1),raise(),position(0)];
        return [speed(55,'A'),speed(55,'F'),raise(),forever(
          when({type:'not',left:colour('none')}),
          block('if',{predicate:colour('yellow'),then:deliver(90,'yellow'),else:[
            block('if',{predicate:colour('magenta'),then:deliver(270,'magenta'),else:[light('red')]}),
          ]}),
          when(colour('none')),light('none'),
        )];
      },
    },
  };
});
