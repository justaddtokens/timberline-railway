import {T,V,box,ball,cyl,grid,bake,scene,anim,local,PI,red,teal,gold,cream,ink,sin,cos,min,max,abs,atan2,smooth,clamp} from './world.js'
import {crossings,drive,roadLength,gap} from './highways.js'
import {makeCar} from './motorcars.js'
import {trains} from './trains.js'
import {coat} from './finishes.js'
import {lines,forks,departures,switchStand,nextRegion} from './routes.js'
const asphalt=0x4b5963,carSpeed=10.6
export const motorcars=[]
// Match the grade across the whole road, including where the track crosses
// at an angle. The timber deck sits just below the rail heads.
const decks=crossings.map(({p,i,s,at})=>{
 const line=lines[i],d=line.pos(s+.4).sub(line.pos(s-.4)).normalize()
 const f=drive(at+.4).sub(drive(at-.4)).normalize()
 const cross=d.z*f.x-d.x*f.z
 return {p,d,at,span:7.84/abs(cross),skew:-(d.x*f.x+d.z*f.z)/cross}
})
function pavement(s,lateral=0,onTyres=false){
 const p=drive(s)
 if(lateral){
   const f=drive(s+.15).sub(p).normalize()
   p.x-=lateral*f.z;p.z+=lateral*f.x
 }
 p.y-=.112
 for(const deck of decks){
   if(abs(s-deck.at)>8)continue
   const {d,p:q}=deck,x=p.x-q.x,z=p.z-q.z
   const above=q.y+(onTyres?.048:.011)+d.y*(x*d.x+z*d.z)
   p.y+=(above-p.y)*smooth(3.64,1.87,abs(x*d.z-z*d.x))
 }
 return p
}
function crossingBoards({p,d,span,skew}){
 local(p.x,p.y,p.z,atan2(-d.z,d.x),()=>{
   for(let j=-4;j<=4;j++){
     // Keep the flange channels immediately inside both rails open.
     const z=j*.334+(abs(j)>2?Math.sign(j)*.386:0),center=skew*z
     coat('oak',center,center*d.y-.029,z,span,.156,.318,j%2?0x926749:0xac835e,0,0,Math.asin(d.y))
     for(const k of [-1,0,1]){
       const x=center+k*(span*.5-.19)
       cyl(x,.054+x*d.y,z,.038,.014,0x484547,.038,7)
     }
   }
 })
}
export function roadworks(){
 let profile=[[-4.16,0xd9bf95],[-3.87,0xe4d6aa],[-3.82,asphalt],[-3.51,asphalt],[-3.48,cream],[-3.36,cream],[-3.33,asphalt],[3.33,asphalt],[3.36,cream],[3.48,cream],[3.51,asphalt],[3.82,asphalt],[3.87,0xe4d6aa],[4.16,0xd9bf95]]
 grid(profile.length-1,420,(u,v,i)=>{
  const [r,col]=profile[i],p=pavement(v*roadLength,r)
  return [p.x,p.y,p.z,col]
 })
 for(const c of decks)crossingBoards(c)
 for(let s=0;s<roadLength;s+=4.4){
  const p=pavement(s),d=pavement(s+1.05).sub(pavement(s-1.05)).normalize()
  if(crossings.every(a=>p.distanceTo(a.p)>4.23))box(p.x,p.y+.006,p.z,2.1,.012,.15,0xffdc76,atan2(-d.z,d.x),0,Math.asin(d.y))
 }
 const zones=[[14.25,29.25],[126,126],[160.95,160.95]].map(([a,b],j)=>{
  let z={a,b,closed:false,lights:[],members:j===0?crossings.slice(0,3):[crossings[j+2]]}
  for(let [s,r] of [[a-5.65,1],[b+5.65,-1]]){
    let p=drive(s),d=drive(s+.25).sub(p).normalize(),u=p.x-d.z*4.26*r,v=p.z+d.x*4.26*r
    local(u,p.y,v,atan2(-d.z,d.x),()=>{
     box(0,2,0,.22,4.45,.22,ink)
     for(let k of [-1,1])box(0,3.95,0,.31,.36,2.96,cream,0,k*.67)
     box(0,2.47,0,.36,1.05,2.31,ink)
    })
    let lamp=new T.Mesh(new T.SphereGeometry(.4,8,6),new T.MeshBasicMaterial({color:0xff4823}))
    lamp.position.set(u,p.y+2.47,v);lamp.scale.set(1,1,1.48);scene.add(lamp);z.lights.push(lamp)
    local(p.x,pavement(s).y,p.z,atan2(-d.z,d.x),()=>box(0,.008,r*1.76,.39,.016,3.08,cream))
  }
  return z
 })
 bake()
 const cars=motorcars
 for(let i=0;i<8;i++){
  const car=makeCar(i)
  scene.add(car.g)
  cars.push({...car,s:(roadLength*(i%4)/4+(i<4?4:21))%roadLength,r:i<4?1:-1})
 }
 anim.push((time,dt)=>{
  for(let zone of zones){
    zone.closed=zone.members.some(c=>{
      const t=trains[0],line=t.branch?.target??t.base
      if(c.i!==line.id)return false
      // At 5× a train can reach a crossing moments after leaving a branch.
      // Include the track left on the branch in the approach distance.
      const approach=t.branch?t.edge.len-t.s+gap(t.branch.to,c.s,line.len):gap(t.s,c.s,line.len)
      // Cars past the stop line must clear the entire crossing even if the
      // player switches straight from 1× to 5×. Allow eight units per side.
      const clearTime=(zone.b-zone.a+16)/carSpeed
      const warning=max(70,t.speed*4.7,t.ridden?5*t.cruiseSpeed*clearTime:0)
      return approach<warning||(!t.branch&&gap(c.s,t.s,line.len)<33)
    })
    for(let lamp of zone.lights)lamp.material.color.set(zone.closed?sin(time*9)>0?0xff1f0c:0xc62114:0x64ea84)
  }
  for(let car of cars){
    let {g,s,r}=car,step=carSpeed*dt
    for(let z of zones)if(z.closed){
      let distance=r>0?gap(s,z.a,roadLength):gap(z.b,s,roadLength)
      if(distance>6.6&&distance<30)step=min(step,max(0,distance-8.21))
    }
    for(let b of cars)if(b!==car&&b.r===r){
     const next=gap(s*r,b.s*r,roadLength)
     step=min(step,max(0,next-5.9))
    }
    car.s=(s+r*step+roadLength)%roadLength
    const p=drive(car.s),front=drive(car.s+1.22*r),rear=drive(car.s-1.22*r)
    const d=front.clone().sub(rear).normalize()
    const ahead=drive(car.s+2.44*r).sub(p).normalize()
    const steer=clamp(2*(d.z*ahead.x-d.x*ahead.z),-.417,.417)
    // Use actual lane displacement for the tyres, including at a stop line.
    const previous=g.position.clone()
    const frontY=pavement(car.s+1.22*r,r*1.74,true).y,rearY=pavement(car.s-1.22*r,r*1.74,true).y
    g.position.set(p.x-1.74*d.z,(frontY+rearY)*.5+.013,p.z+1.74*d.x)
    g.rotation.set(0,atan2(-d.z,d.x),atan2(frontY-rearY,2.44),'YXZ')
    if(dt>0)car.stopping=step<carSpeed*dt-.00001
    car.update(car.placed?g.position.distanceTo(previous):0,steer,car.stopping)
    car.placed=true
  }
 })
}
export function centralSignal(){
 // The switch stand sits in the gap between the middle and coast lines.
 const {x,y,z}=switchStand
 local(x,y,z,0,()=>{
   cyl(0,-.34,0,.80,1.1,ink,.72,16)
   cyl(0,.23,0,.78,.18,gold,.78,16)
   for(const side of [-1,1]){
     box(side*.42,.71,0,.24,.89,.83,teal)
     cyl(side*.59,1.02,0,.32,.24,gold,.32,16,0,PI/2)
   }
   cyl(0,1.02,0,.18,1.52,ink,.18,16,0,PI/2)
   cyl(1.19,.6,0,.19,1.65,ink)
   cyl(1.19,1.87,0,.53,1.15,ink,.53,16,0,PI/2)
   cyl(1.19,2.38,0,.48,.22,gold,.22,12)
 })
 bake()
 const lever=new T.Group()
 lever.name='Grand Central switch lever'
 cyl(0,.92,0,.135,1.86,gold,.11,12)
 cyl(0,1.52,0,.19,.22,ink)
 ball(0,1.93,0,.73,.73,.73,red)
 cyl(0,1.93,0,.371,.14,cream,.371,20)
 bake(lever);lever.position.set(x,y+1.02,z);scene.add(lever)
 const lamp=new T.Mesh(new T.SphereGeometry(.39,16,12),new T.MeshBasicMaterial())
 lamp.position.set(x+.62,y+1.87,z)
 scene.add(lamp)
 // Sample the actual running curve, including both halves of a crossover.
 const arrows=Array.from({length:9},()=>{
   const marker=new T.Group()
   for(const side of [-1,1])box(0,0,side*.35,1.16,.12,.24,0x67ffac,side*.78)
   bake(marker,false);scene.add(marker)
   return marker
 })
 let previous=''
 anim.push((time,dt)=>{
   const t=trains[0]
   const link=t.branch?.target?t.branch:t.lastBranch?.target?t.lastBranch:null
   const base=link?.base??t.base
   const straight=!t.branch&&t.s>=base.junction&&t.s<base.junction+72
   const target=link?.target.id??(straight?base.id:t.preview??nextRegion(t))
   const waiting=!link&&!straight&&!t.autoTour&&t.nextLine==null
   const angle=waiting?0:(departures.indexOf(target)-1)*.39
   lever.rotation.x+=(angle-lever.rotation.x)*(1-Math.exp(-12*dt))
   lamp.material.color.set(waiting?0xff3921:0x62ff9b)
   const key=base.id+'-'+target
   if(previous!==key){
     previous=key
     const route=base.connections[target]
     const point=s=>route?route.track.pos(s):base.pos(base.junction+s)
     arrows.forEach((marker,i)=>{
       const s=4+3.8*i,p=point(s),d=point(s+.5).sub(point(s-.5)).normalize()
       marker.position.copy(p);marker.position.y+=.18
       marker.rotation.set(0,atan2(-d.z,d.x),Math.asin(d.y),'YXZ')
     })
   }
   for(const marker of arrows)marker.visible=(!waiting||t.preview!=null)&&t.cars.every(c=>c.position.distanceToSquared(marker.position)>14)
 })
}
export function signals(){
 centralSignal()
 for(const f of forks){
   const p=f.base.pos(f.from),d=f.base.pos(f.from+1).sub(p).normalize()
   const sign=f.id==='castle'||f.id==='summit'?-1:1
   const x=p.x-3.95*d.z*sign,z=p.z+3.95*d.x*sign
   f.anchor=V(x,p.y+3.3,z)
   cyl(x,p.y-.91,z,.45,3.17,ink)
   cyl(x,p.y+.82,z,1.79,.56,0xffbd25,1.79,24)
   bake()
   const needle=new T.Group()
   box(0,0,0,2.23,.2,.31,ink)
   for(let s of [-1,1])box(.73,0,.32*s,1.06,.21,.31,ink,s*.78)
   bake(needle,false);scene.add(needle)
   needle.position.set(x,p.y+1.19,z)
   const selected=new T.Group();scene.add(selected)
   for(let k=0;k<3;k++)for(let s of [-1,1])box(2.55*k,0,.38*s,1.23,.15,.26,0x6bff8d,.88*s)
   bake(selected,false)
   anim.push(()=>{
     const pt=j=>f.choice?f.track.pos(j):f.base.pos(f.from+j)
     let tip=pt(17),a=tip.clone().sub(p)
     needle.rotation.y=atan2(-a.z,a.x)
     let q=pt(10),t=pt(14).sub(q).normalize()
     selected.position.copy(q);selected.position.y+=.16
     selected.rotation.set(0,atan2(-t.z,t.x),Math.asin(t.y),'YXZ')
     selected.visible=trains[0].cars.every(c=>c.position.distanceTo(q)>8)
   })
 }
}
