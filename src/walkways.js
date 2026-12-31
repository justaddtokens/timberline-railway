import {V,local,box,beam,cyl,PI,hypot,atan2,max,min} from './world.js'
import {coat,halo} from './finishes.js'

const dark=0x533327,oak=0x94532e,iron=0x333138,stone=0xaa9177,brass=0xd09748
export function lampPost(x,y,z,h=1.72){
 coat('oak',x,y+h/2,z,.152,h,.152,dark)
 for(const k of [.108,h-.077])box(x,y+k,z,.22,.164,.22,iron)
 cyl(x,y+h+.017,z,.225,.094,brass,.217,8)
 coat('light',x,y+h+.244,z,.272,.395,.272,0xffdc86)
 for(const a of [-.14,.14])for(const b of [-.14,.14])box(x+a,y+h+.238,z+b,.038,.442,.038,iron)
 cyl(x,y+h+.532,z,.366,.189,iron,.066,4,0,0,PI/4)
 cyl(x,y+h+.658,z,.052,.139,brass)
 halo(x,y+h+.24,z+.153,1.13)
}

// The top of each tread and the adjacent deck share a single height datum.
// Sample each side of the stair separately on sloping or cut terrain.
export function flight(a,b,width,ground){
 const run=hypot(b.x-a.x,b.z-a.z),rise=a.y-b.y
 const n=max(1,Math.round(max(rise/.222,run/.331))),dz=run/n,dy=rise/n
 const turn=atan2(b.x-a.x,b.z-a.z),f=(b.x-a.x)/run,g=(b.z-a.z)/run
 local(a.x,a.y,a.z,turn,()=>{
   for(let i=0;i<n;i++){
     coat('oak',0,-dy*(i+1)-.057,(i+.5)*dz,width,.114,dz+.012,i%2?0xb47541:0xc68c54)
     box(0,-dy*(i+.5)-.041,i*dz,width-.072,dy+.043,.079,oak)
     box(0,-dy*(i+1)-.045,(i+1)*dz,width+.025,.052,.04,0xe1b272)
   }
   for(const sign of [-1,1]){
     const x=sign*(width*.5-.084)
     for(const h of [-.24,.465,.956])beam(V(x,h,0),V(x,h-rise,run),h<0?.195:.113,h<0?.274:.106,h<0?dark:oak)
     const posts=Math.ceil(run/1.38)
     for(let k=0;k<=posts;k++){
       const z=run*k/posts,y=-rise*k/posts
       const floor=ground(a.x+g*x+f*z,a.z-f*x+g*z)-a.y
       const low=k%2===0||k===posts?min(y-.285,floor-.23):y-.257
       coat('oak',x,(low+y+1)/2,z,.133,y+1-low,.133,dark)
       box(x,y+1.013,z,.189,.083,.185,brass)
       if(low<y-.61){
         coat('stone',x,low+.217,z,.49,.625,.49,stone)
         box(x,y-.163,z,.193,.19,.188,iron)
       }
     }
   }
 })
}

export function landing(x,y,z,w,d,ground){
 coat('oak',x,y-.185,z,w,.287,d,dark)
 const n=Math.ceil(w/.327)
 for(let j=0;j<n;j++)coat('oak',x-w/2+(j+.5)*w/n,y-.054,z,w/n-.012,.109,d,j%2?0xb27845:0xa86c3c)
 for(const i of [-1,1])for(const k of [-1,1]){
   const px=x+i*(w/2-.19),pz=z+k*(d/2-.19)
   const low=min(y-.32,ground(px,pz)-.31)
   coat('oak',px,(low+y-.216)/2,pz,.31,y-.216-low,.31,dark)
   coat('ashlar',px,low+.201,pz,.599,.717,.603,stone)
   if(y-low>1.4)beam(V(px,y-1.214,pz),V(px-i*.771,y-.281,pz),.166,.161,oak)
 }
}
export function balcony(a,b){
 const n=Math.ceil(a.distanceTo(b)/1.39)
 for(let i=0;i<=n;i++){
   const p=a.clone().lerp(b,i/n)
   box(p.x,p.y+.482,p.z,.132,.981,.132,dark)
   box(p.x,p.y+.974,p.z,.168,.077,.17,brass)
 }
 for(const h of [.434,.931])beam(a.clone().add(V(0,h,0)),b.clone().add(V(0,h,0)),.115,.124,oak)
}
