import {LDrawLoader,LDrawConditionalLineMaterial,Vector3,Group,Mesh,BoxGeometry,PlaneGeometry,CylinderGeometry,
  MeshBasicMaterial,CanvasTexture,SRGBColorSpace} from './vendor/three/viewer-r177.js?v=3';

const asset=name=>new URL('./models/'+name,import.meta.url).href;
let packedModels;
const rotation=angle=>angle*Math.PI/180;
const projectPieces={cart:'cart-destination',sorter:'palet'};
const spikeColors={red:'#ef4444',green:'#22c55e',blue:'#2563eb',yellow:'#facc15',white:'#ffffff',
  black:'#111827',azure:'#38bdf8',violet:'#8b5cf6',magenta:'#ec4899'};

function floor(width,depth){
  const platform=new Mesh(new BoxGeometry(width,2,depth),new MeshBasicMaterial({color:'#e0ebf5'}));
  platform.position.y=1;
  return platform;
}

function hubDisplay(hub){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=120;
  const ctx=canvas.getContext('2d');
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
  // Matriu 5×5 centrada sobre la cara superior blanca del Hub (45601c01).
  const panel=new Mesh(new PlaneGeometry(28,28),new MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  panel.rotation.x=Math.PI/2;
  panel.position.set(0,-32.2,6);
  hub.add(panel);
  // Anell de llum del botó central (u9395/u9396 a z = -32 en escala 0.4).
  const light=new Mesh(new CylinderGeometry(6.6,6.6,.3,24),new MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false}));
  light.position.set(0,-31.8,-32);
  hub.add(light);
  return engine=>{
    ctx.clearRect(0,0,120,120);
    for(let index=0;index<25;index++){
      const intensity=engine.pixels[index];
      if(!intensity)continue;
      ctx.fillStyle='rgba(255,123,53,'+(intensity/100)+')';
      ctx.beginPath();
      ctx.arc(14+index%5*23,14+Math.floor(index/5)*23,6.5,0,Math.PI*2);
      ctx.fill();
    }
    texture.needsUpdate=true;
    light.visible=Boolean(spikeColors[engine.hubColor]);
    if(light.visible)light.material.color.set(spikeColors[engine.hubColor]);
  };
}

