import {roadworks,motorcars} from './src/traffic.js'
import {trains,runTrains} from './src/trains.js'
import {anim} from './src/world.js'
import {forks} from './src/routes.js'
import assert from 'node:assert/strict'
runTrains();roadworks()
assert.equal(trains.length,1)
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
 for(const f of anim)f(j*.085,.085)
 for(let car of motorcars)for(const t of trains)for(const vehicle of t.cars){
    let d=vehicle.position.distanceTo(car.g.position)
    if(d<minDistance){minDistance=d;notes=[j,car.s,t.base.id,t.s,vehicle.position.clone(),car.g.position.clone()]}
 }
}
console.log('Closest rail vehicle and car centres',minDistance,notes)
assert(minDistance>=4.1)
