import * as T from './three.js'
import {mergeGeometries} from './merge.js'
import {scene,paint,box,glow} from './city.js'
const shade=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000e');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)})
const shadowMat=new T.MeshBasicMaterial({transparent:true,map:shade,depthWrite:false})
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.57})
function joint(parent,x=0,y=0,z=0){
 const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
}
// Cross sections in metres, with offset for the spine, heel and chin.
function tailor(parent,parts){
 const meshes=parts.map(([color,rings,x=0,z=0])=>{
 let pts=[],idx=[],rgb=[],c=new T.Color(color)
 rings.forEach(([y,w,d,dz=0],i)=>{
 for(let j=0;j<16;j++){
 const a=Math.PI*j/8,k=i*16+j,b=i*16+(j+1)%16
 pts.push(x+w*Math.sin(a),y,z+d*Math.cos(a)+dz);rgb.push(c.r,c.g,c.b)
 if(i)idx.push(k-16,b-16,k,k,b-16,b)
 }
 })
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();return g
 })
 parent.add(new T.Mesh(mergeGeometries(meshes),cloth))
}
export function actor(x,z,color=0x202534,pants=0x23202a){
 const root=joint(scene,x,0,z),body=joint(root,0,.92),head=joint(body,0,.61)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.3,.8),shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.055;root.add(shadow)
 let skin=0xbd8161,hair=0x120f14
 tailor(body,[[pants,[[-.1,.12,.08],[0,.18,.125],[.1,.15,.11]]],
 [color,[[0,.15,.12],[.03,.17,.127],[.07,.18,.134],[.09,.193,.15],[.118,.177,.136],[.15,.19,.14],[.27,.185,.124],[.39,.217,.14,-.012],[.49,.232,.127],[.525,.198,.1],[.56,.089,.08],[.565,0,0]]],
 [skin,[[.53,.068,.068],[.69,.064,.06]]],
 [color,[[.49,.155,.106,.025],[.54,.14,.123,.025],[.59,.105,.099,.026],[.583,.074,.077]]]])
 tailor(head,[[skin,[[-.005,.024,.033,-.078],[.017,.063,.068,-.04],[.068,.085,.095,-.018],[.126,.091,.106,-.01],[.19,.084,.089],[.22,0,0]]],
 [hair,[[.058,.079,.054,.054],[.1,.095,.079,.036],[.152,.1,.122,-.003],[.183,.108,.131,-.01],[.215,.094,.11,-.012],[.245,.055,.079,-.028],[.252,0,0]]],
 [skin,[[.057,.016,.01,-.109],[.075,.017,.016,-.113],[.124,.008,.007,-.106]]],
 ...[-1,1].flatMap(s=>[[hair,[[.103,.023,.004],[.11,.022,.005]],s*.04,-.105],[skin,[[.055,.008,.007],[.087,.017,.023],[.118,.009,.009]],s*.089]])])
 if(color===0x202534){
 const patch=paint(256,300,(c,w,h)=>{
 c.strokeStyle='#e6d5ab';c.lineWidth=5;c.beginPath();c.arc(128,125,108,0,Math.PI*2);c.stroke()
 c.fillStyle='#bb352d';c.beginPath();c.arc(128,125,96,0,Math.PI*2);c.fill()
 c.font='900 159px serif';c.fillStyle='#ffebcc';c.textAlign='center';c.fillText('龍',128,174)
 c.font='bold 26px sans-serif';c.fillText('K O W L O O N',128,273)
 })
 const patchMesh=new T.Mesh(new T.PlaneGeometry(.23,.27),new T.MeshBasicMaterial({map:patch,transparent:true,opacity:.83}))
 patchMesh.position.set(0,.32,.143);body.add(patchMesh)
}
const limbs=[-1,1].map(s=>{
 let thigh=joint(body,s*.103,-.015),calf=joint(thigh,0,-.405),arm=joint(body,s*.221,.452),fore=joint(arm,0,-.313)
 tailor(thigh,[[pants,[[-.45,.061,.057],[-.4,.074,.078],[-.29,.078,.087],[-.1,.094,.117],[.019,.088,.104],[.046,0,0]]]])
 tailor(calf,[[pants,[[-.438,.056,.054],[-.39,.071,.072],[-.364,.062,.062],[-.34,.069,.066],[-.21,.063,.074,.011],[-.105,.075,.083,.012],[0,.073,.079],[.049,.055,.053]]],
 [0xbab6a8,[[-.5,.062,.14,-.064],[-.47,.068,.145,-.064]]],[hair,[[-.47,.069,.145,-.064],[-.43,.064,.14,-.06],[-.39,.058,.074],[-.36,.046,.048]]]])
 tailor(arm,[[color,[[-.35,.05,.062],[-.3,.074,.081],[-.25,.067,.075],[-.14,.079,.091],[-.007,.089,.094],[.043,.072,.077],[.072,0,0]]]])
 tailor(fore,[[color,[[-.27,.044,.049],[-.23,.05,.053],[-.205,.062,.067],[-.16,.058,.063],[-.09,.071,.079],[.01,.073,.075],[.04,.04,.04]]],[skin,[[-.384,0,0],[-.356,.031,.047],[-.31,.036,.053],[-.25,.027,.035]]]])
 return {s,thigh,calf,arm,fore}
 })
 const gun=joint(limbs[1].fore,0,-.31,-.029)
 box(0x17191e,0,-.044,0,.045,.207,.055,0,0,gun);box(0x342d29,0,.008,.051,.039,.062,.113,0,0,gun)
 let flash=glow(0,-.17,0,0xffac47,.9,.99,gun)
 let phase=0
 function pose(dt,speed=0,aim=false,duck=0,punch=0,block=false,shoot=false){
 phase+=dt*speed*3.5
 const stride=Math.min(speed/3,1)
 body.position.y=.92+.036*Math.abs(Math.sin(phase))*stride-duck*.275
 body.rotation.x=-.06-stride*.12-duck*.22
 body.rotation.y=.1*Math.cos(phase)*stride+punch*.58
 head.rotation.x=-body.rotation.x;head.rotation.y=-body.rotation.y
 gun.visible=aim;flash.visible=shoot
 for(let {s,thigh,calf,arm,fore} of limbs){
 let step=s*Math.sin(phase)*stride
 thigh.rotation.x=.54*step+duck*.95+.1+stride*.18
 calf.rotation.x=-Math.max(0,Math.cos(phase)*s)*stride*.91-duck*1.6-.09
 arm.rotation.z=s*.095;arm.rotation.x=block?.95:aim?1.52:-step*.48-.04
 fore.rotation.x=block?1.58:aim?.16:.22+stride*.48
 arm.rotation.y=aim?s*.32:0
 if(punch&&s>0){arm.rotation.x=1.72*punch;fore.rotation.x=.3}
 }
 }
 pose(0);return {root,pose,p:root.position,head,body}
}
export function taxi(x,z,dir){
 let o=joint(scene,x,0,z);o.rotation.y=dir
 const part=(c,x,y,z,w,h,d,rx=0)=>box(c,x,y,z,w,h,d,0,rx,o)
 part(0x9d171b,0,.59,0,1.76,.65,4.39)
 part(0x20272d,0,.34,0,1.8,.16,4.47)
 part(0x15222b,0,1.19,.13,1.6,.55,2.19)
 part(0xabb8be,0,1.5,.14,1.69,.1,2.18)
 part(0x273747,0,1.17,-1.13,1.61,.09,.87,-.76)
 part(0x273747,0,1.17,1.43,1.61,.09,.76,.82)
 part(new T.MeshBasicMaterial({color:0xffedc8}),0,1.65,0,.49,.18,.23)
 for(let s of [-1,1]){
 part(0x282429,s*.81,1.2,.06,.055,.58,.11)
 part(new T.MeshBasicMaterial({color:0xfff8ce}),s*.61,.7,-2.21,.42,.16,.04)
 part(new T.MeshBasicMaterial({color:0xff2812}),s*.61,.7,2.21,.44,.18,.04)
 glow(s*.61,.7,-2.28,0xffce88,2,.8,o)
 for(let b of [-1,1])for(let k=0;k<2;k++){
 let r=k?.185:.324,m=new T.Mesh(new T.CylinderGeometry(r,r,k?.25:.22,20),new T.MeshStandardMaterial({color:k?0x83868b:0x141414}));m.rotation.z=Math.PI/2;m.position.set(s*.805,.33,b*1.43);o.add(m)
 }
 }
 return o
}