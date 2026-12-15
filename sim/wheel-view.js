import {LDrawLoader,LDrawConditionalLineMaterial,Vector3,Group,Mesh,BoxGeometry,MeshStandardMaterial,MeshBasicMaterial} from './vendor/three/viewer-r177.js?v=3';
import {buildSimulatorCables} from './spike-cables.js?v=2';
import {createSpikeHubButtons,updateSpikeHubButtons} from './spike-models.js?v=23';

export async function loadWheelModel(){
  const loader=new LDrawLoader();
  loader.setConditionalLineMaterial(LDrawConditionalLineMaterial);
  await loader.preloadMaterials(new URL('./models/spike-colors.ldr?v=3',import.meta.url).href);
  const model=await loader.loadAsync(new URL('./models/sinia-spike.mpd?v=13',import.meta.url).href);
  buildSimulatorCables('wheel',{model});
  const hub=model.getObjectByName('45601c01.dat');
  if(!hub)throw new Error('Falta el Hub SPIKE de la sínia');
  const interactive=createSpikeHubButtons(hub,2.5,{axis:'z',centerX:22,centerZ:32,spread:16});
  const disc=model.getObjectByName('disc.ldr');
  const cabins=Array.from({length:6},(_,i)=>model.getObjectByName('cabina-'+(i+1)+'.ldr'));
  const offsets=cabins.map(cabin=>cabin.position.clone().sub(disc.position));
  // LDraw measures height downwards. Reflect Y to keep the numbered cabins in front view order.
  model.scale.y=-1;
  // Bound the fixed parts and the full circular path of each cabin.
  model.updateMatrixWorld(true);
  const bounds=[];
  model.traverse(part=>{
    if(!part.geometry)return;
    let parent=part.parent;
    while(parent&&parent!==model&&!cabins.includes(parent))parent=parent.parent;
    const offset=offsets[cabins.indexOf(parent)];
    part.geometry.computeBoundingBox();
    const {min,max}=part.geometry.boundingBox;
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      const center=new Vector3(x,y,z).applyMatrix4(part.matrixWorld);
      if(offset){center.x-=offset.x;center.y+=offset.y;}
      bounds.push({center,radius:offset?Math.hypot(offset.x,offset.y):0});
    }
  });
  bounds.push({center:new Vector3(-195,48,-40),radius:16});

  const sceneModel=new Group();
  const floor=new Mesh(new BoxGeometry(380,2,240),new MeshBasicMaterial({color:'#e0ebf5'}));
  floor.position.set(-35,-1,-10);
  const testObject=new Group();
  const blockBody=new Mesh(new BoxGeometry(22,44,22),new MeshStandardMaterial({color:'#2563eb'}));
  blockBody.position.y=22;
  const blockCap=new Mesh(new BoxGeometry(22,5,22),new MeshStandardMaterial({color:'#facc15'}));
  blockCap.position.y=46.5;
  testObject.add(blockBody,blockCap);
  testObject.position.set(-140,0,-40);
  testObject.visible=false;
  sceneModel.add(floor,model,testObject);

  const axis=new Vector3(0,0,1);
  let lastFrame;
  return {
    model:sceneModel,bounds,interactive,target:new Vector3(-12,148,-8),
    update(engine){
      const angle=engine.wheelAngle;
      const {present,distance}=engine.environment;
      const {left,right}=engine.environment;
      const frame=`${angle}/${present}/${distance}/${left}/${right}/${interactive.map(button=>button.userData.hovered).join('/')}`;
      if(frame===lastFrame)return false;
      updateSpikeHubButtons(interactive,engine.environment);
      disc.rotation.z=angle*Math.PI/180;
      cabins.forEach((cabin,i)=>cabin.position.copy(offsets[i]).applyAxisAngle(axis,disc.rotation.z).add(disc.position));
      testObject.visible=present;
      testObject.position.x=-(85+Math.min(130,distance)*.85);
      lastFrame=frame;
      return true;
    },
  };
}