export async function loadMechanism(project){
  const name=project||'bench';
  packedModels??=fetch(asset('spike-muntatges.mpd?v=9')).then(response=>{
    if(!response.ok)throw new Error('No s’ha pogut llegir l’arxiu LDraw');
    return response.text();
  }).catch(error=>{packedModels=undefined;throw error;});
  const loader=new LDrawLoader();
  loader.smoothNormals=false;
  loader.setConditionalLineMaterial(LDrawConditionalLineMaterial);
  const [packed]=await Promise.all([packedModels,loader.preloadMaterials(asset('spike-colors.ldr?v=2'))]);
  const ref=name=>'1 16 0 0 0 1 0 0 0 1 0 0 0 1 '+name+'.ldr\n';
  const source='0 FILE escena.ldr\n'+ref(name)+(projectPieces[name]?ref(projectPieces[name]):'')+packed;
  const model=await new Promise((resolve,reject)=>loader.parse(source,resolve,reject));
  const part=name=>{
    const node=model.getObjectByName(name+'.ldr');
    if(!node)throw new Error('Falta el grup LDraw '+name);
    return node;
  };
  const platform=part(name);
  let update;
  switch(name){
    case 'dial':{
      const needle=part('dial-needle');
      update=engine=>{needle.rotation.y=rotation(engine.angle);};
      break;
    }
    case 'claw':{
      const left=part('jaw-left'),right=part('jaw-right'),piece=part('claw-object');
      update=engine=>{
        const opening=rotation(28-Math.min(65,engine.angle)*.37);
        left.rotation.y=-opening;
        right.rotation.y=opening;
        piece.visible=engine.environment.present;
        piece.position.y=engine.clawState==='gripped'?-6:0;
      };
      break;
    }
    case 'cart':{
      const left=part('cart-wheel-e'),right=part('cart-wheel-a');
      const destination=part('cart-destination'),caster=part('cart-caster');
      update=engine=>{
        platform.position.x=-166+engine.travel*1.48;
        left.rotation.z=rotation(engine.motorAt('E')?.angle??0);
        right.rotation.z=rotation(engine.motorAt('A')?.angle??0);
        caster.rotation.y=rotation(engine.motorAt('C')?.angle??0);
        destination.position.x=-50+engine.environment.distance*1.48;
        destination.visible=engine.environment.present;
      };
      break;
    }
    case 'sorter':{
      const pivot=part('sorter-turntable'),arm=part('sorter-arm'),piece=part('palet');
      const yellow=part('tray-yellow'),pink=part('tray-pink');
      const materials=[];
      piece.traverse(node=>{
        if(!node.isMesh)return;
        const originals=Array.isArray(node.material)?node.material:[node.material];
        const copies=originals.map(material=>material.clone());
        node.material=Array.isArray(node.material)?copies:copies[0];
        materials.push(...copies);
      });
      const grip=new Vector3(0,4,-64);
      update=(engine,color)=>{
        const lift=(engine.motorAt('F')?.angle??0)/235;
        pivot.rotation.y=rotation(engine.angle);
        // LDraw té +Y cap avall: baixar el braç (angle 25°) dona +0.55 rad, pujar-lo (235°) dona -0.10 rad.
        arm.rotation.x=.55-Math.min(1,lift)*.65;
        piece.visible=Boolean(engine.delivery||engine.environment.color!=='none');
        if(!piece.visible)return;
        if(engine.delivery){
          const tray=engine.delivery==='yellow'?yellow:pink;
          piece.position.copy(tray.position).add(new Vector3(0,-9.6,0));
        }else{
          model.updateMatrixWorld(true);
          piece.position.copy(model.worldToLocal(arm.localToWorld(grip.clone())));
        }
        const delivered=engine.deliveryColor||(engine.delivery==='yellow'?'yellow':engine.delivery==='magenta'?'magenta':'');
        const tone=spikeColors[delivered]||color;
        for(const material of materials)material.color.set(tone);
      };
      break;
    }
    default:{
      const rotor=part('bench-rotor'),object=part('bench-object');
      update=engine=>{
        rotor.rotation.y=rotation(-engine.angle);
        object.position.x=98+engine.environment.distance*.85;
        object.visible=engine.environment.present;
      };
    }
  }

  const display=hubDisplay(part('hub'));
  const wide=name==='cart'||name==='bench';
  const bounds=[];
  const minX=name==='bench'?-95:wide?-242:-100;
  const maxX=name==='bench'?290:wide?260:100;
  const minZ=name==='claw'?-100:name==='sorter'?-80:-90;
  const maxZ=name==='claw'?155:name==='sorter'?125:90;
  const maxY=name==='sorter'?105:name==='cart'?90:70;
  for(const x of [minX,maxX])for(const z of [minZ,maxZ])for(const y of [0,maxY]){
    bounds.push({center:new Vector3(x,y,z),radius:0});
  }
  const ground=floor(maxX-minX,maxZ-minZ);
  ground.position.set((maxX+minX)/2,1,(maxZ+minZ)/2);
  model.add(ground);
  if(name==='cart'){
    const road=new Mesh(new BoxGeometry(maxX-minX,1,114),new MeshBasicMaterial({color:'#aabed4'}));
    road.position.set(ground.position.x,.4,0);
    model.add(road);
  }
  // LDraw uses a downward Y axis. Keep the assembly and all its moving groups in that system.
  const sceneModel=new Group();
  model.rotation.x=Math.PI;
  sceneModel.add(model);
  let lastFrame,lastLights;
  return {
    model:sceneModel,bounds,target:new Vector3((maxX+minX)/2,name==='sorter'?42:name==='cart'?36:24,-(minZ+maxZ)/2),
    update(engine,color){
      const {environment}=engine;
      const lights=[engine.hubColor,...engine.pixels].join('/');
      const frame=[engine.angle,engine.travel,engine.delivery,engine.deliveryColor,engine.clawState,engine.motorAt('E')?.angle,
        engine.motorAt('F')?.angle,engine.motorAt('C')?.angle,environment.present,environment.distance,environment.color,lights].join('/');
      if(frame===lastFrame)return false;
      lastFrame=frame;
      if(lights!==lastLights){
        display(engine);
        lastLights=lights;
      }
      update(engine,color);
      return true;
    },
  };
}
