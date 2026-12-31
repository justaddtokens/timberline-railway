import {churn} from './dairy.js'
import {T,V,TAU,PI,sin,cos,hypot,atan2,local,batch,box,cyl,lump,ball,beam,finish,bake,grid} from './world.js'
import {drum,coat,banner,halo} from './finishes.js'
import {district} from './buildings.js'
import {lantern,windowBay} from './shops.js'
import {height,near} from './land.js'
import {plant,boulder} from './wilderness.js'
import {byId} from './routes.js'
import {texture} from './surfaces.js'
import {rows,path,farmMap} from './farmground.js'

const trim=0xffebce, oak=0xa26c40, walnut=0x61412c, steel=0x49453c, iron=0x373536
const sides=[-1,1]
let seed=87515
const random=()=> (seed=seed*16807%2147483647)/2147483647
const rand=(a,b)=>a+(b-a)*random()
export function bale(x,y,z,ry=0){
 local(x,y,z,ry,()=>{
  coat('hay',0,.406,0,1.61,.83,.98,random()<.45?0xe1ab53:0xf5c673)
  for(const k of sides)box(k*.46,.408,0,.036,.85,.999,0x96743c)
 })
}
function crate(x,y,z,kind){
 local(x,y,z,0,()=>{
   coat('oak',0,.29,0,1.44,.54,1.19,walnut)
   for(const k of sides){
     for(let i=0;i<3;i++){
       box(0,.126+i*.252,k*.599,1.52,.2,.067,oak)
       box(k*.74,.126+i*.252,0,.068,.2,1.21,0xbb8352)
     }
     for(const j of sides)box(j*.689,.394,k*.623,.114,.79,.105,0xc9925a)
   }
   const colors=kind?[0xa32612,0xec421e,0xbc3115,0xe9791b]:[0xe49824,0xffb918,0xf69519,0xf4c742]
   for(let k=-2;k<=2;k++)for(let i=-1;i<=1;i++){
     const u=k*.258+rand(-.026,.026),v=i*.308+rand(-.04,.04)
     const h=rand(.593,.732),r=rand(.24,.34)
     ball(u,h,v,r,r*.915,r,colors[Math.floor(random()*4)])
     if(random()<.53){
       cyl(u,h+r*.508,v,.012,.084,0x573d1b,.01,5,.15)
       lump(u-.048,h+r*.518,v,.144,.043,.073,0x53732b,rand(-.671,.671),.16,-.34)
     }
   }
 })
}
function wagon(){
 const x=-184.5,z=97.55
 local(x,height(x,z),z,1.19,()=>{
   for(let k of sides){
    box(0,.665,k*1.36,2.7,.183,.177,iron)
    for(let j of sides){
      const x=j*1.28,z=k*1.36
      local(x,.68,z,PI/2,()=>{
        for(let n=0;n<14;n++){
          const a=n*TAU/14
          box(.649*cos(a),.649*sin(a),0,.091,.31,.167,iron,0,0,a)
          if(n<7)box(0,0,0,1.27,.052,.06,0xb66027,0,0,a)
        }
        cyl(0,0,0,.135,.28,oak,.135,10,PI/2)
      })
    }
   }
   coat('oak',0,.938,0,2.13,.34,4.32,walnut)
   for(const k of sides){
     for(let i=0;i<3;i++){
       box(1.04*k,1.2+i*.252,0,.083,.204,4.31,oak)
       box(0,1.2+i*.252,k*2.12,2.08,.201,.085,0xb2763f)
     }
     for(let i=-2;i<=2;i++)box(k*1.109,1.41,i*.982,.107,1.05,.084,walnut)
   }
   for(let i=-1;i<=1;i++)crate(0,1.18,i*1.29,i===0)
   box(0,.691,3.45,.148,.155,3.1,walnut,0,.19)
 })
}

