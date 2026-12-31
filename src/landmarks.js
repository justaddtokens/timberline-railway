import {dress,noise} from './surfaces.js'
import {boulder} from './wilderness.js'
import {T,V,finish,batch,grid,box,cyl,ball,lump,arch,hip,beam,local,bake,rnd,range,pick,ink,wood,cream,red,teal,gold,min,max,PI,TAU,cos,sin,abs,sign} from './world.js'
import {height,near,millRun,roadDist} from './land.js'
import {byId,closest,stopList} from './routes.js'
import {traveler} from './town.js'
import {district} from './buildings.js'
import {coat,halo,banner,pitched,drum} from './finishes.js'
import {windowBay,lantern} from './shops.js'
import {cafe} from './shops.js'
export function iceCave(){
 const peak=byId('summit').track
 let a=closest(peak,-33,-140),b=closest(peak,-78,-140)
 const frame=(u,r,t)=>{
  let s=a+(b-a)*u,p=peak.pos(s),dir=peak.pos(s+.1).sub(p).normalize()
  return [p.x+dir.z*r*cos(t),p.y+1.73+r*sin(t),p.z-dir.x*r*cos(t)]
 }
 dress(grid(12,50,(u,v)=>{
   const p=peak.pos(a+(b-a)*v)
   return [p.x,p.y-.3-.19*cos(u*PI*2),p.z+(u-.5)*16,0x9da7b4]
 },{},true),'peak')
 // A continuous hollow vault follows the climb. The windows at the ends are left open.
 for(let inner of [true,false])dress(grid(38,55,(u,v,i,j)=>{
  let t=-.58+u*(PI+1.16)
  let r=inner?7.75+.55*sin(i*46+j*9):11.98+1.7*cos(t*4+v*4)*sin(v*PI)+sin(v*PI)**.66*(7+7*noise(v*6,3*t))
  return [...frame(v,r,t),inner?0x889cc4:0xffffff]
 },{},true),'peak')
 for(let end of [0,1]){
   dress(grid(46,3,(u,v)=>[...frame(end,7+v*5.32,-.58+u*(PI+1.16)),0xf2f1ed],{},true),'peak')
   const p=peak.pos(end?b:a)
   local(p.x+(end?-.45:.45),p.y+1.72,p.z,PI*.5,()=>{
     for(let i=0;i<25;i++){
       const t=(i+.5)*PI/25
       coat('stone',7.18*cos(t),7.18*sin(t),0,1.59,.915,1.89,i%2?0xb2a18b:0xd1c4ac,0,0,t)
     }
     for(const r of [-1,1])coat('stone',7.01*r,-3.48,0,1.51,7.11,1.94,0xb5a492)
   })
 }
 // Prismatic quartz, with darker roots and pale terminated faces.
 const gem=finish(new T.CylinderGeometry(.84,1,1,6,2),new T.MeshPhongMaterial({
    flatShading:true,emissive:0x12354c,specular:0xc5f9ff,shininess:34
 }))
 const point=finish(new T.ConeGeometry(.85,1,6),new T.MeshPhongMaterial({
    flatShading:true,emissive:0x337494,specular:0xffffff,shininess:28
 }))
 for(let i=0;i<16;i++){
   let p=peak.pos(a+(b-a)*(i+.4)/16)
  for(let k of [-1,1]){
   let z=p.z+4.36*k
   boulder(p.x,p.y+.036,z,3.73,2.28,3.82,false,i)
   for(let j=0;j<5;j++){
     const x=p.x+.83*(j-2),q=z+k*1.24*noise(i*4.53,j*3.86)
     const r=.24+.39*noise(33*j+.7,i*.43)
     const h=1.31+3.31*noise(9*i,1.51*j)
     const turn=.31*sin(j*4+i)
     const c=pick([0x6de2e4,0x53a2de,0x91e8fc,0xbac8ed])
     batch(gem,c,x,p.y+h*.5,q,r,h,r,i,0,turn)
     const d=(h+r*1.6)*.5
     batch(point,c,x-d*sin(turn),p.y+h*.5+d*cos(turn),q,r,1.61*r,r,i,0,turn)
   }
   if(i%3===0){
    const z=p.z+k*2.63
    cyl(p.x,p.y+2.24,z,.104,4.75,0x2b2929,.075)
    cyl(p.x,p.y+4.54,z,.35,.17,0x755141,.34,9)
    coat('light',p.x,p.y+4.97,z,.46,.71,.46,0xffdd8c)
    cyl(p.x,p.y+5.43,z,.45,.38,0x614738,.08,9)
    for(const dir of [-1,1])local(p.x,p.y+4.97,z,dir*PI/2,()=>halo(0,0,.28,3.6))
   }
  }
 }
 // Blend the downhill lip into a single craggy shoulder above the cableway.
 dress(grid(72,44,(u,v)=>{
   const x=-32-48*u
   const peak=103.8+12*sin(PI*u)+4*sin(14*u)+2*noise(14*u,3*v)
   const z=-140+v*(19+7*sin(PI*u)+3*noise(9*u,2*v))
   const y=peak-2*noise(u*34,v*13)-v*v*(29+8*noise(12*u,8*v))
   return [x+1.7*sin(v*8)*sin(PI*u),y,z,0xe0d9c8]
 },{},true),'peak')
 bake()
}
export function harbor(){
 // The raised quay and the station are parallel. No track touches a finger pier.
 box(0,1.56,156,66,4.1,16,0x957967)
 box(0,3.69,156,66,.24,16,0xe5c694)
 cafe(27.48,3.819,145.1)
 district('harbor',3.814)
 for(let z of [153.3,160.55]){
   box(0,4.02,z,54,.58,3.35,0x9b795e)
   box(0,4.42,z,54,.26,3.31,0xffdd9a)
   box(0,4.56,z+(z>157?-1.46:1.46),54,.087,.26,0xffba29)
 }
 for(let k of [-1,1])for(let i of [11,17,23]){
   const x=i*k
   cyl(x,6.27,151.936,.108,3.466,ink)
   coat('light',x,8.083,151.936,.443,.648,.443,0xffdb83)
   cyl(x,8.571,151.936,.446,.36,ink,.043,8)
   halo(x,8.1,152.224,1.978)
   box(x,4.993,152.051,2.819,.151,.59,wood)
   box(x,5.348,151.866,2.816,.583,.113,wood)
   for(let s of [-1,1])box(x+s,4.782,152.071,.105,.469,.421,ink)
 }
 for(let i=-2;i<=2;i++){
   box(i*4,6.9,152,.25,5.2,.26,teal)
   box(i*4,9.6,153.21,4.05,.31,3.9,i%2?teal:cream)
 }
 sign('LANTERN HARBOR',0,9.38,155.22,14.3,2.5,'#125a69','#fff3cd')
 for(let j=-32;j<=32;j++){
   box(j,3.93,165,.968,.34,7.19,j%2?0xc28349:0xdf9e5e)
   if(j%4===0)cyl(j,1.74,168,.34,5.8,wood)
 }
 for(let x of [-22,-5,12,28])for(let j=0;j<19;j++){
   box(x,3.77,169+j,4.68,.46,.961,0xd99156)
   if(j%4===0)for(let k of [-1,1])cyl(x+k*1.95,1.91,169+j,.34,5.25,wood)
 }
 for(let j=0;j<24;j++){
   const x=(j%12-5.5)*4.13+range(-.56,.56)
   traveler(x,4.557,(j<12?153.92:160.29)+range(-.23,.23),(j<12?0:PI)+range(-.72,.72))
 }
 for(let i=0;i<5;i++){
   let y=6.97+i*4.6,r=5.22-i*.51
   drum('brick',52,y,186,r,4.74,i%2?red:0xfff2ce,r-.51,18)
   if(i>0)for(let k=0;k<3;k++)local(52,y,186,k*2*PI/3+(i%2)*.51,()=>{
     windowBay(0,0,r-.22,1.111,1.85,ink,k!==2)
   })
 }
 local(52,7.264,186,0,()=>{
   box(0,1.652,4.848,2.386,3.355,.643,cream)
   box(0,1.535,5.169,1.753,3.149,.207,teal)
   windowBay(0,2.022,5.295,.866,.949,cream,true)
   for(let s of [-1,1])lantern(s*1.697,2.215,4.69)
   for(let j=0;j<7;j++)box(0,-.146-j*.351,5.447+j*.537,2.884,.621,.693,0xdbc2a2)
 })
 for(let k=0;k<18;k++)local(52,28.173,186,k*PI/9,()=>{
   box(0,.595,4.118,.103,1.232,.105,ink)
   box(0,1.172,4.118,1.519,.095,.109,ink)
   box(0,.531,4.118,1.519,.072,.095,ink)
   if(k%3===0)halo(0,2.026,2.659,5.721)
 })
 cyl(52,27.73,186,4.25,1,ink,4.25,20);drum('light',52,30.15,186,2.37,4,0xffe676)
 cyl(52,33.22,186,3.86,2.25,red,0,18)
 for(let j=0;j<8;j++)cyl(52+2.44*cos(j*PI/4),30.15,186+2.44*sin(j*PI/4),.14,4,ink)
 bake()
}
export function depots(){
 for(const s of stopList){
  if(['Grand Central','Lantern Harbor','Dairy Lane','Royal Castle'].includes(s.name))continue
  const p=s.edge.pos(s.s),d=s.edge.pos(s.s+1).sub(p)
  let side=({'Pine Mill':-1,'Gem Mine':-1,'Snowdrop Inn':1,'Summit Cave':1,'Meadow Halt':1,'West Works':-1,'River Bend':-1,'Orchard Bay':1})[s.name]
  const angle=Math.atan2(-d.z,d.x)
  local(p.x,p.y,p.z,angle,()=>{
   local(0,.11,4.38*side,side<0?PI:0,()=>{
    box(0,-.53,0,14,.91,4.5,wood)
    box(0,-.03,0,14,.25,4.5,cream)
    box(0,.096,-2.11,13.9,.09,.22,gold)
    for(let i of [-6,-2,2,6])box(i,-2.5,1,.47,5,.47,wood)
    const shade=['Snowdrop Inn','Summit Cave'].includes(s.name)?0xf3f8ff:
      s.type==='load'?red:teal
    const timber=['Pine Mill','Snowdrop Inn','Meadow Halt'].includes(s.name)
    const frame=timber?wood:teal
    for(let x of [-6,6]){
      box(x,2.32,1.61,.235,4.58,.235,frame)
      box(x,.447,1.61,.435,.839,.418,cream)
      beam(V(x,3.115,1.61),V(x,4.5,-.834),.159,.168,frame)
      beam(V(x,3.087,1.61),V(x*.796,4.51,1.61),.143,.15,frame)
      coat('light',x,3.304,1.419,.331,.441,.349,0xffdc8f)
    }
    local(0,4.604,.7,0,()=>pitched(shade===red?'clay':'slate',0,14.65,4.62,1.65,shade))
    box(0,4.509,.695,14.55,.186,4.63,frame)
    box(0,4.163,-1.533,6.229,1.107,.18,frame)
    local(0,4.163,-1.636,PI,()=>banner(s.name.toUpperCase(),6.061,0,0,0,'#144454','#fff0c4'))
    box(0,4.35,2.888,14.489,.218,.199,cream)
    if(s.type==='load'&&['Passengers','Skiers'].includes(s.f.job[0]))for(let k=0;k<7;k++)traveler(k*1.57-4.71,.102,0,PI,'ski')
    else for(let i=-2;i<=2;i++){
      box(i*2.28,.72,0,1.95,1.18,1.78,0xc18044)
      for(let j of [-1,1])box(2.28*i+j*.65,.71,0,.14,1.28,1.86,0x6b4233)
      if(s.type==='unload')continue
      if(s.f.id==='orchard')for(let j of [-.49,0,.49])ball(2.28*i+j,1.51,0,.58,.64,.65,red)
      if(s.f.id==='mine')for(let j=-1;j<=1;j++){
        const h=1.14+.27*cos(i+j*4.1),x=2.28*i+.45*j
        cyl(x,1.74,0,.34,h,j%2?0x42aeb5:0x78d9e8,.29,6,0,-j*.22)
        cyl(x+.107*j,1.74+.6*h,0,.29,.34,0x99f4fc,.018,6,0,-j*.22)
      }
      if(s.f.id==='mill')for(let j of [0,.52])box(2.28*i,1.54+j,0,2.07,.45,1.67,0xf5bd70)
    }
   })
  })
 }
 bake()
}
export function outlands(){
 // Headframe, ore bins, winding house and a covered crystal loading bay.
 local(222,11.9,-51,-.07,()=>{
   for(let i of [-1,1])for(let k of [-1,1]){
     beam(V(i*4,-9,k*3.3),V(i*1.72,14,k*1.55),.59,.56,0x62432c)
     beam(V(i*3.1,1,k*2.6),V(-i*2,11,k*1.8),.32,.32,0x885f3a)
   }
   for(const h of [2,6,11,14])coat('oak',0,h,0,8-h*.21,.48,6.4-h*.16,0x8d5932)
   cyl(0,15.04,0,1.81,.42,ink,1.81,18,PI/2)
   cyl(0,15.04,.27,1.44,.2,wood,1.44,18,PI/2)
   for(const s of [-1,1]){
     beam(V(-.29,16.77,s*.13),V(-12,5,s*.13),.087,.087,ink)
     coat('oak',s*9,-1.7,0,9,13,7.3,0x9c633d)
     local(s*9,4.73,0,0,()=>pitched('slate',0,10,8,2.9,0x784d39))
     for(const j of [-1,1]){
       windowBay(9*s+j*2.08,2.44,3.7,2.13,2.32,wood,true)
       lantern(9*s+j*3.72,3.83,3.73)
     }
   }
   for(let i=0;i<6;i++)coat('oak',0,-.25+i*.78,3.35,5.46,.735,.31,0x714628)
   for(let k of [-1,1])beam(V(k*2.5,4,3.57),V(-k*2.5,0,3.57),.32,.3,0x452e22)
 })
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){
   let x=164+i*5.9,z=82+j*5,y=height(x,z)
   if(y<1.5||near(x,z)<6)continue
   cyl(x,y+1.5,z,.36,4,wood)
   lump(x,y+4,z,5.13,4.92,5.13,0x71a438)
   for(let a=0;a<9;a++)ball(x+2.12*cos(a*2.4),y+range(3.3,4.66),z+2.12*sin(a*2.4),.76,.76,.76,0xe43a23)
 }
 // Water runs right under the paddles and out toward the west coast.
 for(let i=0;i<64;i++){
   let x=-65-i*3.48
   for(let k of [-1,1]){
     let z=millRun(x)+k*range(6.4,9.1)
     if(near(x,z)<4)continue
     boulder(x,height(x,z),z,range(2,5),range(2,5),3.2,false,x)
   }
 }
 bake()
}
