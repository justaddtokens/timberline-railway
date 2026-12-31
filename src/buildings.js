import {flight} from './walkways.js'
import {T,V,PI,box,beam,cyl,lump,ball,local,batch,arch} from './world.js'
import {coat,halo,banner,pitched,surfacePart} from './finishes.js'
import {windowBay,flowerBox,flue,rainpipe,awning,lantern} from './shops.js'
import {lots} from './lots.js'

const cream=0xffeed1, bone=0xefd0a4, pine=0x15594e, slate=0x344c60, ink=0x223444
const brass=0xe6ab52, oak=0x915431, walnut=0x593326, rust=0xb33d2e
const sides=[-1,1],accents=[pine,0x324c76,0x99364c,0x156d78,0xa34621,0x3d6250]
const finishes={
 brick:['brick',0xc35f42,0xb76b4e,0xa14a3c],terrace:['brick',0xf0bb82,0xd48252,0xc46947],
 gable:['plaster',0xf6a282,0x71b1b2,0xffcf74,0xef9262],villa:['plaster',0xf0ad54,0xffd07b,0xf8b39a],
 shutters:['plaster',0xffd470,0xf49b6b,0xe49682],chalet:['plaster',0xf8e1c1,0xffebcc],
 porch:['plaster',0xf2ac7b,0x8cbfc2,0xf5d06f],farm:['clapboard',0xc04b36],
 warehouse:['brick',0xad5c41,0xa35936],deco:['tile',0x6cb5b6,0x8ac6ca,0xe18b71,0x61aba6]
}
export function district(area,base){
 for(const p of lots)if(p.area===area){
   const y=typeof base==='function'?base(p.x,p.z):base
   local(p.x,y,p.z,p.turn,()=>building(p,true))
 }
}

