import {V,box,cyl,beam,local,atan2,cos,sin,hypot,min,PI} from './world.js'
import {coat} from './finishes.js'
import {lampPost} from './walkways.js'
import {closest} from './routes.js'

const steel=0x25576a,edge=0x43859a,shadow=0x182f3c,brass=0xe1ae60
const stone=0xb49376,cap=0xe2c49d,sides=[-1,1]

// A deck arch above the Canyon line. Sample both edges along the climbing
// railway so the inside stringer is shorter than the outside one.
export function riverBridge(track,height){
 const center=closest(track,87.65,-76.37),pitch=1.71
 function section(i){
   const s=center+(i-6)*pitch,p=track.pos(s)
   const d=track.pos(s+.1).sub(track.pos(s-.1)),yaw=atan2(-d.z,d.x)
   const point=(z,y)=>V(p.x+z*sin(yaw),p.y+.021+y,p.z+z*cos(yaw))
   const build=fn=>local(p.x,p.y+.021,p.z,yaw,fn)
   return {point,build}
 }
 const sections=Array.from({length:13},(_,i)=>section(i))
 // Keep the flange faces level across the deck, even on the steep grade.
 function girder(a,b,h,w,color){
   const d=b.clone().sub(a),m=a.clone().lerp(b,.5)
   box(m.x,m.y,m.z,d.length()+.045,h,w,color,atan2(-d.z,d.x),0,atan2(d.y,hypot(d.x,d.z)))
 }
 for(let i=0;i<=12;i++){
   const {point,build}=sections[i]
   build(()=>{
     box(0,-.685,0,.241,.314,5.06,shadow)
     for(const side of sides){
       const z=side*2.385
       box(0,.258,z,.132,1.723,.139,steel)
       box(0,-.399,z,.232,.433,.219,edge)
       box(0,1.04,z,.188,.142,.178,brass)
       if(i===0||i===12){
         coat('ashlar',0,-.55,z,.78,2.52,.78,stone)
         coat('stone',0,.67,z,.911,.232,.911,cap)
         lampPost(0,.783,z,1.021)
       }
     }
   })
   if(i===12)continue
   const next=sections[i+1].point
   for(const side of sides){
     const z=side*1.825
     girder(point(z,-.878),next(z,-.878),.765,.313,steel)
     for(const h of [-1.217,-.536])girder(point(z,h),next(z,h),.125,.487,edge)
     // Planked maintenance walks and a two-rail parapet.
     for(const h of [.378,1.04]){
       const offset=side*2.385
       girder(point(offset,h),next(offset,h),.091,.114,h>1?brass:steel)
     }
     for(let j=0;j<3;j++){
       const walk=side*(1.793+j*.286)
       girder(point(walk,-.35),next(walk,-.35),.28,.278,j===1?0x976443:0xb68152)
     }
     beam(point(z,-.786),next(-z,-.786),.117,.116,steel)
   }
 }
 // Piers step out of the rock. The lower shelf receives the arch feet,
 // the narrower upper shaft carries the deck bearings.
 for(const i of [2,10]){
   const {point,build}=sections[i]
   let bottom=-10
   for(const z of [-2.5,0,2.5]){
     const p=point(z,0)
     bottom=min(bottom,height(p.x,p.z)-p.y-2.9)
   }
   build(()=>{
     coat('ashlar',0,(bottom-8.76)/2,0,2.525,-8.76-bottom,5.12,0x94755f)
     coat('stone',0,-8.81,0,2.914,.618,5.587,cap)
     const x=i===2?-.571:.571
     coat('ashlar',x,-5.058,0,1.2,6.928,4.72,stone)
     coat('stone',x,-1.71,0,1.611,.476,5.165,cap)
     for(const side of sides){
       const z=side*1.825
       coat('stone',x,-5.155,side*2.211,1.354,6.822,.577,0xc6a684)
       // Step the uphill bearing up to meet the sloping girder.
       box(x,-1.334,z,1.013,.305,.772,shadow)
       if(x>0)box(x,-1.085,z,.937,.229,.556,steel)
       box(0,-8.37,z,1.225,.304,1.057,shadow)
     }
   })
 }
 const arch=i=>-1.79-6.41*((i-6)/4)**2
 for(let i=2;i<=10;i++){
   const {point,build}=sections[i],h=arch(i)
   build(()=>{
     box(0,h,0,.265,.272,3.65,shadow)
     for(const side of sides){
       const z=1.825*side
       box(0,(h-1.1)/2,z,.257,-h-1.1,.296,steel)
       for(const y of [h,-.876]){
         box(0,y,side*2.059,.568,.716,.126,shadow)
         for(const dx of [-.161,.161])for(const dy of [-.209,.209])
           cyl(dx,y+dy,side*2.136,.052,.065,brass,.052,6,PI/2)
       }
     }
   })
   if(i===10)continue
   const next=sections[i+1].point
   for(const side of sides){
     const z=side*1.825
     if(i<5||i>6){
       const a=i<6?point(z,-1.222):next(z,-1.222)
       const b=i<6?next(z,arch(i+1)):point(z,h)
       beam(a,b,.166,.169,edge)
     }
     for(let j=i;j<i+1;j+=.5){
       const a=section(j).point,b=section(j+.5).point
       for(const dy of [-.288,0,.288])
         girder(a(z,arch(j)+dy),b(z,arch(j+.5)+dy),dy?.14:.551,dy?.61:.366,dy?edge:steel)
     }
     beam(point(z,h),next(-z,arch(i+1)),.125,.133,steel)
   }
 }
}
