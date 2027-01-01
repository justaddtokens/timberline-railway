import {royalFrame,ringBells} from './palace.js'
import {soundSetup,soundFrame,whistle} from './sound.js'
import {loadLandscape,texture} from './surfaces.js'
import {T,V,scene,anim,PI,TAU,cos,sin,atan2,hypot,clamp,mix,smooth,max,min,abs,box,ball,lump,bake,rnd,range,dusk} from './world.js'
import {height,terrain,rails,lines} from './land.js'
import {town} from './town.js'
import {water} from './water.js'
import {districts} from './regions.js'
import {trains,runTrains,engineStarts} from './trains.js'
import {treeCutoff} from './wilderness.js'
import {adaptiveQuality,dragMotion} from './performance.js'
import {landscapeDetail} from './detail.js'
import {report,stage,warmUp,reveal,failure} from './loading.js'

import {signals,roadworks,motorcars} from './traffic.js'
import {forks,byId,resetTrain,closest,regions as routeNames} from './routes.js'
import {dispatchFrame,dispatchSetup,rideChanged,choose,startVisit,startJob,setRideSpeed} from './dispatch.js'
const $=id=>document.getElementById(id)
const canvas=$('view'),camera=new T.PerspectiveCamera(56,1,.2,2100)
const places=[
 ['Old Town Central','Clock tower & platforms',[25,32.8,94],[0,13.7,31],'trainIcon','#c45236'],
 ['Curtain Falls','The hidden cliff line',[-42,43,-23],[-21,15.5,-83],'waveIcon','#1785a4'],
 ['Summit Ridge','Skiers · Mountain line',[4.6,39,96],[-22,61,-128],'mount','#526da0'],
 ['Pine Mill','Logs & waterwheel',[-96,21.39,-25.15],[-109,11.1,-52],'tree','#19745e'],
 ['Golden Fields','Farms & windmill',[-181,40,9],[-129,27.14,58],'farm','#bf7e29'],
 ['Lantern Harbor','Boats & lighthouse',[-26.67,23.52,280.68],[-5.46,32.04,152.7],'boat','#276b90'],
 ['Blossom Hill','Pagoda & gardens',[143,43,127],[117,25,83],'flower','#bf4d70'],
 ['Copper Canyon','Crystals · Sandstone arch',[91,31,21],[141,15,-13],'mount','#b75627'],
 ['Royal Castle','Ride through the gates',[-25,51.7,155],[-86,38.35,103],'castle','#615592'],
 ['Whole island','Aerial overview',[0,550,198],[0,2,9],'mapIcon','#34556a'],
 ['Summit Cave','Crystal tunnel',[-3,108,-111],[-51,96,-139],'mount','#496496'],
 ['Eagle Point','Look down on town',[7,111,-134],[0,8,10],'mount','#215477'],
 ['Orchard Bay','Apple pickup',[208,29,156],[182,9,114],'tree','#4b8934'],
 ['Gem Mine','Crystal loading dock',[232,22.51,-19.5],[222,17.52,-50],'mount','#73548e'],
 ['West Crossing','Cars & signals',[-29,30,68],[-55,5,44],'trainIcon','#ba7424'],
 ['Station Bakery','Grand Central · Victorian',[26,13.24,3.4],[33,12.32,24.54],'shop','#9e482d','bakery'],
 ['Citrus Market','Old Town · Riviera',[16.3,12.25,17.9],[9.79,11.45,-1.4],'shop','#cc7430','market'],
 ['Summit Books','Summit Ridge · Alpine',[-100.9,32.6,-74.5],[-108,30.71,-94],'shop','#815439','books'],
 ['Pier Café','Lantern Harbor · Art Deco',[37.2,11.55,163.4],[27.48,10.11,146.4],'shop','#187373','cafe'],
 ['Market Street','Shops & townhouses',[34,10.9,17.62],[25.7,10.03,.57],'shop','#9f5439','street'],
 ['Garden Row','Porches by the tracks',[-23.4,12.27,82.41],[-30.61,8.99,62],'shop','#4e7643','gardens'],
 ['Harbor Walk','Boat Works & Gelato',[-25.84,12.45,165.9],[-18.02,9.19,146],'shop','#257591','wharf'],
 ['Snowdrop Inn','Mountain village',[-112.66,32.37,-75.63],[-117.3,30.1,-95.44],'shop','#925637','inn'],
 ['Sunflower Farm','Milk · Dairy Lane',[-175.34,43.7,145.8],[-202.19,8.967,94.51],'farm','#b87625','homestead'],
 ['Windmill Lane','Sails & grain barn',[-118.6,29.5,91],[-133.55,13.38,55.74],'farm','#ad422e','barn'],
 ['Redwood Glen','Lumber · Forest trestle',[-183,12.6,-56],[-155,12,-45],'tree','#315a3e'],
 ['Castle Hall','Ring the bells',[-70.9,25.58,103.21],[-90,25.92,103],'castle','#873448'],
 ['Platform Level','Travelers at Grand Central',[6.17,7.46,37.37],[8.53,6.38,35.94],'trainIcon','#13686c'],
 ['Roadside','Traffic at West Crossing',[-49.35,7.94,53.35],[-54.43,6.2,50.88],'trainIcon','#ad4824'],
 ['Snowdrop Platform','Mountain village & stairs',[-91,27.61,-73],[-105,22.72,-90.2],'mount','#425e67'],
 ['River Bend Bridge','Summit line over Copper Canyon',[69,34.6,-95],[87.65,28.65,-76.37],'mount','#245c73']
]
const paths={castle:'M3 3v4h4V3h3v4h4V3h3v4h4V3v18H3z M10 21v-5a2 2 0 0 1 4 0v5',mount:'M1 20 9 4l5 9 3-6 6 13z M6 10l3 2 2-2',tree:'M12 2 5 11h3l-5 7h18l-5-7h3z M12 18v4',farm:'M7 21l2-9h6l2 9zM12 10l7-7m-7 7 7 7m-7-7L5 3m7 7-7 7',boat:'M2 16h20l-4 5H6z M12 2v11H4z M16 6v7h5z',flower:'M12 21v-7 M12 14C0 12 5 4 9 7c-1-7 7-7 6 0 4-3 9 5-3 7z M12 20l6-3',bridge:'M2 5v15M22 5v15M2 8h20M3 19c0-11 18-11 18 0'}
paths.shop='M3 10v11h18V10 M2 10l2-7h16l2 7 M2 10q2 5 5 0q2 5 5 0q2 5 5 0q2 5 5 0 M9 21v-6h6v6'
let renderer,sun,skyLight,scenery
function detail(view){
 const detailScale=preset.detail??quality.scale
 scenery(view,detailScale)
 const scale=detailScale*.52/Math.tan(view.fov*PI/360)
 for(const train of trains)train.detail(view.position,scale)
 for(const car of motorcars)car.detail(view.position,scale)
}
function lighting(evening){
 dusk.value=evening?1:0
 skyLight.intensity=evening?.96:1.17
 skyLight.color.set(evening?0x9cbafa:0xe2efff)
 skyLight.groundColor.set(evening?0xa09acf:0xb3aaa2)
 sun.color.set(evening?0xffb18a:0xffecd1)
 sun.intensity=evening?1.65:3.31
 scene.fog.color.set(evening?0x9388aa:0x9ab7cf)
 $('dusk').setAttribute('aria-pressed',String(evening))
 $('dusk').textContent=evening?'☀ Daylight':'☾ Dusk'
}
function setup(){
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}
 catch{throw new Error('This railway needs WebGL 2. Enable hardware acceleration in your browser and retry.')}
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 scene.background=new T.Color(0x9adbf5)
 scene.fog=new T.Fog(0xc1ebf7,102,380)
 let sky=new T.Mesh(new T.SphereGeometry(1720,32,20),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{dusk,grit:{value:texture('grit')},skyline:{value:texture('sky')}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform float dusk;uniform sampler2D grit,skyline;
   void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.59,.768,.93),vec3(.046,.255,.66),smoothstep(-.075,.6,n.y));c+=vec3(1.,.87,.57)*pow(max(dot(n,normalize(vec3(-.6,.65,.34))),0.),33.)*.41;
   vec3 sunset=mix(vec3(.48,.25,.27),vec3(.021,.038,.145),smoothstep(-.04,.34,n.y));
   sunset+=vec3(.78,.28,.09)*pow(max(dot(n,normalize(vec3(-.6,.095,.34))),0.),14.);
   vec2 p=n.xz/max(.055,n.y+.091);
   vec3 coarse=texture2D(grit,p*.17).rgb;
   vec3 fine=texture2D(grit,p*.52+.025*coarse.rr).rgb;
   float vapour=smoothstep(.525,.73,coarse.r*.66+fine.r*.28+fine.g*.06)*smoothstep(.025,.2,n.y);
   float a=atan(n.z,n.x)*.47746483+.35;
   float blend=smoothstep(.0,.13,fract(a));
   float h=n.y+.00055*cameraPosition.y;
   float elevation=clamp(h*1.37+.237,.008,.99);
   vec2 skyUV=vec2(fract(a)*.87,elevation);
   vec2 ddx=vec2((n.x*dFdx(n.z)-n.z*dFdx(n.x))*.4154/max(.01,dot(n.xz,n.xz)),dFdx(elevation));
   vec2 ddy=vec2((n.x*dFdy(n.z)-n.z*dFdy(n.x))*.4154/max(.01,dot(n.xz,n.xz)),dFdy(elevation));
   vec3 hills=mix(textureGrad(skyline,skyUV+vec2(.87,0.),ddx,ddy).rgb,textureGrad(skyline,skyUV,ddx,ddy).rgb,blend);
   float fade=smoothstep(-.08,.025,h)*(1.-smoothstep(.45,.58,h));
   c=mix(c,hills,fade);
   c=mix(c,vec3(.94,.96,1.),vapour*.28);
   c=mix(vec3(.53,.725,.903),c,smoothstep(.002,.111,h));
   sunset=mix(sunset,vec3(.91,.46,.25),vapour*.56);
   sunset=mix(sunset,hills*vec3(.62,.36,.45),fade*(1.-smoothstep(.095,.26,h))*.67);
   gl_FragColor=vec4(mix(c,sunset,dusk),1.);
   #include <colorspace_fragment>
   }`}))
 scene.add(sky);anim.push(()=>sky.position.copy(camera.position))
 skyLight=new T.HemisphereLight(0xfffafa,0xc3d4fc,1.72)
 scene.add(skyLight)
 sun=new T.DirectionalLight(0xffebc4,2.12)
 sun.position.set(-219,273,166);sun.castShadow=true
 graphicsSetup()
 Object.assign(sun.shadow.camera,{near:5,far:805,left:-321,right:321,top:297,bottom:-297})
 sun.shadow.normalBias=.07;sun.shadow.bias=-.000079;sun.shadow.radius=1.65
 scene.add(sun)
 resize()
}
let engineView=false
let index=0,ride=-1,cab=false,free=false,trip=null,yaw=0,pitch=0,pan=0,tilt=0,zoom=0,time=0,last=0,dt=0
const keys=new Set(),pointers=new Map(),velocity=V(),stick={x:0,z:0},rideNames=['Falls Express','Coastal Flyer','Alpine Freight']
const pressed=k=>keys.has(k)?1:0
const harbor=5
let openingView=false
const lift={up:0,down:0}
// Short clicks can start and finish between frames. Give them a minimum
// flight time, then let held buttons use the same motion as the keyboard.
function startLift(id){
 if(ride>=0)return
 flight()
 lift[id]=.105
 lift[id==='up'?'down':'up']=0
}
const drag=dragMotion(),quality=adaptiveQuality(resolution)
const presets={
 auto:{hint:'Adjusts resolution and detail as you play.',shadows:matchMedia('(pointer:coarse)').matches?2048:4096},
 high:{hint:'Full resolution, finer shadows and more distant detail.',scale:1,detail:1.5,shadows:4096},
 medium:{hint:'Lower resolution with simpler scenery and softer shadows.',scale:.83,detail:.8,shadows:1536},
 low:{hint:'Lightest setting. Simplifies scenery and turns off cast shadows.',scale:.62,detail:.6,shadows:0}
}
let preset=presets.auto,fpsStart=0,frames=0
const fps=$('fps')
function graphicsSetup(){
 const menu=$('quality'),show=$('showFps')
 try{
   const mode=localStorage.getItem('timberline.graphics')
   if(Object.hasOwn(presets,mode))menu.value=mode
   show.checked=localStorage.getItem('timberline.fps')==='on'
 }catch{}
 function apply(){
   preset=presets[menu.value]
   $('qualityHint').textContent=preset.hint
   const size=min(preset.shadows,renderer.capabilities.maxTextureSize)
   if(sun.shadow.mapSize.x!==size){
     sun.shadow.map?.dispose()
     sun.shadow.map=null
     sun.shadow.mapSize.set(size,size)
   }
   sun.castShadow=renderer.shadowMap.enabled=size>0
   renderer.shadowMap.needsUpdate=true
   quality.reset(true);resolution()
 }
 menu.onchange=()=>{
   apply()
   try{localStorage.setItem('timberline.graphics',menu.value)}catch{}
 }
 show.onchange=()=>{
   fps.hidden=!show.checked
   fps.textContent='— FPS'
   fpsStart=frames=0
   try{localStorage.setItem('timberline.fps',show.checked?'on':'off')}catch{}
 }
 fps.hidden=!show.checked
 apply()
}
function resolution(){
 const ratio=min(window.devicePixelRatio||1,1.6,Math.sqrt(2350000/(innerWidth*innerHeight)))
 renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio*(preset.scale??quality.scale))
}
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?69:55
 camera.updateProjectionMatrix()
 quality.reset();resolution()
}
const angleDiff=(a,b)=>Math.atan2(sin(a-b),cos(a-b))
function refresh(){
 let riding=ride>=0
 document.body.classList.toggle('riding',riding)
 rideChanged(ride)
 $('ride').querySelector('span').textContent=riding?'Leave train':'Ride train'
 $('name').querySelector('small').textContent=riding?(engineView?'Engine view':cab?'Cab view':'Chase view'):free?'Free flight':(index+1).toString().padStart(2,'0')+' / '+places.length
 $('name').querySelector('b').textContent=riding?rideNames[trains[0].style]:free?'Find a place':places[index][0]
 for(const [key,dir] of [['prev','Previous'],['next','Next']]){
   const label=dir+(riding?' engine style':' place')
   $(key).title=label;$(key).setAttribute('aria-label',label)
 }
 $('name').title=riding?'Switch camera':'Choose a place'
 const action={26:'Ring the bells',4:'Ride past the mill',24:'Ride past the mill',23:'Collect milk',2:'Pick up skiers',3:'Load lumber',7:'Collect crystals',13:'Collect crystals',25:'Load lumber',1:'Ride behind the falls',8:'Ride through the castle',10:'Ride into the cave',11:'Ride the summit line'}
 $('splash').hidden=free||riding||!action[index]
 $('splash').textContent=action[index]||''
 $('engineCam').hidden=!riding
 $('engineCam').setAttribute('aria-pressed',riding&&engineView)
 $('touch').hidden=riding
 for(let i=0;i<trains.length;i++)trains[i].smoke.visible=i!==ride||cab||engineView
 for(const b of $('list').children)b.classList.toggle('selected',!free&&!riding&&Number(b.dataset.place)===index)
}
function clearInputs(){
 drag.clear();keys.clear();pointers.clear()
 lift.up=lift.down=stick.x=stick.z=0
 $('thumb').style.transform=''
}
function stop(){openingView=false;engineView=false;velocity.set(0,0,0);zoom=0;clearInputs();trip=null}
function look(d){return [atan2(-d.x,-d.z),atan2(d.y,hypot(d.x,d.z))]}
// Only explicit scenic launch links stage a passing train. Flying to a
// lookout during play must never relocate a delivery already in motion.
function scenicStart(i){
 const target={
   1:[0,17,-80],2:[2,51,-151,'summit'],3:[0,-127,-64],7:[0,145,-10],
   4:[1,-157,54],24:[1,-157,54],8:[1,-58,106,'castle'],
   23:[1,-207,69,'farm'],10:[2,-23,-137,'summit'],13:[0,228,-40,'mine'],25:[0,-162,-46],
   30:[2,79,-70,'summit']
 }[i]
 if(!target)return
 const [id,x,z,key]=target,t=trains[0],branch=key?byId(key):null
 resetTrain(t,closest(branch?.track||lines[id],x,z),branch,lines[id])
 if(i===2)t.paused=true
 if(i===23){t.s=branch.pickup.s+7;t.wait=3.2;t.cargo=branch}
 if(i===25)t.cargo=byId('mill')
 if(i===10)t.cargo=byId('summit')
 t.scenic=i===8?0:5.2
}
function place(i,instant=false){
 stop();index=(i+places.length)%places.length;ride=-1;free=false
 const [name,sub,a,b]=places[index],to=V(...a),target=V(...b)
 if(index===24){
   // Step west while backing up to avoid the castle towers above the line.
   const sc=clamp((camera.aspect<1?.902:1.52)/camera.aspect,1,2.29)
   to.sub(target).multiplyScalar(sc).add(target)
   to.x-=20.12*(sc-1)
 }
 if(index===23)to.sub(target).multiplyScalar(clamp((camera.aspect<1?.802:1.696)/camera.aspect,1,2.28)).add(target)
 if(index===30&&camera.aspect<1){
   // Back away along the ravine to keep both ends of the arch in view.
   to.set(62,42,-96)
 }
 if(index===harbor){
   // Keep the castle and the lighthouse in frame on narrow screens.
   const narrow=clamp((camera.aspect<1?.91:1.26)/camera.aspect-1)
   to.x-=20*narrow;to.z+=134*narrow;to.y+=12*narrow
   target.x-=3*narrow;target.y+=12*narrow
   // Leave the nearest boat above the location controls on short displays.
   target.y-=7*clamp((540-innerHeight)/150)
 }else if((index<26||index===29)&&camera.aspect<1.36&&!places[index][6]&&![1,3,7,10,13,25].includes(index)){
  let sc=clamp(1.23/camera.aspect,1,index===9?2.18:1.64)
  to.sub(target).multiplyScalar(sc).add(target)
 }
 let [ya,pi]=look(target.clone().sub(to))
 if(instant){camera.position.copy(to);yaw=ya;pitch=pi}
 else{
  let from=camera.position.clone(),dist=from.distanceTo(to)
  trip={to,from,ya,pit:pi,turn:angleDiff(ya,yaw),startYaw:yaw,startPitch:pitch,t:0,duration:clamp(.64+dist/205,.65,2.12),arch:min(83,dist*.37)}
 }
 refresh()
}
function flight(){
 openingView=false
 if(!trip&&ride<0&&free)return
 if(ride>=0)drag.clear()
 engineView=false;free=true;ride=-1;trip=null;refresh()
}
function openHarbor(){
 place(harbor,true)
 flight()
 openingView=true
}
function board(i){
 if(i<0){flight();return}
 if(ride>=0)return
 stop();ride=0;cab=false;pan=tilt=0;free=false
 trains[0].paused=false
 refresh()
}
function scenicRide(place){
 if(place===1)startVisit('Curtain Falls',lines[0],lines[0].falls)
 else if(place===24||place===4)startVisit('Windmill Lane',lines[1],millAt,byId('farm'))
 else{
   const f=byId(place===8?'castle':'summit')
   const stop=place===8?f.pickup.s:closest(f.track,-51,-140)
   startVisit(f.names[1],f.base,stop,f,1)
 }
 cab=true;engineView=false;pan=tilt=0;refresh()
}
function cycle(j){
 if(ride<0)place(index+j)
 else{
   const t=trains[0]
   t.setStyle(t.style+j)
   refresh()
 }
}
function showEngine(on){
 if(ride<0)board(0)
 drag.clear()
 engineView=on;cab=false;pan=tilt=0
 refresh()
}
function engineCamera(train,narrow,hall){
 const engine=train.cars[0]
 const aspect=camera.aspect
 const distance=aspect<1?Math.max(8.93,7.21/aspect):Math.max(11.73,11.86/aspect)
 const center=V(aspect<1?.12:-.54,2.19,0).applyQuaternion(engine.quaternion).add(engine.position)
 // Ease in front of the train before the camera reaches a platform canopy.
 for(const stop of train.edge.stops)narrow=max(narrow,smooth(26,14,abs(stop.s-train.s-5)))
 if(!train.branch)narrow=max(narrow,smooth(42,31,abs(train.s-train.base.station)))
 const orbit=angleDiff(.77+pan,0)*(1-narrow)
 const angle=clamp(.165+tilt*(1-narrow),-.07,1.185)
 const offset=V(cos(orbit)*cos(angle),sin(angle),sin(orbit)*cos(angle))
 camera.position.copy(offset.applyQuaternion(engine.quaternion)).multiplyScalar(distance).add(center)
 if(narrow>0){
   // Follow the bend so the camera stays inside arches and behind rising gates.
   const p=train.pos(train.s+mix(distance,8.1,hall))
   p.y+=4.42
   camera.position.lerp(p,narrow)
 }
 camera.position.y=max(camera.position.y,height(camera.position.x,camera.position.z)+1.44)
 ;[yaw,pitch]=look(center.sub(camera.position))
 treeCutoff.value=center.length()-.45
}
const millAt=closest(lines[1],-130,36)
function follow(){
 const t=trains[ride],p=t.pos(t.s),front=t.pos(t.s+5.2),behind=t.pos(t.s-16)
 const royal=t.branch?.id==='castle'?t.s-t.branch.pickup.s:Infinity
 const hall=clamp((48-abs(royal-9))/12)
 const tunnel=t.branch?.id==='summit'&&p.x< -14&&p.x> -102&&p.z< -121
 const mode=engineView?'Engine':cab?'Cab':tunnel?'Cave':'Chase'
 const atStation=!t.branch&&t.s<t.base.junction&&t.s>t.base.station-43
 const label=mode+' · '+(atStation?'Central':routeNames[(t.branch?.target??t.base).id])
 const caption=$('name').querySelector('small')
 if(caption.textContent!==label)caption.textContent=label
 if(engineView){
   const truss=t.base.id===2&&!t.branch?smooth(56,44,abs(p.x+12))*smooth(21,9,abs(p.z+46)):0
   const cave=t.branch?.id==='summit'?smooth(71,54,abs(p.x+55))*smooth(39,21,abs(p.z+140)):0
   const falls=t.base.id===0&&!t.branch?smooth(42,28,abs(t.s-t.base.falls+4)):0
   engineCamera(t,max(truss,cave,falls,hall),hall)
   return
 }
 if(cab||tunnel){
   let d=front.clone().sub(p).normalize()
   camera.position.copy(p).addScaledVector(d,2.91);camera.position.y+=4.24
   ;[yaw,pitch]=look(t.pos(t.s+14).sub(camera.position).add(V(0,2.18,0)))
 }else{
   camera.position.copy(behind);camera.position.y+=10.6-4.17*hall
   camera.position.y=max(camera.position.y,height(behind.x,behind.z)+4.9)
   camera.position.x+=(front.z-behind.z)*.115*(1-hall);camera.position.z-=(front.x-behind.x)*.115*(1-hall)
   // Pull away from the clock tower as the chase camera passes the inner platform.
   const platform=smooth(-49,-25,behind.x)*smooth(40,24,behind.x)*smooth(45,39,behind.z)*smooth(32,37,behind.z)
   camera.position.z+=6.2*platform
   camera.position.y+=2.8*platform
   ;[yaw,pitch]=look(front.sub(camera.position).add(V(0,1.95,1.8*platform)))
 }
 const glance=t.base.id===0&&!t.branch&&cab?Math.exp(-(((t.s-t.base.falls+3.5)/12.8)**2)):0
 const dairy=t.branch?.id==='farm'?Math.exp(-(((t.s-t.branch.pickup.s-3)/16)**2)):0
 // Frame the arches on approach and look toward the platform at the stop.
 const aisle=clamp((30-abs(royal))/12)
 const lookOut=t.base.id===1&&!t.branch?Math.exp(-(((t.s-millAt-3)/22)**2)):0
 // Keep part of the rail in sight even when looking through the cascade.
 yaw+=pan+glance*clamp(.41*camera.aspect,.29,.68)+dairy*(cab?.69:.36)+lookOut*(cab?-.831:-.425)
 if(hall){
   yaw+=Math.exp(-(((royal-3)/9)**2))*(cab?.39:.198)
   pitch+=aisle*(cab?.275:.14)
 }
 pitch+=lookOut*(cab?.468:.272)
 pitch=clamp(pitch+tilt-glance*.14+dairy*(cab?-.036:.084),-1.53,1.5)
}
function orient(dx,dy){
 if(ride>=0){pan+=dx;tilt=clamp(tilt+dy,-1.4,1.4)}
 else{flight();yaw+=dx;pitch=clamp(pitch+dy,-1.535,1.45)}
}
// Cache a tighter static shadow map around the farm while the camera is
// nearby. The margin prevents repeated swaps at the edge of the pasture.
let closeToFarm=false
function farmLighting(p){
 const range=hypot(p.x+205,p.z-93,p.y-9)
 const close=range<(closeToFarm?114:93)
 if(closeToFarm!==close){
   closeToFarm=close
   const c=sun.shadow.camera
   if(close){
     sun.target.position.set(-205,8,93)
     sun.position.set(-502,239,231)
     Object.assign(c,{left:-127,right:127,top:114,bottom:-114})
   }else{
     sun.target.position.set(0,0,0)
     sun.position.set(-219,273,166)
     Object.assign(c,{left:-321,right:321,top:297,bottom:-297})
   }
   sun.target.updateMatrixWorld()
   c.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true
 }
 const warm=clamp((117-range)/44)
 if(!dusk.value){
   sun.intensity=3.31+1.18*warm
   sun.color.setRGB(1,.838-.069*warm,.638-.188*warm)
   skyLight.intensity=1.17-.204*warm
 }else skyLight.intensity=.96+.241*warm
}
function update(){
 treeCutoff.value=0
 drag.step(dt,orient)
 let side=pressed('KeyD')-pressed('KeyA')+stick.x,fwd=pressed('KeyW')-pressed('KeyS')-stick.z
 const rising=pressed('KeyE')||pressed('PageUp')||pressed('up')||lift.up>0
 const falling=pressed('KeyQ')||pressed('PageDown')||pressed('down')||lift.down>0
 const up=Number(rising)-Number(falling)
 lift.up=max(0,lift.up-dt);lift.down=max(0,lift.down-dt)
 let ty=pressed('ArrowLeft')-pressed('ArrowRight'),tp=pressed('ArrowUp')-pressed('ArrowDown')
 if(ty||tp)orient(ty*dt*1.56,tp*dt*1.2)
 if((side||fwd||up||abs(zoom)>.1)&&ride<0)flight()
 if(trip){
  let t=trip;t.t+=dt
  let f=clamp(t.t/t.duration),a=f*f*(3-2*f)
  camera.position.lerpVectors(t.from,t.to,a);camera.position.y+=t.arch*sin(PI*a)
  yaw=t.startYaw+t.turn*a;pitch=mix(t.startPitch,t.pit,a)-.28*sin(PI*a)
  if(f>=1)trip=null
 }else if(ride>=0)follow()
 else if(free){
   let speed=(pressed('ShiftLeft')||pressed('ShiftRight')?2.65:1)*clamp(19+camera.position.y*.42,21,112)
   let dir=V(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
   // Fly along the same sightline as wheel and pinch. Keep lift vertical.
   let dest=V(cos(yaw)*side,up,-sin(yaw)*side).addScaledVector(dir,fwd)
   if(dest.lengthSq()>1)dest.normalize()
   velocity.lerp(dest.multiplyScalar(speed),1-Math.exp(-9*dt))
   camera.position.addScaledVector(velocity,dt)
   let z=zoom*(1-Math.exp(-12*dt));zoom-=z;camera.position.addScaledVector(dir,z)
 }
 let p=camera.position
 if(free){p.x=clamp(p.x,-465,465);p.z=clamp(p.z,-415,415);p.y=clamp(p.y,1.75,1320)}
 if(ride<0)p.y=max(p.y,height(p.x,p.z)+2.25)
 // The longer lens keeps the near fence and barn in proportion to the railway.
 const farmView=!free&&ride<0&&index===23
 const fov=engineView&&ride>=0?(camera.aspect<1?62:42):camera.aspect<1?69:farmView?39.35:!free&&ride<0&&index===26?64:55
 if(Math.abs(camera.fov-fov)>.001){
   camera.fov=trip?mix(camera.fov,fov,.105):fov
   camera.updateProjectionMatrix()
 }
 farmLighting(p)
 camera.rotation.set(pitch,yaw,0,'YXZ')
 // Backing out over open water for a portrait view should not hide the town.
 const offshore=max(0,p.z-280)
 scene.fog.near=clamp(max(48+offshore,p.y*1.12),48,1400);scene.fog.far=max(488+offshore,scene.fog.near+382)
 dispatchFrame(camera,ride,free,index,trip)
}
function controls(){
 const dialog=$('destinations')
 soundSetup($('sound'),$('whistle'),$('music'),$('effectsVolume'))
 $('whistle').onclick=()=>whistle(ride<0?-1:trains[0].style)
 // Keep the landscape trips at the top, including in keyboard focus order.
 // The permanent place IDs still drive numeric shortcuts and saved camera views.
 const featured=[2,7,25,23,24,8,26]
 for(const i of [...featured,...Array.from(places.keys()).filter(id=>!featured.includes(id))]){
  const [title,sub,,,icon,col]=places[i]
  const b=document.createElement('button')
  b.dataset.place=i
  b.innerHTML='<span style="background:'+col+'"><svg viewBox="0 0 24 24">'+(paths[icon]?'<path d="'+paths[icon]+'"/>':'<use href="#'+icon+'"/>')+'</svg></span><div>'+title+'<small>'+sub+'</small></div>'
  b.onclick=()=>{dialog.close();place(i)};$('list').append(b)
 }
 $('dusk').onclick=()=>{lighting(!dusk.value);dialog.close()}
 $('help').onclick=()=>{stop();$('guide').showModal()}
 function showShops(only){
   dialog.classList.toggle('shopsOnly',only)
   $('shops').setAttribute('aria-pressed',String(only))
   $('shops').textContent=only?'All places':'Buildings'
   for(const b of $('list').children)b.hidden=only&&!places[b.dataset.place][6]
   dialog.scrollTop=0
 }
 $('shops').onclick=()=>showShops(!dialog.classList.contains('shopsOnly'))
 $('places').onclick=()=>{stop();dialog.showModal();showShops(false)}
 $('engineCam').onclick=()=>showEngine(!engineView)
 $('name').onclick=()=>{if(ride>=0){drag.clear();engineView=false;cab=!cab;pan=tilt=0;refresh()}else $('places').click()}
 for(let d of document.querySelectorAll('dialog')){
  d.querySelector('.close').onclick=()=>d.close()
  d.addEventListener('click',e=>{const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()})
 }
 $('next').onclick=()=>cycle(1);$('prev').onclick=()=>cycle(-1)
 $('ride').onclick=()=>board(ride>=0?-1:0)
 $('through').onclick=()=>{dialog.close();scenicRide(1)}
 $('splash').onclick=()=>{
   if(ride>=0||index===26){ringBells();return}
   const regionJob=({23:'farm',2:'summit',3:'mill',7:'mine',13:'mine',25:'mill'})[index]
   if(regionJob){startJob(byId(regionJob));return}
   scenicRide(index)
 }
 dispatchSetup(board)
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return
  if(e.code.startsWith('Arrow')||e.code==='PageUp'||e.code==='PageDown')e.preventDefault()
  keys.add(e.code)
  if(e.repeat)return
  if(e.code==='KeyE'||e.code==='PageUp')startLift('up')
  if(e.code==='KeyQ'||e.code==='PageDown')startLift('down')
  if(e.code==='Escape'){document.body.classList.remove('hidden');flight()}
  if(e.code==='KeyC')showEngine(!engineView)
  if(e.code==='KeyV')$('sound').click()
  if(e.code==='KeyN')$('music').click()
  if(e.code==='KeyF'&&ride>=0)whistle(trains[0].style)
  if(e.code==='KeyL')lighting(!dusk.value)
  if(e.code==='KeyB'&&!$('splash').hidden&&(index===26||ride>=0))ringBells()
   if(e.code==='KeyH')document.body.classList.toggle('hidden')
  if(e.code==='KeyR')$('ride').click()
  if(e.key==='?')$('help').click()
  if(e.code==='Home')place(0)
  if(e.code==='KeyM')$('places').click()
  if(ride>=0&&e.shiftKey&&/^Digit[1-5]$/.test(e.code))setRideSpeed(Number(e.code.slice(-1)))
  else if(/^Digit[0-9]$/.test(e.code))place((Number(e.code.slice(-1))+9)%10)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',clearInputs)
 document.addEventListener('visibilitychange',()=>{last=fpsStart=frames=0;quality.reset()})
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])}
 canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onpointermove=e=>{
  let p=pointers.get(e.pointerId)
  if(!p)return
  let dx=e.clientX-p[0],dy=e.clientY-p[1]
  if(pointers.size===2&&ride<0){
   let other=[...pointers.values()].find(a=>a!==p)
   zoom+=(hypot(e.clientX-other[0],e.clientY-other[1])-hypot(p[0]-other[0],p[1]-other[1]))*max(10,camera.position.y)*.0048
  }else if(dx||dy){
   if(ride<0)flight()
   drag.add(dx,dy,e.pointerType==='touch',innerHeight)
  }
  p[0]=e.clientX;p[1]=e.clientY
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(ride<0)zoom-=clamp(e.deltaY,-160,160)*max(15,camera.position.y)*.0017},{passive:false})
 let joy=$('stick')
 function moveStick(e){
  let b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,z=e.clientY-b.top-b.height*.5,m=max(31,hypot(x,z))
  stick.x=x/m;stick.z=z/m
  $('thumb').style.transform='translate('+stick.x*27+'px,'+stick.z*27+'px)'
 }
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);moveStick(e)}
 joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))moveStick(e)}
 joy.onlostpointercapture=()=>{stick.x=stick.z=0;$('thumb').style.transform=''}
 for(const id of ['up','down']){
  const button=$(id)
  button.onpointerdown=e=>{
   if(e.button!==0)return
   button.setPointerCapture(e.pointerId)
   keys.add(id);startLift(id)
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>keys.delete(id)
  button.onclick=e=>{if(!e.detail)startLift(id)}
 }
 addEventListener('resize',()=>{
   resize()
   if(openingView)openHarbor()
   else if(!free&&ride<0&&!trip)place(index,true)
 })
 setTimeout(()=>$('tips').style.opacity='0',7500)
}
function draw(ts){
 if(last&&preset===presets.auto&&!document.hidden&&!document.querySelector('dialog[open]'))quality.sample((ts-last)*.001)
 if(!fps.hidden&&!document.hidden){
   if(!fpsStart)fpsStart=ts
   else if(++frames&&ts-fpsStart>=750){
     fps.textContent=Math.round(1000*frames/(ts-fpsStart))+' FPS'
     fpsStart=ts;frames=0
   }
 }
 dt=last&&!$('switchboard').open?min(.1,(ts-last)*.001):0;last=ts;time+=dt
 for(let fn of anim)fn(time,dt)
 royalFrame(time,trains[0],camera)
 if(ride>=0){
   const t=trains[ride],visible=t.branch?.id==='castle'&&abs(t.s-t.branch.pickup.s)<33
   $('splash').hidden=!visible
   if(visible&&$('splash').textContent!=='Ring the bells')$('splash').textContent='Ring the bells'
 }
 update();detail(camera);soundFrame(camera,trains,ride);renderer.render(scene,camera)
}
function step(ts){
 draw(ts)
 requestAnimationFrame(step)
}
async function launch(){
 try{
 await stage(3,'Unpacking the railway')
 await loadLandscape((n,count)=>report(3+Math.round(22*n/count),'Unpacking the scenery'))
 await stage(26,'Raising Summit Ridge')
 setup();terrain()
 await stage(36,'Laying the rails')
 rails();water()
 await stage(43,'Building Grand Central')
 town()
 for(const [i,[label,build]] of districts.entries()){
   await stage(49+i*4,label);build()
 }
 await stage(70,'Coupling the coaches')
 signals();runTrains();roadworks()
 scenery=landscapeDetail()
 await warmUp(renderer,detail)
 resize();controls()
 const entry=places.findIndex(p=>p[6]&&'#'+p[6]===location.hash)
 const first=({ '#castle':8,'#hall':26,'#windmill':24,'#farm':23,'#forest':25,'#canyon':7,'#summit':2,'#mine':13,'#falls':1,'#town':0,'#mill':3,'#snowdrop':29,'#bridge':30,'#platform':27,'#crossing':28 })[location.hash]??(entry>=0?entry:harbor)
 lighting(entry>=0&&entry!==23&&entry!==24)
 if(first===harbor)openHarbor()
 else place(first,true)
 if(location.hash&&location.hash!=='#check'&&location.hash!=='#engines')scenicStart(first)
 if(location.hash==='#engines'){
   for(const t of trains){resetTrain(t,closest(t.base,...engineStarts[t.id]));t.scenic=7}
   showEngine(true)
 }
 draw(0)
 await reveal(renderer)
 requestAnimationFrame(step)
 if(!__WEB__&&location.hash==='#check')window.probe={
   place,board,trains,lines,camera,renderer,forks,choose,startJob,resetTrain,closest,step:()=>({time,index,ride,free,cab,engineView,y:camera.position.y,travel:!!trip,tri:renderer.info.render.triangles,calls:renderer.info.render.calls})
 }
}catch(e){failure(e);throw e}
}
launch()
