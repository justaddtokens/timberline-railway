import {stopList} from './routes.js'
import {abs,atan2,hypot,max,min,smooth,mix} from './world.js'

// One frame for landscaping and construction. The rails run along X and
// the passenger side faces -Z. Snowdrop shares the uphill side with the inn.
const sides={'Pine Mill':-1,'Gem Mine':-1,'Snowdrop Inn':-1,'Summit Cave':1,
  'Meadow Halt':1,'West Works':-1,'River Bend':-1,'Orchard Bay':1}
export const sites=stopList.filter(s=>sides[s.name]).map(stop=>{
 const p=stop.edge.pos(stop.s),v=stop.edge.pos(stop.s+1).sub(p)
 const k=sides[stop.name]/hypot(v.x,v.z),a=v.x*k,b=v.z*k
 const x=p.x-4.38*b,z=p.z+4.38*a,y=p.y+.205
 return {stop,x,z,y,a,b,angle:atan2(-b,a),point:(u,v)=>[x+a*u-b*v,z+b*u+a*v]}
})

export function stationGround(x,z,y){
 // Cut two walkable terraces into the slope below the alpine shops. Leave
 // height for the decks, with a rounded rock shoulder beyond the foundations.
 if(x>-115&&x<-90&&z>-106&&z<-83){
   const bench=(cx,cz,w,d)=>smooth(3,0,max(abs(x-cx)-w,abs(z-cz)-d))
   y=mix(y,23.21,bench(-108,-96,3.62,3.58))
   y=mix(y,24.19,bench(-100,-98,3.88,3.46))
   const path=bench(-103,-89.7,7,2.38)
   y=mix(y,18.18+max(0,-90-z)*1.04+max(0,-105-x)*.37,path)
   y=mix(y,20.76,bench(-112,-87.37,2.95,1.1))
   // Recess the inside stringer on the short flight up to the inn.
   y=min(y,20.36+max(0,-88-z)*1.31+max(0,abs(x+114)-1.25)*1.71+max(0,z+87))
 }
 // Carry the ski slope down to the high station. This avoids a deep
 // trench between the elevated track bed and the mountain behind it.
 if(z< -121&&z> -163&&abs(x-5)<25){
   const run=-126.38-z,shoulder=max(0,run-5)
   const snowfield=87.967+.166*shoulder+.036*shoulder**2
   const blend=smooth(24,9,abs(x-5))*smooth(-4,1,run)*smooth(36,20,run)
   y=mix(y,max(y,snowfield),blend)
 }
 // Grade the approach to the gate and the two garden stair flights.
 if(x>108&&x<128&&z>90&&z<109){
   const level=20.2-4.86*smooth(91.02,96.17,z)-5.51*smooth(97.56,103.75,z)
   const cut=level-.934+max(0,abs(x-118)-2.71)*1.29
   y=min(y,cut)
   const gate=smooth(2.3,0,max(abs(x-118)-5.064,abs(z-104.37)-1.26))
   y=mix(y,9.611,gate)
 }
 if(x>199&&x<245&&z>-66&&z<-35){
   const apron=smooth(7,0,max(abs(x-222)-14.3,abs(z+50.6)-5.6))
   y=mix(y,10.11,apron)
 }
 for(const site of sites){
   const dx=x-site.x,dz=z-site.z
   if(abs(dx)>15||abs(dz)>15)continue
   const u=dx*site.a+dz*site.b,v=dz*site.a-dx*site.b
   if(site.stop.name==='River Bend'||site.stop.name==='West Works'){
     const approach=site.stop.name==='River Bend'?-u:u
     const t=smooth(3.3,0,max(abs(approach-9.77)-1.22,abs(v-.27)-1.44))
     y=mix(y,site.y-.99,t)
   }
   const edge=max(abs(u)-7.85,abs(v)-3.2)
   if(edge>=5)continue
   const level=site.y-(site.stop.name==='Gem Mine'?3.12:1.12)
   y=mix(y,min(y,level),smooth(5,0,edge))
 }
 return y
}
