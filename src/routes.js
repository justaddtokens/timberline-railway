import {T,V,clamp,hypot,abs,min,max} from './world.js'
const paths=[
 [[-77,37,5.6],[-58,45,5.3],[-36,45,5.3],[0,45,5.3],[36,45,5.3],[55,45,5.3],[72,43,6],[90,32,8],[104,9,11],[131,-6,14.5],[160,-17,16],[172,-38,16],[157,-54,15.5],[127,-56,15],[98,-69,15],[79,-81,14],[50,-81,13],[22,-78,13],[1,-89,13],[-12,-92,13],[-32,-92,13],[-48,-91,13],[-65,-79,12.5],[-89,-66,10.6],[-119,-65,9.8],[-151,-54,9],[-172,-31,8.7],[-167,-4,8],[-145,11,7],[-112,15,6.3],[-93,25,6]],
 [[-57,51,5.3],[-34,51,5.3],[0,51,5.3],[34,51,5.3],[52,51,5.3],[76,54,5.5],[103,65,7.5],[128,57,8.3],[151,64,8.2],[154,86,8.3],[130,106,8.2],[92,126,7],[62,144,5.6],[39,155,4.45],[23,157,4.2],[0,157,4.2],[-23,157,4.2],[-42,157,4.2],[-76,163,6.8],[-112,151,8.5],[-136,124,8.5],[-155,94,8.05],[-167,73,7.8],[-173,49,7.3],[-153,30,6.8],[-130,35,6.2],[-109,51,6.2],[-86,55,5.9]],
 [[-68,25,6.5],[-49,39,5.3],[-32,39,5.3],[0,39,5.3],[30,39,5.3],[47,39,5.3],[63,27,6.3],[73,4,8.3],[68,-17,10],[43,-37,12],[15,-45,14],[-10,-45,15],[-39,-48,15],[-57,-56,16],[-72,-73,19],[-84,-98,22],[-105,-108,24],[-126,-103,24],[-144,-88,22],[-140,-75,20],[-123,-73,18.5],[-99,-83,19],[-82,-76,19.2],[-77,-53,17.1],[-96,-26,12],[-93,-4,11.4]]
]
function curve(points,closed){
 const line=new T.CatmullRomCurve3(points.map(([x,z,y])=>V(x,y,z)),closed)
 line.arcLengthDivisions=4000
 let len=line.getLength(),pos=s=>line.getPointAt(closed?((s%len+len)%len)/len:clamp(s/len))
 return {line,len,pos,stops:[],forks:[]}
}
export function closest(l,x,z){
 let d=Infinity,s0=0
 for(let s=0;s<l.len;s+=.48){
  const p=l.pos(s),r=hypot(p.x-x,p.z-z)
  if(r<d){d=r;s0=s}
 }
 for(let i=0;i<12;i++){
  let k=.26*2**(-i),p=l.pos(s0-k),q=l.pos(s0+k)
  s0+=hypot(p.x-x,p.z-z)<hypot(q.x-x,q.z-z)?-k:k
 }
 return s0
}
export const lines=paths.map((path,i)=>{
 let l=curve(path,true)
 l.id=i;l.station=closest(l,0,[45,51,39][i]);l.falls=closest(l,-22,-92)
 return l
})
export const forks=[]
function fork(id,on,a,b,names,via,choice,job){
 const base=lines[on],from=closest(base,...a),to=closest(base,...b)
 const v=p=>[p.x,p.z,p.y]
 const track=curve([v(base.pos(from)),...via,v(base.pos(to))],false)
 // Begin and end tangent to the running rail.
 for(let atStart of [true,false]){
   let p=base.pos(atStart?from:to),d=base.pos((atStart?from:to)+(atStart?1:-1)).sub(p).normalize()
   const i=atStart?1:track.line.points.length-2
   track.line.points[i].lerp(p.addScaledVector(d,track.line.points[i].distanceTo(p)),.55)
 }
 track.line.updateArcLengths()
 track.len=track.line.getLength()
 // Blend into the main track at a common elevation while the two rail beds overlap.
 const rail=s=>track.line.getPointAt(clamp(s/track.len))
 const count=Math.ceil(track.len*2),alt=new Float32Array(count+1)
 for(let k=0;k<=count;k++){
  const s=track.len*k/count,p=rail(s)
  alt[k]=p.y
  if(min(s,track.len-s)>38)continue
  const origin=s<38?from:to
  let best=10,h=p.y
  for(let j=-42;j<=42;j+=.4){
    let q=base.pos(origin+j),d=hypot(p.x-q.x,p.z-q.z)
    if(d<best){best=d;h=q.y}
  }
  let w=clamp((best-3.15)/6)
  alt[k]=h+(p.y-h)*w*w*(3-2*w)
 }
 // Changing the grade also changes the actual distance along the rail.
 // Measure it again so cars stay coupled on the steeper castle approach.
 const pointsOnRail=Array.from(alt,(y,k)=>rail(track.len*k/count).setY(y))
 const distance=[0]
 for(let k=1;k<=count;k++)distance.push(distance[k-1]+pointsOnRail[k].distanceTo(pointsOnRail[k-1]))
 track.len=distance[count]
 track.pos=s=>{
   let lo=0,hi=count
   while(hi-lo>1){
     const j=(lo+hi)>>1
     if(distance[j]<=s)lo=j
     else hi=j
   }
   const u=clamp((s-distance[lo])/(distance[hi]-distance[lo]))
   return pointsOnRail[lo].clone().lerp(pointsOnRail[hi],u)
 }
 const f={id,on,from,to,names,choice,track,base,job}
 track.owner=f;track.id=on
 base.forks.push(f);forks.push(f)
}
fork('mine',0,[160,-17],[127,-56],['Copper Canyon','Gem Mine'],[
 [177,-27,16],[203,-37,15],[235,-40,12],[254,-59,12],[243,-87,13],[211,-107,16],[177,-108,20],[163,-86,21],[140,-66,15.7]],1,
 ['Crystals','Gem Mine','River Bend',1,[223,-41],[97,-69]])
