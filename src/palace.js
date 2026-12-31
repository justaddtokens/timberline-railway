import {T,V,box,beam,cyl,lump,ball,arch,local,scene,batch,finish,PI,TAU,cos,sin,abs,max,min,smooth,clamp,bake} from './world.js'
import {coat,drum,halo,banner} from './finishes.js'
import {windowBay,lantern} from './shops.js'
import {byId} from './routes.js'
import {height} from './land.js'
import {plant,boulder} from './wilderness.js'
import {effectsBus,gateSound} from './sound.js'

const limestone=0xc39a75,marble=0xffe1b0,slate=0x27436b,stout=0x503328,stone=0x95705c
const bronze=0x9d5729,gold=0xfabe4c,wine=0x98203b,indigo=0x1e3862,iron=0x322e36
const both=[-1,1],gates=[],chimes=[],pools=[]
const base=19.72
const masonry=(x,y,z,w,h,d,tint=limestone,turn=0)=>coat('ashlar',x,y,z,w,h,d,tint,turn)
const lamp=(x,y,z,w,h,d,c=0xffc55c)=>coat('light',x,y,z,w,h,d,c)

// Leaded lancets and the circular tracery over the railway share a palette
// but have different glazing patterns. They emit light even in the vault.
const glass={}
function pane(round,alternate){
 const key=round?'rose':alternate?'ruby':'azure'
 if(glass[key])return glass[key]
 let map=null
 if(typeof document!=='undefined'){
   const canvas=document.createElement('canvas'),n=512
   canvas.width=canvas.height=n
   const ctx=canvas.getContext('2d')
   ctx.translate(256,256)
   const colors=['#237bbc','#4bd5ce','#e84f40','#e9ae45','#ffe78e','#2b4784','#833e86','#92daff']
   function line(fill,width=4){
     ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=width;ctx.strokeStyle='#291b29';ctx.stroke()
   }
   function disk(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,TAU);line(c)}
   function star(x,y,r,c){
     ctx.beginPath()
     for(let j=0;j<16;j++){
       const a=TAU*j/16,s=j%2?r*.42:r
       ctx.lineTo(x+s*cos(a),y+s*sin(a))
     }
     ctx.closePath();line(c,3)
   }
   ctx.fillStyle='#14365c';ctx.fillRect(-256,-256,512,512)
   if(!round){
     for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
       const x=i*52,y=j*69+(i%2)*34.5
       ctx.beginPath();ctx.moveTo(x-52,y);ctx.lineTo(x,y-34.5);ctx.lineTo(x+52,y);ctx.lineTo(x,y+34.5);ctx.closePath()
       const tone=(abs(i)*5+abs(j)*3)%7
       line(colors[(alternate?[2,6,3,2,0,4,5]:[0,7,5,1,0,3,5])[tone]],5)
     }
     for(let k of both){
       ctx.fillStyle='#f5b749';ctx.fillRect(k*218-6,-256,12,512)
       for(let j=-5;j<=5;j++)disk(k*239,j*51,14,j%2?'#e86037':'#fee488')
     }
     ctx.scale(.77,.37)
   }
   for(const [r,c] of [[252,'#efbc61'],[238,'#552348'],[214,'#f5c761'],[204,'#172e61']])disk(0,0,r,c)
   for(let i=0;i<24;i++){
     ctx.rotate(PI/12)
     disk(0,225,11,i%2?'#60caff':'#ef6953')
     if(i%2)continue
     ctx.beginPath();ctx.moveTo(0,19);ctx.bezierCurveTo(-59,138,-48,174,0,202)
     ctx.bezierCurveTo(48,174,59,138,0,19);line(colors[i%3+1])
     ctx.beginPath();ctx.ellipse(0,134,15,47,0,0,TAU);line(i%3?'#ffe592':'#6cdbff',3)
     disk(0,85,12,'#fff6ba')
   }
   disk(0,0,68,'#f7c056');disk(0,0,58,'#a32844')
   star(0,0,57,'#ffeb98');disk(0,0,14,'#fffde4')
   map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 }
 glass[key]=finish(round?new T.CircleGeometry(.5,48):new T.PlaneGeometry(),new T.MeshBasicMaterial({map}))
 return glass[key]
}
function rose(x,y,z,r){
 cyl(x,y,z,r+.181,.19,marble,r+.181,40,PI/2)
 cyl(x,y,z+.083,r+.059,.17,bronze,r+.059,40,PI/2)
 batch(pane(true),0xffffff,x,y,z+.176,2*r,2*r,1)
 halo(x,y,z+.241,3.6*r)
}
function lancet(x,y,z,h,alt){
 local(x,y,z,0,()=>{
   const r=h*.236
   box(0,h/2,0,r*2+.31,h+.28,.245,stout)
   batch(pane(false,alt),0xffffff,0,h/2,.139,r*2,h,1)
   for(let k of both){
     box(k*(r+.136),h/2,.086,.24,h+.39,.368,marble)
     box(k*(r+.136),h,.11,.37,.211,.413,gold)
   }
   for(let j of [-1,0,1])box(j*r*.568,h/2,.181,.058,h,.067,iron)
   for(let j=1;j<=2;j++)box(0,j*h/3,.181,r*2,.065,.067,iron)
   box(0,-.107,.117,2*r+.873,.283,.617,marble)
   rose(0,h,.035,r)
 })
}
function crest(x,y,z,scale=1){
 local(x,y,z,0,()=>{
   const u=scale
   box(0,-.31*u,0,1.501*u,.204*u,.11*u,gold)
   for(const k of [-1,0,1]){
     box(.535*k*u,.029*u,0,.394*u,.77*u,.105*u,gold,0,0,-.39*k)
     ball(k*.687*u,(k?.44:.596)*u,0,.24*u,.24*u,.17*u,0xffdc79)
   }
   box(0,-.157*u,.073*u,.224*u,.224*u,.056*u,0xb0203c,0,0,PI/4)
 })
}
function standard(x,y,z,tint,size=1){
 local(x,y,z,0,()=>{
   const u=size
   box(0,0,0,2.17*u,4.71*u,.092,bronze)
   box(0,0,.044,1.98*u,4.526*u,.08,tint)
   box(0,-1.571*u,.025,1.526*u,1.526*u,.084,tint,0,0,PI/4)
   for(let j of both){
     box(.875*j*u,0,.107,.037,4.12*u,.03,gold)
     ball(1.31*j*u,2.36*u,0,.193,.193,.193,gold)
   }
   cyl(0,2.36*u,0,.068,2.67*u,gold,.068,8,0,PI/2)
   crest(0,.11*u,.158,.823*u)
   box(0,-1.228*u,.111,.24*u,.24*u,.049,gold,0,0,PI/4)
 })
}

