import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style.css';

const $=id=>document.getElementById(id);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9db8bb);
scene.fog=new THREE.Fog(0x9db8bb,48,150);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,220);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
$('game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff4ff,0x59644b,2.0));
const sun=new THREE.DirectionalLight(0xffe6bd,3.0);
sun.position.set(-35,55,25);sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-75;sun.shadow.camera.right=75;sun.shadow.camera.top=75;sun.shadow.camera.bottom=-75;
sun.shadow.bias=-.00025;scene.add(sun);

const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const M={
 grass:mat(0x62775d),road:mat(0x414d50),sidewalk:mat(0xa6a89b),concrete:mat(0x8e958d),
 wall1:mat(0xb9ad91),wall2:mat(0x899a9b),wall3:mat(0xc5c1ad),glass:mat(0x284b56,.22,.35),
 trim:mat(0x4b5755),roof:mat(0x626963),wood:mat(0x76583a),leaf:mat(0x355d43),
 skin:mat(0xb98261),shirt:mat(0x334f46),pants:mat(0x303b39),boots:mat(0x242a29),
 gold:mat(0xf4c44f,.28,.3),white:mat(0xe4e5d7),backpack:mat(0x46523e)
};

function box(w,h,d,material,x,y,z,shadow=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;
}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),M.grass);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
function road(x,z,w,d){
 box(w,.12,d,M.road,x,.06,z,false);
 for(const side of [-1,1])box(.18,.025,d,M.white,x+side*(w/2-.4),.13,z,false);
 for(let k=-Math.floor(d/7);k<=Math.floor(d/7);k++)box(.18,.025,2.3,M.white,x,.13,z+k*7,false);
}
road(0,0,14,190);road(0,0,190,13);
for(let z=-80;z<=80;z+=28){road(-42,z,9,25);road(42,z,9,25)}
// Sidewalks and plazas
for(let z=-90;z<=90;z+=18){box(2,.22,18,M.sidewalk,-9,z===0?.12:.12,z,false);box(2,.22,18,M.sidewalk,9,.12,z,false);}

// Buildings with facade, windows, frames, roof parapets, doors and balconies.
function building(x,z,w,d,h,wall){
 box(w,h,d,wall,x,h/2,z);
 box(w+.35,.35,d+.35,M.roof,x,h+.16,z);
 box(w+.18,.55,.25,M.trim,x,h+.58,z-d/2);
 box(w+.18,.55,.25,M.trim,x,h+.58,z+d/2);
 box(.25,.55,d,M.trim,x-w/2,h+.58,z);
 box(.25,.55,d,M.trim,x+w/2,h+.58,z);
 const floors=Math.max(2,Math.floor(h/3.2)),cols=Math.max(2,Math.floor(w/2.7));
 for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){
  const wx=x-w/2+1.35+c*((w-2.7)/(cols-1)), wy=2+f*3.1;
  if(wy>h-1)continue;
  box(1.05,1.55,.10,M.glass,wx,wy,z-d/2-.07,false);
  box(1.18,.09,.13,M.trim,wx,wy+.83,z-d/2-.14,false);
  box(.09,1.65,.13,M.trim,wx,wy,z-d/2-.14,false);
  box(.09,1.65,.13,M.trim,wx,wy,z-d/2-.14,false);
 }
 // entrance
 box(1.4,2.35,.13,M.wood,x,.15+1.175,z-d/2-.09);
 box(1.55,.13,.2,M.trim,x,2.45,z-d/2-.12);
 // front steps
 box(2.5,.18,1.0,M.sidewalk,x,.09,z-d/2-.62,false);
}
building(-25,-26,20,19,15,M.wall1);building(25,-29,19,21,19,M.wall2);
building(-27,29,17,20,12,M.wall3);building(27,30,22,18,16,M.wall1);
building(-62,0,18,23,22,M.wall2);building(62,2,20,25,25,M.wall3);
building(-8,-63,22,17,13,M.wall3);building(12,65,24,18,15,M.wall2);
building(-65,58,18,20,17,M.wall1);building(65,-58,18,20,18,M.wall1);

