import {roadworks,motorcars} from './src/traffic.js'
import {trains,runTrains} from './src/trains.js'
import {anim,T,dusk} from './src/world.js'
import {forks} from './src/routes.js'
import assert from 'node:assert/strict'
runTrains();roadworks()
assert.equal(trains.length,1)
assert.equal(motorcars.length,8)
assert.equal(new Set(motorcars.map(car=>car.g.name)).size,8)
for(const {g,wheels} of motorcars){
  assert.equal(wheels.length,4)
  for(const wheel of wheels)assert.equal(wheel.scale.z,Math.sign(wheel.position.z),'Wheel hubs face out')
  const bounds=new T.Box3().setFromObject(g.getObjectByName('Coachwork'))
  assert(bounds.min.x>=-2.1&&bounds.max.x<=2.1&&bounds.min.z>=-1.12&&bounds.max.z<=1.12,'Body stays in lane')
}
const lights=[]
motorcars[0].g.traverse(o=>{if(o.material?.emissive&&o.material.color.getHex()===0xffefd0)lights.push(o.material)})
assert(lights.length>0)
const observed=new Set()
trains[0].paused=false
trains[0].autoTour=true
let minDistance=100,notes
for(let j=0;j<16000;j++){
 if(j%400===0)for(const f of forks)f.choice=1-f.choice
 if(j<4000){
   if(j%300===0)for(const t of trains)t.speed=j%600===0?22:11
 }else{
   // Test both leaving a branch at 5× and changing speed near a crossing.
   for(const t of trains){
     t.ridden=true
     t.speed=t.cruiseSpeed*(t.ridden&&(j%4000<2000||j%78>=39)?5:1)
   }
 }
 const car=motorcars[0],previous=car.g.position.clone(),angle=car.wheels[0].rotation.z
 dusk.value=j%200<100?0:1
 for(const f of anim)f(j*.085,.085)
 assert.equal(lights[0].emissive.r>.7,!!dusk.value)
 if(j>0){
   const travel=previous.distanceTo(car.g.position)
   assert(Math.abs(travel+(car.wheels[0].rotation.z-angle)*.392)<1e-8)
   if(travel<1e-7){
     assert(car.brake.emissive.r>.9)
     observed.add('stop')
   }else observed.add('roll')
   if(Math.abs(car.wheels[1].rotation.y)>.04)observed.add('steer')
 }
 for(let car of motorcars)for(const t of trains)for(const vehicle of t.cars){
    let d=vehicle.position.distanceTo(car.g.position)
    if(d<minDistance){minDistance=d;notes=[j,car.s,t.base.id,t.s,vehicle.position.clone(),car.g.position.clone()]}
 }
}
console.log('Closest rail vehicle and car centres',minDistance,notes)
assert(minDistance>=4.1)
assert.deepEqual(observed,new Set(['roll','stop','steer']))