function tower(x,z,h,r){
 local(x,0,z,0,()=>{
   const n=24
   drum('ashlar',0,h*.5-3.8,0,r,h+7.6,limestone,r,n)
   drum('ashlar',0,-.1,0,r+.63,3.3,stone,r,n)
   for(const y of [1.521,h*.51,h-1.08,h+.52])cyl(0,y,0,r+.174,.286,marble,r+.174,n)
   for(let j=0;j<12;j++)local(0,0,0,TAU*(j+.5)/12,()=>{
     box(0,h-1.283,r+.145,.536,1.26,.703,marble)
     box(0,h-.754,r+.37,.641,.46,.82,stone)
     for(let y=h-4.689;y>=3.4;y-=6.72){
       if(j%2&&r<4)continue
       const z=r*.992
       box(0,y,z,1.166,2.604,.18,stout)
       cyl(0,y+1.246,z,.583,.183,stout,.583,14,PI/2)
       coat((j+Math.floor(y))%4?'amber':'blue',0,y,z+.097,.846,2.348,.064)
       cyl(0,y+1.175,z+.127,.439,.053,0xdfa957,.439,14,PI/2)
       box(0,y,z+.19,.084,2.393,.064,marble)
       box(0,y+.519,z+.19,1,.081,.064,marble)
       box(0,y-1.321,z+.123,1.553,.219,.554,marble)
       arch(0,y+1.175,z+.096,.595,.193,.317,marble,9)
     }
   })
   cyl(0,h-.21,0,r,1.34,stone,r*1.166,n)
   drum('ashlar',0,h+1.039,0,r*1.166,1.242,marble,r*1.166,n)
   for(let i=0;i<16;i++)local(0,h,0,i*TAU/16,()=>box(0,.996,r*1.159,.279,1.009,.117,stout))
   cyl(0,h+1.73,0,r*1.36,.24,bronze,r*1.36,n)
   drum('slate',0,h+2.85,0,r*1.36,2.16,slate,r*.945,n)
   const length=2.32*r,top=h+3.923+length
   drum('slate',0,h+3.923+length/2,0,r*.972,length,0x365479,.117,n)
   for(let t of [.035,.32,.62,.84])cyl(0,h+3.923+length*t,0,r*.984*(1-t)+.18,.147,t===.035?gold:0x517299,r*.986*(1-t)+.105,n)
   for(let i=0;i<8;i++)local(0,0,0,i*PI/4,()=>beam(V(0,h+3.864,r*.982),V(0,top,.083),.067,.067,0x728294))
   cyl(0,top+1.56,0,.086,3.46,bronze)
   ball(0,top,0,.881,.98,.881,gold)
   ball(0,top+3.36,0,.284,.284,.284,gold)
   for(let i=0;i<8;i++){
     const z1=.445*sin(i*.778),z2=.445*sin((i+1)*.778)
     box(.402*i+.206,top+2.43+.136*sin(i*.786),(z1+z2)*.5,Math.hypot(.402,z2-z1)+.039,1.392-.043*i,.114,i===1?gold:wine,-Math.atan2(z2-z1,.402))
   }
 })
}