function barn(){
 const red=0xb4402b
 local(-189,6.79,88,-.21,()=>{
   coat('stone',0,-.341,0,12.3,.89,13.36,0x93816e)
   coat('oak',0,.055,0,11.85,.09,13.15,0xab7a4a)
   for(const side of sides){
     local(side*6.05,0,0,side*PI/2,()=>{
       coat('barnwood',0,2.48,0,13.18,5,.21,red)
       for(let i=-1;i<=1;i++){
         windowBay(i*4.37,2.858,.123,1.25,1.41,trim,i===0)
         box(i*4.37,2.518,.297,1.235,.046,.042,trim)
       }
       for(let j of [-1,1])box(6.55*j,2.46,.092,.241,5.05,.23,trim)
       box(0,.314,.11,13.16,.269,.14,walnut)
     })
     local(0,0,side*6.565,side===1?0:PI,()=>{
       for(const k of sides){
         coat('barnwood',k*4.33,2.359,0,3.46,4.76,.196,red)
         box(k*2.6,2.301,.145,.216,4.664,.177,trim)
         // Sliding door leaves stand clear of the opening on both faces.
         local(k*4.03,.164,.256,0,()=>{
           coat('barnwood',0,2.115,0,2.64,4.23,.16,0xab3826)
           for(const a of sides){
             box(1.239*a,2.115,.116,.16,4.26,.098,trim)
             for(let h of [.132,2.11,4.106]){
               box(0,h,.13,2.519,.155,.14,trim)
               if(a===k)box(a*.987,h,.218,.36,.092,.055,iron)
             }
             for(let h of [1.118,3.128])box(0,h,.126,2.972,.119,.125,trim,0,0,a*.671)
           }
           box(-k*1.006,1.71,.209,.077,.396,.086,iron)
         })
       }
       coat('barnwood',0,4.62,0,12.01,.467,.21,red)
       box(0,4.548,.319,11.27,.121,.139,iron)
       box(0,4.778,.282,12.44,.222,.26,trim)
       // Cut the individual vertical boards to the two pitches of the gambrel.
       for(let i=-17;i<=17;i++){
         const x=i*.34,v=Math.abs(x)
         const h=(v<4?9.43-.415*v:7.77-1.43*(v-4))-4.71
         coat('barnwood',x,4.71+h*.5,0,.348,h,.185,0xc04b34)
       }
       windowBay(0,6.478,.21,1.84,1.808,trim,false)
       for(let k of sides){
         box(.464*k,6.478,.381,.056,1.825,.05,trim)
         box(0,6.478+.492*k,.381,1.838,.053,.054,trim)
       }
       lantern(-2.66,3.36,.486)
       lantern(2.66,3.36,.486)
       halo(0,1.74,-.77,5.11,0,3.77)
       halo(0,.173,.241,6.12,-PI/2,4.782)
     })
   }
   for(let s of sides){
     for(let [a,h,b,y] of [[0,9.45,4.02,7.806],[4.02,7.806,6.42,4.425]]){
       let angle=atan2(h-y,b-a),length=hypot(b-a,h-y)
       const px=s*(a+b)/2,py=(y+h)/2
       coat('galvanized',px,py,0,length+.133,.182,14.08,0x878a91,0,0,-s*angle)
       for(let k=-9;k<=9;k++)
         box(px+.11*s*sin(angle),py+.11*cos(angle),k*.736,length+.126,.077,.065,k%4?0x88837b:0x8e6754,0,0,-s*angle)
       for(let k of sides){
         box(px,py-.083,k*7.039,length+.116,.236,.163,trim,0,0,-s*angle)
         box(px,py-.238,k*6.51,length+.083,.331,.33,walnut,0,0,-s*angle)
       }
     }
     // Interior rafters and hay stacks are visible through the open doors.
     for(const z of [-6,-2,2,6]){
       box(s*5.72,2.57,z,.333,5.12,.263,walnut)
       if(s>0)box(0,4.637,z,11.84,.269,.263,walnut)
     }
   }
   coat('oak',0,4.966,0,11.73,.24,12.93,walnut)
   for(let j=0;j<3;j++)for(let k=-2;k<=2;k++)for(let h=0;h<3+(k%2)-j;h++)
     bale(k*1.69,.112+.853*h,1.3+j*1.08,rand(-.04,.04))
   for(let j=0;j<2;j++)bale(-1.57,.11+.855*j,5.42,-.08)
   bale(.16,.11,5.56,.047)
   for(let j=0;j<3;j++)bale(4.22,.86*j,7.379)
   bale(2.51,0,7.49,.06)
   for(let k=0;k<3;k++)churn(1.51+.887*k,0,8.56,k*.83)
   box(0,9.46,0,.282,.192,14.19,0x645850)
   // Louvered ventilator and four-sided, seamed cap.
   coat('barnwood',0,9.719,0,1.948,2.403,1.948,trim)
   for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
     box(0,10.127,.985,1.445,1.014,.092,walnut)
     for(let k=0;k<6;k++)box(0,9.699+k*.172,1.054,1.42,.086,.155,0x9a7659,.23)
   })
   box(0,10.917,0,2.399,.176,2.399,trim)
   cyl(0,11.552,0,1.882,1.226,0x545650,.091,4,0,0,PI/4)
   cyl(0,12.416,0,.052,.86,iron)
   ball(0,12.852,0,.21,.21,.21,0xe7ab56)
 })
 wagon()
}


