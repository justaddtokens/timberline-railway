import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {dragMotion,adaptiveQuality} from './src/performance.js'
import {distantGround,landscapeDetail} from './src/detail.js'
import {T,scene,cyl,bake} from './src/world.js'

// Compare final drag angles without depending on the monitor's refresh rate.
for(const hz of [30,60,120]){
 const drag=dragMotion()
 let angle=0
 drag.add(100,0,false,1000)
 for(let i=0;i<hz;i++){
   drag.step(1/hz,x=>angle+=x)
   if(!i)assert.ok(angle<0&&angle>-.185)
 }
 assert.ok(Math.abs(angle+.185)<1e-8)
 drag.add(1,1,true,700)
 drag.clear()
 drag.step(1/hz,()=>assert.fail('Pending drag after changing views'))
}
const scales=[],quality=adaptiveQuality(()=>scales.push(quality.scale))
const frames=(n,seconds)=>{for(let i=0;i<n;i++)quality.sample(seconds)}
frames(1,.17);frames(120,1/60);frames(6,1)
assert.deepEqual(scales,[])
frames(120,1/30)
assert.deepEqual(scales,[.85,.71])
frames(1200,1/60)
assert.deepEqual(scales,[.85,.71,.85,1])

// Every outside edge must still line up with a full-detail neighbouring tile.
const tile=new T.PlaneGeometry(8,8,8,8).rotateX(-Math.PI/2)
const coarse=distantGround(tile,8,8)
assert.ok(coarse.index.count<tile.index.count)
for(let i=0;i<=8;i++){
 for(const k of [i,i+72,9*i,9*i+8])assert.ok(coarse.index.array.includes(k))
}
// A simpler tower must keep its height, taper and caps.
cyl(0,0,0,1,2,0xffffff,.5,24)
bake()
const tower=scene.children[0],full=tower.geometry,update=landscapeDetail()
const eye=new T.PerspectiveCamera(55)
eye.position.z=500
update(eye,1)
assert.ok(tower.geometry.index.count<full.index.count)
for(const key of ['height','radiusTop','radiusBottom','openEnded']){
 assert.equal(tower.geometry.parameters[key],full.parameters[key])
}
eye.position.z=5
update(eye,1)
assert.equal(tower.geometry,full)

// Run the real loader and rendering code. Use a manual game clock so slower
// software renderers can verify the same first frame as a hardware GPU.
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
   window.requestAnimationFrame=fn=>(window.frame=fn,1)
   window.progress=[]
   new MutationObserver(records=>{
     for(const {target} of records)if(target.id==='loadTrack')progress.push(Number(target.getAttribute('aria-valuenow')))
   }).observe(document,{subtree:true,attributeFilter:['aria-valuenow']})
 })
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:90000})
 await page.waitForFunction(()=>window.probe||!document.getElementById('retry').hidden,undefined,{polling:100,timeout:90000})
 assert.deepEqual(errors,[])
 const result=await page.evaluate(()=>{
   const ready=document.getElementById('load').hidden&&!document.getElementById('interface').inert
   const start=probe.step(),programs=probe.renderer.info.programs.length
   const model=probe.trains[0].cars[0].getObjectByName('Distant carriage')
   probe.place(9,true);frame(16)
   const island=probe.step(),far=model.visible
   const compiled=probe.renderer.info.programs.length
   probe.board(0);frame(32)
   return {ready,progress,start,programs,island,far,compiled,near:!model.visible}
 })
 assert.ok(result.ready&&result.progress.length>10)
 assert.deepEqual(result.progress,[...result.progress].sort((a,b)=>a-b))
 assert.equal(result.progress.at(-1),100)
 assert.equal(result.start.time,0)
 assert.ok(result.far&&result.near)
 assert.equal(result.compiled,result.programs)
 assert.ok(result.island.tri>0&&result.island.tri<2000000)
 const settings=await page.evaluate(()=>{
   const menu=document.getElementById('quality'),counter=document.getElementById('fps')
   const initial=[menu.value,counter.hidden]
   const renderer=probe.renderer
   const widths=['high','medium','low','auto'].map(mode=>{
     menu.value=mode
     menu.dispatchEvent(new Event('change'))
     return [renderer.domElement.width,renderer.shadowMap.enabled]
   })
   document.getElementById('showFps').click()
   renderer.render=()=>{}
   for(let i=1;i<=60;i++)frame(32+i*1000/60)
   return {initial,widths,label:counter.textContent}
 })
 assert.deepEqual(settings.initial,['auto',true])
 assert.deepEqual(settings.widths,[[1280,true],[1062,true],[793,false],[1280,true]])
 assert.equal(settings.label,'60 FPS')
 assert.deepEqual(errors,[])
 console.log('Passed loading, drag, adaptive resolution and detail checks. Island triangles:',result.island.tri)
}finally{await browser.close()}
