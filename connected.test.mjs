import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const out='checks/connected'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{timeout:120000,polling:160})
 await page.evaluate(()=>{
   const {renderer,trains}=probe
   window.render=renderer.render.bind(renderer)
   renderer.render=()=>{}
   window.ms=0
   window.$=id=>document.getElementById(id)
   window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
   check(trains.length===1,'one train')
   const t=window.train=trains[0],cars=t.cars.slice()
   const deliveries=window.deliveries=[],regions=window.regions=[]
   window.tick=()=>{
     const old=cars.map(c=>c.position.clone())
     frame(ms+=100)
     check(t===trains[0]&&t.cars.every((c,j)=>c===cars[j]),'identity changed')
     if(ms>100)for(const [i,c] of cars.entries()){
       check(c.position.distanceTo(old[i])<6.15,'car jumped '+i+' at '+t.s)
       if(i)check(Math.abs(c.position.distanceTo(cars[i-1].position)-5.97)<.33,'spacing '+i)
     }
     if(t.arrival==='unload')deliveries.push(t.delivered.id)
     if(t.base.id!==regions.at(-1))regions.push(t.base.id)
   }
   window.until=condition=>{
     for(let i=0;i<1100;i++){if(condition())return;tick()}
     throw Error('Timed out '+condition+' '+deliveries)
   }
   tick()
   $('ride').click();tick()
   check(!$('stationChoice').hidden,'departure choice')
   for(let n=0;n<60;n++)tick()
   check(train.s<train.base.junction&&train.velocity===0,'wait before points')
 })
 const shot=async(name,overhead=false)=>{
   await page.evaluate(overhead=>{
     const {renderer,camera}=probe
     renderer.render=(scene,cam)=>{
       if(overhead){
         const c=cam.clone()
         c.position.set(34,57,68);c.lookAt(26,5,45)
         render(scene,c)
       }else render(scene,cam)
     }
     frame(ms)
     renderer.render=()=>{}
   },overhead)
   await page.screenshot({path:out+'/'+name+'.jpg',quality:92,timeout:60000})
 }
 await shot('departure')
 await page.click('#routing')
 await shot('switches')
 await page.setViewportSize({width:390,height:844})
 await shot('mobile')
 await page.setViewportSize({width:1366,height:768})
 await page.click('#switchboard .close')
 await page.click('#stationTracks [data-track="auto"]')
 await page.evaluate(()=>until(()=>train.branch?.target&&train.s>30))
 await page.keyboard.press('h')
 await shot('junction',true)
 await page.keyboard.press('h')
 await page.keyboard.press('Shift+Digit5')
 await page.evaluate(()=>{
   until(()=>train.branch?.id==='summit'&&train.s>265)
   check(train.speed===60,'5x')
 })
 await shot('mountains')
 const results=await page.evaluate(()=>{
   until(()=>train.cargo?.id==='summit')
   const s=train.s,edge=train.edge
   $('next').click()
   check(train.style===1&&train.s===s&&train.edge===edge&&train.cargo?.id==='summit'&&train.speed===60,'style changed journey')
   $('prev').click()
   until(()=>deliveries.length===6)
   $('routing').click()
   return {deliveries,regions,progress:$('progress').textContent}
 })
 console.log(results)
 assert.deepEqual(results.deliveries,['summit','orchard','castle','farm','mine','mill'])
 assert.deepEqual(results.regions,[0,2,1,0])
 assert.equal(results.progress,'6 / 6 complete')
 await shot('complete')
 // The same locomotive can accept a distant job immediately after delivery.
 await page.getByRole('button',{name:'Play Skiers delivery'}).click()
 await page.evaluate(()=>{
   check(train.base.id===0&&train.nextLine===2,'Skiers from Canyon')
   until(()=>train.cargo?.id==='summit')
   const edge=train.edge,s=train.s
   probe.place(23,true)
   check(train.s===s&&edge===train.edge&&train.cargo?.id==='summit','camera warp')
   $('ride').click()
   for(let i=0;i<4;i++)$('speed').click()
   until(()=>train.arrival==='unload')
   check($('goalTitle').textContent.includes('Snowdrop Inn'),'guided delivery')
   // Return to a bypassed pickup on the next departure. Select a
   // sightseeing ride with a loaded wagon and make sure it still unloads.
   $('goalCancel').click();$('routing').click()
   const mill=probe.forks.find(f=>f.id==='mill')
   mill.buttons[1].click()
   $('switchboard').close()
   until(()=>train.branch===mill)
   $('routing').click();mill.play.click()
   check(train.nextLine===0,'missed mill needs another Canyon run')
   until(()=>train.cargo===mill)
   const point=train.s
   probe.place(8,true);$('splash').click()
   check(train.cargo===mill&&train.s===point&&train.nextLine===1,'scenic shortcut discarded delivery')
   until(()=>train.delivered===mill)
   until(()=>train.branch?.id==='castle')
   check(train.base.id===1,'coast connection')
   $('routing').click()
   const pos=train.s
   tick()
   check(train.s===pos,'route planning should pause movement')
   const summit=probe.forks.find(f=>f.id==='summit')
   summit.buttons[0].click()
   document.querySelector('[data-region="2"]').click()
   check(train.s===pos&&train.nextLine===2&&summit.choice===1,'mountain departure')
   until(()=>train.branch===summit)
   $('routing').click()
   mill.buttons[1].click()
   document.querySelector('[data-region="auto"]').click()
   check(train.nextLine==null&&probe.forks.every(f=>f.choice===f.job[3]),'auto tour')
 })
 console.log('Delivered lumber, reached the castle and selected Mountains from the Coast')
 await page.close()
 // Confirm the actual public link with no test interface or positioning helpers.
 const direct=await browser.newPage({viewport:{width:1024,height:640}})
 direct.on('pageerror',e=>errors.push(e.message))
 await direct.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await direct.goto(pathToFileURL('Explore the Railway.html').href+'#summit',{timeout:120000})
 await direct.waitForFunction(()=>document.getElementById('load')?.hidden,undefined,{polling:160,timeout:120000})
 await direct.click('#splash')
 await direct.keyboard.press('Shift+Digit5')
 await direct.evaluate(()=>frame(100))
 assert.match(await direct.textContent('#goalTitle'),/Summit Cave/)
 assert.match(await direct.textContent('#name small'),/Mountains/)
 assert.doesNotMatch(await direct.textContent('#detail'),/Grand Central/)
 await direct.screenshot({path:out+'/summit-link.jpg',quality:92,timeout:60000})
 assert.deepEqual(errors,[])
}finally{await browser.close()}