function farmhouse(){
 district('farm',7.03)
 local(-212,7.03,91,.14,()=>{
   coat('stone',0,-.376,0,10.79,1.028,9.589,0x948574)
   for(const side of sides){
     // Eaves, gutters and downpipes.
     cyl(5.621*side,5.945,0,.083,10.027,0x453731,.083,10,PI/2)
     cyl(5.541*side,2.96,-4.446,.074,5.999,0x544338)
     for(let y of [.733,2.974,5.317])box(5.515*side,y,-4.449,.203,.066,.181,0x342d2b)
     for(let j=0;j<3;j++)box(5.506*side,5.67,3.598*(j-1),.228,.35,.13,walnut)
   }
   local(0,0,-4.69,PI,()=>{
     const x=-10.7*.239
     for(let i=0;i<2;i++)coat('oak',x,-.062-i*.135,1.061+i*.347,2.05,.165,.369,oak)
     lantern(x+1.217,2.213,.139)
     cyl(0,7.071,.109,.663,.152,trim,.663,20,PI/2)
     cyl(0,7.071,.204,.542,.106,0x264655,.542,20,PI/2)
     box(0,7.071,.281,.071,1.082,.062,trim)
     box(0,7.071,.281,1.082,.071,.062,trim)
   })
   for(const x of [-4.783,-.033,4.888]){
     cyl(x,.424,6.439,.227,.529,0xb15638,.298,12)
     cyl(x,.671,6.439,.321,.118,0xda825a)
     for(let i=0;i<13;i++){
       const a=i*2.39
       lump(x+.263*cos(a),.81+.037*sin(i),6.44+.236*sin(a),.224,.268,.173,0x488034)
       ball(x+.233*cos(a),rand(.893,1.173),6.443+.223*sin(a),.109,.127,.122,i%3?0xf94a38:0xffe7aa)
     }
   }
   for(let j=0;j<3;j++)coat('oak',2.422,.057-j*.149,6.357+j*.32,2.98,.212,.359,oak)
   for(let k of sides){
     box(k*5.34,3.091,4.696,.18,6.224,.196,trim)
     for(let i of [-1,1])for(let j=0;j<2;j++)
       box(k*5.56,1.689+j*3.074,i*2.241,.083,.053,1.034,trim)
   }
 })
 local(-221,6.72,91.5,-.38,()=>{
   drum('stone',0,.27,0,2.772,1.23,0x9c9083)
   drum('silo',0,5.486,0,2.6,10.55,0xffebc8,2.6,32)
   for(let j=0;j<7;j++)cyl(0,.949+j*1.53,0,2.633,.112,j%2?0x9e805a:0x80715d,2.633,32)
   cyl(0,10.622,0,2.813,.347,walnut,2.813,32)
   cyl(0,12.597,0,2.986,3.863,0xc74628,.086,32)
   for(let j=0;j<16;j++)local(0,0,0,TAU*j/16,()=>{
     beam(V(0,10.656,3.015),V(0,14.578,.084),.049,.05,0x8d3120)
   })
   cyl(0,14.655,0,.108,.306,steel)
   for(let k of sides)box(.36*k,5.306,2.722,.08,10.08,.077,steel)
   for(let j=0;j<=25;j++)box(0,.469+.385*j,2.743,.791,.053,.069,steel)
 })
}
function farmSupplies(){
 local(-181.32,height(-181.32,91.48),91.48,-.21,()=>{
   for(let i=0;i<3;i++){
     const z=i*1.66
     bale(0,.817,z,PI/2)
     bale(0,0,z,PI/2)
   }
   bale(.07,1.646,1.961,1.69)
   for(let k=0;k<=1;k++){
     const x=-.33+k*.945
     drum('barnwood',x,.647,-1.666,.438,1.307,0x9f6c36,.438,16)
     for(let y of [.12,.346,1.081,1.245])cyl(x,y,-1.666,.459,.066,iron,.459,16)
   }
 })
}
function platform(){
 const {s,edge}=byId('farm').pickup
 const p=edge.pos(s),d=edge.pos(s-1).sub(edge.pos(s+1)).normalize()
 local(p.x,p.y,p.z,atan2(-d.z,d.x),()=>{
   for(let k of [2.65,6.01]){
    for(let j=-2;j<=2;j++){
     coat('oak',j*3.16,-.912,k,.341,2.677,.359,walnut)
     if(j<2)beam(V(j*3.16,-.702,k),V(j*3.16+2.71,.324,k),.17,.181,oak)
    }
    coat('oak',0,.287,k,13.725,.347,.304,walnut)
   }
   for(let j=-16;j<=16;j++)coat('oak',j*.42,.573,4.363,.409,.224,4.45,j%3?0xc6935c:0x99663f)
   for(let j=0;j<4;j++)crate(-5.56+j*1.603,.691,4.64,j%2)
   for(let j=0;j<3;j++)churn(3.81+j*.943,.687,3.659,j*.391)
   for(let j=0;j<2;j++)churn(4.32+j*.89,.687,4.559,.77)
   for(const k of sides){
     box(6.84*k,.231,6.43,.307,2.581,.331,walnut)
     box(6.84*k,1.476,6.43,.363,.129,.367,steel)
   }
   const x=-1.09
   for(const k of sides)beam(V(x+k*1.528,.463,6.49),V(x+k*1.528,-1.031,10.948),.201,.184,walnut)
   for(let j=0;j<14;j++)coat('oak',x,.522-.105*j,6.731+j*.321,3.434,.144,.328,j%2?0xac794e:0xd09f63,0,.315)
   // The platform name is readable from the train and the farm approach.
   for(let j of [2.22,5.55])box(j,1.99,6.19,.123,2.907,.137,walnut)
   box(3.883,3.035,6.187,4.17,.79,.13,trim)
   banner('DAIRY LANE',4.027,3.883,3.039,6.268,'#364d40','#ffedc9')
   local(3.883,3.039,6.103,PI,()=>banner('DAIRY LANE',4.027,0,0,0,'#364d40','#ffedc9'))
 })
}