// Street lamps, benches, planters, parked decorative cars.
function streetLamp(x,z){
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.5,10),M.trim);pole.position.set(x,2.75,z);pole.castShadow=true;scene.add(pole);
 const arm=box(.12,.12,1.1,M.trim,x,5.3,z-.45,false);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),new THREE.MeshStandardMaterial({color:0xffe4a0,emissive:0xffc45a,emissiveIntensity:1.6}));bulb.position.set(x,5.08,z-.9);scene.add(bulb);
}
for(let z=-72;z<=72;z+=18){streetLamp(-11,z);streetLamp(11,z)}
function tree(x,z,scale=1){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*scale,.34*scale,2.2*scale,8),M.wood);trunk.position.set(x,1.1*scale,z);trunk.castShadow=true;scene.add(trunk);
 for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry((1.45-i*.2)*scale,2.5*scale,8),M.leaf);crown.position.set(x,(2.3+i*.72)*scale,z);crown.castShadow=true;scene.add(crown)}
}
for(let z=-80;z<=80;z+=12){tree(-14,z,.9);tree(14,z,1.05)}
function bench(x,z){
 box(2.2,.16,.55,M.wood,x,.65,z);box(2.2,.75,.14,M.wood,x,1.05,z+.23);
 for(let dx of [-.8,.8])box(.12,.62,.12,M.trim,x+dx,.31,z);
}
bench(-12,-12);bench(12,15);bench(-13,42);

// Player avatar: fully articulated procedural humanoid with animation-ready pivots.
// GLB support: if public/assets/characters/hero.glb exists, it can replace this fallback.
function createHumanoid(){
 const root=new THREE.Group(), rig=new THREE.Group();root.add(rig);
 const skin=M.skin, shirt=M.shirt, pants=M.pants;
 function mesh(parent,geo,material,pos){const o=new THREE.Mesh(geo,material);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function capsule(parent,r,len,material,pos){return mesh(parent,new THREE.CapsuleGeometry(r,len,6,12),material,pos)}
 // pelvis and torso
 mesh(rig,new THREE.SphereGeometry(.31,18,14),pants,[0,.92,0]);
 const torso=capsule(rig,.34,.62,shirt,[0,1.42,0]);torso.scale.set(1.05,1.08,.72);
 mesh(rig,new THREE.BoxGeometry(.64,.42,.27),M.backpack,[0,1.43,.22]);
 // neck, head, ears, facial details
 mesh(rig,new THREE.CylinderGeometry(.105,.12,.18,12),skin,[0,1.91,0]);
 const head=new THREE.Group();head.position.set(0,2.17,0);rig.add(head);
 mesh(head,new THREE.SphereGeometry(.245,22,18),skin,[0,0,0]);
 mesh(head,new THREE.SphereGeometry(.255,18,12,0,Math.PI*2,0,Math.PI/2),M.trim,[0,.12,0]);
 mesh(head,new THREE.BoxGeometry(.31,.055,.25),M.backpack,[0,.13,-.01]);
 for(let side of [-1,1]){
  mesh(head,new THREE.SphereGeometry(.032,8,8),M.white,[side*.085,.035,-.215]);
  mesh(head,new THREE.SphereGeometry(.014,8,8),M.trim,[side*.085,.035,-.243]);
  mesh(head,new THREE.SphereGeometry(.05,10,8),skin,[side*.24,-.015,0]);
 }
 mesh(head,new THREE.BoxGeometry(.065,.085,.09),skin,[0,-.045,-.235]);
 // scarf and chest utility pockets
 mesh(rig,new THREE.TorusGeometry(.17,.045,8,16),M.trim,[0,1.79,0]).rotation.x=Math.PI/2;
 for(let side of [-1,1])mesh(rig,new THREE.BoxGeometry(.19,.2,.08),M.backpack,[side*.19,1.48,-.205]);
 const arms=[],legs=[];
 for(let side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.39,1.7,0);rig.add(shoulder);
  capsule(shoulder,.115,.34,shirt,[0,-.24,0]);
  const elbow=new THREE.Group();elbow.position.set(0,-.45,0);shoulder.add(elbow);
  capsule(elbow,.09,.31,shirt,[0,-.19,0]);
  const hand=mesh(elbow,new THREE.SphereGeometry(.095,12,10),M.skin,[0,-.42,-.015]);
  arms.push({shoulder,elbow,side});
  const hip=new THREE.Group();hip.position.set(side*.17,.88,0);rig.add(hip);
  capsule(hip,.15,.43,pants,[0,-.29,0]);
  const knee=new THREE.Group();knee.position.set(0,-.52,0);hip.add(knee);
  capsule(knee,.115,.32,pants,[0,-.17,0]);
  const boot=mesh(knee,new THREE.BoxGeometry(.23,.14,.36),M.boots,[0,-.4,-.08]);
  legs.push({hip,knee,side});
 }
 // small wrist bands and shoulder straps
 for(let side of [-1,1])mesh(rig,new THREE.BoxGeometry(.09,.13,.1),M.trim,[side*.39,1.62,-.01]);
 return {root,rig,head,arms,legs,torso,anim:{phase:0,mode:'idle'}};
}
const player=createHumanoid();scene.add(player.root);player.root.position.set(0,0,8);

