import {T,V,box,beam,cyl,ball,batch,scene,anim,bake,local,PI,TAU,cos,sin} from './world.js'
import {coat,drum,banner} from './finishes.js'
import {windowBay,flowerBox,lantern} from './shops.js'
import {gableRoof} from './buildings.js'
import {pedestrian} from './people.js'
import {height} from './land.js'
import {flight,balcony,landing,lampPost} from './walkways.js'

const sides=[-1,1],iron=0x25343b,steel=0x57656b,gold=0xe5a542,cream=0xffe0ad
const honey=0xd29750,brass=0xca8846,dark=0x492b23,oak=0x865032,pine=0x17514b,bark=0x633f28,red=0xa84029,slate=0x57333a
const x0=-110,y0=8.92,z0=-52,ground=(x,z)=>height(x+x0,z+z0)-y0
const endGrain=[0xdb9950,0xa65f2e,0xf1c087,0xb36b36,0xf3c688]
function log(x,y,z,len,r,seed){
 const radius=r*(.976+.049*cos(seed*62))
 cyl(x,y,z,radius,len,seed%2?bark:0x784127,radius*.96,13,0,PI/2)
 for(let j=0;j<9;j++){
   const a=j*2.4+seed
   box(x,y+radius*.951*cos(a),z+radius*.951*sin(a),len-.085,.022,r*.187,j%2?0x492b21:0x8f5637,0,a)
 }
 for(const s of sides){
   for(let k=0;k<endGrain.length;k++){
     const ring=r*[.855,.674,.595,.355,.291][k]
     cyl(x+s*(len/2+.006*k),y+.023,z+.024*sin(seed),ring,.022,endGrain[k],ring,14,0,PI/2)
   }
   box(x+s*(len/2+.042),y+r*.466,z,.022,r*.671,.031,dark,0,.389*seed)
 }
}
function doors(z){
 // Open doors frame the mill floor, rollers, timber feed and drive pulley.
 for(const s of sides){
   const dx=4.027+s*3.176
   coat('barnwood',dx,1.787,z,2.033,3.394,.16,oak)
   for(const h of [.182,3.389])box(dx,h,z+.114,2.094,.182,.126,cream)
   for(const k of sides)box(dx+k*.957,1.787,z+.116,.135,3.348,.129,cream)
   beam(V(dx-.88*s,.254,z+.117),V(dx+.88*s,3.286,z+.117),.185,.126,cream)
   for(const k of sides){
     box(dx+k*.632,3.536,z+.135,.125,.486,.11,iron)
     cyl(dx+k*.632,3.733,z+.201,.159,.125,steel,.159,12,PI*.5)
     cyl(dx+k*.632,3.733,z+.283,.066,.058,gold,.066,8,PI*.5)
   }
   box(dx-s*.747,1.714,z+.151,.121,.469,.114,iron)
 }
 box(3.878,3.726,z+.061,8.316,.129,.143,iron)
}
function workshop(){
 coat('oak',0,-.133,0,16.05,.331,9.38,oak)
 for(const x of [-5.866,1.486,6.731])coat('barnwood',x,1.849,-2.61,3.092,3.72,.151,oak)
 coat('oak',4.01,3.774,1.733,4.45,.246,5.799,dark)
 for(const x of [1.963,6.063])coat('clapboard',x,1.798,1.672,.148,3.672,5.684,dark)
 coat('barnwood',4.032,1.788,-1.014,4.171,3.666,.11,0x653f23)
 windowBay(4.06,2.32,-.894,2.372,1.741,cream,true)
 for(const x of [2.497,5.611])lantern(x,2.933,2.614)
 for(const x of [3.18,4.846]){
   for(const z of [.727,3.573])box(x,.536,z,.188,1.041,.22,iron)
   box(x,1.016,2.15,.184,.327,3.836,steel)
 }
 for(let i=0;i<8;i++)cyl(4.02,1.095,.63+.443*i,.144,1.647,0x9c9384,.144,12,0,PI/2)
 coat('oak',4.178,1.396,2.307,.937,.331,4.207,0xd99553)
 // Cast-iron bandsaw housing with brass pulley and sawdust hood.
 box(3.009,1.659,1.173,.303,3.153,.439,pine)
 box(3.748,2.914,1.173,1.667,.328,.411,pine)
 cyl(4.38,2.598,1.239,.556,.25,steel,.556,20,PI/2)
 cyl(4.38,2.598,1.419,.427,.13,iron,.427,20,PI/2)
 for(let j=0;j<4;j++)box(4.38,2.598,1.513,.817,.058,.044,gold,0,0,j*PI/4)
 cyl(4.38,2.598,1.562,.118,.087,copper,.118,12,PI/2)
 for(const s of sides)box(4.38+.511*s,1.986,1.251,.046,1.327,.053,steel)
 doors(4.743)
}
const copper=0xb15c2a
function walls(){
 // Rounded courses interlock at the exposed log ends. Both long walls
 // include a framed opening towards the river and a door to the yard.
 for(let j=0;j<18;j++){
   const y=.186+j*.351,tone=[0xa63d2a,0xb64a2d,0xa53725,0xb14329][j%4]
   if(j<10){
     cyl(-3.117,y,4.45,.209,10.229,tone,.208,10,0,PI/2)
     cyl(7.111,y,4.45,.209,2.216,tone,.208,10,0,PI/2)
   }else cyl(0,y,4.45,.206,16.466,tone,.209,10,0,PI/2)
   cyl(0,y,-4.45,.209,16.466,tone,.209,10,0,PI/2)
   for(const s of sides){
     cyl(s*7.97,y,0,.207,9.573,tone,.205,10,PI/2)
     for(const k of sides){
       cyl(s*7.97,y,4.784*k,.166,.037,0xdb9057,.166,11,PI/2)
       cyl(s*8.241,y,4.45*k,.164,.036,0xd38a56,.164,11,0,PI/2)
     }
   }
 }
 for(const s of sides){
   local(0,0,0,s*PI*.5,()=>{
     for(let j=-1;j<=1;j++){
       windowBay(j*2.483,3.489,8.19,1.393,2.157,cream,j!==-1)
       flowerBox(j*2.483,2.197,8.439,1.667)
       for(const k of sides)box(j*2.483+k*.984,3.492,8.287,.286,2.254,.102,pine)
     }
     for(const y of [.338,5.914,6.349])coat('oak',0,y,8.192,9.037,.197,.232,y>6?cream:dark)
     for(const k of sides){
       beam(V(k*4.458,6.293,8.269),V(0,10.314,8.269),.217,.184,dark)
       beam(V(k*3.689,6.398,8.318),V(k*1.689,8.084,8.318),.175,.188,cream)
     }
     windowBay(0,7.732,8.268,1.496,1.778,cream,true)
     coat('oak',0,9.094,8.222,2.815,.168,.292,dark)
   })
   local(0,0,0,s===1?0:PI,()=>{
     for(let j=0;j<6;j++){
       const x=(j-2.5)*2.38
       windowBay(x,4.819,4.647,1.615,1.454,cream,j%3!==1)
       if(j>=3)continue
       windowBay(x,2.042,4.636,1.444,1.591,cream,j===1)
       flowerBox(x,1.072,4.947,1.672)
       for(const k of sides)coat('barnwood',x+.931*k,2.066,4.807,.241,1.774,.131,pine)
     }
     if(s===-1)doors(4.74)
     for(let i=-3;i<=3;i++){
       const x=i*2.38
       coat('oak',x,4.94,4.743,.142,2.372,.149,cream)
       if(i<=0)coat('oak',x,1.964,4.752,.165,3.777,.135,dark)
     }
     box(0,5.966,4.763,16.029,.191,.307,cream)
     box(0,3.879,4.69,15.662,.162,.189,dark)
     for(let j=-6;j<=6;j++){
       const x=j*1.214
       box(x,5.992,4.967,.169,.274,.775,oak)
       beam(V(x,5.603,4.77),V(x,5.974,5.218),.131,.134,dark)
     }
     box(0,6.44,5.272,6.875,1.498,.289,dark)
     box(0,6.444,5.437,6.594,1.294,.085,gold)
     banner('PINE MILL',6.388,0,6.447,5.487,'#163f39','#ffebb6')
     for(const k of sides){
       lantern(k*3.648,6.29,5.118)
       lantern(k*7.536,3.027,4.841)
       box(k*7.694,3.231,4.711,.12,6.174,.131,iron)
     }
   })
 }
}
function roof(){
 local(0,0,0,PI/2,()=>gableRoof(9.34,16.449,6.239,3.986,slate,'slate',0xb05731,.548))
 for(const s of sides){
   for(const k of [-1,1])local(3.196*k,0,s*3.476,s===1?0:PI,()=>{
     coat('clapboard',0,7.895,-.478,2.454,2.007,1.942,0xa34223)
     windowBay(0,8.056,.49,1.388,1.184,cream,true)
     for(const i of sides)box(1.072*i,7.989,.551,.145,1.676,.123,dark)
     gableRoof(2.533,1.889,8.845,.932,pine,'galvanized',cream,.184)
     box(0,7.262,.716,2.753,.168,.452,oak)
   })
   coat('oak',0,5.903,s*5.198,17.147,.152,.174,dark)
   cyl(0,6.037,s*5.322,.092,17.192,steel,.092,12,0,PI/2)
 }
 // Ridge ventilator, louvered faces, weather vane and capped brick flue.
 coat('clapboard',0,10.886,0,2.286,2.549,2.036,0xa65835)
 for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
   const face=i%2?1.174:1.05
   box(0,11.191,face,1.493,1.289,.106,cream)
   box(0,11.192,face+.059,1.266,1.071,.056,dark)
   for(let j=0;j<5;j++)box(0,10.814+j*.187,face+.101,1.222,.068,.169,oak,0,.259)
 })
 box(0,12.07,0,2.873,.201,2.676,cream)
 cyl(0,12.779,0,2.013,1.309,pine,.174,4,0,0,PI/4)
 cyl(0,13.946,0,.061,1.484,iron)
 ball(0,14.606,0,.252,.291,.251,gold)
 box(0,14.214,0,2.166,.062,.067,gold)
 cyl(1.01,14.213,0,.243,.517,gold,0,4,0,-PI/2)
 for(const k of sides)box(-.825,14.213+k*.119,0,.552,.219,.084,copper,0,0,k*-.372)
 coat('brick',-5.933,9.776,-.948,1.446,5.736,1.499,0x95402e)
 for(const h of [9.944,11.418,12.318])box(-5.933,h,-.948,1.596,.148,1.645,h>12?cream:iron)
 coat('stone',-5.933,12.706,-.948,1.828,.269,1.846,0xc1aa93)
 for(const k of sides){
   cyl(-5.933,13.063,-.948+k*.411,.301,.657,copper,.295,12)
   cyl(-5.933,13.369,-.948+k*.411,.344,.14,dark,.344,12)
   cyl(-5.933,13.441,-.948+k*.411,.269,.012,iron,.269,12)
 }
}
function boardwalk(){
 landing(0,0,5.804,29.771,2.64,ground)
 landing(10.914,0,.23,5.957,8.859,ground)
 landing(-10.372,0,.23,4.751,8.856,ground)
 for(const [a,b] of [[-14.79,-7.926],[1.66,7.499],[7.6,14.78]])balcony(V(a,.005,7.066),V(b,.005,7.066))
 balcony(V(-12.635,0,-3.992),V(-12.635,0,4.634))
 balcony(V(13.775,0,-3.992),V(13.775,0,4.634))
 for(const x of [-14.526,-8.118,1.959,14.476])lampPost(x,0,6.952,1.857)
 for(const x of [-6,-3.574,-1.146,.961])flowerBox(x,.479,7.129,2.076)
 for(const x of [-7.689,1.584]){
   box(x,.55,6.995,.176,1.224,.166,dark)
   beam(V(x,.956,6.988),V(x,.179,5.407),.085,.083,iron)
 }
 balcony(V(-7.752,.004,6.982),V(1.641,.004,6.982))
 for(let i=0;i<8;i++){
   const x=-14.451+i*4.123
   for(const z of [2.938,6.554]){
     const foot=Math.min(-2.3,ground(x,z)-.61)
     coat('oak',x,foot/2,z,.587,-foot,.607,dark)
     coat('ashlar',x,foot+1.477,z,1.094,3.472,1.156,0x968175)
     for(const h of [-.697,-4.207,-7.922])box(x,h,z,.694,.261,.717,iron)
     for(const k of sides)if(i>0&&k<0||i<7&&k>0)beam(V(x,-2.831,z),V(x+k*1.918,-.468,z),.294,.293,oak)
     if(i<7&&z>5){
       beam(V(x,-6.751,z),V(x+4.123,-2.48,z),.258,.25,oak)
       beam(V(x,-2.48,z),V(x+4.123,-6.751,z),.251,.25,oak)
     }
   }
 }
 for(const z of [2.938,6.554])coat('oak',0,-.456,z,29.636,.575,.634,oak)
 for(let x=-7.766;x<8;x+=3.88)coat('ashlar',x,-4.772,4.012,1.485,9.468,1.713,0x897460)
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
   log(10.926+.119*cos(i),.618+j*.747,5.571+.879*(i+j*.5-1.5),5.63+.343*sin(i+j),.453,j*7+i)
 }
 for(const x of [8.846,13.004]){
   coat('oak',x,.096,5.532,.436,.17,3.739,honey)
   for(const k of sides)box(x,1.075,5.512+k*1.268,.11,2.713,.099,iron,0,-k*.517)
   box(x,2.594,5.511,.11,.087,1.055,iron)
 }
 for(let j=0;j<7;j++)for(const z of [4.922,5.778]){
   coat('oak',-10.867,.145+j*.219,z,4.025,.219,.796,j%2?honey:0xc58d51)
 }
 for(const x of [-12.327,-9.418])box(x,.823,5.348,.122,1.609,1.761,iron)
 pedestrian(6.617,.013,5.952,-.546,15,'miller')
 pedestrian(-8.499,.015,4.318,1.952,8,'miller')
 flight(V(1.875,1.318,-6.892),V(1.875,0,-4.401),2.18,ground)
}
function hoist(){
 const yellow=0xe8a122
 local(12.941,0,-4.403,0,()=>{
   coat('ashlar',0,.417,0,2.632,1.079,2.659,0x978674)
   cyl(0,1.104,0,1.263,.442,iron,1.263,16)
   cyl(0,1.376,0,1.138,.157,yellow,1.138,16)
   for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
     box(.662,4.798,.665,.219,6.866,.226,yellow)
     for(let j=0;j<4;j++){
       box(0,1.497+j*1.612,.669,1.466,.123,.16,steel)
       beam(V(-.661,1.54+j*1.612,.657),V(.661,3.145+j*1.612,.657),.135,.134,yellow)
     }
   })
   box(0,8.05,0,2.527,.411,2.577,iron)
   box(0,8.346,0,2.641,.213,2.68,yellow)
   // Riveted lattice jib and a glazed operator's cab on the river side.
   for(const k of sides){
     for(const h of [8.544,9.487])box(.5*k,h,-2.156,.159,.187,11.272,yellow)
     for(let i=0;i<10;i++){
       const z=-7.711+i*1.106
       beam(V(.5*k,8.616,z),V(.5*k,9.411,z+1.106),.124,.128,iron)
       box(.5*k,9.021,z,.107,.891,.108,steel)
       cyl(.623*k,8.552,z,.064,.099,iron,.062,7,0,PI/2)
     }
     beam(V(.43*k,9.457,-.64),V(.43*k,11.884,0),.153,.153,yellow)
     beam(V(.43*k,9.457,.64),V(.43*k,11.884,0),.153,.153,yellow)
     for(const z of [-7.58,-4.551,3.246])beam(V(.438*k,11.858,0),V(.478*k,9.546,z),.053,.056,iron)
   }
   cyl(0,11.851,0,.25,1.158,steel,.247,12,0,PI/2)
   box(0,7.566,2.628,1.83,1.69,1.454,steel)
   for(const s of sides)box(.662*s,7.554,2.628,.177,1.765,1.536,yellow)
   box(1.261,7.145,.194,1.621,2.324,2.126,yellow)
   windowBay(1.257,7.471,1.269,1.16,1.288,iron,true)
   local(2.091,7.479,.151,PI*.5,()=>windowBay(0,0,0,1.63,1.242,iron,false))
   box(1.249,8.366,.173,1.885,.161,2.437,iron)
   for(const s of sides){
     box(.423*s,4.64,1.01,.084,6.655,.09,iron)
     for(let i=0;i<3;i++)box(s*.423,2.064+i*2.652,.826,.088,.094,.41,iron)
   }
   for(let j=0;j<16;j++)cyl(0,1.679+j*.395,1.058,.047,.873,gold,.048,8,0,PI/2)
   for(let i=-2;i<=2;i++)box(.31*i,7.56,3.375,.142,1.39,.035,iron,0,0,-.18)
   for(const z of [-4.061,-3.191]){
     cyl(0,8.428,z,.331,1.32,iron,.331,14,0,PI/2)
     for(const s of sides)cyl(.695*s,8.428,z,.216,.132,gold,.216,10,0,PI/2)
   }
 })
}
function machinery(){
 const lift=new T.Group(),ropes=new T.Group(),wheel=new T.Group()
 lift.name='Pine Mill timber sling';wheel.name='Pine Mill waterwheel'
 for(let i=0;i<4;i++)for(const z of [-.36,.36])coat('oak',0,i*.224,z,4.76,.217,.692,i%2?honey:0xf1b967)
 for(const s of sides){
   for(const k of sides){
     box(s*1.533,.348,k*.737,.121,1.006,.061,iron)
     beam(V(s*1.533,.803,k*.721),V(0,1.964,k*.319),.073,.074,iron)
   }
   box(s*1.533,-.156,0,.15,.104,1.539,iron)
 }
 box(0,2.067,0,.327,.423,1.053,gold)
 bake(lift,false)
 for(const s of sides)cyl(0,-.5,s*.437,.036,1,iron,.036,8)
 bake(ropes,false)
 lift.position.set(x0+12.941,0,z0-8.029)
 ropes.position.set(lift.position.x,y0+8.434,lift.position.z)
 // Each paddle sits between two segmented wooden rims. Steel hoops,
 // radial spokes and individual bolts revolve with the bucket boards.
 for(let j=0;j<20;j++){
   const a=TAU*j/20
   for(const s of sides){
     const z=s*1.376
     coat('oak',4.273*cos(a),4.273*sin(a),z,.574,1.384,.212,dark,0,0,a)
     box(4.058*cos(a),4.058*sin(a),z*1.092,.069,1.304,.058,brass,0,0,a)
     cyl(4.29*cos(a),4.29*sin(a),z*1.141,.11,.154,iron,.11,8,PI/2)
     if(j%2===0)coat('oak',2.154*cos(a),2.154*sin(a),z,4.216,.246,.251,oak,0,0,a)
   }
   coat('oak',4.568*cos(a),4.568*sin(a),0,.941,.166,2.929,j%2?oak:0xb47338,0,0,a+.164)
   coat('oak',4.053*cos(a),4.053*sin(a),0,.131,1.312,2.616,0x613622,0,0,a)
 }
 cyl(0,0,0,.896,3.714,dark,.896,20,PI/2)
 for(const s of sides){
   batch(new T.TorusGeometry(4.544,.081,6,52),iron,0,0,s*1.467,1,1,1)
   cyl(0,0,s*1.611,1.014,.225,iron,1.014,20,PI/2)
   cyl(0,0,s*1.796,.766,.209,copper,.766,18,PI/2)
   for(let i=0;i<10;i++)cyl(.595*sin(i*PI/5),.595*cos(i*PI/5),1.934*s,.078,.151,gold,.078,7,PI/2)
 }
 wheel.position.set(-113,4.446,-42.619)
 bake(wheel,false)
 scene.add(lift,ropes,wheel)
 anim.push(t=>{
   wheel.rotation.z=-.269*t
   lift.position.y=y0+3.325+1.332*sin(t*.54)
   ropes.scale.y=ropes.position.y-lift.position.y-2.218
 })
}
export function mills(){
 local(x0,y0,z0,0,()=>{
   walls();workshop();roof();boardwalk();hoist()
   // A continuous axle runs from the wheel back into the mill.
   cyl(-3,-4.474,7.808,.373,9.078,iron,.373,18,PI/2)
   for(const z of [7.448,11.677]){
     for(const k of sides){
       coat('ashlar',-3+2.446*k,-9.233,z,1.307,3.526,1.281,0x9d9587)
       beam(V(-3+2.446*k,-7.985,z),V(-3,-4.478,z),.404,.39,dark)
     }
     box(-3,-7.697,z,5.484,.279,.428,oak)
     cyl(-3,-4.474,z,.684,.627,steel,.682,18,PI/2)
     cyl(-3,-4.474,z+.321,.483,.113,gold,.483,14,PI/2)
   }
   for(const x of [11.25,14.55]){
     coat('ashlar',x,.084,-8.029,.714,.653,2.934,0x9a826c)
     coat('oak',x,.522,-8.029,.495,.258,2.741,dark)
   }
   for(let i=0;i<4;i++)log(10+i*.66,-8.722,8.223+i*1.047,5.94+.266*i,.462,i)
 })
 bake()
 machinery()
}