fork('mill',0,[-89,-66],[-167,-4],['Pine Mill','Redwood Glen'],[
 [-103,-71,10],[-127,-85,10],[-155,-98,10],[-190,-96,10],[-229,-81,10],[-246,-48,9],[-221,-21,8],[-186,-14,8]],0,
 ['Lumber','Pine Mill','West Works',0,[-108,-65],[-128,14]])
fork('orchard',1,[128,57],[92,126],['Blossom Hill','Orchard Bay'],[
 [144,49,8.2],[175,44,9],[206,55,10],[237,73,10],[248,98,9],[221,119,9],[184,124,9],[150,137,8],[113,131,7.1]],1,
 ['Apples','Orchard Bay','Lantern Harbor',1,[184,124],[0,157]])
fork('castle',1,[-23,157],[-155,94],['Coast Road','Royal Castle'],[
 [-35,153,5.8],[-46,139,10.8],[-51,115,16.7],[-62,103,20],[-74,103,20],[-96,103,20],[-112,103,20],[-127,100,15],[-141,96,10.6]],1,
 ['Passengers','Royal Castle','Meadow Halt',1,[-86,103],[-163,81]])
fork('farm',1,[-167,73],[-130,35],['Golden Fields','Dairy Lane'],[
 [-181,66,7.6],[-210,69,7.8],[-239,57,8.1],[-246,31,9],[-214,14,9],[-172,20,7],[-144,27,6.5]],1,
 ['Milk','Dairy Lane','Grand Central',1,[-201,68],[0,51]])
fork('summit',2,[43,-37],[-123,-73],['Lake Bridge','Summit Cave'],[
 [38,-45,14],[34,-50,15.4],[38,-58,18.2],[54,-64,22],[82,-72,30],[108,-105,42],[104,-135,55],[79,-156,66],[51,-151,77],[30,-129,84],[16,-122,89],[5,-122,89],[-6,-122,89],[-17,-132,92],[-34,-140,94],[-52,-140,94],[-74,-140,94],[-96,-146,88],[-117,-169,80],[-147,-173,69],[-177,-151,53],[-190,-126,42],[-181,-102,33],[-160,-84,25],[-139,-76,20]],1,
 ['Skiers','Summit Cave','Snowdrop Inn',1,[5,-122],[-99,-83]])
