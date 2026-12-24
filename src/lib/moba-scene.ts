import * as THREE from "three";
import {heroes,type Match,type Unit} from "@/lib/moba-engine";

export type Graphics={quality:"low"|"medium"|"high";shadows:boolean;fps:30|60};
type Actor={group:THREE.Group;hp:THREE.Mesh;limbs:THREE.Group[];lastX:number;lastY:number;phase:number};
const world=(x:number,y:number)=>new THREE.Vector3(x/20-25,0,y/20-15);
export function createBattleScene(canvas:HTMLCanvasElement,settings:Graphics){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:settings.quality!=="low",powerPreference:"high-performance"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,settings.quality==="high"?2:settings.quality==="medium"?1.4:1));
 renderer.shadowMap.enabled=settings.shadows;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 const scene=new THREE.Scene();scene.background=new THREE.Color("#9ebdc1");scene.fog=new THREE.Fog("#9ebdc1",45,95);
 const camera=new THREE.PerspectiveCamera(43,16/9,.1,130);camera.position.set(-18,25,18);camera.lookAt(-18,0,0);
 scene.add(new THREE.HemisphereLight("#dcf2ff","#34452c",2.6));
 const sun=new THREE.DirectionalLight("#fff1d2",3);sun.position.set(-10,35,18);sun.castShadow=settings.shadows;sun.shadow.mapSize.set(settings.quality==="high"?2048:1024,settings.quality==="high"?2048:1024);sun.shadow.camera.left=-40;sun.shadow.camera.right=40;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;sun.shadow.normalBias=.04;scene.add(sun);
 const materials=new Map<string,THREE.MeshStandardMaterial>();
 const mat=(color:string,metal=0,emission=false)=>{const key=color+metal+emission;if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:metal?.35:.92,metalness:metal,emissive:emission?color:"#000",emissiveIntensity:emission?.7:0}));return materials.get(key)!;};
 function mesh(geometry:THREE.BufferGeometry,color:string,parent:THREE.Object3D,x=0,y=0,z=0,metal=0,emission=false){const object=new THREE.Mesh(geometry,mat(color,metal,emission));object.position.set(x,y,z);object.castShadow=true;object.receiveShadow=true;parent.add(object);return object;}
 const ground=mesh(new THREE.BoxGeometry(110,.8,80),"#466b43",scene,0,-.6,0);ground.receiveShadow=true;
 const terrain=new THREE.PlaneGeometry(106,76,106,76);terrain.rotateX(-Math.PI/2);const points=terrain.attributes.position;const colors=[];
 for(let i=0;i<points.count;i++){const x=points.getX(i),z=points.getZ(i);const t=(Math.sin(x*1.8+z*.8)+Math.cos(z*2.1-x*.7))*.035;const color=new THREE.Color().setRGB(.19+t,.32+t,.17+t*.7);colors.push(color.r,color.g,color.b);points.setY(i,-.13+Math.sin(x)*Math.cos(z)*.025);}
 terrain.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();const terrainMesh=new THREE.Mesh(terrain,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));terrainMesh.receiveShadow=true;scene.add(terrainMesh);
 // Hand-built low-poly environment, with locally generated texture geometry only.
 mesh(new THREE.BoxGeometry(5,.05,42),"#408f96",scene,0,-.12,0).castShadow=false;
 for(let i=0;i<30;i++){const x=Math.sin(i*2.17)*1.4;const ripple=mesh(new THREE.BoxGeometry(.8+Math.sin(i)*.3,.015,.05),"#9acfc0",scene,x,-.075,-19+i*1.3);ripple.castShadow=false;}
 mesh(new THREE.BoxGeometry(51,.15,6),"#9f9c83",scene,0,-.05,0);
 mesh(new THREE.BoxGeometry(7,.3,6.5),"#b1ae91",scene,0,.02,0);
 for(let row=0;row<4;row++)for(let col=0;col<46;col++){const tile=mesh(new THREE.BoxGeometry(1,.06,1.22),["#a4a58d","#929a84","#b0af98"][(row+col)%3],scene,-23+col*1.04,.08,-2+row*1.3);tile.rotation.y=Math.sin(col*row)*.03;tile.castShadow=false;}
 for(const x of [-3.4,3.4]){mesh(new THREE.BoxGeometry(.32,.65,6.8),"#81877a",scene,x,.3,0);for(const z of [-3.1,3.1])mesh(new THREE.BoxGeometry(.6,1.3,.7),"#b1af94",scene,x,.65,z);}
 let seed=81;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const count=settings.quality==="low"?32:70;
 for(let i=0;i<count;i++){
  const x=rand()*57-28.5;const z=(rand()>.5?1:-1)*(5+rand()*14);
  if(Math.abs(x)<3.3)continue;
  if(i%4===0){const rock=mesh(new THREE.DodecahedronGeometry(.5+rand()*.8,0),"#6b7f70",scene,x,.35,z);rock.scale.set(1.3,.8,1);rock.rotation.set(rand(),rand(),rand());continue;}
  const h=1.4+rand()*1.8;mesh(new THREE.CylinderGeometry(.12,.22,h,6),"#655944",scene,x,h/2,z);
  for(let layer=0;layer<3;layer++){const crown=mesh(new THREE.IcosahedronGeometry(1.25-layer*.23,0),["#335e42","#467650","#608956"][layer],scene,x,h+layer*.55,z);crown.scale.y=.85;crown.rotation.y=rand()*6;}
 }
 for(const [x,z] of [[-15,4.6],[-7,-5],[8,5],[16,-5]])for(let i=0;i<12;i++){
  const bush=mesh(new THREE.ConeGeometry(.27,.85,5),"#8b9f54",scene,x+(rand()-.5)*3,.25,z+(rand()-.5)*1.4);bush.rotation.z=(rand()-.5)*.35;
 }
 for(const [x,color] of [[-22,"#68bded"],[22,"#f18a83"]] as const){
  const base=mesh(new THREE.CylinderGeometry(3,3.2,.14,32),"#6e817b",scene,x,.12,0);base.castShadow=false;
  const ring=mesh(new THREE.TorusGeometry(2.8,.05,5,48),color,scene,x,.22,0,0,true);ring.rotation.x=Math.PI/2;
 }
 const actors=new Map<number,Actor>();let lastHero=-1;
 function createActor(unit:Unit,hero:number){
  const group=new THREE.Group();scene.add(group);const color=unit.team?"#b74c60":unit.id===0?heroes[hero].color:"#3f9fcb";const glow=unit.team?"#ff7d89":"#6aeeef";const limbs:THREE.Group[]=[];
  if(unit.kind==="hero"||unit.kind==="minion"){
   const scale=unit.kind==="minion"?.65:unit.id===0&&hero===2?1.2:1;group.scale.setScalar(scale);
   for(const side of [-1,1]){const leg=new THREE.Group();leg.position.set(side*.23,.65,0);group.add(leg);mesh(new THREE.BoxGeometry(.28,.65,.3),"#263a49",leg,0,-.22,0,.4);mesh(new THREE.BoxGeometry(.3,.23,.5),"#3b4a54",leg,0,-.52,-.08,.5);limbs.push(leg);}
   mesh(new THREE.CylinderGeometry(.4,.26,.8,6),color,group,0,1.1,0,.55);
   mesh(new THREE.BoxGeometry(.43,.4,.42),"#e4c291",group,0,1.83,0);
   mesh(new THREE.CylinderGeometry(.34,.37,.37,6),"#415262",group,0,2.03,0,.65);
   mesh(new THREE.BoxGeometry(.38,.08,.46),glow,group,0,1.92,-.035,.1,true);
   mesh(new THREE.ConeGeometry(.15,.46,4),"#d6c19a",group,0,2.4,0,.6);
   const cape=mesh(new THREE.BoxGeometry(.62,.9,.09),unit.team?"#643747":"#284c63",group,0,1.02,.29);cape.rotation.x=-.22;
   for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.48,1.48,0);group.add(arm);mesh(new THREE.IcosahedronGeometry(.28,0),"#cab98c",arm,0,0,0,.65);mesh(new THREE.BoxGeometry(.2,.58,.24),color,arm,0,-.36,0,.4);limbs.push(arm);}
   const sword=limbs[3];mesh(new THREE.BoxGeometry(.15,1.3,.07),"#d5eef3",sword,0,-.1,-.48,.75);mesh(new THREE.BoxGeometry(.5,.09,.18),"#e7be65",sword,0,-.72,-.48,.6);mesh(new THREE.ConeGeometry(.13,.37,4),glow,sword,0,.72,-.48,.3,true);
   const shield=mesh(new THREE.CylinderGeometry(.36,.36,.11,6),color,limbs[2],0,-.38,-.12,.6);shield.rotation.x=Math.PI/2;
  }else{
   const core=unit.kind==="core";mesh(new THREE.CylinderGeometry(core?1.6:1.1,core?1.9:1.4,.5,8),"#5d6e70",group,0,.25,0,.3);
   mesh(new THREE.CylinderGeometry(core?1.05:.62,core?1.3:.85,core?1:2.4,8),"#9b9f8a",group,0,core?.8:1.5,0,.15);
   const crystal=mesh(new THREE.OctahedronGeometry(core?1.2:.75,0),glow,group,0,core?2:3.2,0,.4,true);crystal.scale.set(.7,1.5,.7);
   for(let i=0;i<4;i++){const angle=i*Math.PI/2;mesh(new THREE.BoxGeometry(.3,core?1.2:2.2,.3),"#b2ae91",group,Math.cos(angle)*(core?1.3:.85),core?1:1.5,Math.sin(angle)*(core?1.3:.85),.3);}
   const torus=mesh(new THREE.TorusGeometry(core?1.55:1,.045,5,32),glow,group,0,core?1.2:2.6,0,0,true);torus.rotation.x=Math.PI/2;
  }
  const radius=unit.kind==="hero"?.7:unit.kind==="minion"?.35:1.3;
  const marker=mesh(new THREE.RingGeometry(radius,radius+.07,32),glow,group,0,.025,0,0,true);marker.rotation.x=-Math.PI/2;marker.castShadow=false;
  const hpBack=mesh(new THREE.PlaneGeometry(1.3,.12),"#092026",group,0,unit.kind==="tower"?4:unit.kind==="core"?3.9:2.9,0);hpBack.rotation.x=-.6;
  const hp=mesh(new THREE.PlaneGeometry(1.24,.07),unit.team?"#ff797c":"#7df2c0",hpBack,0,0,.01,0,true);
  return{group,hp,limbs,lastX:unit.x,lastY:unit.y,phase:0};
 }
 const aimRing=mesh(new THREE.RingGeometry(0.98,1,64),"#74efff",scene,0,.2,0,0,true);aimRing.rotation.x=-Math.PI/2;aimRing.visible=false;
 const targetMarker=mesh(new THREE.RingGeometry(.35,.42,24),"#ffffff",scene,0,.2,0,0,true);targetMarker.rotation.x=-Math.PI/2;targetMarker.visible=false;
 const shieldRing=mesh(new THREE.SphereGeometry(1,16,10),"#87e5ff",scene);shieldRing.material=new THREE.MeshStandardMaterial({color:"#87e5ff",transparent:true,opacity:.2,wireframe:true});shieldRing.visible=false;
 const effects:THREE.Mesh[]=[];
 const raycaster=new THREE.Raycaster();const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
 let lastWidth=0,lastHeight=0;const follow=new THREE.Vector3(-18,0,0);
 return {
  render(match:Match,aim:{x:number;y:number}|null,dt:number){
   if(lastHero!==match.hero){for(const actor of actors.values()){scene.remove(actor.group);actor.group.traverse(object=>{if(object instanceof THREE.Mesh)object.geometry.dispose();});}actors.clear();lastHero=match.hero;}
   const width=canvas.clientWidth,height=canvas.clientHeight;if(width!==lastWidth||height!==lastHeight){renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();lastWidth=width;lastHeight=height;}
   const hero=match.units[0];const heroPoint=world(hero.x,hero.y);follow.lerp(heroPoint,1-Math.exp(-dt*8));
   const zoom=camera.aspect<1?32:24;camera.position.set(follow.x,zoom,follow.z+zoom*.72);camera.lookAt(follow.x,0,follow.z-1.5);
   const present=new Set(match.units.map(unit=>unit.id));for(const [id,actor] of actors){if(!present.has(id)){scene.remove(actor.group);actor.group.traverse(object=>{if(object instanceof THREE.Mesh)object.geometry.dispose();});actors.delete(id);}}
   for(const unit of match.units){let actor=actors.get(unit.id);if(!actor){actor=createActor(unit,match.hero);actors.set(unit.id,actor);}actor.group.visible=unit.hp>0;actor.group.position.copy(world(unit.x,unit.y));actor.hp.scale.x=Math.max(.001,unit.hp/unit.max);actor.hp.position.x=-(1-unit.hp/unit.max)*.62;
    const dx=unit.x-actor.lastX,dz=unit.y-actor.lastY;const moving=Math.hypot(dx,dz)>.05;actor.phase+=dt*(moving?11:2);if(moving)actor.group.rotation.y=Math.atan2(-dx,-dz);if(unit.id===0&&aim)actor.group.rotation.y=Math.atan2(-(aim.x-unit.x),-(aim.y-unit.y));
    for(let i=0;i<actor.limbs.length;i++)actor.limbs[i].rotation.x=moving?Math.sin(actor.phase+(i%2)*Math.PI)*.5:Math.sin(actor.phase)*.025;
    if(unit.cd>.35&&unit.facingX!==undefined&&unit.facingY!==undefined)actor.group.rotation.y=Math.atan2(-(unit.facingX-unit.x),-(unit.facingY-unit.y));
    if(unit.cd>.35&&actor.limbs[3])actor.limbs[3].rotation.x=-1.4+Math.sin(unit.cd*14)*.6;
    actor.lastX=unit.x;actor.lastY=unit.y;
   }
   aimRing.visible=Boolean(aim)&&hero.hp>0;if(aim){aimRing.position.copy(world(aim.x,aim.y));aimRing.position.y=.2;aimRing.scale.setScalar(7);}
   targetMarker.visible=Boolean(match.target);if(match.target){targetMarker.position.copy(world(match.target.x,match.target.y));targetMarker.position.y=.19;}
   shieldRing.visible=match.shield>0&&hero.hp>0;shieldRing.position.copy(heroPoint);shieldRing.position.y=1.2;shieldRing.rotation.y+=dt;
   while(effects.length>match.effects.length){const object=effects.pop()!;scene.remove(object);object.geometry.dispose();(object.material as THREE.Material).dispose();}
   match.effects.forEach((effect,index)=>{if(!effects[index]){const object=new THREE.Mesh(new THREE.TorusGeometry(1,.035,4,48),new THREE.MeshBasicMaterial({color:effect.color,transparent:true}));object.rotation.x=-Math.PI/2;scene.add(object);effects.push(object);}const object=effects[index];object.position.copy(world(effect.x,effect.y));object.position.y=.35;object.scale.setScalar(effect.r/20*(1.3-effect.life));(object.material as THREE.MeshBasicMaterial).color.set(effect.color);(object.material as THREE.MeshBasicMaterial).opacity=Math.min(1,effect.life*2);});
   renderer.render(scene,camera);
  },
  point(clientX:number,clientY:number){const rect=canvas.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1),camera);const hit=new THREE.Vector3();if(!raycaster.ray.intersectPlane(plane,hit))return null;return{x:THREE.MathUtils.clamp((hit.x+25)*20,25,975),y:THREE.MathUtils.clamp((hit.z+15)*20,30,570)};},
  dispose(){const geometries=new Set<THREE.BufferGeometry>();const allMaterials=new Set<THREE.Material>();scene.traverse(object=>{if(object instanceof THREE.Mesh){geometries.add(object.geometry);const ms=Array.isArray(object.material)?object.material:[object.material];ms.forEach(m=>allMaterials.add(m));}});geometries.forEach(g=>g.dispose());allMaterials.forEach(m=>m.dispose());renderer.dispose();},
 };
}