// A solid triangular end wall reaches all the way to the ridge.
export function gableRoof(w,d,y,rise,tint,tile='slate',end=cream,overhang=.32){
 const tri=surfacePart('ridge-end','plaster',()=>{
   const s=new T.Shape()
   s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.closePath()
   return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
 })
 batch(tri,end,0,y,-d/2,w,rise,d)
 const a=Math.atan2(rise,w*.5),run=w/2+overhang,slant=run/Math.cos(a)
 for(let s of sides){
   const mid=y+rise-run*.5*Math.tan(a)
   coat(tile,s*run/2,mid+.094,0,slant+.07,.202,d+.85,tint,0,0,-s*a)
   for(let k of sides)box(s*run/2,mid-.032,k*(d/2+.43),slant+.09,.222,.15,walnut,0,0,-s*a)
 }
 cyl(0,y+rise+.14,0,.12,d+.94,tint,.12,8,PI/2)
}
function canopy(w,y,z,col){
 box(0,y,z,w,.186,1.38,col,0,.067)
 box(0,y-.09,z+.689,w,.085,.071,brass)
 for(let k of sides)beam(V(k*(w*.5-.27),y-.72,.068),V(k*(w*.5-.27),y-.13,z+.48),.075,.076,ink)
}
function entry(x,y,z,col,glass=true){
 box(x,y+1.243,z+.023,1.46,2.54,.183,cream)
 box(x,y+1.163,z+.134,1.205,2.288,.134,col)
 if(glass){
   coat('amber',x,y+1.642,z+.219,.92,1.017,.06)
   box(x,y+1.603,z+.26,.936,.067,.061,col)
 }else coat('blue',x,y+1.821,z+.226,.882,.55,.04)
 for(let s of sides)box(x+s*.242,y+.648,z+.224,.421,.727,.07,walnut)
 box(x+.385,y+1.115,z+.267,.113,.223,.105,brass)
 box(x,y+.077,z+.25,1.77,.18,.673,0xe9ceb1)
}
function clock(x,y,z,r){
 cyl(x,y,z,r,.113,brass,r,20,PI/2)
 cyl(x,y,z+.073,r*.854,.07,cream,r*.854,20,PI/2)
 for(let a of [.83,-.56])box(x+.31*r*Math.sin(a),y+.31*r*Math.cos(a),z+.128,.054,.708*r,.056,ink,0,0,-a)
}
const product=[0xe5503a,0xffbc34,0x41a3a9,0x347b5a,0xf487a3,0x497aad]
function display(goods,x,w,id){
 const edge=w/2
 const colors=i=>product[(i+id)%product.length]
 if(goods==='hotel'){
   box(x,1.092,.353,w*.82,.72,.349,oak)
   box(x,1.462,.374,w*.897,.088,.433,brass)
   cyl(x,1.65,.37,.044,.321,brass)
   cyl(x,1.888,.37,.249,.216,pine,.151)
   return
 }
 if(goods==='clocks'){
   clock(x,1.65,.299,w*.357)
   return
 }
 if(goods==='skis'){
   for(let i=-2;i<=2;i++)box(x+i*w/6,1.59,.351,.132,1.688,.121,colors(i+2),0,0,.138)
   return
 }
 if(goods==='boats'){
   box(x,1.016,.321,w*.788,.244,.273,rust)
   cyl(x,1.639,.321,.026,1.231,oak)
   for(let i=0;i<6;i++){
     const span=w*(6-i)/16
     box(x+.5*span,1.227+i*.146,.321,span,.15,.073,i===2?0x67bfc1:cream)
   }
   return
 }
 if(goods==='flowers'){
   flowerBox(x,1.011,.374,w*.84)
   flowerBox(x,1.596,.374,w*.84)
   return
 }
 if(goods==='trains'){
   for(let i=0;i<2;i++){
     const b=.941+i*.834
     box(x,b,.289,w*.922,.092,.408,oak)
     box(x,b+.253,.364,w*.674,.24,.21,i?pine:rust)
     box(x-.372,b+.548,.364,.475,.377,.227,brass)
     box(x-.372,b+.75,.364,.586,.07,.283,ink)
     box(x+.471,b+.459,.364,.145,.263,.237,ink)
     for(let k of [-1,0,1])cyl(x+k*.409,b+.149,.479,.126,.067,ink,.126,8,PI/2)
   }
   return
 }
 for(let level=0;level<2;level++){
   const base=.809+level*.632
   box(x,base,.309,w-.074,.089,.421,oak)
   const count=goods==='books'?9:goods==='post'?3:5
   for(let i=0;i<count;i++){
     const pitch=(w-.144)/count,u=x-edge+.072+pitch*(i+.5),tint=colors(i+level*2)
     if(goods==='fruit'||goods==='sweets'){
       lump(u,base+.21,.335,pitch,.297,.287,goods==='fruit'?[0xffb11d,0xe15836,0x81b345][level+(x>0?1:0)]:tint)
       box(u,base+.093,.475,pitch,.117,.068,walnut)
     }else if(goods==='fabric'){
       cyl(u,base+.231,.318,pitch*.467,.341,tint,pitch*.467,8,PI/2)
     }else{
       const h=.241+((i+level)%3)*.071
       box(u,base+.056+h/2,.315,pitch*.913,h,.228,goods==='post'?0xc99351:tint)
       if(goods==='post')box(u,base+.061+h/2,.44,.057,h,.046,cream)
       if(goods==='toys')box(u,base+h+.121,.322,pitch*.534,.148,.19,brass)
     }
   }
 }
}
function store(p,accent){
 const {width:w,goods,id,name,style}=p,glass=goods==='hotel'?'cafe':goods==='books'?'display':'amber'
 const offset=(id%3===0&&style!=='deco')?-.256:0
 box(0,1.836,.034,w,3.648,.154,accent)
 entry(offset,.005,.081,accent)
 for(let s of sides){
   const a=offset+s*.838,b=s*(w/2-.333),x=(a+b)/2,span=Math.abs(b-a)
   box(x,1.711,.133,span,2.176,.129,brass)
   coat(glass,x,1.702,.212,span-.167,2.047,.068)
   box(x,.611,.198,span+.037,.182,.339,cream)
   box(x,2.365,.26,span-.048,.093,.089,accent)
   box(x,2.557,.26,.064,.349,.092,accent)
   display(goods,x,span-.09,id)
   const k=s*(w/2-.178)
   box(k,1.61,.201,.348,3.19,.369,accent)
   for(let yy of [.261,2.945])box(k,yy,.206,.436,.268,.472,bone)
   if(s===1||w>6)lantern(k,2.164,.357)
 }
 box(0,3.287,.188,w+.123,.732,.426,accent)
 box(0,3.735,.167,w+.287,.144,.529,cream)
 const titleWidth=Math.min(w*.814,4.198)
 banner(name.toUpperCase(),titleWidth,0,3.306,.423,'#'+accent.toString(16).padStart(6,'0'),'#ffecb4')
 if(style==='deco'||goods==='hotel'){
   canopy(w-.128,2.885,.663,cream)
   coat('light',0,2.837,1.394,w-.187,.061,.08,0xffcc66)
 }else if(id%4===1||style==='warehouse'||style==='chalet')canopy(w-.366,2.844,.599,accent)
 else awning(w-.539,2.789,accent)
 halo(0,.079,.871,4.49,-PI/2,2.12)
}
function residence(p,accent){
 const {width:w,id,style}=p
 const side=id%2?1:-1,porch=style==='porch'||style==='farm'
 const x=side*w*.229
 entry(x,.096,.081,accent,false)
 const px=-x
 if(style==='terrace'||style==='brick'){
   box(px,1.624,.274,2.054,2.63,.61,bone)
   windowBay(px,1.759,.606,1.57,1.602,cream,true)
   box(px,2.967,.39,2.34,.192,.918,slate)
   flowerBox(px,.779,.911,1.593)
 }else{
   windowBay(px,1.789,.071,1.551,1.65,porch?cream:accent,true)
   flowerBox(px,.823,.36,1.67)
 }
 lantern(x-side*.975,2.014,.172)
 box(x,.106,.409,2.069,.187,.972,0xdeb483)
 if(porch){
   box(0,.082,.66,w+.232,.247,1.703,0xd6a97b)
   for(let post of [-.465,0,.465]){
     box(w*post,1.602,1.31,.154,2.949,.171,cream)
     box(w*post,.482,1.31,.346,.671,.339,bone)
   }
   for(let i=1;i<9;i++)box(-side*w*i*.051, .688,1.31,.069,.875,.069,cream)
   box(-side*w*.224,1.1,1.31,w*.459,.091,.124,cream)
   canopy(w+.208,3.084,.77,accent)
 }else local(x,0,0,0,()=>canopy(1.921,2.793,.463,accent))
 if(id%3!==1)flowerBox(-side*.389,.322,.475,.61)
}
function balcony(w,y,wooden){
 const color=wooden?oak:ink,count=Math.floor(w*2.79)
 box(0,y,.478,w,.149,1.092,wooden?walnut:cream)
 for(let i=0;i<=count;i++)box((i/count-.5)*(w-.099),y+.548,.997,wooden?.158:.045,.916,.074,color)
 box(0,y+1.008,.997,w,.096,.131,color)
 for(let s of sides){
   box(s*(w/2-.063),y+1.007,.526,.081,.089,.986,color)
   beam(V(s*w*.386,y-.428,.046),V(s*w*.386,y-.027,.79),.139,.156,wooden?walnut:bone)
 }
}
function upper(p,y,level,accent){
 const {width:w,style,id,floors}=p
 const villa=style==='shutters'||style==='villa',timber=style==='chalet'||style==='farm'
 const deck=(villa&&level===1&&style!=='shutters')||(timber&&level===floors-1)||(style==='terrace'&&level===1)
 const cols=w>6.96&&!timber?3:2
 for(let i=0;i<cols;i++){
   const x=(i-(cols-1)/2)*(w/cols),on=(i+id+level*3)%5<2
   const ww=style==='deco'?w/cols-.568:villa?1.073:cols===3?1.227:1.363
   windowBay(x,y,.063,ww,deck?2.024:1.656,timber?walnut:style==='deco'?ink:cream,on)
   if(style==='brick'||style==='terrace'){
     box(x,y+1.034,.135,ww+.443,.181,.305,bone)
     box(x,y+1.102,.221,.249,.306,.23,cream)
     for(let s of sides)box(x+s*.487,y-1.094,.116,.144,.261,.218,bone)
   }
   if(villa){
     for(let s of sides){
       const u=x+s*.93
       box(u,y,.123,.473,1.97,.132,accent)
       for(let j=-3;j<=3;j++)box(u,y+j*.218,.202,.397,.064,.066,pine,0,.252)
     }
   }
   if(timber)for(let s of sides)box(x+s*.824,y,.154,.163,1.935,.21,walnut)
   if(!deck&&level===1&&((id+i)%2||style==='porch'))flowerBox(x,y-1.017,.352,ww+.17)
 }
 if(deck){
   balcony(w-.55,y-1.191,timber)
   if(villa||timber)for(let s of sides)flowerBox(s*w*.254,y-.284,1.096,1.303)
 }
 if(timber){
   for(let s of [-1,0,1])box(s*(w*.5-.084),y,.054,.164,2.792,.186,walnut)
   for(let s of sides)beam(V(s*w*.466,y+.96,.176),V(s*(w*.25+.949),y-.461,.178),.118,.126,walnut)
 }
}
function roofline(p,h,body,accent){
 const {width:w,depth:d,style,id}=p
 const villa=style==='villa'||style==='shutters',snow=style==='chalet'
 const pitchedGable=['chalet','gable','warehouse','farm','porch'].includes(style)
 box(0,h-.123,0,w+.233,.222,d+.261,style==='chalet'?walnut:cream)
 if(style==='deco'){
   box(0,h+.093,0,w+.461,.241,d+.454,cream)
   box(0,h+.311,0,w,.37,d,slate)
   box(0,h+.596,0,w*.654,.518,d+.13,cream)
   box(0,h+.906,0,w*.414,.267,d+.138,cream)
   for(let j=-1;j<=1;j++)box(j*.174,h+.686,d/2+.184,.106,1.124-.191*Math.abs(j),.185,brass)
   return
 }
 if(pitchedGable){
   const rise=style==='porch'?1.94:snow?2.54:3.04
   gableRoof(w,d,h,rise,snow?0xf8fcff:style==='gable'?rust:slate,snow?'plaster':'slate',body,snow?.528:.289)
   local(0,h,d/2,0,()=>{
     box(0,.053,.106,w+.116,.167,.232,snow?walnut:cream)
     if(style==='warehouse'){
       box(0,1.063,.059,1.635,1.703,.216,oak)
       box(0,1.965,.56,.179,.176,1.461,walnut)
       cyl(0,1.612,1.204,.033,.657,ink)
       box(0,1.214,1.204,.521,.513,.521,brass)
     }else if(snow){
       box(0,1.086,.075,1.099,1.139,.129,walnut)
       for(let i=-2;i<=2;i++)box(0,1.061+i*.149,.167,.964,.065,.119,oak)
       for(let s of sides)beam(V(s*.871,1.731,.071),V(s*2.114,.082,.071),.173,.161,walnut)
     }else if(style==='gable')windowBay(0,1.186,.072,1.011,1.201,cream,id%2)
     else{
       cyl(0,.809,.133,.596,.142,cream,.596,16,PI/2)
       cyl(0,.809,.238,.457,.129,accent,.457,16,PI/2)
       box(0,.812,.326,.971,.087,.071,cream)
       box(0,.812,.326,.087,.971,.074,cream)
     }
   })
 }else{
   const tall=style==='terrace',height=tall?2.86:villa?1.60:2.265
   box(0,h+.016,0,w+.467,.119,d+.456,bone)
   pitched(villa?'clay':'slate',h+.061,w+.58,d+.6,height,villa?0xd86333:slate)
   if(tall){
     for(let s of sides){
       const x=s*w*.228
       box(x,h+.575,d*.368,1.33,1.253,d*.282,accent)
       windowBay(x,h+.638,d*.509,.771,.837,cream,false)
       local(x,h+1.16,d*.408,0,()=>pitched('slate',0,1.756,1.87,.611,ink))
     }
   }
   if(style==='brick')for(let i=-5;i<=5;i++)box(i*w*.087,h-.323,d/2+.094,.168,.231,.24,bone)
 }
 if(style!=='warehouse')flue((id%2?1:-1)*w*.31,h+.057,-d*.208,style==='brick')
}
export function building(p,inWorld=false){
 const {width:w,depth:d,style,id,goods,floors}=p
 const wall=finishes[style],color=wall[1+(id*5+Math.floor(id/3))%(wall.length-1)]
 const accent=style==='chalet'?walnut:style==='deco'?0x1d5260:style==='farm'?pine:accents[(id+floors)%accents.length]
 const base=goods?3.812:3.365,h=base+(floors-1)*2.793
 if(p.area==='ridge'){
   coat('stone',0,-4.461,0,w-.038,9.12,d-.042,0xa08a76)
   const wide=p.name==='Snowdrop Inn',cabin=p.name==='Fir Tree'
   const depth=wide?1.89:1.286
   box(0,-.143,(d+depth)/2,w+.216,.319,depth+.121,0xc49a72)
   for(let s of sides){
     const x=s*(w*.5-.087),z=d/2+depth
     const postDepth=cabin?7.431:5.581
     coat('oak',x,-postDepth/2,z-.166,.272,postDepth,.271,walnut)
     coat('ashlar',x,-postDepth+.316,z-.166,.621,1.157,.615,0x938675)
     box(x,.43,z,.137,.947,.123,oak)
     box(x,.904,z-depth*.5,.128,.103,depth,oak)
     if(wide){
       box(x*.709,.9,z,w*.298,.101,.157,oak)
       box(x*.45,.456,z,.138,.957,.131,oak)
     }
   }
   const x=p.goods?0:w*.229,z=d/2+depth
   if(!cabin||!inWorld)flight(V(x,.015,z),V(x,cabin?-5.48:-.379,z+(cabin?6.24:.838)),wide?2.766:1.942,()=>cabin?-6.42:-.668)
   if(cabin)for(const k of [-1,1]){
     const post=x+k*.866
     coat('oak',post,-3.671,z-.14,.286,7.344,.316,walnut)
     coat('ashlar',post,-6.97,z-.14,.674,1.408,.669,0x998575)
     beam(V(post,-1.89,z-.16),V(post,-.254,d/2),.177,.166,oak)
   }
 }
 coat(wall[0],0,h*.5-.176,0,w,h+.35,d,color)
 coat('stone',0,.287,0,w+.087,.796,d+.062,0xb6a58e)
 for(let i=1;i<floors;i++){
   let y=base+(i-1)*2.793
   const trim=style==='chalet'||style==='warehouse'?walnut:cream
   box(0,y,0,w+.159,style==='deco'?.22:.133,d+.166,trim)
 }
 local(0,0,d/2,0,()=>{
   if(goods)store(p,accent)
   else residence(p,accent)
   for(let j=1;j<floors;j++)upper(p,base+(j-.5)*2.793,j,accent)
   if(style==='terrace'||style==='brick'||style==='warehouse')rainpipe(w/2-.043,h-.166,.169)
 })
 // The railway sees the side walls and rear doors as often as the fronts.
 for(let face of [1,2,3])local(0,0,0,face*PI/2,()=>{
   const span=face===2?w:d,depth=(face===2?d:w)*.5
   local(0,0,depth,0,()=>{
     for(let i=0;i<floors;i++)for(let s of sides){
       const x=s*span*.239,y=i?base+(i-.5)*2.793:1.889
       if(i===0&&face===2&&s===-1){entry(x,.025,.06,accent);continue}
       const on=(id+i*3+face*7+s)%7<2
       windowBay(x,y,.024,1.043,1.518,style==='chalet'?walnut:cream,on,false)
       if(face===2&&s>0&&!i)flowerBox(x,.966,.352,1.249)
     }
     if(face===2&&p.z===62)canopy(w-.445,2.956,.562,accent)
     if(style==='chalet'||style==='farm')for(let k of [-1,0,1])box(k*(span*.5-.059),h/2,.057,.163,h,.183,walnut)
   })
 })
 roofline(p,h,color,accent)
}
