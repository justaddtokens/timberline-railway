import assert from 'node:assert/strict'
import {anim,V,T} from './src/world.js'
import {runTrains,trains} from './src/trains.js'
import {resetTrain,forks} from './src/routes.js'

runTrains()
const dt=1/60
let time=0
function tick(){
 time+=dt
 for(const fn of anim)fn(time,dt)
}
const near=(a,b)=>assert(Math.abs(a-b)<.000001,[a,b].join(' vs '))
tick()
assert.equal(trains.length,1)
const t=trains[0]
t.autoTour=true
t.paused=false
for(let style=0;style<3;style++){
 resetTrain(t,t.base.station-14)
 t.setStyle(style)
 tick()
 const engine=t.cars[0].children.find(o=>o.children.some(c=>c.name==='Wheelset'))
 const get=name=>engine.children.filter(c=>c.name===name)
 const wheels=t.cars.flatMap(g=>g.children.flatMap(c=>c.children.filter(o=>o.name==='Wheelset')))
 assert.equal(wheels.length,t.cars.length*2+1)
 const rods=get('Coupling rod'),links=get('Connecting rod'),shoes=get('Crosshead')
 assert.equal(rods.length,2)
 for(let step=0;step<180;step++){
   const before=t.cars[0].position.clone(),angle=wheels.map(wheel=>wheel.rotation.z)
   t.paused=step>=80&&step<110
   tick()
   const moved=t.cars[0].position.distanceTo(before)
   if(t.paused)near(moved,0)
   else assert(moved>0)
   for(const [i,wheel] of wheels.entries())near((angle[i]-wheel.rotation.z)*(i<3?.739:.54),moved)
   for(const [i,rod] of rods.entries()){
     const a=wheels[0].rotation.z+(i?1:-1)*Math.PI/4
     near(rod.position.x,-.28+.31*Math.cos(a))
     near(rod.position.y,.803+.31*Math.sin(a))
     const end=V(1.558,0,0).applyQuaternion(links[i].quaternion).add(links[i].position)
     near(end.x,shoes[i].position.x)
     near(end.y,shoes[i].position.y)
   }
 }
 for(const f of forks){
   resetTrain(t,f.pickup.s+6.96,f.pickup.edge===f.base?null:f,f.base)
   for(let n=0;n<6&&!t.cargo;n++)tick()
   assert.equal(t.cargo?.id,f.id)
   const load=t.cars[1].getObjectByName(f.id+' shipment')
   assert(load.visible)
   const bounds=new T.Box3()
   for(const child of load.children){
     child.computeBoundingBox()
     bounds.union(child.boundingBox)
   }
   assert(bounds.max.y<4.6&&bounds.max.z<1.5&&bounds.min.z> -1.5)
   resetTrain(t,f.drop.s+6.96);t.cargo=f
   tick()
   assert(!load.visible&&t.delivered===f)
 }
 console.log(engine.name,wheels.length,'wheelsets, linkage, stops, shipments passed')
}
