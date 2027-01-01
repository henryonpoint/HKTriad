import * as T from './three.js'
import {scene,build,rand,walls,box,glow} from './city.js'
import {actor,taxi} from './actors.js'
import {V,move,inside,clearance,visible} from './motion.js'
import {soundOn,mix,fx} from './audio.js'
const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'})
const camera=new T.PerspectiveCamera(58,1,.055,155)
function resize(){
 renderer.setPixelRatio(+$('quality').value);renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
onresize=resize;$('quality').onchange=resize;resize()
const illuminate=build()
const hero=actor(-2.85,32),p=hero.p,friend=actor(-3,28,0xbb6737),boss=actor(10,-32,0x193933)
boss.root.rotation.y=Math.PI/2;friend.root.rotation.y=Math.PI
const packageBox=box(new T.MeshBasicMaterial({color:0xff2112}),-2,.65,13,.38,.23,.035,0,0,scene)
glow(0,0,0,0xff3811,2,.8,packageBox)
const mist=new T.BufferGeometry(),drops=new Float32Array(1500)
for(let i=0;i<drops.length;i+=3){drops[i]=rand()*18-9;drops[i+1]=rand()*13;drops[i+2]=rand()*100-50}
mist.setAttribute('position',new T.BufferAttribute(drops,3))
const rain=new T.Points(mist,new T.PointsMaterial({size:.025,color:0xbce3ff,transparent:true,opacity:.47,depthWrite:false}))
scene.add(rain)
const cabs=[taxi(-1.68,-4,0),taxi(1.68,-35,Math.PI)]
const crowd=Array.from({length:21},(_,i)=>{
 let s=i%2?1:-1
 let a=actor(s*(i%3?3.85:2.85),((i*23)%91)-46,[0x853a36,0x576460,0x39445a,0x9b846a,0x463140,0xcebc96,0x13555a][i%7])
 if(a.p.z>26&&a.p.z<37)a.p.z-=12;a.root.scale.setScalar(.91+rand()*.14);a.body.scale.x=.86+rand()*.29
 if(i%4===1){
 const cap=new T.Mesh(new T.SphereGeometry(.112,12,8),new T.MeshStandardMaterial({color:0x211923}))
 cap.position.set(0,.09,.078);cap.scale.y=1.54;a.head.add(cap)
 }
 if(i%5===2){
 let umbrella=new T.Mesh(new T.ConeGeometry(.65,.23,12),new T.MeshStandardMaterial({color:i%2?0xb43022:0x20555b,side:T.DoubleSide}));umbrella.position.set(.035,2.08,0);a.root.add(umbrella)
 box(0x505050,.22,1.52,0,.017,1,.017,0,0,a.root)
 }
 a.speed=(rand()+.48)*(rand()<.5?-1:1);return a
})
const patrol=actor(2,-48,0x123867);patrol.root.visible=false
let warning=0
const enemies=[],key={},saveKey='hk-triad.1'
let paused=true,started=false,dead=false,stage=0,health=100,rounds=12,reserve=48,action=0,punch=0,flash=0,loading=0,panic=0,damage=0,heat=0,jump=0,ground=true,step=0,shoulder=1,zoom=0,yaw=0,pitch=.045,aim=false,subTime=0,time=0,elapsed=0,stats=false,fps=0,frame=0,ride=null
let velocity=V(),carSpeed=0,gunLight=new T.PointLight(0xffad49,0,5)
scene.add(gunLight)
const labels=['Meet Kit outside Ming Kee','Cross the night market','Defend yourself  ·  F strike / G guard','Recover the red envelope','Get past the rival crew','Reach Golden Dragon  ·  street or rooftop','Speak to Madam Lau','Runner  ·  Meet Kit for Last Orders','Last Orders  ·  Take the car to the south crossing','Free roam  ·  Associate']
function say(msg,seconds=5){$('sub').textContent=msg;subTime=seconds}
function goal(){
 switch(stage){
 case 0:case 7:return friend.p
 case 1:return V(-2,0,18)
 case 2:case 4:return enemies.filter(a=>a.hp>0).sort((a,b)=>a.p.distanceTo(p)-b.p.distanceTo(p))[0]?.p
 case 3:return packageBox.position
 case 5:case 6:return boss.p
 case 8:return ride?V(0,0,-16):parked.position
 }
}
const parked=taxi(-1.8,39,0)
function spawn(x,z,armed){
 let a=actor(x,z,0x922321);a.hp=armed?66:90;a.timer=1.6;a.armed=armed;a.hit=0;enemies.push(a)
}
function setStage(n){
 stage=n;packageBox.visible=n===3
 if(n===2)spawn(-1.9,15,false)
 if(n===4){spawn(-1.8,5,true);spawn(1.8,1,true)}
 if([0,1,3,5,7,8,9].includes(n))try{localStorage.setItem(saveKey,String(n))}catch{}
}
function saved(){try{return Number(localStorage.getItem(saveKey))||0}catch{return 0}}
function showMenu(){
 paused=true;aim=false;document.exitPointerLock?.()
 for(let k in key)key[k]=false
 $('menu').hidden=false;$('hud').hidden=true;$('resume').hidden=dead||(!started&&!saved());$('retry').hidden=!started
 $('start').classList.toggle('active',$('resume').hidden);$('resume').classList.toggle('active',!$('resume').hidden)
 $('foot').textContent=dead?'DOWNED　 /　 RESTART CHECKPOINT':started?'PAUSED　 /　 ESC TO RETURN':'PRESS ENTER TO PLAY'
}
function play(checkpoint){
 if(checkpoint!==undefined){
 enemies.splice(0).forEach(a=>scene.remove(a.root))
 patrol.root.visible=false;p.set(-2.85,0,checkpoint===3?16:checkpoint===5?0:checkpoint===7?26:checkpoint>=8?35:32)
 parked.position.set(-1.8,0,39);parked.rotation.y=0;ride=null;hero.root.visible=true
 yaw=0;pitch=.045;velocity.setScalar(0);jump=heat=action=loading=damage=panic=carSpeed=0;health=100;rounds=12;reserve=48;dead=false
 setStage(checkpoint);say(checkpoint?'Checkpoint restored':'KIT    “Yan! Over here. I found a way to cover the rent.”')
 }
 soundOn();started=true;paused=false;$('options').hidden=true;$('hud').hidden=false;$('menu').hidden=true
 lock()
}
function lock(){try{$('world').requestPointerLock()?.catch(()=>{})}catch{}}
$('start').onclick=()=>play(0);$('resume').onclick=()=>play(started?undefined:saved());$('retry').onclick=()=>play(saved())
$('settings').onclick=()=>{$('options').hidden=!$('options').hidden};$('back').onclick=()=>$('options').hidden=true
showMenu()
const near=(v,r=2.5)=>v&&p.distanceTo(v)<r
function interact(){
 if(ride){
 const exit=p.clone();exit.x+=Math.cos(yaw)*1.65;exit.z-=Math.sin(yaw)*1.65
 if(walls.some(b=>b.y<1.75&&inside(b,exit.x,exit.z,.28)))return say('Door blocked',1)
 p.copy(exit);ride=null;hero.root.visible=true;carSpeed=0;return
 }
 if(stage===0&&near(friend.p)){setStage(1);say('KIT    “Red envelope. Golden Dragon, past the market. Don’t bend it. It’s a photograph.”',7)}
 else if(stage===3&&near(packageBox.position)){setStage(4);say('KIT    “They’ve got guns! Take mine. I’ll get the shutters down.”')}
 else if(stage===6&&near(boss.p,3)){setStage(7);say('LAU    “Your father stood where you’re standing. Ask Kit why he cropped him out.”   + HK$800  ·  +20 REP  ·  Lau added',9);fx(630,.4,.14,0,false)}
 else if(stage===7&&near(friend.p)){setStage(8);say('KIT    “I can explain. Get the taxi behind the noodle shop. Pick me up at the far crossing.”',7)}
 else if(stage>=7&&near(parked.position,3.3)){ride=parked;yaw=ride.rotation.y;hero.root.visible=false;p.copy(ride.position)}
}
function reload(){if(!loading&&reserve&&rounds<12&&stage>=4){loading=1.35;fx(2100,.23)}}
function hit(a,n){
 a.hp-=n;a.hit=.24;fx(400,.32,.52)
 if(a.hp<=0){a.root.rotation.x=-1.54;a.p.y=.18}
}
function attack(melee=false){
 if(action>0||loading||ride||paused)return
 if(stage<4||melee){
 punch=.32;action=.43;fx(760,.16)
 let a=enemies.find(a=>a.hp>0&&near(a.p,2.18)&&visible(p,a.p))
 if(a){hero.root.rotation.y=Math.atan2(p.x-a.p.x,p.z-a.p.z);hit(a,key.KeyG?45:31)}
 return
 }
 if(!rounds)return reload()
 rounds--;flash=.12;action=.23;panic=5;heat=Math.min(20,heat+1.25)
 fx(1300,.45,1);fx(110,.45,.8,0,false)
 const dir=camera.getWorldDirection(V()),origin=camera.position
 let dist=clearance(origin,dir,58),victim
 for(let a of enemies.filter(a=>a.hp>0)){
 let offset=a.p.clone().add(V(0,1,0)).sub(origin),d=offset.dot(dir)
 if(d<0||d>dist||!visible(p,a.p))continue
 let miss=offset.addScaledVector(dir,-d)
 if(Math.hypot(miss.x,miss.z)<.51+(aim?.004:.011)*d&&Math.abs(miss.y)<.92){dist=d;victim=a}
 }
 if(victim)hit(victim,36)
 gunLight.position.copy(p).add(V(0,1.5,0)).addScaledVector(dir,.8)
 pitch=Math.min(.85,pitch+.026)
}
onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'){if(!paused)showMenu();else if(started&&!dead)play();return}
 if(paused){if(e.code==='Enter'&&e.target===document.body)play(dead||!started?saved():undefined);return}
 key[e.code]=true
 if(e.code==='KeyE')interact()
 if(e.code==='KeyR')reload()
 if(e.code==='KeyF')attack(true)
 if(e.code==='KeyQ')shoulder*=-1
 if(e.code==='KeyP')stats=!stats
 if(e.code==='Space'&&ground&&!ride){jump=5.6;ground=false}
}
onkeyup=e=>key[e.code]=false
onmousemove=e=>{if(!paused&&(document.pointerLockElement||e.buttons)){
 let factor=.000045*+$('sens').value*(aim?.62:1)
 yaw-=e.movementX*factor;pitch=T.MathUtils.clamp(pitch-e.movementY*factor,-1,.86)
}}
oncontextmenu=e=>e.preventDefault()
$('world').onmousedown=e=>{if(!paused){if(!document.pointerLockElement)lock();if(e.button===2)aim=true;if(e.button===0)attack()}}
onmouseup=e=>{if(e.button===2)aim=false}
document.addEventListener("pointerlockchange",()=>{if(!document.pointerLockElement&&!paused)showMenu()});onblur=()=>{if(!paused)showMenu()}
function drive(dt,w,d){
 carSpeed=T.MathUtils.clamp(carSpeed+w*dt*10,-5,13)*Math.exp(-(w?.3:1.9)*dt)
 yaw-=d*dt*carSpeed*.21
 let next=p.clone().addScaledVector(V(-Math.sin(yaw),0,-Math.cos(yaw)),dt*carSpeed)
 if(Math.abs(next.x)<3&&Math.abs(next.z)<50)p.copy(next);else carSpeed*=-.25
 ride.position.copy(p);ride.rotation.y=yaw
 if(stage===8&&near(V(0,0,-16),4)){setStage(9);say('LAST ORDERS    + HK$400   ·   +15 REP   ·   Associate',6)}
}
function update(dt){
 subTime-=dt;if(subTime<=0)say('',0)
 action-=dt;flash-=dt;punch-=dt;panic-=dt;damage-=dt;heat=Math.max(0,heat-dt)
 if(heat>5&&!patrol.root.visible){
 patrol.p.set(1.2,0,p.z>0?p.z-15:p.z+15);patrol.root.visible=true
 say('POLICE    “Put it down!”   Break line of sight.',3)
}
if(patrol.root.visible){
 let d=p.clone().sub(patrol.p);warning-=dt
 if(heat<=0){patrol.root.visible=false}
 else if(visible(patrol.p,p)&&d.length()<24){
 patrol.root.rotation.y=Math.atan2(-d.x,-d.z)
 if(d.length()<2&&warning<0){warning=1.4;health-=14;damage=.4;fx(680,.35);if(health<=0){dead=true;showMenu();return}}
 d.y=0;d.normalize().multiplyScalar(dt*3.2);patrol.p.y=move(patrol.p,d.x,d.z);patrol.pose(dt,3.2)
 }else heat=Math.max(0,heat-dt*2)
}
if(loading>0&&(loading-=dt)<=0){let k=Math.min(12-rounds,reserve);rounds+=k;reserve-=k;loading=0;fx(1600,.13)}
 const axis=(a,b)=>Number(!!key[a])-Number(!!key[b])
 let w=axis('KeyW','KeyS'),d=axis('KeyD','KeyA'),duck=key.KeyC?1:0
 yaw+=axis('ArrowLeft','ArrowRight')*dt*1.8;pitch=T.MathUtils.clamp(pitch+axis('ArrowUp','ArrowDown')*dt,-1,.86)
 let forward=V(-Math.sin(yaw),0,-Math.cos(yaw)),right=V(-forward.z,0,forward.x)
 if(ride)drive(dt,w,d)
 else{
 let wish=forward.clone().multiplyScalar(w).addScaledVector(right,d).normalize().multiplyScalar(duck?1.8:aim?2.4:key.ShiftLeft?6:3.45)
 velocity.lerp(wish,1-Math.exp(-dt*14))
 let floor=move(p,velocity.x*dt,velocity.z*dt,duck?1.3:1.76)
 jump-=dt*14;p.y+=jump*dt
 ground=p.y<=floor;if(ground){p.y=floor;jump=0}
 let speed=velocity.length()
 if(punch<=0){let target=aim?yaw:speed>.28?Math.atan2(-velocity.x,-velocity.z):hero.root.rotation.y
 let diff=target-hero.root.rotation.y;hero.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*17))}
 hero.pose(dt,speed,stage>=4&&(aim||flash>-.26)&&!loading,duck,Math.max(0,Math.sin(Math.PI*Math.max(0,punch)/.32)),key.KeyG,flash>0)
 step+=dt*speed;if(ground&&step>.95){step=0;fx(460,.18,.23)}
 }
 gunLight.intensity=flash>0?flash*110:0
 if(stage===1&&near(goal(),4)){setStage(2);say('STRANGER    “Give it here. Kit didn’t tell you who’s in it, did he?”')}
 if((stage===2||stage===4)&&!enemies.some(a=>a.hp>0)){setStage(stage+1);say(stage===3?'The envelope fell by the crossing.':'KIT    “Golden Dragon. Look for the yellow sign on your right.”')}
 if(stage===5&&near(boss.p,3))setStage(6)
 for(let a of enemies){
 if(a.hp<=0)continue
 a.hit-=dt;a.timer-=dt
 let dir=p.clone().sub(a.p),dist=dir.length(),seen=visible(a.p,p)
 a.root.rotation.y=Math.atan2(-dir.x,-dir.z)
 let run=dist>(a.armed&&seen?9:1.43)&&a.hit<=0
 if(run){dir.y=0;dir.normalize().multiplyScalar(dt*2.45);a.p.y=move(a.p,dir.x,dir.z)}
 let strike=seen&&dist<(a.armed?23:1.86)&&a.timer<0&&a.hit<=0
 if(strike){
 a.timer=a.armed?2.15:1.44;health-=a.armed?9:key.KeyG?2:12;damage=.36;fx(a.armed?1400:260,.38,.65,dir.x)
 if(health<=0){dead=true;showMenu();return}
 }
 a.pose(dt,run?2.4:0,a.armed,0,!a.armed&&a.timer>1.15?1:0,false,a.armed&&a.timer>2.04)
 }
 for(let a of crowd){
 const panicRun=panic>0&&near(a.p,15)
 const speed=panicRun?Math.sign(a.p.z-p.z||1)*4.9:a.speed
 a.root.visible=Math.abs(a.p.z-p.z)<32;a.root.rotation.y=speed>0?Math.PI:0;a.p.z+=speed*dt
 if(Math.abs(a.p.z)>51)a.p.z=-Math.sign(a.p.z)*50.8
 a.pose(dt,Math.abs(speed))
 }
 for(let c of cabs){
 let sign=c.position.x<0?-1:1
 if(![p,parked.position].some(v=>Math.abs(c.position.x-v.x)<1.38&&(v.z-c.position.z)*sign>0&&(v.z-c.position.z)*sign<5))c.position.z+=sign*dt*6
 if(Math.abs(c.position.z)>57)c.position.z=-sign*56
 }
 zoom=T.MathUtils.damp(zoom,aim&&!ride?1:0,12,dt)
 const pivot=p.clone().add(V(0,ride?2.3:1.53-duck*.35,0)),dir=V(0,0,-1).applyEuler(new T.Euler(pitch,yaw,0,'YXZ'))
 let offset=dir.clone().multiplyScalar(ride?-6:-2.95+zoom*1.6).addScaledVector(right,ride?0:shoulder*(.57-.19*zoom))
 offset.y+=ride?1.12:.18
 let len=offset.length();offset.normalize()
 camera.position.copy(pivot).addScaledVector(offset,Math.max(.12,clearance(pivot,offset,len,.29)-.09))
 camera.position.y=Math.max(camera.position.y,.25)
 camera.rotation.set(pitch-(ride?.19:.07),yaw,0,'YXZ')
 camera.fov=60-zoom*17;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 hero.root.visible=!ride&&camera.position.distanceTo(pivot)>.55
 drawHUD()
}
const map=$('map').getContext('2d')
function drawHUD(){
 const g=goal()
 $('objective').textContent=labels[stage]
 $('ammo').innerText=(stats?fps+' FPS  ·  ':'')+(heat>0?'HEAT '+Math.ceil(heat/5)+'   ':'')+(stage>=7?'HK$ '+(stage===9?'1,200':'800')+'   ':'')+(stage>=4?(loading?'RELOADING':rounds+' / '+reserve):'STREET KID')
 $('hp').style.width=health+'%';$('cross').hidden=stage<4||!!ride
 $('film').style.backgroundColor=damage>0?'rgba(230,28,17,'+damage*.54+')':'transparent'
 $('tip').textContent=ride?'E   EXIT TAXI':near(g,stage===6?3:2.5)&&[0,3,6,7,8].includes(stage)?'E   '+(stage===3?'PICK UP':stage===8?'ENTER TAXI':'TALK'):stage>=7&&near(parked.position,3.3)?'E   ENTER TAXI':stage===0?'WASD   MOVE     /     SHIFT   SPRINT     /     E   TALK':stage===4?'RMB   AIM     /     LMB   FIRE     /     R   RELOAD':''
 let mark=$('marker');mark.hidden=!g
 if(g){
 let v=g.clone().add(V(0,2.25,0)).project(camera)
 mark.style.left=T.MathUtils.clamp(50+v.x*(v.z>1?-50:50),9,91)+'%';mark.style.top=T.MathUtils.clamp(v.z>1?77:50-v.y*50,14,76)+'%'
 mark.innerText=(v.z>1?'↶ ':'◇ ')+Math.round(p.distanceTo(g))+' m'
 }
 map.clearRect(0,0,240,240);map.save();map.translate(120,120);map.rotate(yaw);map.scale(5,5);map.translate(-p.x,-p.z)
 map.fillStyle='#889695';for(let b of walls)if(b.y<1)map.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 map.fillStyle='#ff473b';for(let a of enemies)if(a.hp>0)map.fillRect(a.p.x-1,a.p.z-1,2,2)
 if(g){let q=g.clone().sub(p).clampLength(0,21).add(p);map.fillStyle='#ffcb68';map.fillRect(q.x-1,q.z-1,2,2)}
 map.restore();map.fillStyle='white';map.beginPath();map.moveTo(120,107);map.lineTo(111,129);map.lineTo(129,129);map.fill()
}
let reflectionTick=0
const road=scene.userData.reflection,reflect=road.onBeforeRender
road.onBeforeRender=function(...args){
 if($('quality').value!=='.66'||reflectionTick++%4===0)reflect.apply(this,args)
}
let last=performance.now()
function loop(now){
 let diff=(now-last)/1000,dt=Math.min(.055,diff);last=now;elapsed+=diff;frame++
 if(elapsed>1){fps=Math.round(frame/elapsed);elapsed=frame=0}
 mix($('volume').value,paused,stage===2||stage===4||heat>4)
 if(!paused){let n=Math.ceil(dt/.02)||1;for(let i=0;i<n&&!paused;i++)update(dt/n)}
 else if(!started){
 time+=dt;camera.position.set(-3.36+Math.sin(time*.22)*.45,1.52,35.1);camera.lookAt(-4.5,2.19,23)
 hero.pose(dt);friend.pose(dt)
 }
 for(let i=1;i<drops.length;i+=3)drops[i]=(drops[i]-dt*8+13)%13
 mist.attributes.position.needsUpdate=true
 illuminate(camera.position);renderer.render(scene,camera);requestAnimationFrame(loop)
}
requestAnimationFrame(loop)