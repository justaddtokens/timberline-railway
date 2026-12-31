import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const out='checks/station'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{timeout:120000,polling:160})
 await page.evaluate(()=>{
   const {renderer,trains}=probe
   window.render=renderer.render.bind(renderer)
   renderer.render=()=>{}
   window.t=trains[0]
   window.ms=0
   window.tick=()=>frame(ms+=100)
   window.waitForStop=()=>{
     for(let i=0;i<480;i++){
       tick()
       if(t.velocity===0&&!document.getElementById('stationChoice').hidden&&t.s>t.base.station+7&&t.s<t.base.junction&&!t.branch){
         const stop=t.s
         for(let j=0;j<35;j++)tick()
         if(stop!==t.s||t.cargo)throw Error('Train ran past its signal or held cargo')
         return t.base.id
       }
     }
     throw Error('No station stop on '+t.base.id+' at '+t.s)
   }
   tick()
   probe.place(0,true)
   tick()
 })
 const shot=async(name,near=false)=>{
   await page.evaluate(near=>{
     const {renderer}=probe
     renderer.render=(scene,camera)=>{
       if(!near)return render(scene,camera)
       const c=camera.clone()
       c.position.set(14,17,53);c.lookAt(29,6.5,46)
       render(scene,c)
     }
     frame(ms)
     renderer.render=()=>{}
   },near)
   await page.screenshot({path:out+'/'+name+'.jpg',quality:94,timeout:60000})
 }
 await shot('station')
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>{window.dispatchEvent(new Event('resize'));tick()})
 await shot('portrait-station')
 assert(await page.isVisible('#centralPin'))
 await page.setViewportSize({width:1366,height:768})
 await page.evaluate(()=>{window.dispatchEvent(new Event('resize'));tick()})
 await page.click('#centralPin',{timeout:8000})
 await page.evaluate(()=>tick())
 await shot('choice')
 await page.tap('#stationTracks [data-track="2"]')
 await page.evaluate(()=>{tick();if(t.nextLine!==2||probe.step().ride!==-1)throw Error('Trackside switch did not set the route')})
 await page.keyboard.press('h')
 await page.evaluate(()=>{for(let j=0;j<5;j++)tick()})
 await shot('lever',true)
 await page.keyboard.press('h')
 await page.click('#ride')
 await page.keyboard.press('Shift+Digit5')
 assert.equal(await page.evaluate(()=>waitForStop()),2)
 await shot('stop')
 await page.hover('#stationTracks [data-track="1"]')
 await page.evaluate(()=>{for(let n=0;n<5;n++)tick();if(t.nextLine!=null||t.velocity)throw Error('Preview changed track')})
 await shot('preview')
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>{window.dispatchEvent(new Event('resize'));tick()})
 await shot('phone')
 await page.tap('#stationTracks [data-track="0"]')
 await page.setViewportSize({width:1366,height:768})
 await page.evaluate(()=>{window.dispatchEvent(new Event('resize'));tick()})
 assert.equal(await page.evaluate(()=>waitForStop()),0)
 for(const target of [0,1,1,2,2,1,0]){
   await page.click('#stationTracks [data-track="'+target+'"]')
   const result=await page.evaluate(()=>{
     const from=t.base.id
     const next=t.nextLine
     for(let n=0;n<15;n++)tick()
     if(t.base.id!==next||t.branch||t.nextLine!=null)throw Error('Wrong turn at '+from)
     return {from,next,stop:waitForStop(),speed:t.speed}
   })
   console.log(result)
   assert.equal(result.stop,target)
   assert.equal(result.speed,60)
 }
 await page.click('#stationTracks [data-track="auto"]')
 await page.evaluate(()=>{
   for(let n=0;n<530;n++){
     tick()
     if(!document.getElementById('stationChoice').hidden)throw Error('Auto tour interrupted')
   }
 })
 assert.deepEqual(errors,[])
 console.log('Free flight, touch, nine departures, returning to Grand Central at 5× and Auto tour passed')
}finally{await browser.close()}