export function fence(list){
 const line=path(list),n=Math.ceil(line.getLength()/2.959)
 let prev
 for(let i=0;i<=n;i++){
   let p=line.getPointAt(i/n)
   p.y=height(p.x,p.z)
   const h=rand(1.263,1.407)
   coat('oak',p.x,p.y+h*.452,p.z,.173,h,.199,0x906341,rand(-.177,.177))
   if(prev)for(const y of [.452,.964]){
     const delta=V(0,y,0)
     beam(prev.clone().add(delta),p.clone().add(delta),.132,.163,0xb78a5a)
   }
   prev=p
 }
}

const cards=[]
function crop(kind,x,y,z,h,w){
 if(!cards[kind]){
   const g=new T.PlaneGeometry(),uv=g.attributes.uv
   const u=kind%2===1?.501:.003,v=kind<2?.505:.008
   for(let i=0;i<4;i++){
     const a=uv.getX(i),b=uv.getY(i)
     uv.setXY(i,u+.484*a,v+.494*b)
     g.attributes.normal.setXYZ(i,.49*(a-.5),.937,.26)
   }
   const mat=new T.MeshLambertMaterial({map:texture('crops')??null,alphaTest:.34,side:T.DoubleSide})
   mat.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('normal *= faceDirection;','')
   cards[kind]=finish(g,mat)
 }
 const angle=rand(-.32,.74)
 for(let i=0;i<2;i++){
   const tint=new T.Color().setScalar(rand(.84,1.27))
   batch(cards[kind],tint,x,y+h*(kind>1?.37:.449),z,w*(i?.91:1),h,1,angle+i*PI/2,kind>1?-.47:rand(-.132,.12))
 }
}
function fields(){
 for(const {kind,i,a,b,x:at} of rows){
   let prev
   for(let z=a;z<b;z+=kind===0?.931:kind===1?.87:kind===2?.764:1.231){
     const x=at(z)+rand(-.108,.108),y=height(x,z)
     const size=rand(.874,1.141)
     const h=[2.21,1.763,1.072,1.285][kind]*size,w=[1.776,1.477,1.315,1.737][kind]*size
     crop(kind,x,y,z,h,w)
     if(kind===1){
       const p=V(x,y+1.417,z)
       box(x,y+.801,z,.061,2.063,.067,0xb08861)
       if(prev)beam(prev,p,.038,.039,0x98744f)
       prev=p
       for(let j=0;j<3;j++)lump(x+rand(-.39,.39),y+rand(.52,1.14),z+.236,.188,.17,.194,0xe5411a)
     }
     if(kind===3&&random()<.86){
       const px=x+.433,pz=z+.243,py=height(px,pz),r=rand(.36,.67)
       for(let j=0;j<5;j++)lump(px+.137*r*sin(j*1.257),py+r*.381,pz+.137*r*cos(j*1.257),r*.704,.799*r,r*.704,j%2?0xe3660a:0xff8006)
       cyl(px,py+r*.794,pz,r*.072,.214,0x615a1f)
     }
   }
 }
 const bounds=[[-223.8,101.61],[-218,100.78],[-212.22,100.51],[-206.3,100.91]]
 fence(bounds)
 fence([[-224.15,102.53],[-222.41,106.57],[-221.1,111.4],[-221.37,116.683],[-216.54,118.589],[-211.632,118.749],[-208.94,118.96]])
 fence([[-233.6,77.51],[-229.43,75.84],[-222.44,75.11],[-217.4,75.309]])
 fence([[-199.786,81.341],[-197.607,84.748],[-197.1,91],[-196.57,94.492]])
 fence([[-180.89,99.5],[-179.024,94.286],[-179.123,87.198],[-181.046,80.52]])
}
function verge(){
 for(const [x,z,h] of [[-231,72,5.58],[-240,76,6.3],[-244,88,5.76],[-216,77,6.825],[-210,79,4.9],[-181,76,6.92],[-177,84,9.2],[-177,105,8.54],[-185,110,6.58],[-180,114,8.29],[-184,116,5.84],[-198.6,131,6.27],[-202.8,129,8.01],[-194.67,131.17,6.51],[-191,132,7.16],[-188.762,129.715,6.13],[-187.832,133.26,7.04],[-216,125,5.71],[-227,118,7.17],[-226.45,112.64,5.12],[-236,109,4.87]]){
   plant(x,height(x,z),z,h,3,1.08)
 }
 for(let i=0;i<98;i++){
   const z=rand(77,115),x=rand(-248,-239)+.259*(z-90),y=height(x,z)
   if(y<-.43||y>2.79)continue
   const r=rand(.582,2.636)
   boulder(x,y-.21,z,r,r*.757,r*1.09,false,x)
 }
}

