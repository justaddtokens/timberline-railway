import {T,V,scene,box,cyl,ball,lump,beam,bake,local,arch,hip,panel,gable,sign,rnd,range,pick,wood,red,gold,ink,cream,teal,PI,sin,cos,TAU,abs,hypot} from './world.js'
import {pedestrian} from './people.js'
import {district} from './buildings.js'
import {bakery,market} from './shops.js'
import {coat,halo,banner,drum,pitched} from './finishes.js'
import {windowBay,lantern} from './shops.js'
const stone=0xffdfaa, brick=0xc25638,glass=0x29617a,roof=0x236071
export function traveler(x,y,z,dir=0,role='traveler'){
 // Keep the two outfit draws independent of the surrounding scenery.
 const variant=Math.floor(rnd()*70),turn=dir+(rnd()-.5)*.175
 pedestrian(x,y,z,turn,variant,role)
}
function clock(x,y,z,r){
 for(let side=0;side<4;side++)local(x,y,z,side*PI/2,()=>{
   let d=r*1.48
   cyl(0,0,d,r+.22,.22,gold,r+.22,32,PI/2)
   cyl(0,0,d+.13,r,.18,0xfff4d9,r,32,PI/2)
   for(let i=0;i<12;i++){
    let a=i*PI/6;box(.83*r*sin(a),.83*r*cos(a),d+.25,.117,.27,.09,ink,0,0,-a)
   }
   beam(V(0,0,d+.32),V(r*.53,r*.45,d+.32),.14,.14,ink)
   beam(V(0,0,d+.32),V(-r*.4,r*.23,d+.32),.19,.14,ink)
   ball(0,0,d+.41,.3,.3,.3,red)
 })
}
function turret(x,y,z,size,h,c){
 coat('brick',x,y+h/2,z,size,h,size,c)
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*(size*.5-.17),y+h/2,z+b*(size*.5-.17),.5,h,.5,cream)
 box(x,y+h,z,size+.7,.48,size+.7,cream)
 local(x,y+h+.2,z,0,()=>pitched('slate',0,size+.9,size+.9,size*.72,roof))
 ball(x,y+h+size*.72+.36,z,.82,.86,.82,gold)
}
function station(){
 const y=4.94
 local(0,y,31,0,()=>{
  box(0,.29,0,63,.58,11.1,0xdba978)
  coat('brick',0,4.18,0,54,8,8.2,brick)
  coat('stone',0,1,0,54.3,.9,8.45,stone)
  for(let k of [1,-1]){
    // Glazed barrel-vaulted train halls
    local(13.8*k,0,-4.35,0,()=>{
     coat('tile',0,4,0,15.5,8,16,glass)
     for(let i=0;i<16;i++){
       let a=PI*(i+.5)/16
       box(7.75*cos(a),8+4.65*sin(a),0,.31,hypot(7.75*sin(a),4.65*cos(a))*.207,16.45,i%2?0x4c9da2:0x64b6b3,0,0,Math.atan2(7.75*sin(a),4.65*cos(a)))
     }
     for(let j=-8;j<=8;j+=4)for(let i=0;i<14;i++){
       let a=PI*(i+.5)/14
       box(7.76*cos(a),8+4.72*sin(a),j,.46,hypot(7.75*sin(a),4.72*cos(a))*.233,.29,roof,0,0,Math.atan2(7.75*sin(a),4.72*cos(a)))
     }
    })
    turret(k*25,0,1.58,6,11,brick)
    // Street entrances face the shopping district on the back of the station.
    local(k*24.24,0,-4.128,PI,()=>{
      box(0,7.88,0,5.41,.26,.4,stone)
      for(let s of [-1,1]){
        box(s*2.19,4.13,0,.35,7.51,.36,stone)
        box(s*.99,5.77,0,1.57,2.49,.25,cream)
        coat('warm',s*.99,5.77,.14,1.29,2.19,.081)
        box(s*.99,5.97,.207,1.34,.08,.091,cream)
      }
      panel(0,2.04,0,2.68,3.4,ink,stone)
      box(0,3.86,.63,4.44,.185,1.69,roof,0,.18)
      box(0,3.72,1.46,4.45,.145,.12,cream)
    })
    local(k*13.8,0,-12.4,PI,()=>{
      box(0,7.68,0,15.74,.29,.42,roof)
      for(let j=-3;j<=3;j++){
        box(j*2.05,3.85,0,1.95,7.64,.2,roof)
        coat(j%3?'blue':'amber',j*2.05,4.16,.12,1.65,6.28,.08)
        for(let level of [3.11,5.29])box(j*2.05,level,.21,1.95,.135,.18,roof)
      }
    })
    windowBay(k*25,6,4.62,3,4.41,cream,true)
    for(let s of [-1,1]){
      lantern(k*25+s*1.94,3.08,4.66)
      windowBay(k*25+s*1.12,9.66,4.62,1.21,1.35,cream,s===k)
    }
    box(k*25,8.716,4.67,6.22,.217,.34,stone)
    box(k*25,3.652,4.987,4.69,.22,1.152,roof,0,.154)
    panel(k*25,2.35,4.62,1.95,2.9,ink)
    box(k*14,8.26,0,16.8,.52,9,cream)
    box(k*14,7.6,4.16,16.8,.25,.39,stone)
    for(let i=0;i<4;i++){
      let x=k*(8.25+i*3.84)
      coat(i%3===0?'amber':'blue',x,2.8,4.16,2.36,4.8,.24)
      box(x,1.782,4.372,2.37,.114,.173,stone)
      for(let j=1;j<=5;j++)box(x+(j-3)*.526,7.971,4.375,.214,.193,.309,stone)
      cyl(x,5.1,4.14,1.18,.21,glass,1.18,16,PI/2)
      arch(x,5.1,4.37,1.29,.26,.42,cream)
      for(let s of [-1,1])box(x+s*1.29,2.8,4.36,.25,4.76,.36,cream)
      box(x,3.44,4.39,.105,5.65,.12,stone);box(x,5,4.39,2.4,.12,.12,stone)
    }
    for(let i=0;i<6;i++){
      let x=k*(6.7+i*3.35)
      box(x,2.1,5.25,.18,3.42,.18,teal)
      box(x,3.99,4.92,3.38,.21,1.72,teal,0,.16)
      coat('light',x,3.85,5.79,3.36,.12,.13,0xffdc85)
      beam(V(x,2.717,5.25),V(x+k*1.108,3.881,5.25),.091,.091,teal)
    }
  }
  coat('brick',0,5.55,0,12.9,11,9.7,0xe98451)
  box(0,11,0,13.4,.6,10.2,cream)
  pitched('slate',11.3,13.6,10.6,4,teal)
  coat('amber',0,3.53,4.95,7.8,6.5,.4)
  cyl(0,6.6,5,3.9,.38,glass,3.9,32,PI/2)
  arch(0,6.6,5.22,4.06,.55,.5,cream,20)
  for(let i=-3;i<=3;i++){
    box(i,4.6,5.27,.139,6.1,.13,stone)
    let angle=i*PI/8
    beam(V(0,6.54,5.259),V(3.88*sin(angle),6.54+3.88*cos(angle),5.259),.105,.121,cream)
  }
  for(let i of [-2,0,2]){
    panel(i,2.48,5.227,1.74,3.229,ink,cream)
    for(let j of [-1,1])coat('amber',i+.417*j,2.871,5.444,.627,1.851,.087)
  }
  for(let s of [-1,1])lantern(s*5.55,4.17,5.54)
  for(let s of [-1,1]){
    box(s*5.55,5.55,5,1.05,10.5,1.06,cream)
    box(s*5.55,1.12,5,1.54,1.26,1.28,stone)
  }
  turret(0,10,-.5,7.2,11,brick)
  box(0,14.18,-.5,7.88,.56,7.88,cream)
  clock(0,17.8,-.5,2.45)
  cyl(0,26.95,-.5,.095,4,gold)
  ball(0,28.95,-.5,.42,.42,.42,gold)
  box(1.41,28,-.5,2.8,1.4,.085,red)
  for(let x of [-39,-35,35,39]){
   cyl(x,2.5,4.5,.099,4.9,ink);coat('light',x,5,4.5,.49,.76,.49,0xffdf98);cyl(x,5.55,4.5,.54,.36,ink,.075)
  }
 })
 sign('GRAND CENTRAL',0,10.13,36.48,9.48,1.75,'#123d47','#ffebb8',98)
 for(const z of [35.8,42,48,54]){
  // End the two island platforms before the first crossover.
  const island=z===42||z===48,end=island?10:43,len=end+43,center=(end-43)/2
  box(center,5.19,z,len,.55,2.18,0xc69e80)
  box(center,5.47,z,len,.094,1.99,0xf0d6b4)
  box(center,5.53,z+.91,len,.048,.16,0xffbe44)
  // Leave the clock tower, entrances and canopy columns clear. Put small
  // groups in the window bays, with room for an outstretched arm or case.
  const bays=[-41,-38,-33.5,-32,-30.65,-27,-24.5,-21.1,-19.6,-18.4,-15.3,-14.1,-11.8,-8.4,
    7.69,8.91,11.73,14.5,15.82,18.51,20.16,25,30.7,32,38.8]
  const main=z===35.8,count=main?bays.length:13
  for(let i=0;i<count;i++){
    const jitter=range(-.41,.41)
    let x=main?bays[i]+jitter*.17:-39+(end+35)*(i+.5)/count+jitter
    if(!main)for(const post of [22,29,36])if(abs(abs(x)-post)<.93)x=Math.sign(x)*(post+(abs(x)<post?-.94:.94))
    const facing=main?(bays[i+1]-bays[i]<1.6?.51:bays[i]-bays[i-1]<1.6?-.51:0):z===54||island&&i%2?PI:0
    const offset=main?abs(x)>21.3&&abs(x)<28.5?.39:.18+jitter*.16:jitter*.62
    traveler(x,5.524,z+offset,facing+range(-.37,.37),i%11===3?'rail':'traveler')
  }
  for(let k of [-1,1])for(let i=0;i<3;i++){
   if(island&&k===1)continue
   let x=k*(22+i*7)
   box(x,7.46,z,.25,4,.25,teal)
   box(x,9.54,z,7.14,.29,2.48,teal)
   box(x,9.5,z+1.24,7.04,.38,.17,cream)
  }
 }
}
export function town(){
 station()
 box(0,4.935,4,103,.044,53,0xd2bda0)
 for(let z of [-12,6,18]){
   box(0,5,z,96,.11,4.2,0x988c85)
   for(let k of [-1,1])box(0,5.08,z+k*2.12,96,.17,.39,cream)
 }
 for(let x of [-33,-14,14,33])box(x,5.011,3,3.7,.14,51,0xa29589)
 market(9.79,5,-3)
 bakery(33,5,26)
 district('town',5)
 // Front walks, flower beds and low hedges overlook the station tracks.
 for(let side of [-1,1])for(let j=0;j<4;j++){
   let x=(20+j*8)*side
   box(x,4.948,67,8.015,.169,3.994,0xe9cda5)
   for(let k of [-1,1]){
     box(x+2.612*k,5.222,68.417,2.471,.552,.768,0x467743)
     for(let i=-1;i<=1;i++)lump(x+2.612*k+i*.712,5.534,68.416,.43,.329,.531,(i+j)%2?0xe5755c:0xffbe36)
   }
 }
 // Copper dome and bell towers at the top of the boulevard
 local(0,5,-10,0,()=>{
   coat('stone',0,7,0,12,14,13,stone)
   drum('stone',0,15,0,5.8,4,cream)
   for(let i=0;i<16;i++)local(0,0,0,PI*i/8,()=>{
     box(0,15.217,5.765,.956,2.14,.191,roof)
     coat(i%3?'amber':'blue',0,15.262,5.857,.753,1.851,.101)
     box(0,15.16,5.935,.071,1.897,.085,cream)
   })
   for(let y of [.65,4.05,8.84,13.865])box(0,y,0,12.32,.259,13.31,cream)
   for(let turn of [1,2,3])local(0,0,0,turn*PI/2,()=>{
     for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)windowBay(i*3.446,2.37+j*4.476,turn===2?6.5:6,1.74,2.499,cream,(turn+i+j)%3===0)
   })
   ball(0,16.3,0,12.1,13,12.1,0x359994)
   cyl(0,23,0,1.1,3,stone,.82)
   cyl(0,25,0,1.2,2.4,teal,.06)
   for(let s of [-1,1])turret(s*4.3,0,5,3.6,16,0xeca462)
   for(let s of [-1,1]){
     let x=s*4.3
     for(let j=0;j<3;j++){
       windowBay(x,3.2+j*4.33,6.836,1.63,2.573,cream,j!==1)
       arch(x,4.671+j*4.33,6.906,.901,.257,.341,cream)
     }
     lantern(x,1.772,7.072)
   }
   panel(0,3.05,6.52,3.7,5.964,roof)
   for(let i of [-1,1])coat('amber',i*.918,3.617,6.78,1.483,3.685,.117)
   box(0,6.316,6.776,5.017,.365,.954,roof)
   banner('TOWN HALL',4.538,0,6.917,6.825,'#1d515c','#ffe2ae')
   cyl(0,10.308,6.677,2.292,.36,roof,2.292,24,PI/2)
   cyl(0,10.308,6.894,1.974,.19,cream,1.974,24,PI/2)
   for(let j=0;j<8;j++)box(0,10.308,7.014,.136,3.842,.103,gold,0,0,j*PI/8)
   ball(0,10.308,7.12,.988,.988,.3,teal)
 })
 cyl(0,5.27,10,4,.6,cream,4,16)
 cyl(0,5.62,10,3.54,.14,0x47bdda,3.54,20)
 cyl(0,6.83,10,.7,2.7,stone,.44)
 cyl(0,8.42,10,.45,.9,cream,2.2,18)
 ball(0,9.32,10,1.2,1.62,1.2,0x8be5e3)
 for(let i=0;i<57;i++){
   const x=(i%19-9)*4.92+range(-.84,.84)
   const street=[-12,6,18][Math.floor(i/19)]
   const z=street+pick([-1,1])*range(.24,1.19)
   const turn=range(0,TAU)
   if(street===-12&&abs(x)<7||street===6&&abs(x)<5){rnd();rnd();continue}
   traveler(x,5.066,z,turn)
 }
 for(let s of [-1,1])for(let i=0;i<10;i++){
   let x=s*(5+i*4.7)
   cyl(x,6.68,57,.12,3.36,ink);coat('light',x,8.47,57,.48,.75,.48,0xffe39e)
   if(i%2===0){cyl(x,5.86,59,.24,2,wood);lump(x,8.36,59,3.7,4.7,3.7,0x419449)}
 }
 bake()
}
