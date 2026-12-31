import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
const capture=process.argv.includes('--capture')
if(capture)fs.mkdirSync('checks/audio',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1180,height:710}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 // Tap the final output before the hardware. The check works with Chrome muted.
 await page.addInitScript(capture=>{
   window.requestAnimationFrame=fn=>(window.frame=fn,1)
   window.starts=[]
   const start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
   AudioBufferSourceNode.prototype.start=function(...args){
     starts.push([this.buffer.duration,this.loop,this.playbackRate.value])
     if(this.loop)(window.loops??=[]).push(this)
     return start.apply(this,args)
   }
   AudioNode.prototype.connect=function(target,...args){
     if(target===this.context.destination&&!window.analyser){
       window.ctx=this.context
       window.analyser=ctx.createAnalyser()
       analyser.fftSize=8192
       connect.call(this,analyser)
       if(capture){
         const tap=ctx.createScriptProcessor(2048,2,2)
         window.pcm=[]
         tap.onaudioprocess=e=>{
           const left=e.inputBuffer.getChannelData(0),right=e.inputBuffer.getChannelData(1)
           const a=new Int16Array(left.length*2)
           for(let i=0;i<left.length;i++){a[2*i]=left[i]*32767;a[2*i+1]=right[i]*32767}
           pcm.push(btoa(String.fromCharCode(...new Uint8Array(a.buffer))))
         }
         connect.call(this,tap);connect.call(tap,target)
       }
     }
     return connect.call(this,target,...args)
   }
   window.level=()=>{
     const data=new Float32Array(analyser.fftSize)
     analyser.getFloatTimeDomainData(data)
     return Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length)
   }
 },capture)
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:160,timeout:120000})
 assert.equal(await page.evaluate(()=>window.starts.length),0)
 const setup=await page.evaluate(()=>{
   const {renderer,trains,resetTrain,forks}=probe
   window.draw=renderer.render.bind(renderer)
   renderer.render=()=>{}
   window.ms=0
   window.tick=(n=1)=>{for(let i=0;i<n;i++)window.frame(ms+=1000/30)}
   window.t=trains[0]
   window.f=forks.find(f=>f.id==='mine')
   for(const train of trains)train.paused=true
   resetTrain(t,t.base.station+32)
   tick(2)
   return t.velocity
 })
 assert(setup>11)
 await page.keyboard.press('r')
 await page.evaluate(()=>tick())
 await page.waitForFunction(()=>window.ctx?.state==='running'&&level()>.005,undefined,{polling:100,timeout:5000})
 await page.waitForFunction(()=>loops.some(s=>s.buffer.duration>110),undefined,{polling:100,timeout:10000})
 const track=await page.evaluate(()=>{
   const music=loops.find(s=>s.buffer.duration>110)
   const {buffer,loopStart}=music
   let jump=0
   for(let ch=0;ch<buffer.numberOfChannels;ch++){
     const data=buffer.getChannelData(ch)
     jump=Math.max(jump,Math.abs(data[data.length-1]-data[Math.round(loopStart*buffer.sampleRate)]))
   }
   return {seconds:buffer.duration,channels:buffer.numberOfChannels,loopStart,jump}
 })
 console.log('Curious World',track)
 assert(Math.abs(track.seconds-119.72)<.1&&track.channels===2&&track.loopStart===1&&track.jump<.04)
 async function sample(label,ms=550){
   await page.waitForTimeout(ms)
   const data=await page.evaluate(()=>({rms:level(),rate:loops.find(s=>s.buffer.duration===2.94).playbackRate.value,starts:starts.length}))
   console.log(label,data)
   return data
 }
 await page.keyboard.press('v')
 assert((await sample('Music alone',1050)).rms>.002)
 await page.keyboard.press('n')
 assert((await sample('Both muted',740)).rms<.00001)
 await page.keyboard.press('v')
 const normal=await sample('Rolling',850)
 assert(normal.rms>.004&&normal.rms<.024,'Default train volume')
 assert.equal(await page.inputValue('#effectsVolume'),'32')
 await page.keyboard.press('f')
 const signal=await sample('Whistle',680)
 assert(signal.starts===normal.starts+3)
 assert(signal.rms>.015)
 await page.waitForTimeout(1480)
 await page.evaluate(()=>{document.getElementById('speed').click();tick(3)})
 const fast=await sample('Faster',810)
 assert(fast.rate>normal.rate*1.5)
 await page.keyboard.press('Shift+Digit1')
 assert.equal(await page.textContent('#speed'),'1×')
 await page.keyboard.press('v')
 const silent=await sample('Mute')
 assert(silent.rms<.00001)
 await page.keyboard.press('f')
 assert.deepEqual(await page.evaluate(()=>[starts.length,localStorage.getItem('timberline.effects')]),[silent.starts,'off'])
 await page.evaluate(()=>{probe.startJob(f);t.paused=true;tick(3);document.getElementById('sound').click()})
 assert((await sample('Waiting',790)).rms<.0001)
 await page.evaluate(()=>{probe.choose(f,0);tick(3)})
 const switched=await sample('Switch',960)
 assert(switched.starts===silent.starts+3)
 const pickup=await page.evaluate(()=>{
   probe.resetTrain(t,f.pickup.s+6.98,f);tick()
   return [t.arrival,t.cargo===f]
 })
 assert.deepEqual(pickup,['load',true])
 const loaded=await sample('Load',338)
 assert(loaded.starts===switched.starts+4&&loaded.rms>.002)
 await page.evaluate(()=>tick(52))
 // Let the 1.07s brake release and the entire analyser window clear.
 assert((await sample('Stopped',1230)).rms<.0001)
 await page.evaluate(()=>{tick(31)})
 assert((await sample('Departure',610)).rms>.005)
 const delivered=await page.evaluate(()=>{
   probe.resetTrain(t,f.drop.s+6.98);t.cargo=f;tick()
   return [t.arrival,t.delivered===f]
 })
 assert.deepEqual(delivered,['unload',true])
 const done=await sample('Delivery',1060)
 assert(done.starts===loaded.starts+5&&done.rms>.005)
 await page.waitForTimeout(1030)
 await page.evaluate(()=>{probe.place(9,true);tick(4)})
 assert((await sample('Distant')).rms<.0001)
 await page.evaluate(()=>{probe.place(1,true);document.getElementById("splash").click();t.s=t.base.falls;t.paused=true;tick(3)})
 assert((await sample('Curtain Falls',920)).rms>.005)
 if(capture){
   const {pcm,rate}=await page.evaluate(()=>({pcm:window.pcm.splice(0),rate:ctx.sampleRate}))
   fs.writeFileSync('checks/audio/mix-'+rate+'.pcm',Buffer.concat(pcm.map(s=>Buffer.from(s,'base64'))))
 }
 await page.evaluate(()=>{const castle=probe.forks.find(f=>f.id==='castle');probe.resetTrain(t,castle.pickup.s-41,castle);probe.place(8,true);tick();document.getElementById('splash').click();tick(2)})
 const gates=await page.evaluate(()=>{
   const before=starts.length
   tick(95)
   return starts.length-before
 })
 assert(gates>=10&&gates<=13,'gate chain count '+gates)
 await page.keyboard.press('v')
 await page.evaluate(()=>{probe.place(26,true);tick()})
 await page.keyboard.press('b')
 assert((await sample('Muted castle')).rms<.00001)
 await page.keyboard.press('v')
 await page.keyboard.press('b')
 assert((await sample('Bells')).rms>.005)
 await page.evaluate(()=>document.getElementById('music').click())
 await page.evaluate(()=>{probe.board(0);probe.resetTrain(t,t.base.station+31);tick(2);document.getElementById('engineCam').click();tick()})
 assert.deepEqual(await page.evaluate(()=>[loops.filter(s=>s.buffer.duration>110).length,localStorage.getItem('timberline.music')]),[1,'on'])
 for(const [width,height] of [[1180,710],[751,520],[701,520],[661,520],[481,844],[412,844],[399,844],[390,844],[356,780],[320,640]]){
   await page.setViewportSize({width,height})
   const issues=await page.evaluate(drawFrame=>{
     window.dispatchEvent(new Event('resize'))
     if(drawFrame)probe.renderer.render=draw
     tick()
     probe.renderer.render=()=>{}
     const issues=[]
     for(const selector of ['header','#locator']){
       let prev=0
       for(const b of document.querySelectorAll(selector+' button')){
         const r=b.getBoundingClientRect()
         if(r.width&& (r.left<prev-.1||r.right>innerWidth+.1||r.height<32))issues.push(b.id)
         if(r.width)prev=r.right
       }
     }
     return issues
   },capture&&[1180,390,320].includes(width))
   assert.deepEqual(issues,[],'controls at '+width)
   if(capture&&[1180,390,320].includes(width))await page.screenshot({path:'checks/audio/controls-'+width+'.jpg',quality:94,timeout:40000})
 }
 // The phone view can change volume live and mute without losing the setting.
 await page.evaluate(()=>document.getElementById('help').click())
 if(capture)await page.screenshot({path:'checks/audio/volume-phone.jpg',quality:94,timeout:40000})
 const slider=page.locator('#effectsVolume')
 await slider.press('Home')
 assert.equal(await page.getAttribute('#sound','aria-pressed'),'false')
 assert.equal(await page.getAttribute('#music','aria-pressed'),'true')
 await slider.press('PageUp')
 await slider.press('PageUp')
 assert.equal(await slider.inputValue(),'20')
 assert.equal(await page.textContent('#effectsControl output'),'20%')
 await page.evaluate(()=>document.getElementById('guide').close())
 await page.keyboard.press('n')
 assert((await sample('Reduced effects',700)).rms<.016)
 await page.keyboard.press('v')
 assert.equal(await slider.inputValue(),'0')
 await page.keyboard.press('v')
 assert.equal(await slider.inputValue(),'20')
 // Restoring a muted session must not even try to allocate an audio device.
 // A device failure after unmuting must leave driving and navigation intact.
 await page.keyboard.press('v')
 await page.addInitScript(()=>{
   window.attempts=0
   window.AudioContext=class {constructor(){attempts++;throw Error('No audio device')}}
 })
 await page.reload({timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:160,timeout:120000})
 await page.keyboard.press('r')
 assert.deepEqual(await page.evaluate(()=>[attempts,...['sound','music'].map(id=>document.getElementById(id).getAttribute('aria-pressed'))]),[0,'false','false'])
 await page.keyboard.press('v')
 assert.equal(await slider.inputValue(),'20')
 await page.keyboard.press('c')
 await page.keyboard.press('f')
 assert.deepEqual(await page.evaluate(()=>[attempts,...['sound','whistle','music'].map(id=>document.getElementById(id).hidden),probe.step().engineView]),[1,true,true,true,true])
 assert.deepEqual(errors,[])
 console.log('Music loop, independent mutes, playback, speed, switches, stops, delivery, falls, gates, bells, controls and device fallback passed.')
}finally{await browser.close()}
