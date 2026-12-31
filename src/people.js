import {T,V,batch,finish,local,box,beam,cyl,PI,sin,cos} from './world.js'

// Figures face local +Z. A seated figure's origin is the top of its seat.
// Reuse the same painted face and small rounded parts across every crowd.
const pair=[-1,1],ink=0x182338,boot=0x392a26,ivory=0xffefcb,brass=0xf5b544
const skin=[0xfac499,0xab6746,0xdf925f,0xffd1a5,0x87503b,0xd79569,0xf2b380]
const hair=[0x532b1e,0x241b22,0x401f15,0xc27b34,0x261f1c,0x87391b,0x655044]
const outfits=[
 [0xa93133,0x23394f,0xf5af30],[0x206772,0x45383d,0xf7e0b3],
 [0xe49b2e,0x204363,0x9b2926],[0x345696,0x263858,0xc6322b],
 [0x376849,0x493a29,0xf5bc3a],[0x854472,0x453447,0xededcc],
 [0xbb4a28,0x233c53,0x65c9ba],[0x347899,0x47322f,0xffb458],
 [0x634835,0x282d40,0x8bbeb0],[0x287764,0x212943,0xf3ac8b]
]
const oval=new T.SphereGeometry(.5,8,6)
function bun(x,y,z,w,h,d,c,angle=0){batch(oval,c,x,y,z,w,h,d,0,0,angle)}
function faceMap(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=384
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,768,384)
 // The front of a Three sphere is at one quarter of the horizontal UV.
 c.translate(192,192)
 function dot(x,y,rx,ry,color){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fillStyle=color;c.fill()
 }
 c.lineCap='round'
 for(const s of pair){
   const x=49*s
   const glow=c.createRadialGradient(69*s,21,0,69*s,21,32)
   glow.addColorStop(0,'#fc866f99');glow.addColorStop(1,'#fc866f00')
   c.fillStyle=glow;c.fillRect(69*s-32,-11,64,64)
   dot(x,-1,10,14,'#613524');dot(x,-2,8.5,12,'#13162a')
   dot(x-3,-7,3.6,4,'#fff');dot(x+4,3,1.6,2,'#eee2c8')
   c.strokeStyle='#542b21';c.lineWidth=5
   c.beginPath();c.moveTo(33*s,-26);c.quadraticCurveTo(48*s,-34,63*s,-27);c.stroke()
   for(const [dx,y] of [[49,22],[62,18],[69,26]])dot(dx*s,y,1.9,2,'#c87854')
 }
 c.strokeStyle='#833a34';c.lineWidth=5
 c.beginPath();c.moveTo(-18,34);c.quadraticCurveTo(0,50,19,33);c.stroke()
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
const faces=finish(new T.SphereGeometry(.5,20,14),new T.MeshLambertMaterial({map:faceMap(),name:'Portrait'}))
function limb(a,b,r,c){
 const d=b.clone().sub(a),m=a.clone().lerp(b,.5)
 cyl(m.x,m.y,m.z,r,d.length()+.024,c,r*1.07,8,Math.atan2(Math.hypot(d.x,d.z),d.y),0,Math.atan2(d.x,d.z))
}
function head(person,role){
 const {tone,locks,coat,accent,index:i}=person
 const uniform=role==='rail',winter=role==='ski'
 batch(faces,tone,0,0,0,.49,.54,.465)
 bun(0,-.029,.232,.078,.067,.065,tone)
 bun(0,.044,-.074,.522,.502,.407,locks)
 bun(0,uniform?.152:.179,-.018,.512,.218,.459,locks)
 for(const s of pair){
   bun(s*.239,-.017,0,.069,.109,.082,tone)
   bun(s*.206,.068,.063,.083,.159,.122,locks)
   if(i%4===1)bun(s*.245,-.067,.021,.032,.049,.03,brass)
 }
 for(let k=-1;k<=1;k++)bun(k*.082,.169+.012*k,.153,.157,.086,.102,locks,-.38)
 if(i%3===1&&!uniform){
   bun(0,.071,-.264,.241,.251,.229,locks)
   if(i%2)bun(0,-.081,-.221,.205,.314,.17,locks)
 }
 if(role==='miner'||role==='miller'){
   const paint=role==='miner'?0xe29a24:0xa43f29
   bun(0,.164,0,.574,.335,.561,paint)
   cyl(0,.134,0,.293,.062,paint,.297,18)
   bun(0,.113,.169,.512,.042,.361,paint)
   if(role==='miner'){
     cyl(0,.194,.271,.091,.107,ink,.091,12,PI/2)
     cyl(0,.194,.334,.072,.02,ivory,.072,12,PI/2)
   }
 }else if(winter){
   bun(0,.184,0,.565,.328,.538,coat)
   cyl(0,.16,0,.288,.09,accent,.282,16)
   cyl(0,.217,0,.275,.022,ivory,.266,16)
   bun(0,.365,0,.133,.142,.133,accent)
   for(const k of pair){
     bun(.112*k,.143,.231,.222,.139,.11,ink)
     bun(.112*k,.144,.249,.186,.107,.103,0x53a1c6)
     box(.117*k,.156,.302,.096,.014,.009,ivory,0,0,.21)
   }
 }else if(uniform||i%5===0){
   cyl(0,.175,0,.266,.155,ink,.303,14)
   cyl(0,.274,0,.304,.049,uniform?0x253f62:coat,.265,14)
   cyl(0,.156,0,.279,.034,brass,.284,14)
   bun(0,.108,.174,.463,.043,.336,ink)
   box(0,.212,.286,.081,.059,.025,brass,0,0,PI/4)
 }else if(i%5===1||i%5===3){
   const felt=i%5===1?0xd7a570:0x473440
   cyl(0,.148,0,.348,.04,felt,.352,18)
   cyl(0,.237,0,.248,.161,felt,.21,16)
   cyl(0,.198,0,.246,.055,coat,.235,16)
   if(i%2)bun(.223,.213,.118,.083,.091,.092,accent)
 }else if(i%5===2){
   bun(0,.183,-.014,.568,.244,.531,accent)
   cyl(0,.135,0,.256,.046,coat,.266,14)
   bun(0,.305,-.014,.059,.044,.059,coat)
 }else{
   for(const s of pair)for(let j=0;j<4;j++)bun(.222*s,.17-j*.093,-.091,.127,.157,.172,locks)
 }
}
function jacket(p,role){
 const {coat,accent,index:i}=p
 const uniform=role==='rail'
 cyl(0,.29,0,.247,.515,coat,.225,12)
 bun(0,.507,0,.515,.186,.421,coat)
 cyl(0,.594,0,.117,.145,p.tone,.108,10)
 cyl(0,.039,0,.252,.077,uniform?boot:coat,.251,12)
 if(role==='miner'||role==='miller'){
   const denim=role==='miner'?0x763c24:0x223c51
   box(0,.232,.202,.345,.353,.085,denim)
   cyl(0,.064,0,.259,.104,denim,.257,12)
   for(const s of pair){
     beam(V(.124*s,.359,.221),V(.165*s,.548,.127),.066,.064,denim)
     bun(.13*s,.366,.244,.04,.04,.027,brass)
   }
   box(0,.239,.254,.186,.118,.027,0x516476)
   cyl(0,.562,0,.233,.062,p.accent,.228,14)
   return
 }
 if(uniform||role==='castle'||i%3===0&&role!=='ski'){
   box(0,.44,.223,.135,.22,.019,ivory)
   for(const s of pair){
     beam(V(s*.157,.553,.185),V(.032*s,.319,.232),.073,.037,uniform?0x456487:accent)
     box(s*.141,.192,.2,.107,.039,.026,coat)
   }
   box(0,.439,.244,.047,.158,.031,0xb03029)
   box(0,.514,.246,.058,.058,.026,0xa02c22,0,0,PI/4)
   if(uniform)box(.132,.407,.199,.094,.051,.027,brass)
 }else{
   cyl(0,.549,0,.267,.099,accent,.227,16)
   cyl(0,.598,0,.233,.021,ivory,.223,16)
   box(.073,.411,.256,.105,.302,.051,accent,0,0,.18)
   for(let j=0;j<2;j++)box(.09,.291+j*.04,.285,.107,.017,.017,ivory,0,0,.18)
 }
 for(let j=0;j<3;j++)bun(0,.11+j*.097,.245-j*.005,.033,.033,.027,brass)
}
function outfit(index,role){
 const [cloth,pants,trim]=outfits[index%outfits.length]
 return {index,tone:skin[index%7],locks:hair[index%7],pants,
   coat:role==='rail'?0x203957:cloth,accent:role==='rail'?brass:trim}
}
function arm(p,side,elbow,hand){
 const top=V(side*.221,.486,0)
 bun(top.x,top.y,top.z,.174,.184,.193,p.coat)
 limb(top,elbow,.078,p.coat)
 bun(elbow.x,elbow.y,elbow.z,.159,.161,.161,p.coat)
 const end=elbow.clone().lerp(hand,.79)
 limb(elbow,end,.069,p.coat)
 limb(end,elbow.clone().lerp(hand,.89),.072,p.accent)
 bun(hand.x,hand.y,hand.z,.133,.154,.133,p.tone)
}
function satchel(x,y,z,i){
 const leather=[0x7a402a,0x30575d,0xa4542d,0x79313a][i%4]
 box(x,y,z,.435,.357,.246,leather)
 box(x,y+.106,z,.448,.03,.257,boot)
 for(const s of pair){
   box(x+s*.126,y,z,.039,.373,.259,0xd39050)
   box(x+s*.126,y+.046,z+.133,.045,.053,.016,brass)
   box(x+s*.055,y+.213,z,.029,.087,.032,boot)
 }
 box(x,y+.253,z,.132,.033,.041,boot)
}
function prop(p,role){
 if(role==='miller'||role==='miner')return
 const i=p.index
 if(role==='ski'){
   for(const s of pair){
     const x=.437+s*.073
     box(x,1.051,.114,.115,1.95,.052,s===1?p.coat:p.accent)
     box(x,2.052,.139,.115,.081,.054,ink,0,.538)
     for(const y of [.73,.994])box(x,y,.159,.126,.094,.078,ink)
     for(const y of [1.64,1.728])box(x,y,.148,.113,.04,.016,ivory)
   }
 }else if(i%4===2&&role!=='rail'){
   // A folded timetable with a colored route and station dots.
   for(const s of pair){
     local(s*.103,1.035,.37,s*.31,()=>{
       box(0,0,0,.217,.246,.018,ivory)
       for(let j=0;j<4;j++)box(0,.068-.047*j,.012,.146,.016,.007,j===0?0xb2392b:0x478781)
     })
   }
 }else if(role!=='rail')satchel(.431,.329,.059,i)
}

