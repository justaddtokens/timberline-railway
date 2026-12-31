import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const folder=process.argv[2]||'checks/farm'
fs.mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:850}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1300));errors.push(m.text())}})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:250,timeout:120000})
 async function capture(name){
   const jpg=await page.evaluate(name=>{
     const {renderer,place,board,resetTrain,trains,step,forks}=probe
     const fork=forks.find(f=>f.id==='farm'),t=trains[0]
     if(name==='farm'||name==='empty'||name==='portrait')place(23,true)
     if(name==='farm'||name==='portrait'){resetTrain(t,fork.pickup.s+7,fork);t.cargo=fork}
     if(name==='empty')resetTrain(t,t.base.station)
     if(name==='chase'||name==='cab'){
       board(0)
       resetTrain(t,fork.pickup.s+(name==='cab'?-7:7),fork)
       if(name==='chase')t.cargo=fork
       if(name==='cab')document.getElementById('name').click()
     }
     if(name==='dusk'){place(23,true);document.getElementById('dusk').click()}
     window.frame(0)
     return renderer.domElement.toDataURL('image/jpeg',.96)
   },name)
   fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
   console.log(name)
   assert.deepEqual(errors,[])
 }
 await capture('farm')
 await page.screenshot({path:folder+'/controls.jpg',quality:92})
 for(const name of ['empty','chase','cab','dusk'])await capture(name)
 await page.evaluate(()=>document.getElementById('dusk').click())
 await page.setViewportSize({width:430,height:844})
 await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
 await page.waitForFunction(()=>probe.renderer.domElement.width===430,undefined,{polling:200,timeout:30000})
 await capture('portrait')
 await page.screenshot({path:folder+'/mobile.jpg',quality:92})
 assert.deepEqual(errors,[])
}finally{await browser.close()}
