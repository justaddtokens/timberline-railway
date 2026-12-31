import {abs,clamp} from './world.js'
import {forks,byId,regions,nextRegion,departures,switchStand,approachingCentral,needsDeparture} from './routes.js'
import {trains} from './trains.js'
import {throwSwitch} from './sound.js'
const $=id=>document.getElementById(id)
const symbols={castle:'🏰',summit:'⛰️',mill:'🪵',mine:'💎',farm:'🥛',orchard:'🍎'}
let editingStation=false
let task=null,visit=null,stage='',last='',multiplier=1,activeRide=-1
let guideRide
const completed=new Set()
const order=['summit','orchard','castle','farm','mine','mill'].map(byId)
export function choose(f,value){
 if(f.choice!==value)throwSwitch()
 f.choice=value
 for(let [i,button] of f.buttons.entries())button.setAttribute('aria-pressed',String(i===value))
 f.pin.lastChild.textContent=f.names[value]
 f.pin.title='Switch to '+f.names[1-value]
 if((task===f&&value!==f.job[3]&&stage==='approach')||(visit?.fork===f&&value!==visit.choice))cancelJob()
}
export function setRideSpeed(value){
 multiplier=value
 if(value>1&&activeRide>=0)trains[activeRide].scenic=0
 for(const t of trains){
   t.ridden=activeRide===t.id
   t.speed=t.cruiseSpeed*(t.ridden?value:1)
 }
 const button=$('speed')
 button.textContent=value+'×'
 button.title='Ride speed '+value+'× · Tap for '+(value%5+1)+'× · Shift + 1–5'
 button.setAttribute('aria-label','Ride speed '+value+'×. Change to '+(value%5+1)+'×')
}
export function cancelJob(){
 if(task||visit)trains[0].nextLine=null
 task=null;visit=null;stage='';last=''
}
// Can this train still take the desired turn before it passes Central?
// A branch distance is local to its curve, not a position on the main line.
function ahead(t,line,edge,stop){
 if(t.branch&&t.edge===edge)return t.s<stop
 const base=t.branch?.target??t.base,s=t.branch?.to??t.s
 const turn=edge===line?stop:edge.owner.from
 return base===line&&s>=base.junction&&s<turn
}
function pickupAhead(t,f){
 return t.cargo===f||ahead(t,f.base,f.pickup.edge,f.pickup.s+7)
}
export function startVisit(name,line,stop,fork=null,choice=0){
 cancelJob()
 if(fork)choose(fork,choice)
 const t=trains[0],edge=choice?fork.track:line
 visit={name,edge,stop,fork,choice}
 t.nextLine=ahead(t,line,edge,stop)?null:line.id
 guideRide(0)
}
function bookRegion(id,board=true){
 cancelJob()
 const t=trains[0]
 editingStation=false
 t.autoTour=id==null
 t.nextLine=id
 if(id==null)for(const f of forks)choose(f,f.job[3])
 if(id===2)choose(byId('summit'),1)
 throwSwitch()
 $('switchboard').close()
 if(board)guideRide(0)
 else t.paused=false
}
function selectTrack(f,i){
 const t=trains[0]
 if(task!==f||i!==f.job[3])cancelJob()
 choose(f,i)
 if(!pickupAhead(t,f))t.nextLine=f.on
 updatePanel()
}
export function startJob(f){
 cancelJob()
 const t=trains[0]
 choose(f,f.job[3])
 t.nextLine=pickupAhead(t,f)?null:f.on
 t.delivered=null
 task=f;stage='approach';last=''
 $('switchboard').close()
 guideRide(0)
}
function updatePanel(){
 const t=trains[0]
 const selected=t.nextLine??(t.autoTour?'auto':null)
 $('routeStatus').textContent=selected==null?'Grand Central · Choose at the station':'Grand Central → '+regions[nextRegion(t)]+(selected==='auto'?' · Auto tour':' · Next departure')
 for(const b of $('departures').children)b.setAttribute('aria-pressed',String(b.dataset.region===String(selected)))
 $('progress').textContent=completed.size+' / '+forks.length+' complete'
}
export function rideChanged(id){
 editingStation=false
 if(activeRide!==id)multiplier=1
 activeRide=id
 setRideSpeed(multiplier)
}
function button(parent,text,handler,css){
 const b=document.createElement('button')
 b.className=css||'';b.textContent=text;b.onclick=handler;parent.append(b);return b
}
export function dispatchSetup(board){
 guideRide=board
 for(let f of order){
  let row=document.createElement('div');row.className='lineChoice'
  const [what,where,dest]=f.job
  row.innerHTML='<div class="shipment"><b>'+symbols[f.id]+' '+what+'</b><small>'+where+' → '+dest+'</small></div><div class="pair"></div>'
  f.buttons=f.names.map((name,i)=>button(row.lastChild,name,()=>selectTrack(f,i)))
  f.play=button(row,'▶ Play',()=>startJob(f),'play')
  f.play.setAttribute('aria-label','Play '+what+' delivery')
  $('jobs').append(row)
  f.pin=button($('pins'),'','', 'pin')
  f.pin.innerHTML='<i>⑂</i><b></b>'
  f.pin.onclick=()=>choose(f,1-f.choice)
  choose(f,f.choice)
 }
 for(const id of [...departures,null]){
   const b=button($('departures'),regions[id]??'Auto tour',()=>bookRegion(id))
   b.dataset.region=id??'auto'
   const choice=button($('stationTracks'),regions[id]??'Auto tour',()=>bookRegion(id,activeRide>=0))
   choice.dataset.track=id??'auto'
   if(id!=null){
     const arrow=document.createElement('span')
     arrow.textContent=['↖','↑','↗'][departures.indexOf(id)]
     arrow.setAttribute('aria-hidden','true')
     choice.prepend(arrow)
     choice.onpointerenter=choice.onfocus=()=>{trains[0].preview=id}
     choice.onpointerleave=choice.onblur=()=>{trains[0].preview=null}
   }
 }
 $('centralPin').onclick=()=>{editingStation=!editingStation}
 $('stationClose').onclick=()=>{editingStation=false}
 $('routing').onclick=()=>{editingStation=false;updatePanel();$('switchboard').showModal();$('switchboard').scrollTop=0}
 $('speed').onclick=()=>setRideSpeed(multiplier%5+1)
 $('goalCancel').onclick=()=>{cancelJob();last=''}
}
export function dispatchFrame(camera,ride,free,index,travel){
 camera.updateMatrixWorld()
 const width=innerWidth,height=innerHeight
 const occupied=[]
 const t=trains[0],pin=$('centralPin')
 const stand=switchStand.clone()
 stand.y+=3.55
 const stationView=!free&&index===0
 const near=stationView||stand.distanceTo(camera.position)<110
 stand.project(camera)
 const px=clamp((1+stand.x)*width/2,61,width-61),py=(1-stand.y)*height/2
 pin.hidden=ride>=0||travel||!near||stand.z<0||stand.z>1||(!stationView&&abs(stand.x)>1)||py<117||py>height-72
 if(pin.hidden)editingStation=false
 else{
   pin.style.transform='translate(-50%,-100%) translate('+Math.round(px)+'px,'+Math.round(py)+'px)'
   occupied.push({x:px,y:py})
   pin.setAttribute('aria-expanded',String(editingStation))
 }
 const pins=forks.map(f=>({f,d:f.anchor.distanceTo(camera.position)})).sort((a,b)=>a.d-b.d)
 for(let {f,d} of pins){
  const p=f.anchor.clone().project(camera),x=(p.x+1)*.5*width,y=(1-p.y)*.5*height
  const maxD=free?118:82
  const visible=ride<0&&!travel&&d<maxD&&p.z<1&&p.z>0&&x>66&&x<width-66&&y>112&&y<height-75&&!occupied.some(a=>abs(a.x-x)<153&&abs(a.y-y)<54)
  f.pin.hidden=!visible
  if(visible){
   occupied.push({x,y});f.pin.style.transform='translate(-50%,-100%) translate('+Math.round(x)+'px,'+Math.round(y)+'px)'
  }
 }
 $('speed').hidden=ride<0
 if(stage==='done'&&t.arrival==='load')cancelJob()
 if(visit&&t.edge===visit.edge&&t.nextLine==null&&t.s>=visit.stop)cancelJob()
 if(t.arrival==='unload'){
   completed.add(t.delivered.id)
   t.delivered.play.textContent='✓ Play'
   if(t.delivered===task)stage='done'
 }
 const picking=editingStation||(ride>=0&&needsDeparture(t)&&t.wait<=0)
 $('stationChoice').hidden=!picking
 $('stationClose').hidden=!editingStation
 if(!picking)t.preview=null
 let text='',details='',choices=null,action='',active=-1
 if(ride>=0&&!picking){
  if(visit){
    text='On the way to '+visit.name
    details=t.cargo?'First stop · '+t.cargo.job[2]:t.nextLine==null?'Follow the line':'Via Grand Central → '+regions[t.nextLine]
  }else if(task){
    const [what,where,dest]=task.job
    if(stage==='done'){
      text='Delivered to '+dest+'!'
      details=completed.size+' of '+forks.length+' jobs complete'
      action=completed.size===forks.length?'Play again':'Next job'
    }else if(t.cargo===task){
      text=what+' aboard';details='Deliver to '+dest
    }else{
      text='Pick up '+what.toLowerCase()+' at '+where
      details=t.nextLine!=null?'Via Grand Central → '+regions[task.on]:regions[task.on]+' · '+task.names[task.choice]
      if(t.cargo)details='First stop · '+t.cargo.job[2]
    }
    text=symbols[task.id]+' '+text
  }else{
   const upcoming=!t.branch&&t.base.forks.find(f=>f.from-t.s>0&&f.from-t.s<97)
   if(approachingCentral(t)&&!t.cargo&&t.wait<=0){
     text='Grand Central → '+regions[nextRegion(t)]
     details=t.nextLine==null?'Auto tour':'Track set'
   }else if(upcoming){
    text='Set the next switch';choices=upcoming;active=upcoming.choice
    if(t.cargo)details=t.cargo.job[0]+' → '+t.cargo.job[2]
   }else if(t.notice>0){text=t.message;details=completed.size+' / '+forks.length+' jobs complete'}
   else if(t.cargo){text=symbols[t.cargo.id]+' '+t.cargo.job[0]+' → '+t.cargo.job[2]}
   else if(t.branch?.target){text='Leaving for '+regions[t.branch.target.id]}
   else if(t.nextLine!=null){text='Grand Central → '+regions[t.nextLine];details='At the next departure'}
  }
 }
 const key=JSON.stringify([text,details,choices?.id,action,active,!!task,!!visit])
 if(key===last)return
 last=key
 $('goal').hidden=!text
 $('goalTitle').textContent=text;$('detail').textContent=details
 $('goalCancel').hidden=!task&&!visit
 const a=$('answers');a.replaceChildren()
 if(choices)choices.names.forEach((n,i)=>{
   const b=button(a,n,()=>choose(choices,i));b.setAttribute('aria-pressed',String(active===i))
 })
 if(action)button(a,action,()=>{
   if(completed.size===forks.length){completed.clear();for(const f of forks)f.play.textContent='▶ Play'}
   startJob(order.find(f=>!completed.has(f.id)))
 },'play')
}
