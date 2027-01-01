import * as T from './three.js'
import {Reflector} from './Reflector.js'
export const scene=new T.Scene(), walls=[], lamps=[], people=[], cars=[]
scene.background=new T.Color(0x86aacc)
scene.fog=new T.FogExp2(0x304965,.019)
scene.add(new T.HemisphereLight(0xd1e6ff,0x705865,1.05))
const moon=new T.DirectionalLight(0xadcfff,1.15)
moon.position.set(-6,14,5);scene.add(moon)
let seed=856
export const rand=()=> (seed=seed*16807%2147483647)/2147483647
const pick=a=>a[Math.floor(rand()*a.length)]
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry(), ball=new T.SphereGeometry(1,8,5), materials=new Map(), batches=new Map()
export function mat(c){
 if(c.isMaterial)return c
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.65}))
 return materials.get(c)
}
export function shape(g,c,x,y,z,w,h,d,ry=0,rx=0,parent){
 const m=mat(c), obj=parent?new T.Mesh(g,m):new T.Object3D()
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,0,'YXZ')
 if(parent)parent.add(obj)
 else {obj.updateMatrix();const key=g.uuid+m.uuid;if(!batches.has(key))batches.set(key,{g,m,ms:[]});batches.get(key).ms.push(obj.matrix)}
 return obj
}
export const box=(...a)=>shape(cube,...a)
function wall(x,z,w,d,h,c=0x443b3b,y=0){walls.push({x,z,w,d,h:h+y,y});box(c,x,y+h/2,z,w,h,d)}
function light(x,y,z,color,power=18){
 const l=new T.PointLight(color,power,7,1.7);l.position.set(x,y,z);lamps.push(l)
}
const bright=color=>new T.MeshBasicMaterial({color})
const bulb=bright(0xffebbb),tube=bright(0xc4ffff),red=bright(0xfc3520)
const halo=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.22,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
export function glow(x,y,z,color,size,opacity=.35,parent=scene){
 let s=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s
}
function grit(c,w,h,n){
 for(let i=0;i<n;i++){
 c.fillStyle=rand()<.55?'#050c1160':'#ffeccb24';c.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*3)
 }
}
const shutters=new T.MeshStandardMaterial({map:paint(256,256,c=>{
 c.fillStyle='#5d625f';c.fillRect(0,0,256,256)
 for(let y=0;y<256;y+=7){c.fillStyle='#232733';c.fillRect(0,y,256,2);c.fillStyle='#989587';c.fillRect(0,y+2,256,1)}
 grit(c,256,256,3000)
})})
const floors=Array.from({length:7},(_,k)=>new T.MeshBasicMaterial({map:paint(512,1536,(c,w,h)=>{
 const rect=(x,y,a,b,t)=>{c.fillStyle=t;c.fillRect(x,y,a,b)}
 rect(0,0,w,h,['#545057','#4c565c','#645555','#645745','#43545a','#43414a','#74655e'][k])
 for(let i=0;i<650;i++)rect(rand()*w,rand()*h,rand()*9,rand()*200,'#08081418')
 for(let j=0;j<10;j++){
 let y=j*154
 rect(0,y,512,10,'#131723aa');rect(0,y,512,2,'#9b948a')
 for(let i=0;i<4;i++){
 let x=i*124+12
 rect(x-3,y+25,116,90,'#141924');rect(x,y+28,110,84,'#686765')
 for(let a=0;a<3;a++){
 const lit=rand()<.25
 rect(x+3+a*36,y+31,32,78,lit?pick(['#eac18c','#9facb2','#ffdfa6','#537b7c']):pick(['#202837','#243243','#151a21']))
 rect(x+3+a*36,y+31,32,14,'#0005');rect(x+3+a*36,y+49,32,3,'#494544')
 if(lit)for(let l=0;l<10;l++)rect(x+3+a*36+l*3,y+53,rand()*3,56,'#421c1944')
 }
 rect(x-5,y+110,120,8,'#161825')
 if(rand()<.65){
 rect(x+11,y+121,52,32,'#222433');rect(x+9,y+116,52,31,'#888883')
 for(let t=0;t<8;t++)rect(x+15,y+119+t*3,40,2,'#343638')
 }
 }
 }
 grit(c,w,h,53000)
})}))
function board(label,en,bg,fg,x,y,z,w,h,angle,vertical=false){
 let map=paint(vertical?192:768,vertical?768:160,(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 if(vertical){c.font='bold 142px serif';[...label].forEach((t,i)=>c.fillText(t,W/2,(i+.5)*H/label.length,164))}
 else {c.font='bold 87px serif';c.fillText([...label].join(' '),W/2,61,710);c.font='bold 26px sans-serif';c.fillText(en,W/2,129,690)}
 grit(c,W,H,3000)
 })
 shape(plane,new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z,w,h,1,angle)
}
const shops=[['永安茶餐廳','WING ON CAFE'],['金龍麻雀館','GOLDEN DRAGON'],['福記海鮮','FOOK KEE SEAFOOD'],['新興藥房','SUN HING PHARMACY'],['昌盛電器','CHEONG SHING ELECTRIC'],['美都冰室','MIDO CAFE'],['大利押','TAI LEE PAWN'],['明記麵家','MING KEE NOODLES'],['百利賓館','PAK LAI GUEST HOUSE'],['興隆找換','CURRENCY EXCHANGE'],['新華餅家','SUN WAH BAKERY'],['大發果欄','TAI FAT FRUIT'],['榮華金行','WING WAH GOLD'],['平安旅館','PING ON HOTEL']]
const palette=[['#ad221a','#ffe89a'],['#045047','#d9ffce'],['#ffcb66','#8c1710'],['#eee5c7','#a52216'],['#182532','#82fff2']]
function building(s,i){
 let z=i*8,x=s*11.5,a=-s*Math.PI/2,h=25+rand()*13
 let n=(i+7+(s>0?5:0))%14
 if(s<0&&i===4)n=7
 if(s>0&&i===-4)n=1
 let shop=shops[n], [bg,fg]=palette[(n+2)%5]
 wall(x,z,8,7.96,h,0x373636,4)
 for(let d of [-1,1])shape(plane,pick(floors),x,4+h/2,z+d*4,8,h,1,d===1?0:Math.PI)
 shape(plane,pick(floors),7.47*s,4+h/2,z,8,h,1,a)
 for(let r=0;r<3;r++)box(0x373338,s*7.46,4+h/2,z-3.8+r*.12,.11,h,.09)
 for(let j=0;j<7;j++){
 if(s>0&&Math.abs(i)<=1&&j<3)continue;let u=z+pick([-2.9,1.2,2.6]),v=5+j*3
 box(0x8b8b80,s*7.35,v,u,.53,.51,.83)
 for(let l=0;l<5;l++)box(0x313740,s*7.07,v-.17+l*.08,u,.04,.04,.72)
 box(0x373030,s*7.35,v-.32,u,.68,.07,.96)
 }
 if(i%3===0&&i!==-4){
 wall(s*7.63,z+2,.21,3.6,2.78,shutters)
}
for(let k of [-1,1]){
 let u=z+3.56*k
 box(0x7f7663,s*7.33,1.35,u,.31,2.7,.23)
 box(0xfeecb8,s*7.14,1.58,u,.04,1.08,.22)
 if(i%2===0){
 shape(ball,red,s*6.43,2.29,u,.215,.326,.215)
 box(0x32241b,s*6.43,2.61,u,.16,.11,.16)
 box(bulb,s*6.43,1.972,u,.18,.06,.18)
 glow(s*6.35,2.29,u,0xff350d,2,.55)
 }
}
wall(s*15.3,z,.35,8,4)
 for(let k of [-1,1])wall(x,z+3.88*k,8,.23,4,0x615449)
 box(0x573028,x,3.75,z,8,.5,7.9)
 box(0x70483a,x,.02,z,8,.04,7.9)
 board(...shop,bg,fg,7.19*s,3.55,z,7.9,1.28,a)
 box(0x19191e,s*7.4,3.54,z,.4,1.4,7.97)
 box(n%2?0x812522:0x17635c,(s>0&&Math.abs(i)<=1?7.36:6.69)*s,2.84,z,(s>0&&Math.abs(i)<=1?.35:1.7),.13,7.6,0)
 box(n%2?bulb:tube,(s>0&&Math.abs(i)<=1?7.25:6.6)*s,2.73,z,.09,.05,6.8)
 for(let t of [-3.4,-1.8,1.8,3.4])box(0x201d1c,s*7.5,1.4,z+t,.1,2.8,.1)
 for(let t of [-2.6,2.6]){
 wall(7.9*s,z+t,1,1.6,1,0x662c1d)
 for(let b=0;b<5;b++){
 box(0x482c20,s*13,.5+b*.5,z+t,.85,.07,2)
 for(let m=0;m<10;m++)box(pick([0xb84b29,0xf9bd5a,0x8ea988,0xefe2ce]),s*12.6,.68+b*.5,z+t-.9+m*.19,.2,.25+rand()*.13,.15)
 }
 }
 for(let t of [-2,2]){
 box(bulb,s*10,3.42,z+t,2,.04,.13)
 wall(10.4*s,z+t,1.1,1.4,.79,0x724831)
 box(0xe2bc85,s*10.4,.81,z+t,1.28,.06,1.55)
 for(let b of [-1,1])box(0x89311a,s*10.4,.27,z+t+b, .46,.54,.46)
 }
 light(s*9,2.5,z,n%2?0xffa851:0x86ffe9,38)
 glow(s*6.45,2.6,z,n%2?0xffae60:0x8dfff4,5,.23)
 if((i%2===0||s<0)&&!(s>0&&Math.abs(i)<=1)){
 let y=5.25+rand()*2.8
 box(0x301c21,s*5.82,y,z-2,1.53,4.9,.28)
 for(let dy of [-1.95,1.95])box(0x1b2021,s*6.5,y+dy,z-2,2,.1,.1)
 for(let b of [-1,1])board(shop[0].slice(-4),'',bg,fg,s*5.82,y,z-2+b*.15,1.46,4.8,b>0?0:Math.PI,true)
 glow(s*5.82,y,z-1.8,bg,6,.27)
 }
}
function stall(s,z){
 let x=5*s
 wall(x,z,1.4,3,.91,0x77382a)
 for(let b of [-1,1])for(let j of [-1,1])box(0x49423d,x+b*.66,1.18,z+j*1.42,.04,2.36,.04)
 for(let t=0;t<12;t++)box(t%2?0xb12a24:0xcfb68c,x,2.36,z-1.49+t*.27,2.4,.12,.27)
 box(bulb,x,2.2,z,.08,.08,2.65)
 for(let k=0;k<3;k++){
 box(0xad7341,x,.99,z-1+k,1.3,.16,.94)
 let col=mat([0xff8f11,0x789344,0xbd2c14][k])
 for(let j=0;j<45;j++)shape(ball,col,x+rand()*1.1-.55,1.1+rand()*.12,z-1.38+k+rand()*.77,.105,.11,.1)
 }
 for(let k of [-1,1]){
 board(k>0?'新鮮水果':'時令生果','FRUIT MARKET','#812226','#ffeeac',x,.635,z+k*1.512,1.33,.5,k>0?0:Math.PI)
 box(0x473523,x+s*.7,.22,z+k,.12,.46,.72)
}
for(let j=0;j<6;j++)box(0x9a623b,x,.15+j*.125,z,1.425,.073,3.02)
glow(x,2,z,0xff9d52,3);light(x-s,1.94,z,0xffa042,14)
}
export function build(){
 for(let s of [-1,1]){
 for(let i=-7;i<=7;i++)if(Math.abs(i)!==2)building(s,i)
 for(let i=-7;i<=7;i++){
 box(0xffc768,s*3.32,.023,i*8,.085,.01,8)
 box(0xffc768,s*3.53,.023,i*8,.085,.01,8)
 box(0x87827a,s*3.8,.04,i*8,.25,.08,7.97)
 box(0xa39374,0,.023,i*8,.09,.01,3.7)
 }
 for(let z of [-12,-5,3,10,18,25])if(s<0||z>16||z<-10)stall(s,z)
 for(let i=-6;i<=6;i++){
 let h=30+rand()*36;box(0x263342,s*23,h/2,i*10,9,h,10)
 shape(plane,pick(floors),s*18.4,h/2,i*10,10,h,1,-s*Math.PI/2)
 }
 }
 for(let s of [-1,1])for(let i=-3;i<=3;i++)shape(plane,pick(floors),i*8,16,62*s,8,36,1,s<0?0:Math.PI)
 for(let z of [-16,16]){
 for(let s of [-1,1]){
 wall(s*18,z,.35,8,6,0x514f54)
 board('廟街','TEMPLE STREET','#174342','#ffffff',s*7,2.48,z+3.95,1.9,.5,Math.PI)
 box(0x252c32,7*s,1.26,z+3.84,.07,2.52,.07)
 }
 
 for(let i=-5;i<=5;i++)box(0xffd252,i*.61,.024,z,.35,.01,3.1)
 for(let i=-9;i<=9;i++){
 let x=i*.76,y=4.7+x*x*.032
 if(!(x>4&&z>0))box(0x16151a,x,y,z,.8,.035,.05)
 if(i%2===0&&!(x>4&&z>0)){shape(ball,red,x,y-.33,z,.225,.29,.225);box(bulb,x,y-.61,z,.17,.05,.17);glow(x,y-.33,z,0xff5020,1.55)}
 }
 }
 // Low annex with stair approaches over the eastern market
 wall(5.85,3,2.92,9,.26,0x494947,5.8)
 for(let d of [-1,1])for(let i=0;i<24;i++){
 let y=(i+1)*6.06/24
 wall(5.85,3+d*(4.65+(23-i)*.3),2.92,.301,y,0x695e52)
 box(0xdbba75,5.85,y+.005,3+d*(4.78+(23-i)*.3),2.9,.01,.04)
 }
 for(let d of [-1,1]){
 for(let i=0;i<6;i++)box(0x252d34,4.41,6.53,3-4.5+i*1.8,.06,.97,.06)
 box(0x343c42,4.41,6.96,3,.06,.07,9.1)
 }
 for(let z of [-35,-23,23,35]){
 for(let i=-16;i<=16;i++){
 let x=i*.45,y=5.62+x*x*.041
 box(0x1b2126,x,y,z,.49,.037,.037)
 if(i%3===0){
 box(0x171a18,x,y-.115,z,.047,.24,.047)
 shape(ball,bulb,x,y-.26,z,.065,.086,.065);glow(x,y-.27,z,0xffc267,1.24,.83)
 }
 }
}
for(let s of [-1,1]){
 for(let i=-2;i<=2;i++)shape(plane,pick(floors),i*9,28+(i%2)*5,s*74,9,54,1,s>0?Math.PI:0)
}
for(let {g,m,ms} of batches.values()){
 let b=new T.InstancedMesh(g,m,ms.length);ms.forEach((a,i)=>b.setMatrixAt(i,a));scene.add(b)
 }
 const asphalt=paint(512,512,(c,w,h)=>{
 c.fillStyle='#666';c.fillRect(0,0,w,h);grit(c,w,h,115000)
 for(let i=0;i<900;i++){c.fillStyle='#1112';c.fillRect(rand()*512,rand()*512,rand()*32,1)}
 });asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping
 let road=new Reflector(new T.PlaneGeometry(60,140),{textureWidth:640,textureHeight:384,clipBias:.001})
 road.material.uniforms.grain={value:asphalt}
 road.material.vertexShader='varying vec2 street;\n'+road.material.vertexShader.replace('vUv =','street = position.xy; vUv =')
 road.material.fragmentShader='varying vec2 street;uniform sampler2D grain;\n'+road.material.fragmentShader.replace(/vec4 base =[^;]+;[^;]+;/,
 `float n=texture2D(grain,street*.24).r;
 vec2 uv=vUv.xy/vUv.w;
 vec2 offset=vec2((n-.13)*.025,(texture2D(grain,street*.09).r-.13)*.19);
 vec3 r=texture2D(tDiffuse,uv+offset).rgb*.5+texture2D(tDiffuse,uv-offset*.7).rgb*.3+texture2D(tDiffuse,uv+offset*.3).rgb*.2;
 float side=step(3.8,abs(street.x));
 vec2 tile=fract(street*vec2(1.4,2.8));
 float seam=side*step(min(tile.x,tile.y),.034);
 gl_FragColor=vec4((vec3(.017,.023,.033)+n*.12+r*(.48-side*.24))*(1.-seam*.65),1.);`)
 road.rotation.x=-Math.PI/2;scene.add(road);scene.userData.reflection=road
 const pool=Array.from({length:6},()=>new T.PointLight())
 scene.add(...pool)
 return pos=>{lamps.sort((a,b)=>a.position.distanceToSquared(pos)-b.position.distanceToSquared(pos));pool.forEach((l,i)=>l.copy(lamps[i]))}
}