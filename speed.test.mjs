import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const capture=process.argv.includes('--capture')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:160,timeout:120000})
 await page.evaluate(()=>{
   const {renderer}=probe
   window.draw=renderer.render.bind(renderer)
   window.skip=renderer.render=()=>{}
   window.ms=0
   window.tick=()=>frame(ms+=100)
   window.click=id=>document.getElementById(id).click()
   tick()
   click('ride');tick()
 })
 const speeds=()=>page.evaluate(()=>[document.getElementById('speed').textContent,...probe.trains.map(t=>t.speed)])
 assert.deepEqual(await speeds(),['1×',12])
 for(const n of [2,3,4,5,1]){
   await page.evaluate(()=>click('speed'))
   assert.deepEqual(await speeds(),[n+'×',12*n])
 }
 for(const n of [5,3,4,2,1,5]){
   await page.keyboard.press('Shift+Digit'+n)
   assert.deepEqual(await speeds(),[n+'×',12*n])
 }
 await page.keyboard.press('c')
 assert.deepEqual(await speeds(),['5×',60])
 await page.evaluate(()=>{click('next');tick()})
 assert.deepEqual(await speeds(),['5×',60])
 await page.keyboard.press('r')
 // Use real switch buttons and run every leg in 100 ms frames, the game's
 // largest permitted time step. Do not skip to the junction or platform.
 for(const id of ['summit','mine','mill','castle','orchard','farm']){
   await page.evaluate(id=>{
     click('routing')
     probe.forks.find(f=>f.id===id).play.click()
     tick()
   },id)
   await page.keyboard.press('Shift+Digit5')
   const result=await page.evaluate(id=>{
     const f=probe.forks.find(f=>f.id===id),t=probe.trains[0]
     if(t.paused||t.speed!==5*t.cruiseSpeed||f.choice!==f.job[3])throw Error('Speed or switch prompt '+id)
     let pickup=0,delivered=0
     for(let n=1;n<=800;n++){
       tick()
       if(t.arrival==='load'&&t.cargo===f)pickup=n
       if(t.arrival==='unload'&&t.delivered===f){delivered=n;break}
     }
     return {pickup,delivered,title:document.getElementById('goalTitle').textContent}
   },id)
   assert(result.pickup>0&&result.delivered>result.pickup&&result.title.includes('Delivered'),id)
   console.log(id,result)
   await page.keyboard.press('r')
 }
 if(capture){
   fs.mkdirSync('checks/speed',{recursive:true})
   await page.evaluate(()=>{probe.place(2,true);click('splash');tick()})
   await page.keyboard.press('Shift+Digit5')
   await page.evaluate(()=>{
     for(let n=0;n<800;n++){
       if(probe.trains[0].branch?.id==='summit'&&probe.trains[0].s>255)break
       tick()
     }
   })
   for(const [width,height] of [[1280,720],[390,844]]){
     await page.setViewportSize({width,height})
     await page.evaluate(()=>{
       window.dispatchEvent(new Event('resize'))
       probe.renderer.render=draw;tick();probe.renderer.render=skip
     })
     await page.screenshot({path:'checks/speed/summit-'+width+'.jpg',quality:92,timeout:40000})
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