// The track runs east to west. Local +Z faces out of each gatehouse.
function gatehouse(side){
 local(21*side,0,0,side*PI/2,()=>{
   for(let k of both){
     masonry(k*9.99,6.12,0,11.52,15.08,3.252)
     for(const j of both){
      masonry(5.47*k,6.806,1.74*j,2.311,14.85,1.357,stone)
      for(let y of [1,5.76,11.58,13.76])box(5.47*k,y,j*1.74,2.63,.422,1.737,marble)
     }
     lantern(k*5.49,4.85,2.473)
     standard(8.156*k,7.176,1.747,k>0?wine:indigo,1.221)
     for(const j of both)box(4.323*k,3.031,2.498*j,.651,6.27,.458,marble)
     masonry(3.63*k,9.186,0,1.532,2.149,3.199,stone)
   }
   masonry(0,11.969,0,9.129,4.673,3.245)
   for(let j of both)local(0,0,2.012*j,j<0?PI:0,()=>{
     arch(0,5.945,.37,4.329,.784,1.55,marble,23)
     arch(0,5.945,1.16,4.399,.272,.19,bronze,25)
     for(let k of both)box(k*4.243,5.917,.771,1.023,.463,1.825,marble)
     box(0,10.421,1.244,.819,1.128,.484,gold)
     for(let i=-1;i<=1;i++)rose(i*2.602,12.434,.274,i===0?1.24:.766)
     box(0,13.888,.079,12.851,.398,1.429,marble)
     for(let i=-4;i<=4;i++){
       box(i*1.399,14.566,.099,.849,.973,1.229,limestone)
       box(i*1.399,15.083,.099,.992,.196,1.311,marble)
     }
   })
   // Pitched cap and narrow watchtowers flank the great arch.
   for(const k of both){
     drum('ashlar',6.096*k,7.4,1.828,1.386,16,stone,1.386,16)
     for(let y of [1.09,6.2,12.42,15.2])cyl(6.096*k,y,1.828,1.512,.357,marble,1.512,16)
     drum('slate',6.096*k,17.587,1.828,1.938,4.52,slate,.116)
     ball(6.096*k,19.85,1.828,.538,.657,.538,gold)
     lantern(6.08*k,6.847,3.291)
   }
 })
}
function curtain(side){
 local(0,0,16*side,side<0?PI:0,()=>{
  masonry(0,5.836,0,38.61,15.95,2.814)
  for(let y of [.6,5.729,12.942,13.986])box(0,y,0,38.248,.371,3.097,marble)
  for(let i=-3;i<=3;i++){
    const x=5.247*i
    masonry(x,6.774,1.491,.873,14.132,.951,stone)
    for(let y of [.888,6.065,13.347])box(x,y,1.628,1.224,.355,1.286,marble)
    if(i<3){
      lancet(x+2.624,7.578,1.486,3.562,i%2)
      if(i===-1||i===0)standard(x+2.624,3.931,1.601,i?wine:indigo,.817)
      else windowBay(x+2.624,3.63,1.438,1.262,2.035,stout,i%2)
    }
  }
  for(let j=-9;j<=9;j++){
    box(j*1.827,14.578,0,1.112,1.08,2.764,limestone)
    box(j*1.827,15.139,0,1.245,.138,2.874,marble)
    box(j*1.827,13.401,1.49,.403,.859,.461,stone)
  }
 })
}
function stationShell(){
 for(const k of both){
   gatehouse(k);curtain(k)
   for(let j of both)tower(21*k,16*j,j<0?25:20,4.718)
 }
 // South entrance and fanlight above the public staircase.
 local(0,0,18.079,0,()=>{
   arch(0,3.959,0,2.791,.543,.941,marble,23)
   cyl(0,3.936,0,2.521,.381,stout,2.521,32,PI/2)
   rose(0,4.077,.321,1.968)
   for(let k of both){
     masonry(2.808*k,2.15,0,.615,4.65,1.114,marble)
     coat('barnwood',1.246*k,2.287,.589,2.473,4.261,.334,stout)
     for(let y of [.902,2.228,3.707]){
       box(1.391*k,y,.804,2.142,.164,.133,iron)
       for(let j=0;j<4;j++)ball(k*(.53+j*.576),y,.899,.086,.086,.068,gold)
     }
     ball(.411*k,2.09,.867,.261,.267,.188,gold)
     lantern(2.959*k,3.421,.654)
   }
 })
 // Central keep behind the glazed station, clear of both side galleries.
 tower(0,-20.931,32.1,6.249)
 for(let k of both)tower(k*10.51,-19.37,22.17,3.419)
 for(let k of both){
   coat('slate',0,15.062,6.644*k,38.84,.325,14.427,0x3e5980,0,k*.339)
   for(let j=-6;j<=6;j++)box(j*3.141,15.253,6.644*k,.109,.159,14.423,0x9b8452,0,k*.339)
   box(0,17.569,.13*k,39.18,.321,.351,bronze)
   // Broad flights to the public entrance on the south parapet.
   for(let i=0;i<25;i++){
     const z=17.35+i*.816
     box(5.016*k,-1.31-i*.413,z,.472,3.417,1.012,stone)
     if(k===1)coat('ashlar',0,-1.665-i*.413,z,9.731,3.361,.901,marble)
     if(i%4===0)lantern(5.03*k,.802-i*.413,z)
   }
 }
 // Fill the triangular roof ends a course at a time.
 for(let i=0;i<10;i++)for(const k of both)masonry(19.118*k,13.569+.385*i,0,1.248,.399,22.31-2.183*i,stone)
 for(let i=-5;i<=5;i++){
   cyl(i*3.438,18.061,0,.074,1.129,bronze)
   ball(i*3.438,18.636,0,.355,.474,.355,gold)
 }
}
function chandelier(x,z){
 local(x,0,z,0,()=>{
  cyl(0,10.876,0,.064,7.134,bronze)
  for(let j=0;j<10;j++)local(0,0,0,j*TAU/10,()=>{
    box(0,7.436,1.206,.799,.216,.161,bronze)
    box(0,7.496,1.206,.793,.06,.19,gold)
    if(j%2===0)beam(V(0,9.069,0),V(0,7.472,1.191),.038,.042,gold)
    cyl(0,7.753,1.202,.083,.402,0xffdf9c)
    lamp(0,8.039,1.202,.103,.218,.103,0xffed93)
    halo(0,8.054,1.202,1.036)
    lump(0,7.167,1.206,.143,.424,.161,0xffcd67)
  })
  ball(0,7.28,0,.437,.447,.437,gold)
  halo(0,7.887,0,4.71)
 })
}
function column(x,z){
 masonry(x,3.012,z,.959,5.9,.959,stone)
 for(let k of both){
   cyl(x+.467*k,3.159,z,.219,5.789,marble,.219,12)
   cyl(x,3.159,z+.467*k,.219,5.789,marble,.219,12)
 }
 for(let [y,w,h,c] of [[.495,1.726,.617,stone],[.972,1.479,.315,marble],[1.216,1.358,.119,gold],[5.064,1.327,.174,gold],[5.352,1.561,.348,marble],[5.658,1.854,.294,stone]]){
  box(x,y,z,w,h,w,c)
 }
}
function guard(x,z,turn){
 local(x,.482,z,turn,()=>{
   for(let k of both){
     box(.199*k,.437,0,.226,.793,.283,0x556079)
     box(.199*k,.164,.071,.268,.214,.426,iron)
     ball(.402*k,1.461,0,.431,.422,.612,0xaeb8c7)
     cyl(.467*k,1.134,.049,.123,.69,slate)
   }
   cyl(0,1.177,0,.414,.924,indigo,.457,10)
   box(0,1.158,.422,.638,.754,.102,wine)
   crest(0,1.286,.509,.289)
   cyl(0,.942,0,.457,.099,bronze,.449)
   ball(0,1.927,0,.785,.874,.791,0x99a5b3)
   box(0,1.992,.373,.53,.118,.083,iron)
   for(let j=-2;j<=2;j++)box(j*.076,1.818,.383,.032,.139,.05,iron)
   lump(0,2.475,-.088,.225,.655,.584,wine)
   cyl(-.605,1.573,.091,.047,3.161,bronze)
   cyl(-.605,3.297,.091,.139,.478,gold,.001,6)
 })
}


