import * as THREE from 'three';

const $ = id => document.getElementById(id);
const ui = {
  start:$('startScreen'), guide:$('instructions'), pause:$('pauseScreen'), win:$('winScreen'),
  hud:$('hud'), level:$('levelLabel'), moves:$('movesLabel'), mission:$('missionText'),
  crystals:$('crystalCount'), angleA:$('angleA'), angleB:$('angleB'), signal:$('signalFill'),
  signalText:$('signalText'), toast:$('toast'), hint:$('bottomHint')
};
const LEVELS = [
  {name:'The Sunken Quarterdeck',speed:5.4,crystals:3,min:82,obstacles:2},
  {name:'The Coral Engine Room',speed:5.7,crystals:3,min:84,obstacles:3},
  {name:'The Broken Compass Deck',speed:5.9,crystals:3,min:86,obstacles:3},
  {name:'The Abyssal Cargo Hold',speed:6.1,crystals:3,min:88,obstacles:4},
  {name:'The Siren Observatory',speed:6.3,crystals:3,min:90,obstacles:4},
  {name:'The Pressure Vault',speed:6.5,crystals:3,min:92,obstacles:5},
  {name:'The Polariscope Heart',speed:6.8,crystals:3,min:95,obstacles:6}
];
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x052b34);\n// Use the captain-supplied shipwreck artwork as the distant underwater environment.\nnew THREE.TextureLoader().load('./assets/shipwreck.webp', texture => { texture.colorSpace = THREE.SRGBColorSpace; const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(70,70), new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.42,depthWrite:false})); backdrop.position.set(0,14,-34); backdrop.renderOrder = -1; scene.add(backdrop); });
scene.fog = new THREE.FogExp2(0x06333b,.022);
const camera = new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,180);
camera.position.set(0,10,15);
const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
$('game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9beee7,0x071923,2.0));
const keyLight=new THREE.DirectionalLight(0xffe5ad,3.1);keyLight.position.set(-5,12,7);keyLight.castShadow=true;scene.add(keyLight);
const beam=new THREE.PointLight(0x55e6d3,28,32);beam.position.set(0,5,-7);scene.add(beam);
const blueLight=new THREE.PointLight(0x2785b0,18,25);blueLight.position.set(8,3,4);scene.add(blueLight);
const world=new THREE.Group();scene.add(world);
const mat=(color,roughness=.7,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const wood=mat(0x493c2a),wood2=mat(0x776044),gold=mat(0xc5a15d,.36,.55),stone=mat(0x25464a),teal=mat(0x42d6c5,.28,.4),dark=mat(0x102a30);
const floor=new THREE.Mesh(new THREE.BoxGeometry(24,.7,24),mat(0x163c3e));floor.position.y=-.55;floor.receiveShadow=true;world.add(floor);
const grid=new THREE.GridHelper(24,24,0x5ccbbb,0x285e5c);grid.position.y=-.18;world.add(grid);
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,r1,r2,h,material,x,y,z,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function buildWreck(){
  // Broken galleon silhouette surrounding the playable deck.
  for(let i=0;i<7;i++){const x=-9+i*3;box(world,2.7,.45,7,wood,x,.2,-9);box(world,2.7,.45,7,wood,x,.2,9)}
  box(world,18,.65,1.2,wood2,0,.15,-11);box(world,18,.65,1.2,wood2,0,.15,11);
  for(let i=0;i<5;i++){const z=-8+i*4;cylinder(world,.12,.16,8,wood2,-10,.5,z,8);cylinder(world,.12,.16,8,wood2,10,.5,z,8)}
  // Mast, cross spars, tattered sail shapes.
  cylinder(world,.23,.3,10,wood2,-5,4,-8,10);
  box(world,5,.18,.22,wood2,-5,6,-8);box(world,3.8,.14,.18,wood2,-5,2.8,-8);
  const sail=new THREE.Mesh(new THREE.PlaneGeometry(3.3,3.4),new THREE.MeshStandardMaterial({color:0x8d9070,side:THREE.DoubleSide,transparent:true,opacity:.56,roughness:1}));sail.position.set(-5,4.5,-8);sail.rotation.y=.16;world.add(sail);
  for(let i=0;i<22;i++){const a=i*2.399;const r=8.5+(i%4)*.42;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+(i%3)*.18,0),stone);rock.position.set(Math.cos(a)*r,.1,Math.sin(a)*r);rock.scale.y=.7;rock.castShadow=true;world.add(rock)}
  for(let i=0;i<14;i++){const strand=cylinder(world,.025,.025,2.8,dark,-8+i*1.2,7,-10+(i%3)*1.3,5);strand.rotation.z=(i%2?-.2:.2)}
}
buildWreck();
const player=new THREE.Group();world.add(player);
const body=new THREE.Mesh(new THREE.SphereGeometry(.48,24,18),mat(0xd9b88b,.45));body.position.y=.48;body.castShadow=true;player.add(body);
const visor=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12,0,Math.PI*2,0,Math.PI/2),mat(0x5bd9d4,.2,.5));visor.position.set(0,.58,-.13);visor.scale.set(1,.55,.7);player.add(visor);
const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.045,8,28),teal);ring.rotation.x=Math.PI/2;ring.position.y=.15;player.add(ring);
let crystals=[],mines=[],portal=null,level=0,collected=0,moves=0,actions=0,angleA=0,angleB=90,gravityTurn=0,running=false,paused=false,won=false;
let velocity=new THREE.Vector3(),lastTime=0,toastTimer=0;
const held={};
function makeCrystal(x,z,i){const g=new THREE.Group();const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.52,0),new THREE.MeshStandardMaterial({color:0x72f7df,emissive:0x1a8c7d,emissiveIntensity:1.8,metalness:.35,roughness:.2}));gem.position.y=.75;gem.castShadow=true;g.add(gem);const halo=new THREE.Mesh(new THREE.TorusGeometry(.68,.035,8,32),teal);halo.rotation.x=Math.PI/2;halo.position.y=.25;g.add(halo);const light=new THREE.PointLight(0x45f4d8,3,5);light.position.y=1;g.add(light);g.position.set(x,0,z);g.userData={baseY:0,phase:i*1.8};world.add(g);crystals.push(g)}
function makeMine(x,z,i){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.58,1),mat(0x9c5847,.32,.5));core.castShadow=true;g.add(core);for(let k=0;k<3;k++){const tor=new THREE.Mesh(new THREE.TorusGeometry(.76,.035,6,22),mat(0xe6a85d,.35,.7));tor.rotation.set(k*.8,k*.6,k*.4);g.add(tor)}const light=new THREE.PointLight(0xff7a4f,1.5,4);g.add(light);g.position.set(x,.85,z);g.userData={phase:i*1.2,originX:x,originZ:z};world.add(g);mines.push(g)}
function buildLevel(n){
  for(const o of [...crystals,...mines])world.remove(o);crystals=[];mines=[];if(portal)world.remove(portal);
  const L=LEVELS[n];collected=0;moves=0;actions=0;angleA=0;angleB=90;gravityTurn=0;velocity.set(0,0,0);player.position.set(0,0,8);player.rotation.set(0,0,0);
  const spots=[[-7,-5],[6,-4],[-2,1],[7,5],[-7,6],[1,-8],[0,0]];
  for(let i=0;i<L.crystals;i++){const s=spots[(i+n)%spots.length];makeCrystal(s[0],s[1],i)}
  for(let i=0;i<L.obstacles;i++){const x=((i*7+n*3)%13)-6,z=((i*5+n*4)%13)-6;if(Math.abs(x)>2||Math.abs(z)>2)makeMine(x,z,i)}
  portal=new THREE.Group();const frame=new THREE.Mesh(new THREE.TorusGeometry(1.35,.16,12,48),gold);frame.position.y=1.5;portal.add(frame);const inner=new THREE.Mesh(new THREE.CircleGeometry(1.15,40),new THREE.MeshBasicMaterial({color:0x54e8d1,transparent:true,opacity:.25,side:THREE.DoubleSide}));inner.position.y=1.5;portal.add(inner);const pl=new THREE.PointLight(0x56ffe1,7,12);pl.position.y=1.5;portal.add(pl);portal.position.set(0,0,-9.5);world.add(portal);
  ui.level.textContent='DECK 0'+(n+1)+' / 07';ui.mission.textContent=L.name;ui.crystals.textContent='0 / 3';ui.moves.textContent='MOVES 00';ui.angleA.textContent='0°';ui.angleB.textContent='90°';updateAlignment();ui.hint.textContent='COLLECT ALL 3 CRYSTALS · ALIGN THE POLARISCOPE · FIND THE PORTAL';
  showToast('Deck '+(n+1)+': '+L.name);
}
function alignment(){const diff=Math.abs(((angleA-angleB+180)%360+360)%360-180);return Math.max(0,100-Math.min(diff,180)/180*100)}
function updateAlignment(){const p=alignment();ui.signal.style.width=p+'%';ui.signalText.textContent='LIGHT ALIGNMENT: '+Math.round(p)+'%';ui.angleA.textContent=angleA+'°';ui.angleB.textContent=angleB+'°'}
function countAction(){actions++;moves++;ui.moves.textContent='MOVES '+String(moves).padStart(2,'0');if(actions%5===0){gravityTurn=(gravityTurn+1)%4;world.rotation.y=gravityTurn*Math.PI/2;showToast('GRAVITY SHIFT · '+(gravityTurn*90)+'°');}}
function rotateFilter(which){if(!running||paused||won)return;if(which==='A')angleA=(angleA+15)%360;else angleB=(angleB+15)%360;countAction();updateAlignment();if(alignment()>=LEVELS[level].min)showToast('POLARISCOPE ALIGNED');}
function showToast(message){ui.toast.textContent=message;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),1500)}
function collect(g){world.remove(g);crystals=crystals.filter(c=>c!==g);collected++;ui.crystals.textContent=collected+' / 3';showToast('LIGHT CRYSTAL RECOVERED');}
function hitMine(){velocity.multiplyScalar(-.25);player.position.add(new THREE.Vector3((Math.random()-.5)*1.4,0,(Math.random()-.5)*1.4));showToast('BALLAST IMPACT · KEEP CLEAR');}
function checkWin(){if(collected===3&&alignment()>=LEVELS[level].min&&player.position.distanceTo(portal.position)<1.8){running=false;won=true;$('winTitle').textContent=level===6?'THE POLARISCOPE RESTORED':'DECK '+(level+1)+' CLEARED';$('winText').textContent=level===6?'You restored the galleon beacon. The seven-deck voyage is complete.':'The light path is stable. Prepare for the next deck.';$('nextBtn').textContent=level===6?'PLAY AGAIN ↻':'NEXT DECK →';ui.win.classList.remove('hidden')}}
function moveVector(){const v=new THREE.Vector3();if(held.KeyW||held.ArrowUp)v.z-=1;if(held.KeyS||held.ArrowDown)v.z+=1;if(held.KeyA||held.ArrowLeft)v.x-=1;if(held.KeyD||held.ArrowRight)v.x+=1;if(v.lengthSq())v.normalize();return v}
function jump(){if(running&&!paused&&Math.abs(player.position.y)<.05)velocity.y=7.5}
function rotateByMobile(){rotateFilter('A')}
function start(){ui.start.classList.add('hidden');ui.guide.classList.add('hidden');ui.hud.classList.remove('hidden');running=true;paused=false;buildLevel(level);renderer.domElement.focus()}
$('startBtn').addEventListener('click',start);$('guideStart').addEventListener('click',start);
$('instructionsBtn').addEventListener('click',()=>ui.guide.classList.remove('hidden'));$('closeInstructions').addEventListener('click',()=>ui.guide.classList.add('hidden'));
$('rotateA').addEventListener('click',()=>rotateFilter('A'));$('rotateB').addEventListener('click',()=>rotateFilter('B'));
$('pauseBtn').addEventListener('click',()=>{if(!running)return;paused=true;ui.pause.classList.remove('hidden')});
$('resumeBtn').addEventListener('click',()=>{paused=false;ui.pause.classList.add('hidden')});
$('restartBtn').addEventListener('click',()=>{ui.pause.classList.add('hidden');paused=false;buildLevel(level);running=true});
$('nextBtn').addEventListener('click',()=>{ui.win.classList.add('hidden');level=(level+1)%7;won=false;running=true;buildLevel(level)});
$('mobileJump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});$('mobileRotate').addEventListener('pointerdown',e=>{e.preventDefault();rotateByMobile()});
document.querySelectorAll('[data-move]').forEach(btn=>{const key={up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD'}[btn.dataset.move];btn.addEventListener('pointerdown',e=>{e.preventDefault();held[key]=true;btn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>held[key]=false))});
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!held[e.code]&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&running&&!paused)countAction();held[e.code]=true;if(e.repeat)return;if(e.code==='Space')jump();if(e.code==='KeyQ')rotateFilter('A');if(e.code==='KeyE')rotateFilter('B');if(e.code==='KeyR'&&running){buildLevel(level)}if(e.code==='Escape'&&running){paused=!paused;ui.pause.classList.toggle('hidden',!paused)}});
window.addEventListener('keyup',e=>held[e.code]=false);window.addEventListener('blur',()=>Object.keys(held).forEach(k=>held[k]=false));
function animate(t=0){requestAnimationFrame(animate);const dt=Math.min((t-lastTime)/1000||0,.04);lastTime=t;const time=t*.001;
  crystals.forEach(g=>{g.rotation.y+=dt*1.1;g.position.y=.12+Math.sin(time*2+g.userData.phase)*.14});
  mines.forEach(g=>{g.rotation.x+=dt*.45;g.rotation.y+=dt*.8;g.position.x=g.userData.originX+Math.sin(time*.9+g.userData.phase)*.7;g.position.z=g.userData.originZ+Math.cos(time*.8+g.userData.phase)*.7});
  if(portal){portal.rotation.y=Math.sin(time*.5)*.12;portal.children[0].rotation.z=Math.sin(time)*.08}
  if(running&&!paused){const v=moveVector();const speed=LEVELS[level].speed;const gravAngle=gravityTurn*Math.PI/2;const rotated=new THREE.Vector3(v.x,0,v.z).applyAxisAngle(new THREE.Vector3(0,1,0),gravAngle);player.position.x+=rotated.x*speed*dt;player.position.z+=rotated.z*speed*dt;player.position.x=THREE.MathUtils.clamp(player.position.x,-10,10);player.position.z=THREE.MathUtils.clamp(player.position.z,-10,10);
    if(v.lengthSq()>.01){player.rotation.y=Math.atan2(rotated.x,rotated.z);if(Math.random()<dt*2.5){}}
    velocity.y-=17*dt;player.position.y+=velocity.y*dt;if(player.position.y<0){player.position.y=0;velocity.y=0}
    for(const g of [...crystals])if(player.position.distanceTo(g.position)<1.15)collect(g);
    for(const m of mines)if(player.position.distanceTo(m.position)<1.05)hitMine();
    checkWin();
  }
  const target=new THREE.Vector3(player.position.x*.45,5.5+player.position.y,player.position.z+12.5);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,1,player.position.z-1);
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
