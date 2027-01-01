import * as T from './three.js'
import {walls} from './city.js'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function inside(b,x,z,r){return Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r}
export function move(p,dx,dz,height=1.75){
 for(let k of ['x','z']){
 let prev=p[k];p[k]+=k==='x'?dx:dz
 if(Math.abs(p.x)>17||Math.abs(p.z)>53||walls.some(b=>b.y<p.y+height&&b.h>p.y+.285&&inside(b,p.x,p.z,.25)))p[k]=prev
 }
 let floor=0
 for(let b of walls)if(inside(b,p.x,p.z,.25)&&b.h<=p.y+.285)floor=Math.max(floor,b.h)
 return floor
}
const ray=new T.Ray(),bb=new T.Box3(),target=V()
export function clearance(from,dir,max,pad=0){
 ray.set(from,dir)
 for(let b of walls){
 bb.min.set(b.x-b.w/2-pad,b.y-pad,b.z-b.d/2-pad)
 bb.max.set(b.x+b.w/2+pad,b.h+pad,b.z+b.d/2+pad)
 if(ray.intersectBox(bb,target))max=Math.min(max,from.distanceTo(target))
 }
 return max
}
export function visible(from,to){
 let a=from.clone().add(V(0,1,0)),d=to.clone().add(V(0,1,0)).sub(a),l=d.length()
 return clearance(a,d.normalize(),l)>=l-.01
}