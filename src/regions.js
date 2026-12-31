import {castle} from './palace.js'
import {windmill} from './windmill.js'
import {sunflowerFarm} from './farm.js'
import {plant,woods,canyon} from './wilderness.js'
import {grid,T,V,TAU,PI,abs,sin,cos,hypot,scene,anim,box,cyl,ball,lump,arch,hip,beam,gable,local,bake,rnd,range,pick,ink,wood,cream,red,teal,gold,min,max} from './world.js'
import {harbor,outlands,depots,iceCave} from './landmarks.js'
import {stopList} from './routes.js'
import {near,ground,height,city,river,roadDist,bank} from './land.js'
import {district,gableRoof} from './buildings.js'
import {coat,halo,banner,pitched,drum} from './finishes.js'
import {windowBay,lantern} from './shops.js'
import {bookshop} from './shops.js'
function tree(x,y,z,h,type){
  plant(x,y,z,h,type==='pink'?5:3)
}
function mills(){
 const x=-110,z=-52,y=8.8
 local(x,y,z,0,()=>{
   coat('oak',0,3,0,16,7,9,0xc44d2c);box(0,6,0,16.5,.55,9.3,cream)
   local(0,0,0,PI/2,()=>gableRoof(9.14,16.45,6.29,4.047,0x543840,'slate',0xd47346))
   for(let k of [-1,1])local(0,0,0,k*PI/2,()=>{
     for(let j=-1;j<=1;j++)windowBay(j*2.411,3.587,8,1.285,2.251,cream,j!==0)
     windowBay(0,7.594,8.25,1.646,1.55,cream,true)
     box(0,1.422,8.141,9,.186,.29,cream)
   })
   for(let k of [-1,1])local(0,0,0,k===1?0:PI,()=>{
     box(0,5.685,4.597,16.363,.277,.555,0x754227)
     for(let j=-3;j<3;j++){
       let x=(j+.5)*2.35
       windowBay(x,4.311,4.536,1.565,1.588,cream,(j+k)%3!==0)
       if(k===1&&j>=1)continue
       for(let s of [-1,1])beam(V(x+s*1.108,.283,4.587),V(x-s*1.108,3.219,4.587),.127,.125,0x743d23)
     }
     box(0,6.02,4.944,6.98,1.182,.31,0x643425)
     banner('PINE MILL',6.335,0,6.026,5.118,'#663e26','#ffeca9')
     for(let s of [-1,1])lantern(s*7.213,3.193,4.736)
   })
   for(let i=-3;i<=3;i++){box(i*2.35,3,4.58,.17,6,.17,cream);box(i*2.35,3,-4.58,.17,6,.17,cream)}
   for(let j=0;j<9;j++)box(2.97+j*.497,1.544,4.831,.445,3.039,.133,0x935327)
   for(let s of [-1,1])beam(V(5+s*2.143,.121,4.96),V(5-s*2.143,3.083,4.96),.144,.164,cream)
   box(5,1.5,4.7,4.6,3.7,.21,0x503325)
   coat('brick',-5,8,-1,2.3,7.6,2.5,brickColor)
   box(-5,11.7,-1,2.75,.72,2.91,cream)
   box(1,-.3,-8.4,37,.77,4.2,wood)
   for(let i=0;i<42;i++)coat('oak',-13.64+i*.713,-.3,5.4,.695,.77,3,i%3?0x805338:0x704431)
   for(let i=0;i<9;i++)coat('oak',-13+i*3.5,.515,6.74,.23,1.39,.24,0x674633)
   for(const h of [.45,1.195])coat('oak',1,h,6.74,28.4,.148,.147,0x815032)
   for(let a of [-12,-7,1,6,11,15]){box(a,-4.6,6,.65,9,.65,wood);box(a,-4.6,3,.65,9,.65,wood)}
   for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
     cyl(11,j*.83+.48,6+i*.91,.48,6.22,wood,.48,9,0,PI/2)
     cyl(14.14,j*.83+.48,6+i*.91,.35,.1,cream,.35,9,0,PI/2)
   }
   box(12,4,-5,1.4,9,1.4,gold);box(12,8.8,-8.5,1,1,12,gold)
   cyl(12,7,-10,.06,3.35,ink);box(12,5.3,-10,4.66,1.16,2,0xf4b964)
 })
 for(let i=0;i<4;i++)cyl(-100,.27,-44+i*1.22,.52,6.3,wood,.52,9,0,PI/2)
 for(let x of [-117,-109])box(x,3.7,-42.7,.64,9.53,.84,wood)
 cyl(-113,4.44,-42.7,.59,10.77,ink,.59,12,0,PI/2)
 for(let i=-4;i<=4;i+=2)box(x+i*2,y/2-2,z+3,1,y+4,1,wood)
 bake()
 const wheel=new T.Group();scene.add(wheel);wheel.position.set(x-3,4.44,z+9.3)
 for(let i=0;i<14;i++){
   let a=TAU*i/14
   coat('oak',4.8*cos(a),4.8*sin(a),0,.54,2.17,3.6,0x996137,0,0,a)
   for(const s of [-1,1]){
     coat('oak',4.3*cos(a),4.3*sin(a),s*1.73,.68,2.11,.207,0x663e25,0,0,a)
     box(4.47*cos(a),4.47*sin(a),s*1.84,.12,2.19,.13,0x353431,0,0,a)
     cyl(4.17*cos(a),4.17*sin(a),s*1.86,.127,.19,0x2a2a2b,.127,8,PI/2)
   }
   if(i%2===0)box(0,0,0,9.7,.32,.33,0x693c22,0,0,a)
 }
 cyl(0,0,0,1.08,4.5,0x65412a,1.08,12,PI/2)
 bake(wheel,false);anim.push(t=>wheel.rotation.z=-t*.26)
}
const brickColor=0x97372d
function port(){
 harbor()
 for(let [x,z] of [[-14,180],[4,183],[20,181],[-3,209],[74,205],[-34,193]]){
   let boat=new T.Group();scene.add(boat);boat.position.set(x,.3,z);boat.rotation.y=range(-2,2)
   lump(0,0,0,4.8,3.4,10.3,red);lump(0,.85,0,4.42,2.26,10.13,cream);cyl(0,6,0,.13,11,wood)
   for(let i=0;i<9;i++)box(0,2.6+i*.89,(4.1-.42*i)*.53,.15,.93,4.1-.42*i,i===2?teal:cream)
   bake(boat,false);anim.push(t=>{boat.rotation.z=.09*sin(x+t);boat.position.y=.37+.17*sin(1.45*t+x)})
 }
}
function blossom(){
 let x=118,z=84,y=height(x,z)
 cyl(x,y-3,z,11,6,0x777b72,9.3,9)
 local(x,y,z,0,()=>{
  for(let j=0;j<4;j++){
    let w=13-1.9*j
    coat('plaster',0,5*j+2.25,0,w*.69,4.5,w*.69,0xffecc7)
    for(let i=-1;i<=1;i++)for(let k of [-1,1]){
      box(i*w*.33,5*j+2,k*w*.35,.5,4.75,.5,red)
      box(k*w*.35,5*j+2,i*w*.33,.5,4.75,.5,red)
    }
    pitched('slate',j*5+4,w,w,2.85,ink)
    for(let face=0;face<4;face++)local(0,5*j,0,face*PI/2,()=>{
      for(let s of [-1,1]){
        const x=w*.166*s,glass=w*.241
        coat((face+j)%3?'warm':'amber',x,2.326,w*.353,glass,2.434,.133)
        for(let i=-1;i<=1;i++)box(x+i*glass*.25,2.326,w*.373,.065,2.484,.071,0x78432b)
        box(x,2.512,w*.373,glass,.071,.084,0x78432b)
        cyl(s*w*.431,3.747,w*.459,.043,.617,ink)
        coat('light',s*w*.431,3.343,w*.459,.411,.569,.411,0xff9328)
        halo(s*w*.431,3.343,w*.459+.243,1.187)
      }
      box(0,.816,w*.353,w*.716,.167,.179,red)
    })
    box(0,j*5+3.96,0,w,.27,w,red)
    for(let i of [-1,1])for(let k of [-1,1])ball(i*w*.5,j*5+4.57,k*w*.5,.58,1.39,.58,gold)
  }
  cyl(0,23,0,.42,6,gold,0)
 })
 local(113,0,103,0,()=>{
  for(let s of [-1,1])cyl(s*5.1,9,0,.53,18,red)
  box(0,17.15,0,14,.8,1.05,red);box(0,17.84,0,15.4,.76,1.45,ink);box(0,15.1,0,12,.65,.87,red)
 })
 for(let i=0;i<21;i++){
   let a=TAU*i/21,x=118+19*cos(a),z=84+12*sin(a)
   if(near(x,z)>4.5)tree(x,height(x,z),z,range(5,9),'pink')
 }
 bake()
}
export const cable={lower:V(-125,40,-89),upper:V(-54,87,-111),offset:2.41,travel:.439}
function alpine(){
 bookshop(-108,23.65,-96)
 district('ridge',(x,z)=>x< -110?24.731:height(x,z)-.126)
 // A timber gallery bridges the cut above the railway on the ski-shop side.
 local(-120.96,24.27,-90.23,.15,()=>{
   box(0,-.124,0,13.388,.429,2.09,0xd5b886)
   box(-5.23,-.094,-.929,2.611,.369,1.952,0xc59e72)
   for(let side of [-1,1])box(-3.838,-.438,.814*side,5.691,.347,.239,wood)
   for(let j=0;j<=9;j++){
     let x=-6.489+j*1.328
     box(x,.619,.953,.131,1.076,.131,wood)
     if(j===0||j===2||j===4){
       const length=Math.max(1.2,26.766-height(-120.96+x,-90.23-x*.15))
       box(x,-length/2-.176,.066,.498,length,.639,0x744027)
       for(let k of [-1,1])beam(V(x,-1.368,.066),V(x,-.393,k*.864),.182,.19,wood)
       if(j<4){
         beam(V(x,-.614,.066),V(x+2.656,-4.89,.066),.152,.167,wood)
         beam(V(x,-4.89,.066),V(x+2.656,-.614,.066),.152,.167,wood)
       }
     }
   }
   for(let y of [.593,1.166])box(-.548,y,.953,12.222,.119,.112,wood)
   for(let k of [-5.17,2.714])lantern(k,1.841,.89)
   for(let k of [-5.17,2.714])box(k,1.492,.948,.143,1.481,.135,wood)
 })
 for(let x of [-129,-126.163]){
   const y=height(x,-91.188)
   box(x,(y+24.64)/2,-91.188,.389,25.082-y,.388,wood)
 }
 const {lower:a,upper:b,offset,travel}=cable
 for(let p of [a,b]){
   let h=height(p.x,p.z)
   const sections=Math.ceil((p.y-h)/4.8)
   for(const side of [-1,1]){
     const post=t=>V(p.x,h+(p.y-h)*t,p.z+side*(1.63-.87*t))
     beam(post(0),post(1),.28,.27,0x36464c)
     for(let j=0;j<sections;j++){
       const low=post(j/sections),high=post((j+1)/sections)
       high.z=2*p.z-high.z
       beam(low,high,.123,.125,0x424950)
     }
     box(p.x,p.y+.13,p.z+side*offset,2.17,.43,.57,0x44403b)
   }
   box(p.x,p.y,p.z,1.03,.32,5.78,0x42444a)
 }
 for(let j of [-1,1])beam(a.clone().add(V(0,0,offset*j)),b.clone().add(V(0,0,offset*j)),.16,.16,ink)
 bake()
 for(let i of [-1,1]){
  let cabin=new T.Group();scene.add(cabin)
  box(0,-2.54,0,4.3,1.6,3.5,red);box(0,-1.29,0,4.17,1.2,3.28,ink);box(0,-.63,0,4.52,.28,3.79,red)
  box(0,-.29,0,.31,1,.23,ink)
  for(let j of [-1,1]){
    box(0,-2.92,j*1.76,4.19,.15,.05,cream)
    box(0,-1.84,j*1.77,4.32,.16,.12,0xe8bf85)
    for(let q of [-1,0,1]){
      coat('blue',1.364*q,-1.258,1.675*j,1.224,.982,.052,0xd4deec)
      box(1.36*q+.647,-1.26,1.717*j,.09,1.2,.08,red)
    }
    for(let k of [-1,1])box(j*2.11,-1.29,k*1.619,.1,1.23,.1,red)
  }
  bake(cabin,false);anim.push(t=>{cabin.position.lerpVectors(a,b,.5+travel*i*sin(.19*t));cabin.position.z+=i*offset})
 }
}
function keep(){
 castle()
 // The old road winds down to the waterside.
 grid(2,62,(u,v)=>{
    let z=62+78*v,x=(u-.5)*5.5+Math.sin(v*5.8)*1.4
    return [x,height(x,z)+.15,z,0xeac684]
 })
 for(let k of [-1,1])for(let i=0;i<12;i++){
  let z=68+5.25*i,x=5.3*k+1.5*sin((z-62)*.125)
  tree(x,height(x,z),z,5.7+i%3,'leaf')
 }
 bake()
 const basket=new T.Group();scene.add(basket)
 box(0,0,0,2.56,2.42,2.66,0xb76b36);box(0,1.14,0,2.74,.34,2.82,wood)
 for(let u of [-1,1])for(let v of [-1,1])beam(V(1.2*u,1.3,1.2*v),V(2*u,6,2*v),.09,.09,ink)
 cyl(0,5.63,0,2.38,1.37,0x8a4636)
 for(let i=0;i<12;i++){
   let a=TAU*i/12,k=i%2?red:0xffda59
   ball(3.88*cos(a),13,3.88*sin(a),6.2,15,6.2,k)
 }
 ball(0,14.3,0,9.21,13.74,9.21,red)
 bake(basket,false);anim.push(t=>{
  basket.position.set(-117+13*sin(t*.075),39+4*cos(t*.18),28+10*cos(t*.047))
  basket.rotation.y=t*.08
 })
}
export function regions(){mills();windmill();canyon();port();blossom();alpine();woods();keep();outlands();depots();iceCave();sunflowerFarm()}
