import {V,T,abs,min,max,clamp,hypot,atan2} from './world.js'
import {lines,closest} from './routes.js'
export const road=new T.CatmullRomCurve3([
 [-55,65,5.1],[-55,52,5.32],[-55,44,5.32],[-55,35,5.51],[-55,11,5.0],[-60,1,5],[-75,-1,5.2],[-94,-1,5.35],[-105,3,5.92],
 [-108,15,6.32],[-108,30,6.2],[-108,51,6.16],[-108,62,6.16],[-101,68,6.1],[-86,68,6],[-66,70,5.35]
].map(([x,z,y])=>V(x,y,z)),true)
road.arcLengthDivisions=1600
export const roadLength=road.getLength(),drive=s=>road.getPointAt((s%roadLength+roadLength)%roadLength/roadLength)
export const crossings=[]
for(let [x,z,i] of [[-55,51,1],[-55,45,0],[-55,36,2],[-108,16,0],[-108,51,1]]){
 let s=closest(lines[i],x,z),p=lines[i].pos(s)
 let dist=999,at=0
 for(let a=0;a<roadLength;a+=.15){let q=drive(a),d=q.distanceTo(p);if(d<dist){dist=d;at=a}}
 crossings.push({p,at,i,s})
}
export const gap=(s1,s2,len)=>(s2-s1+len)%len