function passenger(x,z,i){
 local(x,.495,z,PI+.27*sin(x),()=>{
   const coatColor=[0x357686,0xb84034,0x735492,0xe49a36,0x375087][i]
   const skin=[0xf0be95,0xbc7657,0x9d6548,0xe4a774,0xffd3ab][i]
   for(let s of both){
     cyl(.136*s,.346,0,.102,.611,indigo,.128)
     box(.136*s,.083,.068,.209,.168,.369,iron)
     cyl(.356*s,.896,0,.094,.533,coatColor,.138,10,0,.125*s)
     ball(.395*s,.636,.039,.194,.226,.187,skin)
   }
   cyl(0,.889,0,.337,.793,coatColor,.248,16)
   for(let h of [.731,.9,1.063])ball(0,h,.31,.059,.061,.058,gold)
   cyl(0,1.224,0,.277,.127,i%2?wine:marble,.267)
   ball(0,1.523,0,.597,.639,.602,skin)
   for(let s of both)ball(.105*s,1.526,.268,.061,.084,.043,iron)
   cyl(0,1.754,0,.381,.067,iron,.382,18)
   cyl(0,1.893,0,.267,.24,i%2?stout:indigo,.227,18)
   cyl(0,1.811,0,.279,.064,gold,.279,18)
   box(.731,.326,0,.543,.584,.399,i%2?0x895137:0x35736a)
   for(let s of both){
     box(.731+s*.162,.326,0,.055,.618,.437,gold)
     box(.731+s*.096,.69,0,.029,.142,.072,stout)
   }
   box(.731,.756,0,.231,.044,.073,stout)
 })
}
function greatHall(){
 // The rail head is 0.28 above the paving. Platform edges stay outside the gauge.
 coat('tile',0,-.485,0,46.771,.926,34.35,0xb79874)
 for(let side of both){
  local(0,0,0,side===1?0:PI,()=>{
   coat('ashlar',0,.128,8.43,39.068,.433,12.48,stone)
   coat('tile',0,.365,8.43,39.21,.126,12.53,0xe0b782)
   for(let z of [2.31,2.562,5.64,9.34])box(0,.441,z,39.125,.046,.132,gold)
   box(0,.443,4.016,35.88,.042,2.357,wine)
   for(let k of both)box(0,.478,4.016+1.034*k,35.87,.041,.087,gold)
   for(let j=-19;j<=19;j++)box(j*.901,.482,4.014,.364,.048,.364,0xffc66c,PI/4)
   // Paired transepts along a double-height passenger gallery.
   for(const x of [-16,-8,0,8,16]){
     column(x,8.13)
     lantern(x,3.559,7.111)
     local(x,8.88,7.016,PI,()=>standard(0,0,0,(x%16===0)!==(side===1)?wine:indigo,.883))
     for(let k of both){
       box(x+k*.414,9.531,7.944,.101,7.111,.479,marble)
     }
   }
   for(let j=0;j<4;j++){
     let x=-12+j*8
     arch(x,5.621,8.13,3.936,.695,1.104,marble,20)
     arch(x,5.621,7.514,3.791,.161,.164,gold,21)
     for(let k of both)local(x+k*1.813,2.092,14.248,PI,()=>lancet(0,0,0,6.431,j%2))
     box(x,9.852,8.092,7.663,.391,1.29,marble)
     for(let i=-4;i<=4;i++)cyl(x+i*.713,10.642,8.066,.123,1.24,stone)
     box(x,11.3,8.109,7.327,.186,.327,gold)
     coat('oak',x,10.063,10.909,7.819,.294,5.292,stout)
     box(x,11.78,8.115,7.684,1.101,1.305,stone)
     halo(x,.501,10.134,7.4,-PI/2,7.1)
     chandelier(x,4.986)
   }
   for(let x of [-12,12]){
    for(let k of both)box(x+1.31*k,.869,6.062,.191,.836,.594,iron)
    coat('oak',x,1.091,6.061,3.646,.181,.862,0x995930)
    for(let i=0;i<3;i++)box(x,1.512+i*.236,6.462,3.648,.181,.137,stout)
   }
   for(let k of both)guard(16.063*k,5.997,PI)
   for(let i=0;i<5;i++){
     const x=-6+i*2.92
     passenger(x,side===1?4.632:5.367,i)
   }
   // Lit name boards, gilded station clock and a pair of luggage trolleys.
   local(0,0,6.725,PI,()=>{
     for(let k of both)cyl(k*2.879,7.863,0,.047,4.085,gold)
     box(0,5.93,0,7.095,1.262,.267,bronze)
     banner('ROYAL CASTLE',6.943,0,5.919,.156,'#201f3d','#ffe2a6')
   })
   for(let x of [-8,8])local(x,0,6.906,PI,()=>{
     cyl(0,5.612,0,.91,.284,bronze,.91,24,PI/2)
     cyl(0,5.612,.172,.769,.094,0xffdf91,.769,24,PI/2)
     for(let q=0;q<12;q++)box(.643*cos(q*PI/6),5.612+.643*sin(q*PI/6),.244,.158,.047,.031,stout,0,0,q*PI/6)
     for(let q of [.96,2.83])box(.273*cos(q),5.612+.273*sin(q),.256,.593,.06,.052,iron,0,0,q)
   })
  })
 }
 // Barrel vault with transverse ribs, coffered blue bays and stars.
 for(let i=3;i<19;i++){
   const a=(i+.5)*PI/22
   const z=8.074*cos(a),y=6.737+8.074*sin(a)
   box(0,y,z,38.31,.227,1.224,i%2?0x234063:indigo,0,PI/2-a)
   for(let j=-3;j<=3;j++)box(4.76*j+(i%2?1.46:0),y-.161*sin(a),z-.161*cos(a),.216,.066,.213,gold,0,PI/2-a,0)
 }
 for(let x of [-16,-8,0,8,16]){
   local(x,0,0,PI/2,()=>{
     arch(0,6.737,0,7.737,.633,.726,marble,32)
     arch(0,6.737,.001,7.393,.138,.827,gold,32)
   })
 }
 for(let x of [-13,0,13]){
   const light=new T.PointLight(0xffb766,47,16,1.77)
   light.position.set(-86+x,base+6.32,103)
   scene.add(light);pools.push(light)
 }
}

