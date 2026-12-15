import {Scene,Color,AmbientLight,DirectionalLight,OrthographicCamera,OrbitControls,
  WebGLRenderer,Spherical,Vector3} from './vendor/three/viewer-r177.js?v=3';
import {loadMechanism} from './spike-models.js?v=23';
import {createCodeyModel} from './codey-model.js';
import {loadWheelModel} from './wheel-view.js?v=19';

export function createSceneView(original){
  const canvas=original.cloneNode(false);
  const context=canvas.getContext('webgl2',{antialias:true})
    ||canvas.getContext('webgl2',{antialias:false});
  if(!context)return null;
  const scene=new Scene();
  scene.background=new Color(0xebf5fd);
  const light=new DirectionalLight(0xffffff,1.9);
  light.position.set(-160,320,240);
  const fill=new DirectionalLight(0xeef6ff,.75);
  fill.position.set(220,160,-200);
  scene.add(light,fill,new AmbientLight(0xffffff,1.15));
  const renderer=new WebGLRenderer({canvas,context});
  renderer.localClippingEnabled=true;
  renderer.setSize(original.width,original.height,false);
  const camera=new OrthographicCamera(-1,1,1,-1,1,3000);
  const orbit=new OrbitControls(camera,canvas);
  orbit.minZoom=.65;
  orbit.maxZoom=2.8;
  orbit.maxPolarAngle=Math.PI*.49;
  let active;
  function frameModel(){
    if(!active)return;
    const inverse=camera.quaternion.clone().invert();
    const aspect=canvas.width/canvas.height;
    const horizontal=new Vector3(1,0,0).applyQuaternion(camera.quaternion);
    const vertical=new Vector3(0,1,0).applyQuaternion(camera.quaternion);
    const horizontalSweep=Math.hypot(horizontal.x,horizontal.y);
    const verticalSweep=Math.hypot(vertical.x,vertical.y);
    let extent=0;
    const point=new Vector3();
    for(const bound of active.bounds){
      point.copy(bound.center).sub(active.target).applyQuaternion(inverse);
      const width=Math.abs(point.x)+bound.radius*horizontalSweep;
      const height=Math.abs(point.y)+bound.radius*verticalSweep;
      extent=Math.max(extent,height,width/aspect);
    }
    camera.top=extent*1.09;
    camera.bottom=-camera.top;
    camera.right=camera.top*aspect;
    camera.left=-camera.right;
    camera.updateProjectionMatrix();
  }
  let dirty=true;
  let pressedPointer=null,hoveredButton=null;
  orbit.addEventListener('change',()=>{frameModel();dirty=true;});
  function rotate(yaw,pitch){
    const offset=camera.position.clone().sub(orbit.target);
    const spherical=new Spherical().setFromVector3(offset);
    spherical.theta+=yaw;
    spherical.phi+=pitch;
    spherical.makeSafe();
    camera.position.copy(orbit.target).add(offset.setFromSpherical(spherical));
    orbit.update();
  }
  canvas.addEventListener('keydown',event=>{
    const turns={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]};
    if(turns[event.key]){event.preventDefault();rotate(...turns[event.key]);}
  });
  function buttonAt(event){
    if(!active?.interactive?.length)return null;
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return null;
    const x=(event.clientX-rect.left)/rect.width*2-1,y=-((event.clientY-rect.top)/rect.height)*2+1;
    camera.updateMatrixWorld();
    const origin=new Vector3(x,y,-1).unproject(camera);
    const direction=new Vector3(x,y,1).unproject(camera).sub(origin).normalize();
    let nearest=Infinity,selected=null;
    for(const mesh of active.interactive){
      if(mesh.geometry.type!=='CylinderGeometry')continue;
      mesh.updateWorldMatrix(true,false);
      const localUp=new Vector3(0,1,0).transformDirection(mesh.matrixWorld);
      const denominator=localUp.dot(direction);
      const face=denominator>0?-1:1;
      const center=mesh.localToWorld(new Vector3(0,face*mesh.geometry.parameters.height/2,0));
      const normal=localUp.multiplyScalar(face);
      const surfaceDenominator=normal.dot(direction);
      if(Math.abs(surfaceDenominator)<1e-5)continue;
      const distance=center.clone().sub(origin).dot(normal)/surfaceDenominator;
      if(distance<0||distance>=nearest)continue;
      const local=mesh.worldToLocal(origin.clone().addScaledVector(direction,distance));
      const radius=mesh.geometry.parameters.radiusTop;
      if(local.x*local.x+local.z*local.z>radius*radius)continue;
      nearest=distance;selected=mesh.userData.spikeButton;
    }
    return selected;
  }
  canvas.addEventListener('pointermove',event=>{
    const next=buttonAt(event);
    if(next===hoveredButton)return;
    for(const mesh of active?.interactive||[])mesh.userData.hovered=mesh.userData.spikeButton===next;
    hoveredButton=next;canvas.style.cursor=next?'pointer':'';dirty=true;
  });
  canvas.addEventListener('pointerleave',()=>{
    if(!hoveredButton)return;
    for(const mesh of active?.interactive||[])mesh.userData.hovered=false;
    hoveredButton=null;canvas.style.cursor='';dirty=true;
  });
  canvas.addEventListener('pointerdown',event=>{
    if(event.button===0&&event.isPrimary)pressedPointer={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  canvas.addEventListener('pointerup',event=>{
    const down=pressedPointer;pressedPointer=null;
    if(!down||down.id!==event.pointerId||Math.hypot(event.clientX-down.x,event.clientY-down.y)>7)return;
    const button=buttonAt(event);
    if(button)canvas.dispatchEvent(new CustomEvent('spikehubbutton',{bubbles:true,detail:{button}}));
  });
  return {
    canvas,
    load(project,options){
      if(project==='codey-rocky')return createCodeyModel(options);
      return project==='wheel'?loadWheelModel():loadMechanism(project);
    },
    command(button){
      if(button.dataset.viewTurn)rotate(Number(button.dataset.viewTurn)*Math.PI/4,0);
      if(button.hasAttribute('data-view-top'))rotate(0,-orbit.getPolarAngle()+.02);
      if(button.dataset.viewZoom){
        camera.zoom=Math.max(orbit.minZoom,Math.min(orbit.maxZoom,camera.zoom*1.2**Number(button.dataset.viewZoom)));
        camera.updateProjectionMatrix();
        dirty=true;
      }
      if(button.hasAttribute('data-view-reset'))orbit.reset();
    },
    draw(project,projectView,engine,detail){
      if(active!==projectView){
        if(active)scene.remove(active.model);
        active=projectView;
        scene.add(active.model);
        canvas.dataset.sceneProject=project||'bench';
        orbit.target.copy(active.target);
        camera.position.copy(active.target).add(active.cameraOffset??new Vector3(230,project==='wheel'?67:245,504));
        camera.zoom=1;
        orbit.update();
        frameModel();
        orbit.saveState();
        dirty=true;
      }
      if(active.update(engine,detail))dirty=true;
      if(dirty){renderer.render(scene,camera);dirty=false;}
    },
  };
}