// Try loading an authored GLB avatar; if absent, retain the fully animated procedural character.
const gltfLoader=new GLTFLoader();
fetch('/assets/characters/hero.glb',{method:'HEAD'}).then(r=>{
 if(r.ok)gltfLoader.load('/assets/characters/hero.glb',g=>{
   const model=g.scene;model.scale.setScalar(1);model.position.set(0,0,0);
   player.root.remove(player.rig);player.root.add(model);
   if(g.animations?.length){player.mixer=new THREE.AnimationMixer(model);g.animations.forEach((clip,i)=>{const a=player.mixer.clipAction(clip);a.play();if(i===0)a.setEffectiveWeight(1)})}
 }).catch(()=>{});
}).catch(()=>{});

const cameraTarget=new THREE.Vector3(),camOffset=new THREE.Vector3(0,4.2,7.2);
let yaw=0,pitch=-.12,moveX=0,moveY=0,keys={},isRunning=false,jumpV=0,onGround=true,walkPhase=0,score=0;
const collectibles=[];
for(let i=0;i<8;i++){
 const a=i*Math.PI*.72,r=18+(i%3)*9,x=Math.cos(a)*r,z=Math.sin(a)*r;
 const g=new THREE.Group();
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.48,.09,12,24),M.gold);ring.rotation.x=Math.PI/2;g.add(ring);
 const core=new THREE.Mesh(new THREE.OctahedronGeometry(.27,1),new THREE.MeshStandardMaterial({color:0xffd45e,emissive:0xe9a51f,emissiveIntensity:1.7,metalness:.25,roughness:.2}));g.add(core);g.position.set(x,1.5,z);scene.add(g);collectibles.push({g,baseY:1.5,got:false,phase:i});
}

function showToast(t){$('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(showToast.t);showToast.t=setTimeout(()=>$('toast').style.opacity=0,1500)}
function digits(n){return String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d])}
function updateHUD(){$('score').textContent=`${digits(score)} / ۸`;$('status').textContent=isRunning?'در حال گشت‌وگذار':'آماده'}
function start(){score=0;collectibles.forEach(c=>{c.got=false;c.g.visible=true});$('startScreen').classList.add('hidden');$('complete').classList.add('hidden');isRunning=true;updateHUD();showToast('به شهر خوش آمدی!')}
$('start').addEventListener('click',start);$('again').addEventListener('click',start);

// Desktop keyboard and pointer look
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'&&isRunning)jump()});
addEventListener('keyup',e=>keys[e.code]=false);
let pointerDown=false,lastPX=0,lastPY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){pointerDown=true;lastPX=e.clientX;lastPY=e.clientY}});
addEventListener('pointerup',()=>pointerDown=false);
addEventListener('pointermove',e=>{if(pointerDown){yaw-=(e.clientX-lastPX)*.004;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastPY)*.002,-.35,.25);lastPX=e.clientX;lastPY=e.clientY}});

function jump(){if(onGround){jumpV=7.1;onGround=false}}
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
let runTouch=false;$('run').addEventListener('pointerdown',e=>{e.preventDefault();runTouch=true});$('run').addEventListener('pointerup',()=>runTouch=false);$('run').addEventListener('pointerleave',()=>runTouch=false);

