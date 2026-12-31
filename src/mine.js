import {T,V,box,beam,cyl,ball,lump,local,scene,bake,batch,anim,cos,sin,PI,TAU} from './world.js'
import {coat,drum,banner} from './finishes.js'
import {windowBay,flue,lantern,rainpipe} from './shops.js'
import {flight,balcony,landing,lampPost} from './walkways.js'
import {height} from './land.js'
import {ore} from './depots.js'
import {pedestrian} from './people.js'

const sides=[-1,1],charcoal=0x27333a,steel=0x485762,copper=0xb8602e,gold=0xe8ad52
const dark=0x553024,oak=0x85502f,honey=0xbf803f,cream=0xffdd9e,rust=0x94392b,green=0x196564
const deck=13.236,grade=(x,z)=>height(x+222,z-51)-deck
function wheel(x,y,z){
 const group=new T.Group()
 group.name='Mine winding wheel'
 for(const s of sides){
   batch(new T.TorusGeometry(1.835,.099,7,40),charcoal,0,0,.156*s,1,1,1)
   batch(new T.TorusGeometry(1.677,.064,6,36),gold,0,0,.182*s,1,1,1)
   cyl(0,0,.266*s,.391,.131,steel,.391,18,PI/2)
   for(let i=0;i<8;i++)cyl(.302*cos(i*PI/4),.302*sin(i*PI/4),.346*s,.038,.043,gold,.041,6,PI/2)
 }
 for(let j=0;j<12;j++){
   const a=j*TAU/12
   box(.99*cos(a),.99*sin(a),0,1.571,.146,.256,copper,0,0,a)
   box(1.751*cos(a),1.751*sin(a),0,.163,.278,.403,charcoal,0,0,a)
 }
 cyl(0,0,0,.268,1.346,gold,.262,16,PI/2)
 bake(group,false)
 group.position.set(x,y,z)
 scene.add(group)
 anim.push(time=>{group.rotation.z=.233*time})
}
function hoist(){
 const point=(i,j,y)=>V(i*(3.33-.107*y),y,j*(2.864-.095*y))
 for(const i of sides)for(const j of sides){
   const p=point(i,j,-4)
   beam(p,point(i,j,13.99),.477,.484,dark)
   coat('ashlar',p.x,-2.876,p.z,1.077,1.704,1.066,0x937a62)
   for(const [low,high] of [[-.713,3.89],[4.11,8.36],[8.68,12.93]]){
     beam(point(i,j,low),point(-i,j,high),.203,.212,oak)
     beam(point(i,j,low),point(i,-j,high),.175,.177,honey)
     const q=point(i,j,high)
     box(q.x,q.y,q.z,.621,.794,.614,steel)
     for(const dy of [-.236,.236])cyl(q.x,q.y+dy,q.z+j*.325,.075,.091,gold,.071,7,PI/2)
   }
 }
 for(const y of [3.93,8.42,13.023]){
   const w=8.92-.216*y,d=7.82-.183*y
   coat('oak',0,y,0,w,.359,d,oak)
   for(const s of sides){
     box(0,y-.218,s*(d/2-.15),w,.178,.168,charcoal)
     for(let j=-4;j<=4;j++)box(j*w*.102,y-.247,s*(d/2-.133),.174,.256,.345,dark)
     if(y<13)balcony(V(-w/2+.099,y+.18,s*(d/2-.116)),V(w/2-.099,y+.18,s*(d/2-.116)))
     balcony(V(s*(w/2-.112),y+.18,-d/2+.116),V(s*(w/2-.112),y+.18,d/2-.116))
   }
 }
 for(const s of sides){
   const z=s*1.25
   for(const k of sides){
     beam(V(-1.371,13.195,z+k*.459),V(0,15.083,z+k*.459),.167,.211,steel)
     beam(V(1.371,13.195,z+k*.459),V(0,15.083,z+k*.459),.167,.211,steel)
   }
   beam(V(-1.079,16.509,z),V(-9.244,10.604,z),.085,.084,charcoal)
   beam(V(1.837,15.06,z),V(1.837,3.921,z),.072,.074,charcoal)
   lampPost(s*2.493,13.181,2.423,1.131)
 }
 // Ladder up the east side and a suspended ore hopper over the tramway.
 local(0,0,0,PI/2,()=>{
   for(const s of sides)box(s*.417,8.767,4.228,.098,10.337,.088,steel,0,-.097)
   for(let j=0;j<27;j++)box(0,4.183+j*.374,4.675-j*.036,.881,.069,.117,gold)
   for(const y of [4.17,8.66,13.05])for(const s of sides)beam(V(.417*s,y,2.38),V(.417*s,y,5.095-y*.097),.127,.111,steel)
 })
 box(0,6.41,3.12,5.513,1.792,.306,charcoal)
 box(0,6.41,3.305,5.231,1.552,.106,rust)
 banner('COPPER CANYON',5.117,0,6.589,3.367,'#843728','#ffe2a1')
 for(let j=-2;j<=2;j++)box(j*.455,5.984,3.405,j===0?.213:.109,j===0?.213:.109,.076,gold,0,0,PI/4)
 for(const s of sides)lantern(s*2.988,6.45,3.039)
 for(let j=0;j<6;j++)coat('oak',0,.967+j*.436,2.88,2.56+j*.451,.392,.261,j%2?honey:oak)
 for(const s of sides){
   beam(V(s*1.14,.742,3.061),V(s*2.377,3.47,3.061),.227,.188,charcoal)
   box(s*.991,1.432,3.966,.134,.618,2.105,steel,0,.463)
 }
 coat('galvanized',0,1.193,3.898,2.02,.126,2.177,charcoal,0,.463)
}
function works(east){
 const tint=east?0xa45632:0x8a3625,trim=east?green:rust
 local(east?9.576:-9.576,0,0,0,()=>{
   coat('ashlar',0,-1.918,0,9.191,4.006,7.62,0xa88869)
   coat('clapboard',0,2.84,0,8.924,5.68,7.443,tint)
   for(const y of [.169,3.414,5.487])coat('oak',0,y,0,9.143,.216,7.615,dark)
   for(const i of sides)for(const j of sides){
     coat('oak',4.398*i,2.84,j*3.636,.316,5.692,.347,dark)
     for(const h of [.414,3.436,5.179])box(4.395*i,h,j*3.636,.391,.229,.402,steel)
   }
   // Double sliding doors beneath the clerestory, with diagonal strapping.
   box(0,1.423,3.797,3.167,2.913,.174,charcoal)
   for(const s of sides){
     coat('barnwood',s*.734,1.431,3.913,1.419,2.702,.12,oak)
     beam(V(s*.069,.146,4.006),V(s*1.351,2.735,4.006),.142,.096,cream)
     for(const y of [.182,2.722])box(s*.734,y,4.021,1.411,.141,.097,cream)
     box(s*.188,1.427,4.05,.077,.411,.116,charcoal)
     for(const j of [1.33,3.14])windowBay(j*s,4.422,3.783,1.237,1.235,cream,true)
     windowBay(3.105*s,1.642,3.788,1.341,1.763,cream,s>0)
     lantern(s*1.948,2.498,3.889)
     rainpipe(4.278*s,5.567,3.925)
     local(s*4.492,0,0,s*PI*.5,()=>{
       for(const x of [-2.24,0,2.24]){
         windowBay(x,1.983,.038,1.409,1.961,cream,x===0)
         windowBay(x,4.387,.038,1.353,1.217,cream,x!==0)
       }
       if(east)banner('ASSAY OFFICE',4.882,0,3.326,.248,'#173f40','#ffedbc')
     })
     box(0,6.333,s*2.062,9.907,.262,4.644,charcoal,0,s*.383)
     coat('galvanized',0,6.429,s*2.062,9.887,.194,4.661,east?0x406c6a:0x864737,0,s*.383)
     for(let j=-6;j<=6;j++)box(j*.782,6.538,s*2.062,.074,.083,4.654,east?0x497e76:0xa25438,0,s*.383)
     for(const k of sides)beam(V(k*4.686,5.47,s*4.284),V(k*4.686,7.207,0),.191,.192,cream)
     box(0,5.477,s*4.184,9.978,.259,.223,trim)
   }
   for(let j=0;j<14;j++)coat('barnwood',0,5.715+.112*j,0,8.917,.121,7.413-.51*j,tint)
   box(0,7.334,0,9.93,.181,.254,steel)
   box(0,3.187,4.062,4.874,.189,.948,trim,0,.147)
   banner(east?'ASSAY OFFICE':'WINDING HOUSE',4.42,0,3.245,4.622,east?'#133f3c':'#69261b','#ffedb4')
   if(east){
     flue(2.963,6.451,-1.589,true)
     for(const k of sides){
       drum('galvanized',k*1.792,7.39,.718,.522,1.238,copper,.521,12)
       for(let j=0;j<3;j++)cyl(k*1.792,7.754+j*.119,.718,.537,.066,steel,.536,16)
       cyl(k*1.792,8.183,.718,.681,.299,green,.096,16)
     }
   }else{
     drum('brick',-3.27,9.316,-1.218,.774,6.136,0xb86441,.519,14)
     for(const y of [7.935,9.729,11.19,12.32])cyl(-3.27,y,-1.218,.784-(y-7)*.033,.18,charcoal,.79-(y-7)*.033,14)
     coat('clapboard',.279,8.634,0,3.863,3.678,3.14,rust)
     for(let i=-1;i<=1;i++)windowBay(.279+i*1.11,8.779,1.594,.811,1.727,cream,true)
     coat('galvanized',.279,10.463,0,4.241,.252,3.534,steel)
     for(const k of sides)box(2.026,10.605,1.244*k,.299,.325,.369,charcoal)
   }
 })
}
function tram(){
 for(let i=-18;i<=18;i++)coat('oak',i*.682,.066,5.371,.328,.133,1.635,dark)
 for(const s of sides)box(0,.173,5.371+s*.551,25.064,.104,.131,steel)
 for(const x of [-10.44,-7.53,3.29,6.21])local(x,0,5.371,0,()=>{
   for(const s of sides){
     cyl(.773*s,.492,0,.094,1.511,charcoal,.094,8,PI/2)
     for(const k of sides){
       cyl(.773*s,.492,.586*k,.273,.152,charcoal,.273,14,PI/2)
       cyl(.773*s,.492,.688*k,.152,.092,copper,.152,9,PI/2)
       box(.75*s,1.133,.69*k,.11,.883,.091,gold)
     }
     box(0,1.164,.63*s,2.24,.84,.138,steel,0,s*.159)
     box(1.064*s,1.154,0,.166,.862,1.321,steel,0,0,-s*.219)
     box(0,1.568,.708*s,2.424,.141,.139,charcoal)
   }
   box(0,.754,0,2.414,.232,1.497,dark)
   if(x!==-7.53)for(let j=-2;j<=2;j++){
     lump(j*.414,1.496,.19*sin(j*3+x),.676,.618,.882,0x524744)
     if(j%2)ore(j*.408,1.709,.05,.61)
   }
 })
}
export function mine(){
 // Wheels are the only moving parts. Keep their local geometry separate
 // from the static frame and its shadow map.
 bake()
 for(const s of sides)wheel(222,deck+15.06,-51+1.25*s)
 local(222,deck,-51,0,()=>{
   works(false);works(true)
   hoist()
   landing(0,0,5.612,28.41,3.761,grade)
   tram()
   for(const k of sides){
     balcony(V(7.031*k,0,7.39),V(14.01*k,0,7.39))
     lampPost(13.934*k,0,7.245,2.174)
     flight(V(14.166*k,0,6.235),V(18.502*k,grade(18.502*k,6.235),6.235),1.81,grade)
     for(let j=0;j<3;j++){
       const x=(11.627+j*.898)*k
       drum('oak',x,.584,4.328,.436,1.158,honey,.439,14)
       for(const y of [.226,.939])cyl(x,y,4.328,.453,.111,steel,.453,14)
     }
   }
   pedestrian(-8.848,.012,6.65,1.253,3,'miner')
   pedestrian(8.673,.012,6.575,-1.111,12,'miner')
 })
 bake()
}