// A single small tuft is instanced many times. Vertex shading keeps fallen
// stems dark at the ground, with yellow-green light catching the blade tips.
export function tuftMesh(flower){
 const pos=[],rgb=[],c=new T.Color()
 function vertex(x,y,z,tone){
   pos.push(x,y,z);c.set(tone);rgb.push(c.r,c.g,c.b)
 }
 for(let i=0;i<17;i++){
   let a=i*2.399,x=sin(a)*rand(.03,.3),z=cos(a)*rand(.04,.279),h=rand(.37,.91)
   const w=rand(.021,.059),r=rand(.07,.26)
   vertex(x-w*cos(a),-.06,z+w*sin(a),0x382d0b)
   vertex(x+w*cos(a),-.06,z-w*sin(a),0x54510d)
   vertex(x+sin(a)*r,h,z+cos(a)*r,i%3?0xabc340:0xf2d25d)
   if(flower&&i%4===0){
     const X=x+r*sin(a),Z=z+r*cos(a)
     for(let j=0;j<5;j++){
       let b=j*TAU/5
       vertex(X,h-.07,Z,0xe58a03)
       vertex(X+.097*sin(b),h+.015,Z+.097*cos(b),flower)
       vertex(X+.097*sin(b+1.1),h+.018,Z+.097*cos(b+1.1),flower)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const normal=new Float32Array(pos.length)
 for(let i=1;i<normal.length;i+=3)normal[i]=1
 g.setAttribute('normal',new T.BufferAttribute(normal,3))
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'wild meadow'})
 mat.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('normal *= faceDirection;','')
 return finish(g,mat)
}
function wildflowers(){
 const tufts=[0,0xffe09f,0xffc122,0xff9194].map(tuftMesh)
 const pixels=farmMap().image.data
 const n=1024
 for(let i=0;i<16100;i++){
   const x=rand(-240,-175),z=rand(69,127),y=height(x,z)
   let k=4*(Math.floor((x+248)*n/80)+Math.floor((z-56)*n/80)*n)
   if(random()*5>Math.min(x+240,-175-x,127-z,z-69)||y<.39||near(x,z)<2.94||pixels[k+2]>111||pixels[k+3]>66)continue
   let d=pixels[k]
   if(d>151){
     // Embed little stones at the worn edges and a broken strip of grass between ruts.
     if(random()<.18){
       const r=rand(.038,.127)
       lump(x,y+.019,z,r*1.47,r*.61,r,random()<.6?0xac8359:0xe0ba86)
     }
     if(pixels[k+1]>8||random()<.816||z<81||z>94&&z<101)continue
   }
   const cluster=sin(x*2.5+z*1.19)+cos(x*1.7-z*2.12)+sin(x*.6+z*.46)
   if(cluster<-.67&&d<88)continue
   let h=rand(.182,.612)*(1+.16*cluster)
   if(d>99)h*=.317
   const bloom=d>126||random()>.18?0:random()<.52?1:random()<.72?2:3
   if(bloom)h+=.249
   batch(tufts[bloom],new T.Color().setScalar(rand(.535,1.333)),x,y,z,h*1.439,h,h*1.439,rand(0,TAU))
 }
}
function ballast(){
 const {track}=byId('farm'),a=10,b=111
 const stone=grid(10,136,(u,v)=>{
   const s=a+(b-a)*v,p=track.pos(s),d=track.pos(s+.1).sub(track.pos(s-.1)).normalize()
   const r=(u-.5)*5.72,x=p.x+r*d.z,z=p.z-r*d.x
   const y=p.y-.207-Math.pow(Math.abs(r)/2.89,6)*.994
   return [x,y,z,0xa4998d]
 })
 stone.material.map=texture('granite')??null
 const uv=[]
 for(let j=0;j<=136;j++)for(let i=0;i<=10;i++)uv.push(i*.134,j*.18)
 stone.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 for(let i=0;i<3400;i++){
   const s=rand(a,b),p=track.pos(s),d=track.pos(s+.16).sub(track.pos(s-.16)).normalize()
   let r=rand(1.423,2.47)*(i%2?-1:1),x=p.x+r*d.z,z=p.z-r*d.x
   const y=Math.max(height(x,z),p.y-.238-Math.pow(Math.abs(r)/2.89,6)*.91)
   const q=rand(.083,.285)
   if(y<p.y-.852||y>p.y-.08)continue
   lump(x,y-.028,z,q*1.542,q*.914,q,[0x968478,0x897977,0x615752,0x75685c][i%4],s)
 }
}
export function sunflowerFarm(){
 farmhouse()
 barn()
 farmSupplies()
 platform()
 fields()
 verge()
 wildflowers()
 ballast()
 bake()
}
