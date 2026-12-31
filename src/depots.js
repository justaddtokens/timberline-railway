import {V,box,beam,cyl,ball,lump,local,bake,PI,sin,cos,min,max,atan2} from './world.js'
import {coat,banner} from './finishes.js'
import {flowerBox,lantern} from './shops.js'
import {height} from './land.js'
import {sites} from './depot-sites.js'
import {pedestrian,seated} from './people.js'
import {flight,balcony,lampPost} from './walkways.js'

const sides=[-1,1],iron=0x303744,oak=0x96502b,dark=0x593421,honey=0xd49450,ivory=0xffe7b8,brass=0xebac43
export function ore(x,y,z,h){
 for(let j=-1;j<=1;j++){
   const size=h*(j===0?1:.669+.08*j),k=j*.317*h
   const col=j===0?0x38afb9:j===1?0x458fc0:0x57c6c2
   cyl(x+k,y+size*.345,z,.224*h,size*.774,col,.18*h,6,0,-j*.299)
   cyl(x+k+j*.107*size,y+size*.813,z,.184*h,.271*size,0x9df6fc,.008,6,0,-j*.299)
   box(x+k-.052,y+size*.461,z+.188*h,.024,.361*size,.017,0xadf4ea,0,0,-j*.299)
 }
}

export function bin(x,y,z,contents,i){
 local(x,y,z,0,()=>{
   coat('oak',0,.16,0,1.815,.285,1.372,dark)
   for(const s of sides){
     for(let j=0;j<4;j++){
       const tint=j%2===0?0xb87541:0xc78e4d
       coat('oak',0,.274+j*.217,.641*s,1.762,.193,.098,tint)
       coat('oak',s*.847,.274+j*.217,0,.088,.193,1.263,tint)
     }
     box(s*.816,.576,0,.177,.972,1.466,oak)
     box(0,1.042,.69*s,1.884,.116,.123,honey)
     beam(V(-.67*s,.214,.704*s),V(.67*s,.942,.704*s),.145,.073,oak)
     for(const k of sides){
       box(k*.713,.551,.75*s,.111,1.022,.051,iron)
       for(const h of [.162,.959])cyl(k*.713,h,.79*s,.034,.048,brass,.034,7,PI/2)
     }
   }
   if(contents==='mine'||contents==='orchard'){
     for(let j=-1;j<=1;j++)for(const k of sides){
       if(contents==='mine'){
         lump(.484*j,1.002,.29*k,.677,.526,.769,0x504849)
         ore(.479*j,1.139,.291*k,.647+.242*sin(i*1.4+j*4.112+k))
       }else{
         ball(j*.491,1.078,k*.28,.536,.539,.561,(j+i)%2?0xb83125:0xe35823)
         lump(j*.491+.085,1.339,k*.28,.249,.086,.102,0x527323)
       }
     }
   }else{
     coat('oak',0,1.072,0,1.797,.128,1.327,0xb58256)
     for(const k of sides)box(.694*k,1.145,0,.103,.04,1.475,iron)
   }
 })
}
function foundation(ground){
 const supports=[-6.44,-2.16,2.16,6.44]
 coat('oak',0,-.308,0,14,.334,4.456,dark)
 for(let j=0;j<44;j++)coat('oak',(j-21.5)*.318,-.089,0,.309,.178,4.475,j%3?0xc18d59:0xb57f48)
 for(const s of sides){
   coat('oak',0,-.359,s*2.205,14.12,.611,.214,oak)
   box(0,-.044,s*2.184,14.092,.132,.171,s===1?honey:0xffc33f)
   coat('oak',0,-.648,s*1.648,14.034,.394,.389,dark)
   for(let i=0;i<supports.length;i++){
     const x=supports[i],z=s*1.652,foot=min(-1.2,ground(x,z)-.56)
     coat('oak',x,(foot-.522)*.5,z,.469,-foot-.522,.481,dark)
     coat('ashlar',x,foot+.418,z,.982,.982,.982,0x998778)
     box(x,foot+.903,z,.754,.136,.738,0xbca98d)
     box(x,-.334,2.343*s,.472,.456,.082,iron)
     for(const dx of [-.121,.121])cyl(x+dx,-.336,2.388*s,.051,.049,brass,.051,8,PI/2)
     if(i<supports.length-1){
       const next=supports[i+1],bottom=max(foot,ground(next,z)-.56)+.822
       if(bottom< -2)for(const [a,b] of [[x,next],[next,x]]){
         beam(V(a,bottom,z+s*.197),V(b,-.636,z+s*.197),.223,.244,oak)
       }
     }
   }
 }
}
function shelter(name,alpine,frame,roof){
 const half=alpine?4.235:6.187,eave=3.811
 const width=half*2+1.36
 for(const j of sides){
   const x=half*j
   for(const z of [-1.321,1.561]){
     coat('oak',x,1.889,z,.244,3.771,.244,frame)
     coat('ashlar',x,.271,z,.46,.518,.443,0xb9aa91)
     for(const y of [.592,2.897,3.529])box(x,y,z,.347,.116,.337,y===2.897?brass:iron)
     beam(V(x,2.918,z),V(x-j*.853,3.686,z),.148,.148,frame)
     beam(V(x,2.936,z),V(x,3.694,z-Math.sign(z)*.89),.167,.164,frame)
   }
   local(x,0,-1.466,PI,()=>lantern(0,2.495,0))
   coat('oak',x,eave-.137,.13,.219,.219,4.223,frame)
   for(const s of sides)beam(V(x,eave-.017,.131),V(x,eave+.612,.13+1.25*s),.146,.128,honey)
   box(x,4.286,.13,.135,1.077,.135,oak)
   const run=2.37,h=alpine?1.573:1.116,slant=Math.hypot(run,h),angle=j*atan2(h,run)
   coat(alpine?'slate':'clay',0,eave+h*.5,.13+j*run*.5,width,.177,slant+.092,roof,0,angle)
   for(const s of sides)box(s*width*.5,eave+h*.5,.13+j*run*.5,.157,.229,slant+.176,ivory,0,angle)
   if(alpine)coat('slate',0,eave+h*.5+.105,.13+j*run*.5,width+.049,.148,slant+.119,0xe6f3ff,0,angle)
   box(0,eave-.047,.13+j*run,width+.179,.208,.156,frame)
   box(0,eave-.207,.13+j*run,width+.126,.091,.116,honey)
   box(0,eave-.198,.13+j*1.441,width-.444,.203,.239,frame)
   for(let i=-4;i<=4;i++)beam(V(i*width/9,eave-.166,.13+j*run),V(i*width/9,eave+h-.132,.13),.112,.112,dark)
 }
 const ridge=eave+(alpine?1.75:1.21)
 cyl(0,ridge,.13,.137,width+.265,alpine?0xf4faff:0xb74728,.137,10,0,PI/2)
 for(const s of sides){
   local(0,0,.13+s*1.778,s>0?0:PI,()=>{
     box(0,3.228,0,5.949,1.006,.14,brass)
     banner(name.toUpperCase(),5.855,0,3.228,.084,'#123e43','#fff3c9')
     for(const end of sides)box(end*2.244,3.711,0,.066,.461,.061,iron)
   })
 }
}
function waitingRoom(name){
 const snow=name==='Snowdrop Inn'||name==='Summit Cave'
 for(const x of [-2.187,2.187]){
   for(const s of sides)box(x+.845*s,.331,.736,.141,.643,.625,iron)
   for(let i=0;i<4;i++){
     coat('oak',x,.612,.499+i*.166,2.536,.073,.155,oak)
     coat('oak',x,.746+i*.159,1.059,2.536,.137,.079,i%2?0xaa612d:oak)
   }
   if(name!=='Summit Cave')flowerBox(x,.379,1.621,1.862)
 }
 for(let i=0;i<5;i++){
   const x=(i-2)*1.643
   if(i===1||i===4)seated(i===1?-2.104:2.668,.657,.718,PI,i+(snow?4:9),snow?'ski':'coach',.951)
   else pedestrian(x,.007,i===2?.424:-.219+.136*cos(i),PI+.391*sin(i*4),i+4,snow?'ski':'traveler')
 }
 for(let k=0;k<2;k++){
   const x=-5.529+k*.694
   coat('oak',x,.323,.071,.629,.626,.647,k?0x783337:0x136164)
   for(const s of sides)box(x+.182*s,.326,.071,.061,.647,.661,honey)
   box(x,.669,.071,.245,.082,.077,iron)
 }
}
function skiLanding(ground){
 flight(V(5.421,0,2.166),V(5.421,ground(5.421,4.193),4.193),1.983,ground)
 lampPost(6.731,0,2.052)
 // Ski rack at the opposite end, clear of boarding and the run-out.
 for(const u of [-6.545,-4.837])box(u,.691,1.567,.102,1.382,.109,dark)
 for(const y of [.218,1.179])box(-5.691,y,1.567,1.841,.103,.143,oak)
 for(let j=0;j<6;j++){
   const u=-6.26+j*.226,tint=[0xa83221,0x265378,0xf5a338][j>>1]
   box(u,1.111,1.358,.153,2.19,.058,tint,0,.108)
   box(u,2.217,1.453,.153,.107,.052,tint,0,-.458)
   for(const y of [.756,1.103])box(u,y,1.247,.138,.131,.192,iron)
   for(const y of [1.718,1.815])box(u,y,1.242+.108*(y-.536),.151,.057,.046,ivory)
 }
 for(let j=0;j<5;j++){
   const z=5.327+j*3.351,center=5.013-2.885*sin(j*.728)
   for(const s of sides){
     const x=center+s*2.648,y=ground(x,z)-.15
     const c=j%2===0?0xba331e:0x1b669b
     cyl(x,y+1.189,z,.059,2.646,c)
     box(x-s*.377,y+2.03,z,.753,.453,.066,c)
     box(x-s*.377,y+2.031,z,.153,.163,.083,ivory,0,0,PI/4)
   }
 }
}
export function depots(){
 for(const site of sites){
   const {stop,x,y,z,angle}=site,name=stop.name
   const alpine=name==='Snowdrop Inn'||name==='Summit Cave'
   const passengers=alpine||name==='Meadow Halt'
   const frame=alpine?dark:name==='Gem Mine'?0x165e5b:name==='Pine Mill'?oak:0x266573
   const ground=(u,v)=>height(...site.point(u,v))-y
   local(x,y,z,angle,()=>{
     foundation(ground)
     shelter(name,alpine,frame,alpine?0x4f6271:stop.type==='load'?0xc94528:0x308178)
     if(passengers)waitingRoom(name)
     else for(let i=-2;i<=2;i++){
       if(stop.f.id==='mill'&&stop.type==='load'){
         for(let j=0;j<6;j++)coat('oak',i*2.238,.155+j*.236,0,2.071,.223,1.69,j%2?honey:0xdbae78)
         for(const k of sides)box(2.238*i+k*.657,.744,0,.083,1.474,1.724,iron)
       }else bin(i*2.224,.006,.21,stop.type==='load'?stop.f.id:'sealed',i)
     }
     if(name==='Summit Cave'){
       skiLanding(ground)
       balcony(V(-6.85,0,2.076),V(4.364,0,2.076))
     }else if(name==='Snowdrop Inn'){
       balcony(V(-3.19,0,2.076),V(6.835,0,2.076))
     }else if(name!=='Gem Mine'){
       balcony(V(-6.85,0,2.076),V(6.85,0,2.076))
     }
     if(name==='Gem Mine'||alpine)return
     const side=name==='River Bend'?-1:1
     const end=side*(name==='Orchard Bay'?12.3:9.611)
     flight(V(side*7,0,.27),V(end,min(-.32,ground(end,.27)),.27),1.66,ground)
   })
 }
 bake()
}
