import {stationGround} from './depot-sites.js'
import {distantGround} from './detail.js'
import {riverBridge} from './river-bridge.js'
import {pasture} from './farmground.js'
import {noise,dress} from './surfaces.js'
import {coat,surfacePart} from './finishes.js'
import {T,V,scene,grid,box,cyl,lump,local,beam,bake,clamp,mix,smooth,sin,cos,PI,abs,hypot,atan2,max,min,pow,floor,wood,cream,teal,red,range} from './world.js'
import {lines,allTracks,stopList,forks} from './routes.js'
import {roadLength,drive} from './highways.js'
export {lines} from './routes.js'
const N=704,H=N/2
const at=(x,z)=>(Math.round(z)+H)*N+Math.round(x)+H
const trackY=new Float32Array(N*N).fill(999),dd=new Float32Array(N*N).fill(999),land=new Float32Array(N*N)
export const near=(x,z)=>dd[at(x,z)]??999
export const ground=(x,z)=>land[at(x,z)]??-5
export function height(x,z){
 if(abs(x)>348||abs(z)>348)return -6
 let q=at(floor(x),floor(z)),a=x-floor(x),b=z-floor(z)
 // grid() joins opposite corners. Match its two triangles exactly so
 // stair footings, tree roots and bridge piers land on the visible surface.
 return (1-max(a,b))*land[q]+min(a,b)*land[q+N+1]+(a>b?(a-b)*land[q+1]:(b-a)*land[q+N])
}
const hill=new Float32Array(N*N).fill(-10),street=new Float32Array(N*N).fill(99),rd=new Float32Array(N*N).fill(99)
export const roadDist=(x,z)=>rd[at(x,z)]
for(let s=0;s<roadLength;s+=.4){
 const p=drive(s)
 for(let x=Math.round(p.x)-8;x<=Math.round(p.x)+8;x++)for(let z=Math.round(p.z)-8;z<=Math.round(p.z)+8;z++){
  let k=at(x,z),d=hypot(x-p.x,z-p.z)
  if(d<rd[k]){rd[k]=d;street[k]=p.y}
 }
}
for(const track of allTracks){
 const {len,pos}=track
 for(let s=0;s<len;s+=.55){
   const p=pos(s)
   if(track.owner?.id==='summit'){
    for(let x=Math.round(p.x)-32;x<=p.x+32;x++)for(let z=Math.round(p.z)-32;z<=p.z+32;z++){
      let k=at(x,z),d=hypot(x-p.x,z-p.z)
      hill[k]=max(hill[k],p.y-.95-max(0,d-3.7)*2.55)
    }
   }
   // Feather the high mountain cut into the hillside instead of leaving
   // a vertical wall wherever the track search radius ends.
   const reach=p.z< -58?21:9
   for(let x=Math.round(p.x)-reach;x<=Math.round(p.x)+reach;x++)for(let z=Math.round(p.z)-reach;z<=Math.round(p.z)+reach;z++){
    let k=at(x,z),d=hypot(x-p.x,z-p.z)
    if(d<dd[k])dd[k]=d
    if(d<reach)trackY[k]=min(trackY[k],p.y-.29+max(0,d-2.62)**1.52*1.19)
   }
 }
}
export const city=(x,z)=>max(abs(x)/58,abs(z-20)/45)
export const basin=(x,z)=>hypot((x+21)/42,(z+68)/30)
export const river=z=>-22+90*smooth(-68,-4,z)+7*sin(z*.055)-33*smooth(63,132,z)
export const edge=(x,z)=>hypot(x/306,z/234)+.021*sin(.065*x+.042*z)+.018*cos(.08*z-.02*x)+.013*sin(x*.12)*cos(z*.076)
export const millRun=x=>-42-24*smooth(-96,-32,x)+smooth(-123,-222,x)*(12*sin(x*.046)-8)
export const bank=(x,z)=>abs(z-millRun(x))
const ridge=(x,z,xc,zc,h,r)=>max(0,h-h/r*hypot(x-xc,(z-zc)*1.1))
// Distort the summit spines independently of the rail cut and its clearance.
function massif(x,z,y){
 const a=noise(x*.064,z*.036),b=noise(x*.153+1,z*.083),c=noise(x*.32,z*.18)
 const u=x+13*(a-.5)+5*(b-.5),v=z+10*(noise(x*.041+31,z*.079)-.5)
 // A continuous backbone, with descending ridges running off each shoulder.
 const spine=152-.18*abs(u+28)-.0022*(u+36)**2-1.68*abs(v+181+9*sin(u*.051))
 const peaks=max(spine-4, ridge(u,v,-34,-179,171,107),ridge(u,v,-61,-181,148,107),
   ridge(u,v,-83,-167,125,98),ridge(u,v,-115,-180,113,90),
   ridge(u,v,22,-173,129,105),ridge(u,v,45,-158,123,93),ridge(u,v,79,-164,109,79),
   ridge(u,v,-146,-157,110,86),ridge(u,v,-183,-143,88,62),ridge(u,v,113,-145,84,64))
 const strength=smooth(20,92,max(y,peaks))
 const eroded=25*(.41-abs(2*a-1))+13*(b-.5)+6*(c-.5)+9*sin(u*.16+v*.063)
 // The divide continues between the summits. Wide bowls alternate with
 // narrower exposed rock fins, leaving a few isolated pinnacles on the crest.
 const shoulder=143-.165*abs(x+28)-.00129*(x+31)**2-1.27*abs(z+178+4*sin(.086*x))
 const rise=max(y,peaks+strength*eroded)
 const crown=max(shoulder+3*(c-.5),rise-12*smooth(127,182,rise))
 return mix(y,crown,smooth(-84,-96,z))
}
function raw(x,z){
 let d=edge(x,z), wave=cos(x*.21-z*.08)+.65*sin(z*.27+x*.14)+.4*sin(x*.55+z*.32)+.27*cos(z*.86-x*.11)
 let y=6+1.7*sin(x*.083+sin(z*.058))+1.6*cos(z*.125)+.6*wave
 y+=7*smooth(70,100,abs(x))*smooth(120,45,abs(z))*max(0,cos(x*.085+z*.095))
 y+=max(ridge(x,z,-86,102,16,56),ridge(x,z,118,84,11,28),ridge(x,z,-187,14,14,31),ridge(x,z,-82,-2,10,24))
 const mtn=max(ridge(x,z,-30,-137,65,55),ridge(x,z,9,-129,53,37),ridge(x,z,-65,-124,49,34),ridge(x,z,-110,-135,62,50),ridge(x,z,-148,-107,41,32),ridge(x,z,47,-114,39,32),ridge(x,z,-107,-99,21,48))
 const cliff=34*smooth(49,27,abs(x+22))*smooth(-96,-102,z+sin(x*.27))
 y+=max(mtn,cliff)+min(1,mtn*.075)*wave*2.1
 if(z<-84)y=massif(x,z,y)
 y=max(y,hill[at(x,z)]+smooth(7,19,near(x,z))*(noise(x*.081,z*.11)-.54)*8)
 if(x< -130&&z>-118&&z<17)y+=smooth(-130,-167,x)*smooth(-118,-91,z)*smooth(17,-16,z)*max(0,noise(x*.028,z*.031)-.38)*19
 // Bedrock shoulders either side of the cut, up to the snow line.
 if(x< -27&&x> -88&&z< -113){
   let fall=max(0,abs(x+56)-18)*1.6+max(0,abs(z+141)-11.5)*2.85
   y=max(y,94.1+3.8*wave-fall)
 }
 y=mix(y,41,smooth(20,11,abs(x+22))*smooth(-98,-101,z)*smooth(-125,-109,z))
 if(z< -80&&z> -120&&abs(x+22)<100){
   const w=smooth(-80,-101,z)*smooth(-120,-107,z)*smooth(104,66,abs(x+22))
   const y2=41.8+6*noise(x*.066,z*.083)+.41*(-z-98)
   y=mix(y,y2,w*(1-smooth(35,51,abs(x+22)))*smooth(10,22,abs(x+22)))
 }
 y+=ridge(x,z,133,-34,9,37)+ridge(x,z,175,12,12,28)
 if(x<-100&&x>-171&&z>20&&z<89){
   const field=6.76+.68*sin((x+130)*.113+(z-55)*.137)+.29*cos(z*.316)
   const pad=min(hypot(x+126,z-55)-4,hypot(x+145,z-51)-6.8,hypot(x+151,z-50)-2.9)
   y=mix(y,mix(6.79,field,smooth(0,7,pad)),smooth(33,22,hypot(x+134,z-54)))
 }
 y=mix(y,4.92,smooth(1.25,1,city(x,z)))
 if(z>=63&&z<74&&abs(x)>12&&abs(x)<52)y=mix(y,4.92,smooth(74,70,z)*smooth(12,16,abs(x))*smooth(52,48,abs(x)))
 y=mix(y,8.8,smooth(32,18,hypot(x+109,z+52)))
 y=mix(y,19.61,smooth(38,27,hypot((x+86)*.87,(z-100)*1.13)))
 if(z>119&&z<142)y=min(y,19.55-(z-119)*.5+max(0,abs(x+86)-5.25)*1.33)
 y=mix(y,3.78,smooth(52,38,hypot(x-1,z-154)))
 y=min(y,(169-z)*.72+max(0,abs(x)-24)*.47)
 y=mix(y,3.79,smooth(43,32,abs(x))*smooth(170,163,z)*smooth(132,141,z))
 y=mix(y,street[at(x,z)]-.31,smooth(7.5,3.9,rd[at(x,z)]))
 if(x>-122&&x<-108&&z>55&&z<68){
   const verge=smooth(-122,-115,x)*smooth(55,59,z)*smooth(68,64,z)
   y=mix(y,5.925+.099*max(0,-x-112),verge)
 }
 y=mix(y,-6,smooth(.86,1.03,d))
 // Continue the lighthouse island below the waterline.
 if(z>160&&z<221&&x>18&&x<86)y=max(y,7-8/19*hypot(x-52,(z-186)*1.1))
 if(basin(x,z)<1.55)y=min(y,mix(-5,145,smooth(.94,1.60,basin(x,z))))
 if(z>-72)y=min(y,-4+max(0,abs(x-river(z))-5-1.3*sin(z*.18))*1.05)
 if(x>82&&z<35)y=min(y,-3+max(0,abs(x-134-10*sin(z*.078))-4)*1.45+max(0,z-16)+max(0,-z-67))
 if(x< -32)y=min(y,-3.4+max(0,bank(x,z)-4.3)*1.64)
 // A cut into the hillside carries the path between the ski shop and the inn.
 if(x>-134&&x<-110&&z>-103&&z<-86){
   const t=smooth(-134,-129,x)*smooth(-110,-114,x)*smooth(-103,-99,z)*smooth(-86,-89,z)
   y=mix(y,24.3,t)
 }
 // Build the downhill shoulder into the ground itself. Its crest overlaps
 // the vault and its toe recedes behind the upper cable car approach.
 if(x>-92&&x<-23&&z>-142&&z<-104){
   const flank=smooth(-92,-73,x)*smooth(-23,-44,x)
   const ribs=4*sin(x*.33+z*.12)+5*(noise(x*.18,z*.13)-.5)
   const slope=max(0,z+132+.19*max(0,-x-56))
   const shoulder=98+13*flank+ribs-slope*(.68+.074*slope)
   y=mix(y,max(y,shoulder),flank*smooth(-142,-133,z)*smooth(-104,-112,z))
 }
 // Clear the stone tunnel mouth, including the thickness of its arch.
 if(x>-48&&x<-12&&z<-126){
   const cut=hypot(x+32,(z+140)*.93)
   y=min(y,92.6+max(0,cut-8.4)*3.75)
 }
 if(x< -172&&z>53&&z<136)y=pasture(x,z,y)
 y=stationGround(x,z,y)
 // Fill short gaps under exposed sleepers with a sloped ballast shoulder.
 // Keep spans over water and larger drops open for bridges and trestles.
 const k=at(x,z),bed=trackY[k],gap=bed-y
 if(y>.5&&dd[k]<4.6&&gap>.14){
   const strength=smooth(2.79,.91,gap)*smooth(3.23,1.61,dd[k])
   y=mix(y,bed-.14,strength)
 }
 return min(y,bed)
}
export function terrain(){
 for(let z=-H;z<H;z++)for(let x=-H;x<H;x++)land[at(x,z)]=raw(x,z)
 // Bake broad ambient occlusion and variation into a neutral vertex tint.
 const shade=new T.Color()
 for(let tx=0;tx<10;tx++)for(let tz=0;tz<8;tz++){
  const tile=dress(grid(64,62,(u,v,i,j)=>{
   let x=i-320+tx*64,z=j-248+tz*62,y=ground(x,z)
   let occlusion=0
   for(const stride of [2,6,16]){
     const rise=(ground(x-stride,z)+ground(x+stride,z)+ground(x,z+stride)+ground(x,z-stride))*.25-y
     occlusion+=clamp(rise/stride,-.18,.4)
   }
   const sun=noise(x*.061,z*.066)*.29+noise(x*.018,z*.024)*.35
   const warmth=smooth(-50,-126,x)*smooth(32,-13,z)*smooth(-114,-66,z)
   const intensity=(.76+sun)*(1-occlusion*.58)
   shade.setRGB(1+warmth*.21,1,.98-warmth*.32).multiplyScalar(intensity)
   return [x,y,z,shade]
 },{},true),tx===2&&(tz===4||tz===5)?'farmland':tx>=1&&tx<=2&&tz>=4&&tz<=6?'pasture':tx===3&&tz>=4&&tz<=5?'windfield':'land')
  tile.userData.distantGround=distantGround(tile.geometry,64,62)
 }
}
export function rails(){
 for(const [index,{pos,len,owner}] of allTracks.entries()){
   const count=Math.ceil(len/.92), pts=[]
   for(let i=0;i<=count;i++){
     let s=len*i/count,p=pos(s),a=pos(s+.2).sub(pos(s-.2)).normalize()
     if(owner)p.y+=.021
     pts.push({p,angle:atan2(-a.z,a.x),nx:-a.z,nz:a.x})
   }
   const profile=[[-1.6,-.51,0x3c3026],[-1.6,-.31,0x70604f],[-1.47,-.23,0x655749],[-1.15,-.23,0x443b33],[-1.12,.064,0x573a2a],[-.94,.064,0xc9c6b6],[-.91,-.23,0x483e38],[.91,-.23,0x483e38],[.94,.064,0x573a2a],[1.12,.064,0xcccabc],[1.15,-.23,0x483b34],[1.47,-.23,0x655749],[1.6,-.31,0x70604f],[1.6,-.51,0x3c3026],[-1.6,-.51,0x3c3026]]
   grid(profile.length-1,count,(u,v,i,j)=>{
    const [r,h,c]=profile[i],{p,nx,nz}=pts[j]
    return [p.x+nx*r,p.y+h,p.z+nz*r,c]
   },{flatShading:true},true)
   for(let i=0;i<count;i++){
     const {p,angle}=pts[i],rise=Math.asin(clamp((pts[i+1].p.y-p.y)/.92,-.6,.6))
     const c=[0x705039,0x886348,0x9a7355,0x765842,0x976d4c][i%5]
     coat('oak',p.x,p.y-.157,p.z,.54,.245,3.62,c,angle,0,rise)
     if(roadDist(p.x,p.z)>5.4){
       for(const sign of [-1,1]){
         box(p.x+sign*1.047*pts[i].nx,p.y-.013,p.z+sign*1.047*pts[i].nz,.24,.067,.46,0x3e3935,angle,0,rise)
       }
     }
   }
   if(index===2){
     // Steel lattice span across the lake, following the gentle curve of the railway.
     for(let i=0;i<count-8;i++){
       const {p}=pts[i]
       if(p.x>12||p.x< -47||p.z> -39||p.z< -54)continue
       for(let side of [-1,1]){
         const point=(j,h)=>{const t=pts[j];return V(t.p.x+side*2.12*t.nx,t.p.y+h,t.p.z+side*2.12*t.nz)}
         beam(point(i,-.23),point(i+1,-.23),.46,.46,0x154f86)
         if(i%5)continue
         const color=0x1877ae
         beam(point(i,0),point(i,4.1),.28,.28,color)
         beam(point(i,4.1),point(i+5,4.1),.38,.38,color)
         if(pts[i+5].p.x< -47)beam(point(i+5,0),point(i+5,4.1),.28,.28,color)
         beam(point(i,i%10?4.08:0),point(i+5,i%10?0:4.08),.27,.27,color)
         box(point(i,0).x,p.y+4.12,point(i,0).z,.49,.46,.48,0x254f6a)
         for(let h of [.32,3.8])box(point(i,0).x,p.y+h,point(i,0).z,.37,.42,.41,0x315778)
       }
     }
   }
   if(owner?.id==='summit')riverBridge(owner.track,height)
   for(let i=0;i<count;i+=7){
    let {p,angle}=pts[i],h=p.y-max(-2,height(p.x,p.z))
    local(p.x,p.y,p.z,angle,()=>{

      if(owner&&(i<18||i>count-24))return
      if(h<.72||roadDist(p.x,p.z)<4.2)return
      if(index===2&&p.z< -39&&p.z> -55&&p.x> -46&&p.x<11&&i%21!==0)return
      if(h>5&&trackY[at(p.x,p.z)]<p.y-4&&near(p.x,p.z)<2.3)return
      if(index===2&&p.x>-84&&p.x<-67&&p.z>-80&&p.z<-66)return
      const timber=(p.x>84&&p.z<31&&p.y<26)||(p.x< -82&&p.z<12&&p.y<22)
      if(timber&&h>1.3){
        const oak=surfacePart('bridge-beam','oak',()=>{
          const g=new T.BoxGeometry(),uv=g.attributes.uv
          for(let i=0;i<uv.count;i++){
            const u=uv.getX(i),v=uv.getY(i)
            uv.setXY(i,3*v,.65*u)
          }
          return g
        })
        for(let r of [-1,1]){
          const y=max(-2,height(p.x+r*1.45*sin(angle),p.z+r*1.45*cos(angle)))-p.y
          const foot=V(0,min(y-.38,-1.25),1.45*r)
          beam(foot,V(0,-.72,1.15*r),.54,.56,0x614531,oak)
          if(p.y+foot.y<.62)coat('stone',0,.4-p.y,foot.z,1.58,2.47,1.68,0x9a8a75)
          if(h>5){
            for(const level of [3.6,6.5,9.5,12.5]){
              if(level>h-.7)break
              box(0,-level,0,.64,.35,3.32,0x4c3829)
              box(0,-level,r*1.65,.47,.42,.14,0x352f28)
            }
          }
          box(0,foot.y+.23,foot.z,1.03,1.24,1.03,0x85796e)
          if(h>3){
            beam(V(0,-min(h,5),1.28*r),V(3.1,-.61,1.12*r),.34,.36,0x775237,oak)
            beam(V(0,-min(h,5),1.28*r),V(-3.1,-.61,1.12*r),.34,.36,0x624434,oak)
            beam(V(.31*r,-min(h,7),1.4*r),V(.31*r,-.91,-1.17*r),.23,.32,0x74563d,oak)
          }
          box(0,-1.3,1.33*r,.64,.43,.63,0x373334)
        }
        coat('oak',0,-.8,0,1.05,.59,4.21,0x79553b)
        for(const r of [-1,1]){
          box(0,-.8,r*1.972,.95,.49,.135,0x3c3834)
          for(const x of [-.27,.27])cyl(x,-.8,r*2.095,.079,.148,0x93806b,.079,6,PI/2)
        }
      }else if(h>3.25&&(owner?.id==='castle'||p.y>25||owner?.id==='mine'&&h>8)){
        const c=p.y>28?0x938678:0x928277
        cyl(0,-h*.5-.58,0,3.1,h+.2,c,1.79,7)
        cyl(0,-.7,0,2.28,.47,p.y>28?0xf2f8ff:cream,2.11,7)
      }else if(h>4.2&&(p.z<-40&&p.x>-68&&p.x<80||p.x>106&&p.z<0||p.z>112||p.x<-180)){
        const col=p.x>90?0xad5838:0x9b9181
        coat('stone',0,-h*.5-1,0,1.65,h+1,2.95,col)
        coat('stone',0,-1.1,0,2.35,1.35,3.3,0x978677)
        box(0,-.58,0,2.85,.38,3.7,0x575047)
        for(let r of [-1,1])beam(V(0,-4,0),V(r*3.24,-.68,0),1.03,2.8,col)
      }else{
        for(let r of [-1,1]){
          const drop=max(.91,p.y-max(-2,height(p.x+r*1.14*sin(angle),p.z+r*1.14*cos(angle))))
          coat('oak',0,-drop*.5-.55,r*1.14,.49,drop+.38,.51,0x72432b)
          if(drop>1.66)coat('stone',0,-drop+.02,r*1.14,.814,1.19,.821,0x958679)
          if(h>3)beam(V(0,-3.6,r*1.14),V(3.3,-.66,r*1.14),.36,.38,wood)
        }
        box(0,-.75,0,1,.47,3.76,0xbb6036)
      }
    })
   }
 }
 bake()
}