// Opening is measured along the curved branch. Include the four coaches
// behind the engine before dropping the ironwork back into its guides.
export function gateLift(progress,side){
 const s=progress+21*side
 return 10.15*smooth(-17,-5,s)*(1-smooth(30,42,s))
}
function portcullis(side){
 const gate=new T.Group()
 gate.name=side===1?'East portcullis':'West portcullis'
 gate.position.set(-86+side*21.42,base,103)
 scene.add(gate)
 for(let i=-7;i<=7;i++){
   const z=i*.527
   box(0,4.92,z,.228,8.949,.165,iron)
   cyl(0,.416,z,.022,.703,bronze,.211,5)
   for(let j=0;j<6;j++)ball(.147*side,1.361+j*1.416,z,.124,.193,.193,gold)
 }
 for(let j=0;j<6;j++)box(0,1.361+j*1.416,0,.262,.196,8.197,iron)
 bake(gate,false);gates.push({gate,side})
}
function bell(x){
 const bell=new T.Group();bell.name='Royal bell'
 bell.position.set(x-86,base+10.54,103)
 scene.add(bell)
 cyl(0,1.459,0,.069,3.692,bronze)
 box(0,-.079,0,.366,.216,1.691,stout)
 cyl(0,-.52,0,.579,.698,gold,.389,20)
 cyl(0,-1.075,0,.874,.447,0xe59937,.543,20)
 cyl(0,-1.327,0,.904,.119,gold,.911,24)
 cyl(0,-1.402,0,.787,.027,stout,.787,24)
 ball(0,-1.54,0,.343,.385,.343,bronze)
 for(let s of both)local(0,0,0,PI/2*s,()=>halo(0,-.733,.194,2.801))
 bake(bell,false);chimes.push(bell)
}
let sparkle,glow,ringTime=-99,clock=0
export function ringBells(){
 ringTime=clock
 const bus=effectsBus()
 if(!bus)return
 const audio=bus.context
 const start=audio.currentTime+.02
 for(let i=0;i<4;i++){
  const at=start+i*.218
  for(const [ratio,gain] of [[1,.075],[2.012,.025],[3.036,.012],[4.207,.009]]){
    const o=audio.createOscillator(),v=audio.createGain()
    o.frequency.value=[523.25,659.26,783.99,1046.5][i]*ratio
    v.gain.setValueAtTime(.0001,at)
    v.gain.linearRampToValueAtTime(gain,at+.018)
    v.gain.exponentialRampToValueAtTime(.0001,at+2.015)
    o.connect(v);v.connect(bus)
    o.start(at);o.stop(at+2.021)
  }
 }
}
export function royalFrame(t,train,camera){
 clock=t
 const f=byId('castle'),progress=train.branch===f?train.s-f.pickup.s:Infinity
 for(const {gate,side} of gates){
   const lift=gateLift(progress,side)
   gateSound(gate.position,gate.position.y-base,lift,camera)
   gate.position.y=base+lift
   gate.scale.y=min(1,(13.35-lift)/9.56)
   gate.visible=lift<10
 }
 const dt=t-ringTime
 for(let j=0;j<chimes.length;j++){
   const elapsed=max(0,dt-j*.211)
   chimes[j].rotation.x=.832*sin(elapsed*8)*Math.exp(-elapsed*.856)
   pools[j].intensity=47+142*Math.abs(sin(elapsed*5.2))*Math.exp(-elapsed*1.292)
 }
 sparkle.visible=dt<3.24
 if(sparkle.visible){
   const p=sparkle.geometry.attributes.position
   for(let i=0;i<p.count;i++){
     const a=(dt+i*.1703)%3.24,r=2.23+3.161*(.5+.5*sin(i*.865))
     p.setXYZ(i%37-18+sin(a+i),1.14+a*3.15,(i%2?-1:1)*(.82+r*.892+.367*sin(a*3.16+i)))
   }
   p.needsUpdate=true
   glow.opacity=1-smooth(1.434,3.211,dt)
 }
}
function starMap(){
 const data=new Uint8Array(32*32*4)
 for(let j=0;j<32;j++)for(let i=0;i<32;i++){
   const x=abs(i-15.5)/16,y=abs(j-15.5)/16
   const r=Math.hypot(x,y),rays=(1-max(x,y))*Math.exp(-min(x,y)*12)
   data.set([255,255,255,255*clamp(2*rays+Math.exp(-r*6)*.81)],(i+32*j)*4)
 }
 const map=new T.DataTexture(data,32,32)
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
export function castle(){
 local(-86,base,103,0,()=>{stationShell();greatHall()})
 bake()
 for(let side of both)portcullis(side)
 for(let x of [13,0,-13])bell(x)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(390*3),3))
 glow=new T.PointsMaterial({map:starMap(),size:.422,color:0xffdf78,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 sparkle=new T.Points(g,glow);sparkle.name='Bell stars';sparkle.position.set(-86,base,103)
 sparkle.frustumCulled=false;sparkle.visible=false;scene.add(sparkle)
 for(let side of both)for(let j=0;j<17;j++){
   const x=-86+side*(7.25+j*.82),z=124+3.91*sin(j*.244)
   const y=height(x,z)
   if(j%4===1)plant(x,y-.16,z,4.2+2.379*cos(j),1)
   else boulder(x,y-.338,z,2.19,1.49,2.3,false,j*2.41)
 }
 bake()
}
