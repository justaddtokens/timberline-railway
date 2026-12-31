import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const folder=process.argv[2]||'checks/falls'
fs.mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:768}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1300));errors.push(m.text())}})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:125000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:250,timeout:110000})
 const shots=[
   ['lookout'],['pool',[-30,8,-54],[-22,8,-81]],['town',null,null,2],
   ['cliff',[-59,31,-61],[-22,20,-88]],['passage',null,null,1,-3],
   ['bridge',[-22,31,-12],[-22,18,-90]],['lip',[-48,55,-84],[-22,39,-99]],
   ['approach',null,null,1,-19],['exit',null,null,1,10],['evening'],['portrait']
 ]
 for(const [name,eye,target,id=1,offset] of shots){
   if(process.argv.length>3&&!process.argv.slice(3).includes(name))continue
   if(name==='portrait'){
     await page.setViewportSize({width:412,height:844})
     await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
   }
   const data=await page.evaluate(({name,eye,target,id,offset})=>{
     const {renderer,place,trains,resetTrain}=probe
     const t=trains[0],get=id=>document.getElementById(id)
     place(id,true)
     if(offset!=null){
       get('splash').click()
       if(probe.step().ride!==0||!probe.step().cab)throw Error('Could not start Falls Express')
       resetTrain(t,probe.lines[0].falls+offset,null,probe.lines[0])
     }
     const render=renderer.render
     if(eye)renderer.render=function(scene,camera){
       camera.position.set(...eye)
       camera.lookAt(...target)
       render.call(this,scene,camera)
     }
     if(name==='evening')get('dusk').click()
     window.frame((window.clock=(window.clock||0)+100))
     renderer.render=render
     if(name==='evening')get('dusk').click()
     return renderer.domElement.toDataURL('image/jpeg',.958)
   },{name,eye,target,id,offset})
   fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'))
   if(['portrait','lookout'].includes(name))await page.screenshot({path:folder+'/'+name+'-ui.jpg',quality:90,timeout:60000})
   console.log(name)
   assert.deepEqual(errors,[])
 }
 // Exercise the actual ride shortcut and speed button through the whole pass.
 const passes=await page.evaluate(()=>{
   const {renderer,place,trains}=probe,t=trains[0]
   renderer.render=()=>{}
   let ms=window.clock||0
   const tick=()=>window.frame(ms+=1000/30)
   tick()
   return [1,2,3,4,5].map(rate=>{
     probe.resetTrain(t,probe.lines[0].falls-50,null,probe.lines[0])
     place(1,true)
     document.getElementById('splash').click()
     for(let i=0;i<1400&&(t.branch||t.s<t.base.falls-41||t.s>t.base.falls-38);i++)tick()
     const button=document.getElementById('speed')
     for(let n=1;n<rate;n++)button.click()
     const speed=t.speed
     if(button.textContent!==rate+'×'||speed!==12*rate)throw Error('Incorrect speed multiplier')
     if(t.s>=t.base.falls-30)throw Error('Missing approach to Curtain Falls')
     let frames=0
     while(t.s<t.base.falls+39){
       const before=t.s
       tick()
       if(Math.abs((t.s-before)*30-speed)>1e-6)throw Error('Speed changed at Curtain Falls')
       frames++
     }
     return {speed,frames}
   })
 })
 for(let i=1;i<passes.length;i++)assert(passes[i].frames<passes[i-1].frames)
 assert.deepEqual(errors,[])
 console.log('Constant speed through Curtain Falls',passes)
}finally{await browser.close()}
