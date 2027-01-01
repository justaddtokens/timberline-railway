import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {T,V,box,ball,cyl,beam,batch,finish,assemble,PI,cos,sin,dusk} from './world.js'
import {seated} from './people.js'

// +X is forwards, with the tyre contact patches at y=0.
const chrome=0xd5e2e1,ivory=0xffefd0,rubber=0x20212a,black=0x162133,leather=0x743826
const pair=[-1,1],radius=.392,axle=1.224
const fleet=[
 ['Saloon',0xbc2720,ivory],['Estate',0x166b77,0xeedeb6],
 ['Taxi',0xf4a419,0x242937],['Farm pickup',0x178576,0x9ddccb],
 ['Post van',0x22446d,ivory],['Roadster',0xee6536,0xffdfac],
 ['Coupe',0x6b233f,0x942d43],['Tourer',0x5a9773,ivory]
]
const lacquer=new T.MeshPhongMaterial({vertexColors:true,specular:0x49413e,shininess:39})
const glass=new T.MeshPhongMaterial({color:0x85d5e9,transparent:true,opacity:.21,side:T.DoubleSide,depthWrite:false,shininess:63})
const frontLights=new T.MeshPhongMaterial({color:ivory,shininess:80})
const lamp=finish(new T.SphereGeometry(.5,16,10),frontLights)
const windshield=finish(new T.PlaneGeometry(),glass)
const arch=new T.TorusGeometry(.469,.042,7,22,PI)
const steering=new T.TorusGeometry(.157,.017,6,20)
const rounds=new Map(),tyres=new Map()
function rounded(x,y,z,w,h,d,r,c){
 const key=[w,h,d,r].join()
 if(!rounds.has(key))rounds.set(key,new RoundedBoxGeometry(w,h,d,1,r))
 batch(rounds.get(key),c,x,y,z,1,1,1)
}
function wheel(whitewall){
 if(tyres.has(whitewall))return tyres.get(whitewall).clone()
 cyl(0,0,0,.359,.233,rubber,.359,28,PI/2)
 batch(new T.TorusGeometry(.303,.089,9,30),0x191c25,0,0,.039,1,1,1)
 cyl(0,0,.104,.316,.051,whitewall?ivory:0x393a40,.316,30,PI/2)
 cyl(0,0,.136,.244,.028,black,.244,28,PI/2)
 cyl(0,0,.152,.213,.02,chrome,.213,24,PI/2)
 cyl(0,0,.169,.177,.02,0x4b5662,.177,24,PI/2)
 for(let j=0;j<10;j++){
   const a=j*PI/5
   box(.143*sin(a),.143*cos(a),.184,.034,.076,.013,chrome,0,0,-a)
 }
 ball(0,0,.183,.252,.252,.093,chrome)
 cyl(0,0,.23,.045,.019,black,.045,12,PI/2)
 const mesh=assemble(null,'Road wheel',lacquer)
 tyres.set(whitewall,mesh)
 return mesh.clone()
}
function shell(color){
 // The cutouts leave real clearance between the moving wheels and the wings.
 const shape=new T.Shape()
 shape.moveTo(-1.91,.427)
 for(const x of [-axle,axle]){
   shape.lineTo(x-.504,radius)
   shape.absarc(x,radius,.504,PI,0,true)
 }
 shape.lineTo(1.91,.427)
 shape.quadraticCurveTo(2.014,1.011,1.659,1.015)
 shape.lineTo(-1.705,1.015)
 shape.quadraticCurveTo(-2.017,.991,-1.91,.427)
 const hull=new T.ExtrudeGeometry(shape,{depth:1.586,bevelThickness:.063,bevelSize:.031,bevelSegments:3,curveSegments:7})
 batch(hull,color,0,0,-.793,1,1,1)
 rounded(0,.427,0,3.61,.197,1.293,.082,black)
 for(const s of pair){
   rounded(0,.375,.845*s,1.45,.074,.176,.036,chrome)
   for(const x of [-axle,axle]){
     batch(arch,color,x,radius,s*.87,1,1,1.75)
     batch(arch,chrome,x,radius,s*.939,1,.994,.279)
   }
 }
}
function lettering(message,bg,fg){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=128
 const c=canvas.getContext('2d')
 c.fillStyle=bg;c.fillRect(0,0,384,128)
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 c.font='900 '+(message.length>5?76:99)+'px Arial'
 c.fillText(message,192,69,363)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return finish(new T.PlaneGeometry(),new T.MeshLambertMaterial({map}))
}
function fittings(color,i,brake){
 const plate=lettering('TL '+(317+i*64),'#162130','#fff4c4')
 const rear=finish(new T.SphereGeometry(.5,12,8),brake)
 rounded(1.257,1.038,0,1.273,.178,1.159,.087,color)
 box(1.313,1.13,0,1.11,.018,.026,chrome)
 ball(1.754,1.152,0,.153,.076,.072,chrome)
 rounded(1.95,.774,0,.097,.506,.856,.045,chrome)
 box(2.002,.769,0,.021,.424,.78,black)
 if(i%2)for(let j=-5;j<=5;j++)box(2.022,.766,.068*j,.023,.371,.024,chrome)
 else for(let j=-2;j<=2;j++)box(2.022,.768+.077*j,0,.023,.026,.748,chrome)
 box(2.038,.829,0,.027,.087,.087,color,0,PI/4)
 for(const s of pair){
   rounded(1.953*s,.441,0,.177,.125,1.858,.055,chrome)
   if(plate)batch(plate,0xffffff,s*2.047,.445,0,.479,.159,1,s*PI/2)
   for(const k of pair)rounded(2.031*s,.449,.581*k,.076,.23,.071,.033,chrome)
   cyl(1.897,.84,s*.624,.184,.144,chrome,.171,20,0,-PI/2)
   cyl(1.979,.84,s*.624,.143,.018,black,.144,20,0,-PI/2)
   batch(lamp,0xffffff,1.992,.84,s*.624,.103,.26,.26)
   ball(1.953,.594,s*.678,.072,.082,.174,0xff9727)
   rounded(-1.931,.791,s*.693,.09,.26,.162,.039,chrome)
   batch(rear,0xffffff,-1.977,.815,s*.693,.096,.164,.13)
   ball(-1.975,.7,s*.693,.061,.054,.103,0xff9b28)
   box(-1.933,.939,.55*s,.056,.038,.153,chrome)
 }
 cyl(-1.886,.295,-.572,.064,.324,0x73828b,.064,12,0,PI/2)
 cyl(-2.05,.295,-.572,.046,.018,black,.046,12,0,PI/2)
}
function cabin(i,color,top){
 const pickup=i===3||i===4,open=i===5
 const front=.91,topFront=pickup?.718:.597
 const rear=pickup?-.34:i===1?-1.755:i===6?-.906:-1.325
 const topRear=rear+(pickup?.034:i===1?.104:i===6?.448:.235)
 const high=pickup?1.904:i===6||open?1.681:1.79
 const base=1.042,mid=(high+base)/2,span=high-base
 // Upholstery, wheel and occupants face the windscreen.
 const seatColor=open||i===6?ivory:leather
 const cabinStart=open?-.847:rear
 rounded((cabinStart+.671)/2,1.045,0,.671-cabinStart,.051,1.407,.025,0x312229)
 for(const s of pair){
   box((front+rear)/2,1.063,.751*s,front-rear,.041,.055,chrome)
   if(open)box((front+cabinStart)/2,1.074,.696*s,front-cabinStart,.066,.074,seatColor)
 }
 for(const s of pair){
   rounded(-.164,1.164,s*.358,.149,.619,.604,.069,seatColor)
   if(!pickup&&i!==6&&!open)rounded(-.953,1.129,s*.358,.176,.456,.615,.079,seatColor)
 }
 rounded(.678,1.061,0,.253,.198,1.447,.051,0x422a23)
 batch(steering,black,.492,1.14,-.361,1,1,1,PI/2,0,-.42)
 cyl(.569,1.103,-.361,.033,.234,chrome,.033,10,0,1.149)
 box(.493,1.14,-.361,.019,.019,.305,chrome)
 ball(.487,1.14,-.361,.069,.069,.069,chrome)
 const scale=i===6||open?.661:.713
 seated(.207,1.14-.29*scale,-.361,PI/2,i+2,'driver',scale)
 if([0,1,5,7].includes(i))seated(.167,.914,.363,PI/2,i+13,'passenger',scale)
 if(i===2||i===1)seated(-.658,.923,.351,PI/2,i+9,'passenger',.706)
 // Rails and glass follow the slope of both windscreens.
 function pane(a,b){
   batch(windshield,0xffffff,(a+b)/2,mid,0,1.455,Math.hypot(a-b,span),1,PI/2,Math.atan2(b-a,span))
   for(const s of pair)beam(V(a,base,.735*s),V(b,high,.735*s),.071,.079,open?chrome:top)
   box(b,high,0,.067,.055,1.499,chrome)
 }
 pane(front,topFront)
 if(!open)pane(rear,topRear)
 for(const s of pair){
   beam(V(front+.021,base+.069,s*.348),V(front-.029,base+.166,s*.348-.321),.023,.019,rubber)
   beam(V(.672,1.127,s*.754),V(.581,1.243,s*.982),.035,.033,chrome)
   ball(.58,1.254,s*.977,.121,.171,.205,color)
   cyl(.541,1.255,s*.977,.078,.039,chrome,.078,14,0,PI/2)
   box(.005,.99,s*.861,3.63,.033,.021,chrome)
   box(.014,.941,s*.861,3.602,.034,.019,top)
   for(const x of [pickup?-.286:-.259,.67]){
     box(x,.692,s*.861,.019,.562,.012,0x43303a)
   }
   for(const x of pickup||i===6||open?[-.111]:[-.463,.054]){
     box(x,.874,s*.885,.174,.035,.046,chrome)
     cyl(x-.057,.79,s*.865,.018,.032,black,.018,9,PI/2)
   }
   if(!open&&!pickup&&i!==6)box(-.244,mid,s*.731,.069,span,.067,top)
   if(i===1)box(-1.116,mid,s*.731,.082,span,.067,top)
   if(i===2)for(let j=-7;j<=7;j++)for(let row=0;row<2;row++){
     box(j*.092,.992-.048*row,s*.882,.092,.048,.018,(j+row)%2?black:ivory)
   }
 }
 if(!open){
   const shape=new T.Shape()
   shape.moveTo(rear,base);shape.lineTo(front,base);shape.lineTo(topFront,high)
   shape.lineTo(topRear,high);shape.closePath()
   const sides=finish(new T.ShapeGeometry(shape),glass)
   for(const s of pair)batch(sides,0xffffff,0,0,.731*s,1,1,1)
   const cx=(topRear+topFront)/2,length=topFront-topRear
   rounded(cx,high+.017,0,length+.261,.168,1.617,.083,top)
   rounded(cx,high+.066,0,length+.057,.159,1.478,.078,top)
   for(const s of pair)box(cx,high-.014,.808*s,length+.117,.027,.026,chrome)
 }else rounded(-1.023,1.103,0,.51,.185,1.498,.089,0x352d33)
 if(!pickup)rounded((rear-1.866)/2,1.034,0,rear+1.866,.135,1.442,.052,color)
 if(i===2){
   const taxi=lettering('TAXI','#ffca32','#14213d')
   rounded(-.15,2.016,0,.253,.196,.504,.038,0xffca32)
   if(taxi)for(const s of pair)batch(taxi,0xffffff,-.15+s*.129,2.013,0,.499,.174,1,s*PI/2)
 }
}
function cargo(i,color,top){
 if(i===1){
   // Timber panelling, roof rack and two strapped suitcases.
   for(const s of pair){
     box(-.325,.724,.867*s,.873,.294,.026,0x9d4b23)
     for(let j=0;j<3;j++)box(-.305,.55+j*.142,.886*s,.907,.031,.029,0xe3ad62)
     for(const x of [-.78,-.177,.134])box(x,.694,.893*s,.033,.311,.034,0xe3ad62)
     box(-.474,2.042,.612*s,1.838,.046,.042,chrome)
     for(const x of [-1.302,.358])box(x,1.974,.612*s,.054,.15,.055,chrome)
     rounded(-.467,2.065,s*.277,1.404,.281,.529,.055,s===1?0x9c4426:0xc2823e)
     for(const x of [-.931,-.013]){
       box(x,2.066,s*.277,.058,.291,.538,0x54291c)
       box(x,2.066,s*.551,.064,.079,.024,0xfed366)
     }
   }
   for(let j=0;j<5;j++)box(-1.279+j*.409,1.947,0,.079,.036,1.275,chrome)
 }
 if(i===3){
   for(const s of pair){
     for(const x of [-1.817,-1.142,-.464])box(x,1.264,.782*s,.082,.545,.084,0x743622)
     for(let j=0;j<3;j++)box(-1.122,1.115+j*.153,.81*s,1.531,.114,.061,0xb87038)
     for(const x of [-1.538,-.792]){
       box(x,1.185,.356*s,.643,.28,.618,0xd9a956)
       for(let j=-1;j<=1;j++)for(const k of pair){
         const col=x< -1?0xba3021:0xff9922
         ball(x+.185*j,1.331,.342*s+.147*k,.219,.224,.222,col)
         ball(x+.185*j,1.44,.342*s+.147*k,.091,.036,.066,0x548344)
       }
     }
   }
   box(-1.868,1.248,0,.096,.49,1.566,color)
   box(-1.922,1.25,0,.027,.044,.516,chrome)
 }
 if(i===4){
   rounded(-1.139,1.501,0,1.529,1.199,1.694,.114,top)
   const sign=lettering('POST','#254875','#fff1c1')
   for(const s of pair){
     box(-1.124,1.449,.852*s,1.503,.111,.019,0xab3120)
     cyl(-1.12,1.47,.871*s,.434,.056,color,.434,28,PI/2)
     if(sign)batch(sign,0xffffff,-1.121,1.44,.907*s,.611,.206,1,s===1?0:PI)
     box(-1.113,1.679,.906*s,.294,.152,.019,ivory)
     for(const k of pair)box(-1.113+.068*k,1.704,.919*s,.173,.015,.014,color,0,0,k*.581)
     box(-1.906,1.484,.365*s,.033,.943,.695,color)
     box(-1.93,1.211,.091*s,.036,.183,.047,chrome)
   }
 }
}
function roadEffect(lit){
 const pixels=new Uint8Array(32*32*4)
 for(let j=0;j<32;j++)for(let i=0;i<32;i++){
   const edge=((i-15.5)/16)**4+((j-15.5)/16)**4
   const offset=Math.abs(j-15.5)-5.1
   const beam=Math.exp(-(((i-12)/9)**2+(offset/(3+i*.2))**2))
   const alpha=lit?72*beam*Math.min(1,i/4,(31-i)/6):143*Math.max(0,1-edge)
   pixels.set(lit?[255,216,143,alpha]:[0,0,0,alpha],(j*32+i)*4)
 }
 const map=new T.DataTexture(pixels,32,32)
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
   blending:lit?T.AdditiveBlending:T.NormalBlending})
 const effect=new T.Mesh(lit?new T.PlaneGeometry(4.5,3.8):new T.PlaneGeometry(4.925,2.687),material)
 effect.rotation.x=-PI/2
 effect.position.set(lit?3.894:0,lit?.042:.023,0)
 return effect
}
const shade=roadEffect(false),beams=roadEffect(true)
export function makeCar(i){
 const [kind,color,top]=fleet[i]
 const brake=new T.MeshPhongMaterial({color:0xbb1915})
 const g=new T.Group()
 g.name='Motorcar '+kind
 shell(color)
 fittings(color,i,brake)
 cabin(i,color,top)
 cargo(i,color,top)
 assemble(g,'Coachwork',lacquer)
 const pool=beams.clone()
 g.add(shade.clone(),pool)
 const wheels=[]
 for(const s of pair)for(const end of pair){
   const part=wheel(i!==3&&i!==4)
   part.position.set(end*axle,radius,s*.833)
   part.rotation.order='YXZ'
   part.scale.z=s
   g.add(part);wheels.push(part)
 }
 const detailed=g.children.filter(part=>part.isGroup)
 box(0,.723,0,4.11,.76,1.73,color)
 box(-.24,1.383,0,2.48,.69,1.58,0x46606b)
 box(-.24,1.778,0,2.57,.168,1.68,top)
 if(i===4)box(-1.08,1.47,0,1.97,1.13,1.68,color)
 for(const side of pair)cyl(side*axle,.392,0,.393,1.95,rubber,.393,8,PI/2)
 const distant=assemble(g,'Distant motorcar',lacquer)
 distant.visible=false
 function detail(eye,scale){
   const far=eye.distanceTo(g.position)>(distant.visible?89:105)*scale
   if(far===distant.visible)return
   distant.visible=far
   for(const part of detailed)part.visible=!far
 }
 function update(distance,steer,stopping){
   for(const w of wheels){
     w.rotation.z-=distance/radius
     if(w.position.x>0)w.rotation.y=steer
   }
   pool.visible=!!dusk.value
   brake.emissive.setHex(stopping?0xff2915:dusk.value?0xad160e:0x210000)
   frontLights.emissive.setHex(dusk.value?0xffedb0:0x20190d)
 }
 return {g,wheels,brake,update,detail}
}