// Grand Central has three parallel platforms. Two facing turnouts feed
// the centre rail, then two more lead out. Use those same four curves
// for the visible rails, the engine and the coaches behind it.
export const regions=['Canyon','Coast','Mountains']
const tour=[2,0,1],centre=lines[0],entry=11,mid=29,exit=47
// Left to right for a driver leaving the station.
export const departures=[2,0,1]
export const switchStand=centre.pos(centre.station+mid).add(V(0,0,3))
const crossovers=[]
function crossover(a,b,start,end){
 if(a===b)return {len:end-start,pos:s=>a.pos(a.station+start+s)}
 const points=[]
 for(let k=0;k<=36;k++){
   const u=k/36,x=start+(end-start)*u
   const p=a.pos(a.station+x).lerp(b.pos(b.station+x),u*u*(3-2*u))
   points.push([p.x,p.z,p.y])
 }
 const segment=curve(points,false)
 segment.owner={id:'central'}
 crossovers.push(segment)
 return segment
}
const inbound=lines.map(l=>crossover(l,centre,entry,mid))
const outbound=lines.map(l=>crossover(centre,l,mid,exit))
for(const base of lines){
 base.junction=base.station+entry
 base.connections=lines.map(target=>{
   if(base===target)return null
   const a=inbound[base.id],b=outbound[target.id]
   const track={len:a.len+b.len,pos:s=>s<a.len?a.pos(s):b.pos(s-a.len),stops:[]}
   return {id:'central',base,target,track,from:base.junction,to:target.station+exit}
 })
}
export function nextRegion(t){
 return t.nextLine??tour[(t.branch?.target??t.base).id]
}
export function approachingCentral(t){
 if(t.branch)return false
 const remaining=(t.base.junction-t.s+t.base.len)%t.base.len
 return remaining>0&&remaining<62
}
export function needsDeparture(t){
 return t.autoTour===false&&t.nextLine==null&&!t.cargo&&approachingCentral(t)
}
function turning(t,s){
 if(t.s<t.base.junction&&s>=t.base.junction)return t.base.connections[nextRegion(t)]
 return t.base.forks.find(f=>f.choice&&t.s<f.from&&s>=f.from)
}
export const allTracks=[...lines,...forks.map(f=>f.track),...crossovers]
export const byId=id=>forks.find(f=>f.id===id)
function stop(edge,pt,name,type,f,side){
 let s=closest(edge,...pt)
 if(s<0)s+=edge.len
 const item={s,edge,name,type,f,side}
 edge.stops.push(item);return item
}
for(const f of forks){
 let [cargo,pickup,drop,chosen,a,b]=f.job
 f.pickup=stop(chosen?f.track:f.base,a,pickup,'load',f,1)
 f.drop=stop(f.base,b,drop,'unload',f,-1)
}
export const stopList=allTracks.flatMap(l=>l.stops)
export function resetTrain(t,s,branch=null,base=branch?.base??t.base){
 t.base=base;t.nextLine=null;t.arrival=null
 t.scenic=0;t.s=s;t.branch=branch;t.lastBranch=null;t.wait=0;t.cargo=null;t.message='';t.notice=0;t.delivered=null;t.paused=false
 t.edge=branch?.track||t.base
}
export function trainPoint(t,s){
 const {base,branch,lastBranch}=t
 if(branch){
  if(s<0)return base.pos(branch.from+s)
  if(s>branch.track.len)return (branch.target??base).pos(branch.to+s-branch.track.len)
  return branch.track.pos(s)
 }
 if(lastBranch&&s<lastBranch.to&&s>lastBranch.to-40)return lastBranch.track.pos(lastBranch.track.len+s-lastBranch.to)
 const f=turning(t,s)
 return f?f.track.pos(s-f.from):base.pos(s)
}
const millPass=closest(lines[1],-130,36)
export function advance(t,dt){
 t.notice=max(0,t.notice-dt)
 if(t.paused)return
 // Repeat normal-sized steps at test speeds so turns, braking and platform
 // arrivals are checked in order. Keep the on-screen notice in real time.
 const rate=t.cruiseSpeed?t.speed/t.cruiseSpeed:1
 const steps=max(1,Math.ceil(rate))
 let arrival
 for(let i=0;i<steps;i++){
   const event=advanceStep(t,dt*rate/steps)
   if(event)arrival=event
 }
 return arrival
}
function advanceStep(t,dt){
 if(t.wait>0){t.wait-=dt;return}
 const edge=t.edge
 const waiting=edge.stops.find(o=>o.s+7>t.s&&o.s+7<t.s+13&&(o.type==='load'||o.f===t.cargo))
 let speed=t.cruiseSpeed??t.speed
 if(t.branch?.id==='castle')speed*=.38+.62*clamp((abs(t.s-t.branch.pickup.s)-24)/18)
 if(!t.branch&&t.base.id===1)speed*=.6+.4*clamp((abs(t.s-millPass)-19)/14)
 if(t.scenic>0){speed*=.27+.73*clamp(1-t.scenic);t.scenic-=dt}
 if(waiting)speed*=clamp((waiting.s+7-t.s)/12,.27,1)
 // Keep the locomotive clear of the points until the driver sets them.
 // Milk unloads four units before the points, ahead of this stop line.
 let end=t.s+dt*speed
 if(needsDeparture(t)&&t.s<t.base.junction){
   const room=t.base.junction-3.8-t.s
   if(room<=0)return
   end=t.s+min(room,dt*speed*clamp(room/12,.23,1))
 }
 const f=!t.branch&&turning(t,end)
 if(!t.branch&&t.s<t.base.junction&&end>=t.base.junction)t.nextLine=null
 if(f){t.s=end-f.from;t.edge=f.track;t.branch=f;return}
 if(t.branch&&end>=edge.len){
   if(t.branch.target)t.base=t.branch.target
   t.lastBranch=t.branch;t.s=t.branch.to+end-edge.len;t.branch=null;t.edge=t.base;return
 }
 for(const stop of edge.stops){
  const at=stop.s+7
  if(t.s<at&&end>=at){
   if(stop.type==='load'){t.cargo=stop.f;t.message=stop.f.job[0]+' aboard'}
   else if(t.cargo===stop.f){t.delivered=t.cargo;t.cargo=null;t.message='Delivered to '+stop.name;t.count++}
   else continue
   t.s=at;t.wait=2.5;t.notice=3;return stop.type
  }
 }
 t.s=end%edge.len
 if(t.lastBranch&&(t.s>t.lastBranch.to+42||t.s<t.lastBranch.to))t.lastBranch=null
}
