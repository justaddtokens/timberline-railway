// All game effects go through one bus. The weather and running gear are built
// once at unlock, so they need no network, decode work or timers during a ride.
import {clamp,smooth,TAU} from './world.js'
const {sin,exp,abs,min,max,hypot}=Math
const setting='timberline.effects',musicSetting='timberline.music',volumeSetting='timberline.effectsVolume'
// Keep the last nonzero level for the speaker toggle. 32% is about -10 dB.
let mix,muted=false,musicMuted=false,effectsVolume=32

async function decode(ctx,encoded){
 if(typeof encoded==='object'){
   const response=await fetch(encoded.url)
   if(!response.ok)throw Error('Could not load '+encoded.url)
   return ctx.decodeAudioData(await response.arrayBuffer())
 }
 const bytes=atob(encoded),data=new Uint8Array(bytes.length)
 for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i)
 return ctx.decodeAudioData(data.buffer)
}

// Play the complete opening once. On subsequent passes the first second
// overlaps the closing reverb, then the audio clock wraps to the next sample.
async function startMusic(ctx,output){
 const track=await decode(ctx,__MUSIC__)
 const overlap=track.sampleRate
 for(let ch=0;ch<track.numberOfChannels;ch++){
   const a=track.getChannelData(ch),tail=a.length-overlap
   for(let i=0;i<overlap;i++){
     const u=i/overlap
     a[tail+i]=a[tail+i]*smooth(1,0,u)+a[i]*smooth(0,.1,u)
   }
 }
 const player=ctx.createBufferSource()
 player.buffer=track
 player.loop=true
 player.loopStart=overlap/track.sampleRate
 player.connect(output)
 player.start()
}

