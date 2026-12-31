import {lines,allTracks,forks,advance,resetTrain,trainPoint} from './src/routes.js'
import {height,terrain,millRun} from './src/land.js'
import {crossings,drive} from './src/highways.js'
import assert from 'node:assert/strict'
terrain()
let area=0
for(let x=-320;x<320;x++)for(let z=-245;z<245;z++)if(height(x,z)>.04)area++
console.log('Dry land in square world units',area)
for(let x=-310;x<-31;x+=.25)assert(height(x,millRun(x))<0,'Dry channel at '+x)
for(const c of crossings)assert(drive(c.at).distanceTo(c.p)<.6,'Crossing too far from rail')
for(const f of forks){
 for(const choice of [0,1]){
  f.choice=choice
  let t={...f.base,base:f.base,speed:17,count:0}
  const intended=f.job[3]===choice
  resetTrain(t,f.from-29)
  let seen=false
  for(let j=0;j<2400;j++){
    const old=Array.from({length:5},(_,k)=>trainPoint(t,t.s-k*5.97))
    advance(t,.05)
    for(let i=0;i<5;i++){
     let d=old[i].distanceTo(trainPoint(t,t.s-i*5.97))
     assert(d<1.2,f.id+' jumped '+d+' at '+t.s+' car '+i)
    }
    if(t.cargo===f)seen=true
    if(t.delivered===f)break
    if(!intended&&j>50&&!t.branch&&t.s>f.to+4)break
  }
  assert.equal(seen,intended,f.id+' pickup')
  assert.equal(t.delivered===f,intended,f.id+' delivery')
  assert.equal(t.count,intended?1:0)
  resetTrain(t,f.from-29)
  assert(!t.cargo&&!t.wait&&!t.delivered)
  console.log(f.id,choice,intended?'collected and delivered':'bypassed')
 }
}
console.log('Total track length',allTracks.reduce((a,t)=>a+t.len,0).toFixed())
// All nine departures, including the three straight runs on the same
// platform. Check each coach until the rear of the train is clear.
for(const base of lines)for(const target of lines){
 const t={base,speed:60,cruiseSpeed:12,count:0}
 resetTrain(t,base.junction-18)
 t.nextLine=target.id
 for(let i=0;i<60;i++){
   const cars=Array.from({length:5},(_,n)=>trainPoint(t,t.s-n*5.97))
   advance(t,.025)
   for(const [j,p] of cars.entries()){
     const d=p.distanceTo(trainPoint(t,t.s-j*5.97))
     assert(d>1.45&&d<1.51,'Crossover movement '+base.id+' → '+target.id+' car '+j+' distance '+d)
   }
 }
 assert(t.base===target&&!t.branch&&t.nextLine===null)
}
console.log('All nine Grand Central departures passed')
