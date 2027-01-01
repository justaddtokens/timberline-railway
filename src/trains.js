import {seated} from './people.js'
import {rollingStock,fleet} from './rollingstock.js'
import {churn} from './dairy.js'
import {coat} from './finishes.js'
import {T,V,box,cyl,ball,scene,bake,anim,PI,atan2,cos,sin,wood,gold,red,teal,smooth,dusk} from './world.js'
import {noise} from './surfaces.js'
import {lines,forks,advance,resetTrain,trainPoint,needsDeparture} from './routes.js'
function loadModel(id){
 const group=new T.Group()
 group.name=id+' shipment'
 if(id==='mill'){
   for(let j=0;j<3;j++)for(let k=0;k<3-j;k++){
     const z=(k-1+j*.5)*.724,h=1.957+j*.641
     cyl(0,h,z,.377,4.79,k%2?0x795439:0x5c422e,.377,14,0,PI/2)
     for(const side of [-1,1]){
       cyl(2.401*side,h,z,.328,.027,0xe0ac6c,.328,14,0,PI/2)
       cyl(2.42*side,h,z,.224,.019,0xc18a54,.224,14,0,PI/2)
       cyl(1.52*side,h,z,.391,.117,0x403832,.391,14,0,PI/2)
     }
     for(let n=0;n<9;n++)box(0,h+.369*cos(n*.698),z+.369*sin(n*.698),4.74,.04,.038,n%2?0x976641:0x463429)
   }
   for(const s of [-1,1])for(const x of [-1.52,1.52])box(x,2.275,1.118*s,.13,1.39,.118,0x61432c)
 }
 if(id==='mine')for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
   const h=1.151+.353*cos(j*7+k*5)
   cyl(j*.85,2.045,k*.646,.362,h,0x319bbc,.311,6)
   cyl(j*.85,2.045+h*.5+.181,k*.646,.311,.362,k===1?0x89cde6:0x90eff9,.012,6)
 }
 if(id==='farm')for(const k of [-1,1])for(let j=-1;j<=1;j++)churn(1.426*j,1.561,k*.527,j*.38+k*.23)
 if(id==='orchard')for(const k of [-1,1])for(let j=-1;j<=1;j++){
   coat('oak',1.56*j,1.985,k*.556,1.376,.835,1.015,0xb7783f)
   for(let a=-1;a<=1;a++)for(let b of [-1,1]){
     const x=1.56*j+.423*a,z=k*.556+b*.211
     ball(x,2.481,z,.417,.42,.42,(j+a+b)%3?red:gold)
     box(x+.035,2.683,z,.049,.172,.042,wood,0,0,-.34)
   }
 }
 if(id==='castle'||id==='summit'){
   const color=id==='castle'?0x7a2334:0x294c79
   for(const k of [-1,1]){
     box(0,1.807,k*.552,4.56,.433,.852,0x71362a)
     box(0,2.163,k*.117,4.56,.714,.11,0x693523)
     for(let j=-1;j<=1;j++){
       const x=j*1.516,z=k*.623
       seated(x,2.022,z,k===1?0:PI,j+1+(k===1?3:0),id==='summit'?'ski':'castle',1.09)
     }
     for(const height of [2.113,2.416])box(0,height,k*1.076,4.677,.068,.058,gold)
     for(const x of [-2.325,0,2.325])cyl(x,2.863,k*1.078,.046,1.561,gold)
   }
   for(let j=-5;j<=5;j++)box(j*.446,3.644,0,.45,.143,2.467,j%2?0xffe6ab:color)
 }
 bake(group,false)
 return group
}
let glowMap
function steamGlow(){
 if(typeof document==='undefined')return null
 if(glowMap)return glowMap
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d'),ramp=ctx.createRadialGradient(48,48,1,48,48,47)
 ramp.addColorStop(0,'#fff9eece');ramp.addColorStop(.5,'#fff9ee80');ramp.addColorStop(1,'#fff9ee00')
 ctx.fillStyle=ramp;ctx.fillRect(0,0,96,96)
 return glowMap=new T.CanvasTexture(canvas)
}
let vapour
function steamTexture(){
 if(vapour)return vapour
 const n=128,pixels=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=4*(y*n+x),r=Math.hypot(x-64,y-64)/64
   const a=noise(x*.052,y*.052)*.54+noise(x*.115,y*.115)*.31+noise(x*.265,y*.265)*.15
   const shade=184+67*a
   pixels[k]=shade;pixels[k+1]=shade+1;pixels[k+2]=shade+3
   pixels[k+3]=255*(1-smooth(.1,1,r))*smooth(.12,.89,a+.32-.4*r)
 }
 vapour=new T.DataTexture(pixels,n,n)
 vapour.magFilter=T.LinearFilter;vapour.minFilter=T.LinearMipmapLinearFilter
 vapour.generateMipmaps=true;vapour.needsUpdate=true
 return vapour
}
function steam(){
 const map=steamTexture()
 const smoke=new T.Group()
 for(let i=0;i<24;i++){
   const m=new T.SpriteMaterial({map,transparent:true,opacity:.44,depthWrite:false})
   smoke.add(new T.Sprite(m))
 }
 scene.add(smoke)
 return smoke
}
export const engineStarts=[[115,3],[97,137],[-78,-61]]
export const trains=[]
export function runTrains(){
  const cars=Array.from({length:5},()=>new T.Group())
  const styles=fleet.map((_,i)=>rollingStock(i,cars.length))
  // The undercarriage positions, cargo and route belong to one train.
  // Changing the paint and locomotive model never moves a vehicle.
  const cruiseSpeed=12
  const train={id:0,base:lines[0],cars,count:0,cruiseSpeed,speed:cruiseSpeed,autoTour:false,
    setStyle(i){
      this.style=(i+styles.length)%styles.length
      for(const [n,style] of styles.entries())for(const [j,part] of style.cars.entries()){
        if(n===this.style)cars[j].add(part,style.distant[j])
        else cars[j].remove(part,style.distant[j])
      }
      styles[this.style].roll(distance)
    },
    detail(eye,scale){
      const style=styles[this.style]
      const far=eye.distanceTo(cars[2].position)>(style.distant[0].visible?147:170)*scale
      for(let j=0;j<cars.length;j++){
        style.distant[j].visible=far
        style.cars[j].visible=!far
      }
    }
  }
  let distance=0
  train.setStyle(0)
  scene.add(...cars)
  const lens=new T.Sprite(new T.SpriteMaterial({color:0xffe3ae,map:steamGlow(),depthWrite:false,transparent:true,opacity:.63,blending:T.AdditiveBlending}))
  lens.position.set(2.934,3.465,0);lens.scale.setScalar(1.47);cars[0].add(lens)
  const models=forks.map(f=>{let item=loadModel(f.id);cars[1].add(item);return {item,f}})
  resetTrain(train,train.base.station-14)
  train.paused=true
  train.pos=s=>trainPoint(train,s)
  trains.push(train)
  const smoke=train.smoke=steam()
  for(const g of cars){
    const contact=new T.Mesh(new T.PlaneGeometry(6.9,3.48),new T.MeshBasicMaterial({map:steamGlow(),color:0x180d08,depthWrite:false,transparent:true,opacity:.85}))
    contact.rotation.x=-PI/2;contact.position.y=.105;g.add(contact)
  }
  const stack=V(),trail=V()
  anim.push((t,dt)=>{
   const old=train.pos(train.s)
   train.arrival=advance(train,dt)
   const delta=old.distanceTo(train.pos(train.s))
   train.velocity=dt>0?delta/dt:0
   distance+=delta
   const i=train.style
   styles[i].roll(distance)
   for(let {item,f} of models)item.visible=train.cargo===f
   for(let j=0;j<cars.length;j++){
    let s=train.s-j*5.97,p=train.pos(s),d=train.pos(s+1.8).sub(train.pos(s-1.8)).normalize()
    cars[j].position.copy(p)
    cars[j].rotation.set(0,atan2(-d.z,d.x),Math.asin(d.y),'YXZ')
   }
   stack.set(fleet[i].stack,4.65,0).applyQuaternion(cars[0].quaternion).add(cars[0].position)
   const stopped=train.wait>0||train.paused||(needsDeparture(train)&&delta===0)
   const wind=stopped?1.24:Math.min(train.speed,24)*(train.scenic>0?.39:.84)
   for(let j=0;j<smoke.children.length;j++){
     const puff=smoke.children[j],a=(j/smoke.children.length+t*.77)%1
     trail.set(-a*wind*(.67+.33*a),0,.67*cos(2.11*j)*a).applyQuaternion(cars[0].quaternion)
     puff.position.copy(stack).add(trail)
     puff.position.y+=7.28*a+.48*sin(4*j+t)*a
     puff.position.x+=(1.22+.87*sin(1.6*j))*a
     puff.scale.setScalar(.74+5.51*a+.69*sin(2*j+t)*a)
     puff.material.rotation=2.4*j+.36*t
     puff.material.opacity=(.66+.225*sin(j*1.31))*(1-a)
     puff.material.color.setScalar((.51+.49*smooth(.015,.49,a))*(1-.56*dusk.value))
   }
  })
}