function effects(ctx){
 // Independent noise stream so turning on sound never changes the landscape.
 let seed=92411
 const noise=()=>2*(seed=seed*16807%2147483647)/2147483647-1
 const rate=32000
 function clip(duration,sample){
   const b=ctx.createBuffer(1,Math.round(rate*duration),rate),a=b.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=sample(i/rate)
   return b
 }
 // Split turbulent air into bass, body, spray and high frequency exhaust.
 function air(duration,sample){
   let low=0,mid=0,top=0,dc=0
   return clip(duration,t=>{
     const n=noise()
     top+=.59*(n-top);mid+=.132*(top-mid);low+=.033*(mid-low);dc+=.009*(low-dc)
     const edge=min(1,t*75,(duration-t)*75)
     return edge*sample(t,low-dc,mid-low,top-mid,n-top)
   })
 }
 function strike(duration,modes,attack){
   return clip(duration,t=>{
     let x=attack*noise()*exp(-t*245)
     for(const [freq,amp,decay] of modes)x+=amp*sin(TAU*freq*t)*exp(-t/decay)
     return x*min(1,2200*t,80*(duration-t))
   })
 }
 const steel=strike(.31,[[116,.28,.031],[318,.19,.021],[952,.13,.046],[1780,.082,.026],[3053,.053,.052]],.38)
 const timber=strike(.36,[[79,.48,.047],[142,.22,.029],[277,.19,.022],[491,.14,.016]],.32)
 const bell=strike(1.62,[[787,.24,.344],[794,.093,.258],[1582,.11,.22],[2133,.072,.24],[3142,.05,.11]],.106)
 const brake=air(1.07,(t,b,m,s,h)=>(1-exp(-t*40))*exp(-t*3.8)*(.46*m+.38*s+.19*h))
 const rush=air(3.8,(t,b,m,s,h)=>(.88+.08*sin(t*TAU/1.9)+.04*sin(t*TAU/.76))*(1.41*b+.61*m+.184*s+.034*h))
 // Looped rolling stock follows the audio clock even on a slow graphics frame.
 const roll=air(3.24,(t,b,m,s)=>(1+.18*sin(TAU*t/.27))*(1.25*b+.24*m+.038*s))
 // At low speed space the transients further apart without stretching each
 // individual puff or impact into a long, low-pitched drone.
 function rhythm(spacing){
   const accents=[1,.73,.9,.78,.96,.76,.85,.69]
   const chuff=air(2*spacing,(t,b,m,s,h)=>{
     const u=t%(.25*spacing),n=Math.floor(t*4/spacing)
     if(u>=.25)return 0
     const jet=(1-exp(-u*126))*exp(-u*17),body=u*29*exp(-u*14)
     return accents[n]*(jet*(.79*m+.42*s+.09*h)+body*(1.28*b+.39*m))*(1-smooth(.16,.25,u))
   })
   const rail=ctx.createBuffer(1,Math.round(2.94*spacing*rate),rate)
   const a=rail.getChannelData(0)
   for(let axle=0;axle<5;axle++){
     // Each bogie crosses the joint twice, with a longer gap to the next car.
     for(const [offset,level] of [[.01,.96],[.133,.74]]){
       const start=Math.round((axle*.588+offset)*spacing*rate)
       for(const [hit,gain] of [[steel,.35],[timber,.36]]){
         const samples=hit.getChannelData(0),volume=level*gain*(1+.13*noise())
         for(let i=0;i<samples.length;i++)a[start+i]+=volume*samples[i]
       }
     }
   }
   return {rail,chuff}
 }
 return {steel,timber,bell,brake,rush,roll,normal:rhythm(1),slow:rhythm(2)}
}
function mixer(ctx){
 const bus=ctx.createGain(),master=ctx.createGain(),limit=ctx.createDynamicsCompressor()
 const effectsLevel=ctx.createGain(),music=ctx.createGain()
 limit.threshold.value=-9;limit.knee.value=6;limit.ratio.value=6;limit.attack.value=.003;limit.release.value=.21
 master.gain.value=effectsLevel.gain.value=music.gain.value=0
 bus.connect(limit);limit.connect(effectsLevel);effectsLevel.connect(master)
 // The score stays at its original tempo and outside the positional effects.
 music.connect(master);master.connect(ctx.destination)
 // Two muffled early reflections, audible only inside stone walls.
 const echo=ctx.createGain(),wall=ctx.createBiquadFilter()
 echo.gain.value=0;wall.frequency.value=2300
 bus.connect(wall);wall.connect(echo)
 for(const [seconds,volume] of [[.087,.24],[.156,.12]]){
   const d=ctx.createDelay(),g=ctx.createGain()
   d.delayTime.value=seconds;g.gain.value=volume
   echo.connect(d);d.connect(g);g.connect(limit)
 }
 const fx=effects(ctx)
 function play(buffer,volume,rate=1,delay=0,out=bus,loop=false,offset=0){
   const src=ctx.createBufferSource(),level=ctx.createGain()
   src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate;level.gain.value=volume
   src.connect(level);level.connect(out)
   src.start(ctx.currentTime+delay,offset)
   return {volume:level.gain,rate:src.playbackRate}
 }
 const ease=(param,value,time=.063)=>param.setTargetAtTime(value,ctx.currentTime,time)
 function spatial(){
   const pan=ctx.createStereoPanner(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
   filter.Q.value=-3;gain.gain.value=0
   gain.connect(filter);filter.connect(pan);pan.connect(bus)
   return {input:gain,move(volume,balance){
     ease(gain.gain,volume);ease(pan.pan,clamp(balance,-.8,.8))
     ease(filter.frequency,1100+10800*volume,.13)
   }}
 }
 function engine(){
   const source=spatial(),out=source.input
   const loop=(buffer,n=1)=>play(buffer,0,n,0,out,true,0)
   const rumble=loop(fx.roll)
   let gear=1
   function layer(buffers,n){
     const wheels=loop(buffers.rail,n),steam=loop(buffers.chuff,n)
     return (speed,power)=>{
       ease(wheels.volume,.5*power);ease(wheels.rate,n*max(.22,speed))
       ease(steam.volume,.59*power);ease(steam.rate,n*max(.22,speed*gear))
     }
   }
   const normal=layer(fx.normal,1),slow=layer(fx.slow,2)
   return (t,volume,balance)=>{
     gear=[1,.937,.884][t.style]
     source.move(volume,balance)
     const speed=clamp(t.velocity/12,0,2),moving=smooth(0,.22,speed)
     const power=moving*(.72+.28*min(speed,1.07)),blend=smooth(.42,.74,speed)
     normal(speed,power*blend);slow(speed,power*(1-blend))
     ease(rumble.volume,.39*power);ease(rumble.rate,.67+.34*speed)
     if(!t.arrival||volume<.018||muted||document.hidden)return
     play(fx.brake,.91,gear,0,out)
     play(fx.timber,.57,.9,.29,out)
     play(fx.steel,.39,1.09,.376,out)
     if(t.arrival==='unload'){
       play(fx.bell,.63,1,.58,out)
       play(fx.bell,.45,1.003,.85,out)
     }else if(t.cargo?.id==='castle'||t.cargo?.id==='summit'){
       play(fx.bell,.51,.81,.63,out)
     }else play(fx.timber,.39,1.14,.58,out)
   }
 }
 const runningGear=engine(),falls=spatial()
 play(fx.rush,.44,1,0,falls.input,true)
 let lastWhistle=-10
 const ready=decode(ctx,__WHISTLE__).catch(()=>null)
 return {bus,ctx,enable(){
   ease(master.gain,document.hidden?0:.78,.018)
   ease(effectsLevel.gain,muted?0:effectsVolume/100,.018)
   ease(music.gain,musicMuted?0:.265,musicMuted?.025:.14)
 },startMusic(){
   return startMusic(ctx,music)
 },ready,async whistle(i){
   if(i<0||ctx.currentTime-lastWhistle<1.85)return
   lastWhistle=ctx.currentTime
   const sample=await ready
   if(!sample||muted||document.hidden)return
   const pitch=[.79,.71,.62][i]
   play(sample,.58,pitch)
   play(sample,.19,pitch*.747,.032)
   play(sample,.086,pitch*.996,.143)
 },points(){
   play(fx.steel,.37,1.29)
   play(fx.timber,.52,.85,.091)
   play(fx.steel,.48,.84,.108)
 },gate(lift,distance,landed){
   const level=smooth(59,9,distance)
   if(level<=0)return
   play(fx.steel,level*(landed?.36:.19),landed?.68:1.27+.05*sin(lift*11))
   if(landed)play(fx.timber,.44*level,.77)
 },frame(camera,trains,ride){
   const p=camera.position,right=camera.matrixWorld.elements
   const balance=(dx,dz,d)=>(dx*right[0]+dz*right[2])/max(6,d)
   for(const t of trains){
     const q=t.cars[0].position,d=p.distanceTo(q),aboard=ride===t.id
     const volume=aboard?1:(ride<0?.88:.36)*smooth(99,6,d)/(1+(d/37)**2)
     runningGear(t,volume,aboard?0:balance(q.x-p.x,q.z-p.z,d))
   }
   const dx=-22-p.x,dz=-84-p.z,d=hypot(dx,dz,16-p.y)
   falls.move(smooth(105,6,d),.52*balance(dx,dz,d))
   const hall=abs(p.x+86)<23&&abs(p.z-103)<10&&p.y>18&&p.y<36
   const cave=p.x< -14&&p.x> -102&&p.z< -121&&p.z> -152&&p.y>82&&p.y<111
   ease(echo.gain,hall||cave?1:0,.18)
 }}
}
export function soundSetup(button,horn,note,slider){
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context){button.hidden=horn.hidden=note.hidden=slider.parentElement.hidden=true;return}
 const readout=slider.parentElement.querySelector('output')
 horn.hidden=false
 let musicStarted=false
 try{
   muted=localStorage.getItem(setting)==='off'
   musicMuted=localStorage.getItem(musicSetting)==='off'
   const saved=Number(localStorage.getItem(volumeSetting))
   if(Number.isInteger(saved)&&saved>=1&&saved<=100)effectsVolume=saved
 }catch{}
 function unlock(){
   if(document.hidden||button.hidden||(muted&&musicMuted))return
   let ctx
   try{
     if(!mix){
       ctx=new Context()
       mix=mixer(ctx)
       mix.ready.then(sample=>{if(!sample)horn.hidden=true})
       mix.enable()
     }
     if(mix.ctx.state!=='running')mix.ctx.resume().catch(()=>{})
     if(!musicMuted&&!musicStarted){
       musicStarted=true
       mix.startMusic().catch(()=>{note.hidden=true})
     }
   }catch{
     button.hidden=horn.hidden=note.hidden=slider.parentElement.hidden=true
     ctx?.close().catch(()=>{})
     mix=null
   }
 }
 function reflect(){
   slider.value=muted?0:effectsVolume
   readout.value=slider.value+'%'
   slider.setAttribute('aria-valuetext',readout.value)
   button.setAttribute('aria-pressed',String(!muted))
   button.title=(muted?'Enable':'Mute')+' sound effects (V)'
   note.setAttribute('aria-pressed',String(!musicMuted))
   note.title=(musicMuted?'Enable':'Mute')+' music · Curious World (N)'
   horn.disabled=muted
   horn.title=muted?'Enable sound effects (V) to use the whistle':'Blow steam whistle (F)'
   mix?.enable()
 }
 reflect()
 function setEffects(value){
   muted=value===0
   if(!muted)effectsVolume=value
   try{
     localStorage.setItem(setting,muted?'off':'on')
     localStorage.setItem(volumeSetting,String(effectsVolume))
   }catch{}
   reflect();unlock()
 }
 button.onclick=()=>setEffects(muted?effectsVolume:0)
 slider.oninput=()=>setEffects(slider.valueAsNumber)
 note.onclick=()=>{
   musicMuted=!musicMuted
   try{localStorage.setItem(musicSetting,musicMuted?'off':'on')}catch{}
   reflect();unlock()
 }
 for(const type of ['pointerdown','keydown','click'])window.addEventListener(type,unlock,true)
 document.addEventListener('visibilitychange',()=>{mix?.enable();if(mix)unlock()})
}
export function soundFrame(camera,trains,ride){mix?.frame(camera,trains,ride)}
export function effectsBus(){return muted||!mix||document.hidden?null:mix.bus}
export function throwSwitch(){if(effectsBus())mix.points()}
export function whistle(ride){if(effectsBus())mix.whistle(ride)}
export function gateSound(position,oldLift,lift,camera){
 if(!effectsBus()||abs(oldLift-lift)>2||abs(oldLift-lift)<.00001)return
 const landed=lift===0||lift>=10.15
 if(landed||Math.floor(oldLift)!==Math.floor(lift))
   mix.gate(lift,camera.position.distanceTo(position),landed)
}
