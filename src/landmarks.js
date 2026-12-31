import {lampPost,flight} from './walkways.js'
import {mine} from './mine.js'
import {dress,noise} from './surfaces.js'
import {boulder,plant} from './wilderness.js'
import {T,V,finish,batch,grid,box,cyl,ball,lump,arch,hip,beam,local,bake,rnd,range,pick,ink,wood,cream,red,teal,gold,min,max,PI,TAU,cos,sin,abs,sign} from './world.js'
import {height,near,millRun,roadDist} from './land.js'
import {byId,closest,stopList} from './routes.js'
import {traveler} from './town.js'
import {pedestrian} from './people.js'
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
 coat('ashlar',0,1.56,156,66,4.1,16,0x957967)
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
 coat('ashlar',0,1.39,167.53,65.073,4.69,1.14,0x96877c)
 coat('stone',0,3.578,167.58,65.244,.241,1.216,0xbc9a75)
 for(let j=-32;j<=32;j++){
   coat('oak',j,3.93,165,.984,.34,7.19,j%2?0xb97f50:0xcf9b64)
   if(j%4===0)cyl(j,1.74,168,.34,5.8,wood)
 }
 for(let x of [-22,-5,12,28])for(let j=0;j<19;j++){
   const z=169+j
   for(const dz of [-.246,.246])coat('oak',x,3.771,z+dz,4.68,.462,.472,j%3?0xba8052:0xc98f52)
   if(j%4===0||j===18)for(const k of [-1,1]){
     const u=x+k*1.968
     const bottom=height(u,z)-.337
     drum('oak',u,(4.889+bottom)/2,z,.292,4.889-bottom,0x744323,.284,10)
     cyl(u,4.869,z,.315,.155,ink,.314,12)
     for(let i=0;i<3;i++)cyl(u,4.253+.102*i,z,.321,.092,cream,.321,12)
     if(j<16){
       const bend=V(u,4.098,z+2)
       for(const s of [-1,1])beam(V(u,4.436,z+(s+1)*2),bend,.078,.076,cream)
     }
     if(j===12||j===4){
       cyl(x+k*2.438,2.993,z,.54,.25,ink,.54,16,0,PI/2)
       cyl(x+k*2.579,2.993,z,.349,.061,0x523d32,.349,14,0,PI/2)
     }
   }
   if(j===18){
     for(const s of [-1,1])coat('oak',x+s*1.657,3.483,178,.297,.337,19.348,0x624336)
     lampPost(x,4.011,187.036,1.97)
     for(const dx of [.88,1.5]){
       box(x+dx,2.26,187.57,.084,4.43,.097,ink)
       box(x+dx,4.436,187.387,.09,.09,.45,ink)
       box(x+dx,4.203,187.198,.09,.46,.09,ink)
     }
     for(let i=0;i<9;i++)cyl(x+1.19,.44+i*.42,187.624,.045,.685,ink,.045,8,0,PI/2)
   }
   if(j===2||j===3)drum('oak',x-1.018,4.691,z,.502,1.377,wood,.5,14)
   if(j===8)pedestrian(x+.246,4.006,z,.618,j+Math.abs(x))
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
   const grade=(u,v)=>height(52+u,186+v)-7.264
   flight(V(0,0,5.276),V(0,grade(0,10.627),10.627),2.903,grade)
 })
 for(let k=0;k<18;k++)local(52,28.173,186,k*PI/9,()=>{
   box(0,.595,4.118,.103,1.232,.105,ink)
   box(0,1.172,4.118,1.519,.095,.109,ink)
   box(0,.531,4.118,1.519,.072,.095,ink)
   if(k%3===0)halo(0,2.026,2.659,5.721)
 })
 for(let j=0;j<70;j++){
   const a=TAU*j/70,r=15.2+1.26*sin(j*5.613),x=52+r*cos(a),z=186+r*sin(a)
   const y=height(x,z)
   if(y< -1.21||near(x,z)<4.63)continue
   boulder(x,y-.294,z,2.478,2.156+.8*cos(a*7),2.023,false,a)
   if(j%3===2)plant(x-cos(a)*1.47,y+.41,z-sin(a)*1.47,1.396,10)
 }
 for(const y of [9.239,13.861,18.44,22.984,27.493])cyl(52,y,186,5.981-y*.109,.212,cream,5.943-y*.109,20)
 cyl(52,27.73,186,4.25,1,ink,4.25,20);drum('light',52,30.15,186,2.37,4,0xffe676)
 cyl(52,33.22,186,3.86,2.25,red,0,18)
 for(let j=0;j<8;j++)cyl(52+2.44*cos(j*PI/4),30.15,186+2.44*sin(j*PI/4),.14,4,ink)
 bake()
}
export {depots} from './depots.js'
export function outlands(){
 mine()
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){
   let x=164+i*5.9,z=82+j*5,y=height(x,z)
   if(y<1.5||near(x,z)<6)continue
   const h=5.69+.627*sin(i*12+j*7.1)
   cyl(x,y+1.096,z,.237,2.521,0x513622,.149,10)
   plant(x,y,z,h,3,.834)
   for(let a=0;a<9;a++){
     const dir=a*2.399+i*3.34,r=h*(.215+.083*cos(a*4.19))
     const u=x+r*cos(dir),v=z+r*sin(dir),lift=range(.471,.718)*h
     const start=V(x,y+1.61+.32*sin(a),z),end=V(u,y+lift,v)
     beam(start,end,.088,.092,0x66402a)
     for(const k of [-1,1]){
       const px=u+.161*k,pz=v+.063*k,py=y+lift-.128*k
       ball(px,py,pz,.301,.309,.311,(a+j)%4?0xda321c:0xf48b31)
       lump(px+.062,py+.145,pz,.163,.065,.091,0x71862e,.42*a)
     }
   }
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