// The platform poses leave the track-facing edge of the platform clear.
export function pedestrian(x,y,z,turn,index,role='traveler'){
 const p=outfit(index,role)
 const uniform=role==='rail',winter=role==='ski',read=index%4===2&&['traveler','castle'].includes(role)
 local(x,y,z,turn,()=>{
   for(const s of pair){
     const foot=s*.126,dz=.044*s*sin(index*1.6)
     cyl(foot,.373,dz,.092,.532,p.pants,.116,9)
     cyl(foot,.181,dz,.102,.16,boot,.108,9)
     bun(foot,.039,dz+.05,.224,.078,.354,0x251d24)
     bun(foot,.098,dz+.067,.215,.158,.321,boot)
     if(winter)for(let j=0;j<2;j++)box(foot,.162+j*.056,dz+.103,.143,.026,.021,p.accent)
   }
   local(0,.604,0,0,()=>{
     jacket(p,role)
     for(const s of pair){
       if(read)arm(p,s,V(.317*s,.202,.108),V(.202*s,.414,.35))
       else if(s<0&&(index%4===1||uniform))arm(p,s,V(-.439,.424,.058),V(-.485,.713,.139))
       else if(s>0&&winter)arm(p,s,V(.319,.228,.028),V(.437,.343,.173))
       else arm(p,s,V(s*.314,.232,-.013),V(s>0&&!uniform?.427:.349*s,-.009,.065))
     }
     local(0,.835,.018,.217*sin(index*2.3),()=>head(p,role))
   })
   prop(p,role)
 },.948+.028*(index%4))
}

export function seated(x,y,z,turn,index,role,scale){
 const p=outfit(index,role),driving=role==='driver'||role==='rail'
 local(x,y,z,turn,()=>{
   jacket(p,role)
   for(const s of pair){
     const wave=role==='coach'&&index%3===1&&s<0
     const rest=index%3===2?V(.084*s,.229,.262):V(.157*s,.19,.289)
     if(wave)arm(p,s,V(-.324,.292,.117),V(-.366,.566,.218))
     else arm(p,s,V(.307*s,.182,.068),driving?V(.178*s,.29,.376):rest)
     if(!driving){
       box(s*.125,.035,.204,.187,.158,.375,p.pants)
       cyl(s*.125,-.127,.329,.083,.365,p.pants)
       box(s*.125,-.312,.378,.182,.141,.247,boot)
     }
   }
   local(0,.838,0,driving?.06:.364*sin(index*7),()=>head(p,role))
 },scale)
}
