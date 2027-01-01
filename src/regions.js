import {sailboats} from './sailboats.js'
import {mills} from './pine-mill.js'
import {flight,landing,balcony,lampPost} from './walkways.js'
import {castle} from './palace.js'
import {windmill} from './windmill.js'
import {sunflowerFarm} from './farm.js'
import {plant,woods,canyon} from './wilderness.js'
import {grid,T,V,TAU,PI,abs,sin,cos,hypot,scene,anim,box,cyl,ball,lump,arch,hip,beam,gable,local,bake,rnd,range,pick,ink,wood,cream,red,teal,gold,min,max} from './world.js'
import {harbor,outlands,depots,iceCave} from './landmarks.js'
import {stopList} from './routes.js'
import {near,ground,height,city,river,roadDist,bank} from './land.js'
import {district} from './buildings.js'
import {coat,halo,banner,pitched,drum} from './finishes.js'
import {lantern,flowerBox} from './shops.js'
import {bookshop} from './shops.js'
function tree(x,y,z,h,type){
  plant(x,y,z,h,type==='pink'?5:3,1,type==='pink')
}
function port(){
 harbor()
 sailboats()
}
function blossom(){
 const x=118,z=84,y=20.2
 local(x,y,z,0,()=>{
   coat('ashlar',0,-5.543,0,13.552,10.481,13.552,0x928875)
   for(let j=0;j<4;j++){
     const w=15.447-j*.578
     coat('stone',0,-3.264+j*.831,0,w,.865,w,0x94836f)
   }
   coat('stone',0,-.215,0,14.561,.43,14.561,0xd6c6ad)
   for(let face=0;face<4;face++)local(0,0,0,face*PI/2,()=>{
     for(let i=-4;i<=4;i++){
       if(face===0&&Math.abs(i)<2)continue
       box(i*1.682,.566,6.778,.194,1.151,.194,red)
       box(i*1.682,1.161,6.778,.295,.112,.305,gold)
       for(const h of [.416,.932])box(i*1.682,h,6.778,1.695,.124,.136,red)
     }
     for(const s of [-1,1]){
       coat('ashlar',s*5.827,-2.602,7.25,.637,4.741,.699,0xb9ac9c)
       lampPost(s*5.892,.007,5.914,1.419)
     }
   })
 })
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
      for(let k=-5;k<=5;k++){
        box(k*w*.081,3.791,w*.412,.172,.198,w*.21,0x7b321d)
        box(k*w*.081,3.694,w*.477,.149,.107,.221,gold)
      }
      if(j===0&&face===0){
        for(const s of [-1,1]){
          coat('barnwood',s*.758,1.526,w*.39,1.458,3.027,.121,0x6a3023)
          box(s*.118,1.56,w*.398,.079,.542,.153,gold)
          lantern(1.747*s,2.275,w*.389)
        }
      }
      box(0,4.106,w*.498,w+.094,.139,.119,0xdaa247)
      if(j>0){
        for(let k=-4;k<=4;k++)box(k*w*.119,.608,w*.49,.074,1.218,.078,red)
        for(const h of [.141,.721,1.116])box(0,h,w*.49,w,.091,.116,red)
      }
    })
    box(0,j*5+3.96,0,w,.27,w,red)
    for(let i of [-1,1])for(let k of [-1,1])ball(i*w*.5,j*5+4.57,k*w*.5,.58,1.39,.58,gold)
  }
  cyl(0,23,0,.42,6,gold,0)
  for(let i=0;i<6;i++)cyl(0,22.326+i*.46,0,.919-i*.103,.288,gold,.48-i*.054,12)
 })
 flight(V(x,20.2,91.24),V(x,15.34,96.185),4.294,height)
 landing(x,15.34,96.906,5.42,1.528,height)
 flight(V(x,15.34,97.638),V(x,9.838,103.681),4.294,height)
 coat('stone',x,9.622,104.721,9.42,.425,2.29,0xd4bf98)
 for(const k of [-1,1]){
   lampPost(x+k*2.436,15.34,96.893,1.411)
   lampPost(x+k*2.33,9.839,104.927,1.667)
 }
 local(x,9.835,104.83,0,()=>{
   for(const s of [-1,1]){
     cyl(s*3.668,3.177,0,.369,6.628,red,.291,16)
     for(const h of [.084,.903,5.846])cyl(s*3.668,h,0,.467,.223,gold,.461,14)
     cyl(s*3.668,.476,0,.458,.744,ink,.437,12)
     beam(V(s*4.55,6.836,0),V(s*6.376,7.356,0),.395,1.006,ink)
   }
   box(0,6.384,0,10.75,.646,.792,red)
   box(0,6.836,0,10.865,.429,1.088,ink)
   box(0,4.933,0,9.857,.395,.566,red)
   box(0,5.629,.36,1.082,1.728,.281,gold)
   box(0,5.629,.519,.83,1.454,.094,0x235046)
   box(0,5.619,.595,.453,.453,.071,gold,0,0,PI/4)
 })
 for(let i=0;i<21;i++){
   let a=TAU*i/21,x=118+19*cos(a),z=84+12*sin(a)
   if(near(x,z)>4.5){
     const h=range(5,9),y=height(x,z)
     if(abs(x-118)<6.5&&z>89)continue
     tree(x,y,z,h,'pink')
   }
 }
 bake()
}
export const cable={lower:V(-125,40,-89),upper:V(-54,87,-111),offset:2.41,travel:.439}
function alpine(){
 bookshop(-108,23.65,-96,true)
 district('ridge',24.731)
 // The uphill stop and three shop porches share one continuous timber walk.
 const station=stopList.find(s=>s.name==='Snowdrop Inn'),deck=station.edge.pos(station.s).y+.205
 const mid=21.47
 flight(V(-108,23.658,-90.47),V(-109.12,mid,-88.32),2.23,height)
 landing(-111.28,mid,-87.4,6.86,2.16,height)
 balcony(V(-114.59,mid,-86.414),V(-107.93,mid,-86.414))
 balcony(V(-112.616,mid,-88.388),V(-110.37,mid,-88.388))
 flight(V(-107.85,mid,-87.4),V(-105.81,deck,-87.4),1.854,height)
 landing(-114.49,24.36,-90.93,2.29,1.63,height)
 flight(V(-114.49,24.36,-90.13),V(-113.695,mid,-88.35),1.654,height)
 flight(V(-97.90,24.746,-93.982),V(-94.46,deck,-89.527),1.79,height)
 for(const x of [-114.56,-107.992])lampPost(x,mid,-86.42)
 lampPost(-94.923,deck,-89.42)
 lampPost(-98.99,24.746,-93.82)
 for(let x=-113.3;x< -109.6;x+=1.21)flowerBox(x,mid+.617,-86.279,1.19)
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
// Keep the seed sequence identical in the game and synchronous clearance tests.
export const districts=[
 ['Carving Copper Canyon',()=>{mills();windmill();canyon()}],
 ['Lighting Lantern Harbor',()=>{port();blossom();alpine()}],
 ['Planting Redwood Glen',woods],
 ['Raising the castle',()=>{keep();outlands();depots();iceCave()}],
 ['Sowing Sunflower Farm',sunflowerFarm]
]
export function regions(){for(const [,build] of districts)build()}
