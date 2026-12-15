import {LDrawLoader,LDrawConditionalLineMaterial,Vector3,Group,Mesh,BoxGeometry,PlaneGeometry,CylinderGeometry,
  MeshBasicMaterial,CanvasTexture,SRGBColorSpace} from './vendor/three/viewer-r177.js?v=3';
import {buildSimulatorCables} from './spike-cables.js?v=3';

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

export function createSpikeHubButtons(hub,scale=1,layout={}){
  const buttons=[];
  const {axis='x',centerX=0,centerY=-33,centerZ=-32,spread=21}=layout;
  for(const [index,button,label] of [[0,'left','◀'],[1,'right','▶']]){
    const x=centerX+(axis==='x'?(index===0?-spread:spread):0);
    const z=centerZ+(axis==='z'?(index===0?-spread:spread):0);
    const body=new Mesh(new CylinderGeometry(6.5*scale,6.5*scale,1.4*scale,28),new MeshBasicMaterial({color:'#dbeafe',depthTest:false}));
    body.position.set(x*scale,centerY*scale,z*scale);
    body.renderOrder=10;
    body.userData.spikeButton=button;
    body.userData.spikeButtonBase='#dbeafe';
    hub.add(body);
    const face=document.createElement('canvas');face.width=face.height=64;
    const faceContext=face.getContext('2d');
    faceContext.fillStyle='#dbeafe';faceContext.fillRect(0,0,64,64);
    faceContext.fillStyle='#155e75';faceContext.font='bold 40px sans-serif';faceContext.textAlign='center';faceContext.textBaseline='middle';
    faceContext.fillText(label,32,34);
    const faceTexture=new CanvasTexture(face);faceTexture.colorSpace=SRGBColorSpace;
    const faceMesh=new Mesh(new PlaneGeometry(9*scale,9*scale),new MeshBasicMaterial({map:faceTexture,transparent:true,side:2,depthTest:false,depthWrite:false}));
    faceMesh.rotation.x=Math.PI/2;faceMesh.position.set(x*scale,(centerY-.8)*scale,z*scale);faceMesh.userData.spikeButton=button;faceMesh.renderOrder=11;hub.add(faceMesh);
    buttons.push(body,faceMesh);
  }
  return buttons;
}
export function updateSpikeHubButtons(buttons,environment){
  for(const button of buttons)if(button.geometry.type==='CylinderGeometry'){
    button.material.color.set(environment[button.userData.spikeButton]?'#22c55e':button.userData.hovered?'#bae6fd':button.userData.spikeButtonBase);
  }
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
  const buttons=createSpikeHubButtons(hub);
  const update=engine=>{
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
    updateSpikeHubButtons(buttons,engine.environment);
  };
  return {update,buttons};
}

export async function loadMechanism(project){
  const name=project||'bench';
  packedModels??=fetch(asset('spike-muntatges.mpd?v=19')).then(response=>{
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
  let guardianNode=null,doorNode=null;
  switch(name){
    case 'centrifuge':{
      const arm=part('centrifuge-arm'),capsule=part('centrifuge-capsule');
      update=engine=>{
        arm.rotation.y=rotation(engine.angle);
        capsule.position.x=engine.environment.capsulePos==='near'?48:96;
      };
      break;
    }
    case 'cart':{
      const left=part('cart-wheel-c'),right=part('cart-wheel-d');
      const destination=part('cart-destination');
      update=engine=>{
        platform.position.x=-166+engine.travel*1.48;
        left.rotation.z=-rotation(engine.motorAt('C')?.angle??0);
        right.rotation.z=rotation(engine.motorAt('D')?.angle??0);
        destination.position.x=-86+engine.environment.distance*1.48;
        destination.visible=engine.environment.present;
      };
      break;
    }
    case 'sorter':{
      const guardian=guardianNode=part('sorter-guardian'),piece=part('palet');
      const materials=[];
      piece.traverse(node=>{
        if(!node.isMesh)return;
        const originals=Array.isArray(node.material)?node.material:[node.material];
        const copies=originals.map(material=>material.clone());
        node.material=Array.isArray(node.material)?copies:copies[0];
        materials.push(...copies);
      });
      update=(engine,color)=>{
        guardian.rotation.y=rotation(engine.angle);
        piece.visible=engine.environment.color!=='none';
        if(!piece.visible)return;
        piece.position.set(0,-164,-22);
        for(const material of materials)material.color.set(color);
      };
      break;
    }
    case 'airlock':{
      const door=doorNode=part('airlock-door');
      update=engine=>{door.rotation.x=rotation(-engine.airlockAngle);};
      break;
    }
    default:{
      const rotor=part('bench-rotor'),object=part('bench-object'),button=part('bench-button');
      update=engine=>{
        rotor.rotation.y=rotation(-engine.angle);
        object.position.x=98+engine.environment.distance*.85;
        object.visible=engine.environment.present;
        button.position.z=-48+(engine.environment.force>0?3.2:0);
      };
    }
  }

  const cables=buildSimulatorCables(name,{model,platform,guardian:guardianNode,door:doorNode});
  const display=hubDisplay(part('hub'));
  const wide=name==='cart'||name==='bench';
  const bounds=[];
  const minX=name==='bench'?-95:wide?-242:name==='centrifuge'||name==='sorter'?-145:-100;
  const maxX=name==='bench'?290:wide?260:name==='centrifuge'||name==='sorter'?145:100;
  const minZ=name==='centrifuge'?-145:name==='sorter'?-95:name==='airlock'?-125:-90;
  const maxZ=name==='centrifuge'?145:name==='sorter'?85:name==='airlock'?95:90;
  const maxY=name==='airlock'||name==='cart'||name==='centrifuge'?145:name==='sorter'?185:70;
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
    model:sceneModel,bounds,interactive:display.buttons,target:new Vector3((maxX+minX)/2,name==='airlock'||name==='centrifuge'?60:name==='sorter'?74:name==='cart'?52:24,-(minZ+maxZ)/2),
    update(engine,color){
      const {environment}=engine;
      const lights=[engine.hubColor,...engine.pixels].join('/');
      const frame=[engine.angle,engine.airlockAngle,engine.travel,engine.guardianTarget,engine.motorAt('E')?.angle,
        engine.motorAt('F')?.angle,engine.motorAt('C')?.angle,environment.present,environment.distance,environment.force,environment.color,
        environment.left,environment.right,environment.capsulePos,lights,...display.buttons.map(button=>button.userData.hovered)].join('/');
      if(frame===lastFrame)return false;
      lastFrame=frame;
      if(lights!==lastLights){
        display.update(engine);
        lastLights=lights;
      }
      update(engine,color);
      cables.update(engine);
      return true;
    },
  };
}