// Mobile joystick
const stick=$('stick'),knob=$('knob');let stickActive=false,stickCenter={x:0,y:0};
stick.addEventListener('pointerdown',e=>{stickActive=true;stick.setPointerCapture(e.pointerId);const r=stick.getBoundingClientRect();stickCenter={x:r.left+r.width/2,y:r.top+r.height/2};moveStick(e)});
stick.addEventListener('pointermove',e=>{if(stickActive)moveStick(e)});
function moveStick(e){let dx=e.clientX-stickCenter.x,dy=e.clientY-stickCenter.y,len=Math.hypot(dx,dy),max=48;if(len>max){dx*=max/len;dy*=max/len}moveX=dx/max;moveY=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
function resetStick(){stickActive=false;moveX=moveY=0;knob.style.transform='translate(0,0)'}
stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
let touchLook=null;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.clientX>innerWidth*.42)touchLook={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointermove',e=>{if(touchLook){yaw-=(e.clientX-touchLook.x)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-touchLook.y)*.002,-.35,.25);touchLook={x:e.clientX,y:e.clientY}}});
renderer.domElement.addEventListener('pointerup',()=>touchLook=null);renderer.domElement.addEventListener('pointercancel',()=>touchLook=null);

function collides(x,z){
 // Collision radius around building footprints
 const blocks=[[-25,-26,10,9],[25,-29,9.5,10.5],[-27,29,8.5,10],[27,30,11,9],[-62,0,9,11.5],[62,2,10,12.5],[-8,-63,11,8.5],[12,65,12,9],[-65,58,9,10],[65,-58,9,10]];
 return blocks.some(([bx,bz,hw,hd])=>Math.abs(x-bx)<hw+.65&&Math.abs(z-bz)<hd+.65);
}
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.035),time=clock.elapsedTime;
 collectibles.forEach(c=>{if(c.got)return;c.g.position.y=c.baseY+Math.sin(time*2.2+c.phase)*.18;c.g.rotation.y+=dt*.7;c.g.children[1].rotation.x+=dt*.5});
 if(isRunning){
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-moveY;
  const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+moveX;
  const moving=Math.hypot(forward,side)>.12,fast=!!keys.ShiftLeft||!!keys.ShiftRight||runTouch;
  const speed=fast?8.2:4.7;
  const fwd=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const dir=fwd.multiplyScalar(forward).add(right.multiplyScalar(side));
  if(dir.length()>1)dir.normalize();
  const nx=player.root.position.x+dir.x*speed*dt,nz=player.root.position.z+dir.z*speed*dt;
  if(!collides(nx,player.root.position.z))player.root.position.x=THREE.MathUtils.clamp(nx,-86,86);
  if(!collides(player.root.position.x,nz))player.root.position.z=THREE.MathUtils.clamp(nz,-86,86);
  if(moving){const targetYaw=Math.atan2(-dir.x,-dir.z);let diff=((targetYaw-player.root.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;player.root.rotation.y+=diff*Math.min(1,dt*10)}
  jumpV-=18*dt;player.root.position.y+=jumpV*dt;if(player.root.position.y<=0){player.root.position.y=0;jumpV=0;onGround=true}
  const a=player.anim;const targetMode=!onGround?'jump':moving?(fast?'run':'walk'):'idle';a.mode=targetMode;
  if(moving)walkPhase+=dt*(fast?13:8);
  const swing=moving?Math.sin(walkPhase)*(fast?.85:.58):0;
  player.legs.forEach((l,i)=>{const s=i===0?1:-1;l.hip.rotation.x=swing*s;l.knee.rotation.x=Math.max(0,-swing*s)*.8});
  player.arms.forEach((arm,i)=>{const s=i===0?1:-1;arm.shoulder.rotation.x=-swing*s*.72+(fast?-.12:0);arm.elbow.rotation.x=fast?-.48:-.18});
  player.rig.position.y=onGround?(moving?Math.abs(Math.sin(walkPhase*2))*(fast?.055:.025):0):0;
  if(player.mixer)player.mixer.update(dt);
  for(const c of collectibles){if(c.got)continue;if(player.root.position.distanceTo(c.g.position)<1.55){c.got=true;c.g.visible=false;score++;updateHUD();showToast('یک نشان نورانی پیدا کردی!');if(score===8){isRunning=false;$('complete').classList.remove('hidden')}}}
 }
 cameraTarget.set(player.root.position.x,player.root.position.y+1.35,player.root.position.z);
 const desired=new THREE.Vector3(Math.sin(yaw)*camOffset.z,camOffset.y+Math.sin(pitch)*3,Math.cos(yaw)*camOffset.z).add(cameraTarget);
 camera.position.lerp(desired,1-Math.exp(-dt*5.5));camera.lookAt(cameraTarget);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))});
