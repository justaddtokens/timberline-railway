import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {engineStarts} from './src/trains.js'
const folder=process.argv[2]||'checks/trains'
fs.mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:768}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1800));errors.push(m.text())}})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:160,timeout:120000})
 const starts=engineStarts
 await page.evaluate(starts=>{
   for(const t of probe.trains){
     probe.resetTrain(t,probe.closest(t.base,...starts[t.id]))
     t.scenic=7
   }
   probe.board(0)
   document.getElementById('engineCam').click()
 },starts)
 async function snap(name,mode,car=0,load=null){
   const result=await page.evaluate(({mode,car,load})=>{
     const {renderer,trains,step}=probe
     const train=trains[step().ride],g=train.cars[car]
     if(load)train.cargo=probe.forks.find(f=>f.id===load)
     const render=renderer.render
     if(mode)renderer.render=function(scene,camera){
       const anchor=v=>g.localToWorld(v)
       const eye=mode==='side'?[1.3,2.64,9.08]:mode==='wide'?[10,7,18]:[-5.23,4.57,7.35]
       camera.position.copy(anchor(camera.position.clone().set(...eye)))
       camera.lookAt(anchor(camera.position.clone().set(mode==='wide'?-6:0,2.236,0)))
       render.call(this,scene,camera)
     }
     window.frame(window.ts=(window.ts||0)+100)
     renderer.render=render
     return {img:renderer.domElement.toDataURL('image/jpeg',.96),state:step()}
   },{mode,car,load})
   fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(result.img.split(',')[1],'base64'))
   console.log(name,result.state.ride,result.state.calls,result.state.tri)
   assert.deepEqual(errors,[])
   if(name==='red'||name==='phone')await page.screenshot({path:folder+'/'+name+'-ui.jpg',quality:93,timeout:45000})
   return result.state
 }
 for(const [i,name] of ['red','blue','green'].entries()){
   const state=await snap(name)
   assert(state.engineView&&state.ride===0&&await page.evaluate(()=>probe.trains[0].style)===i)
   await page.evaluate(()=>document.getElementById('next').click())
 }
 await snap('profile','side')
 await snap('coach','side',2)
 await snap('loads','wide',0,'mill')
 await snap('driver','rear')
 await snap('lumber','side',1,'mill')
 await snap('crystals','side',1,'mine')
 await page.keyboard.press('l')
 await snap('night')
 await snap('coach-evening','side',2)
 await page.keyboard.press('l')
 for(const [name,line,branch,x,z] of [
   ['station',2,null,-96,-83],['gate',1,'castle',-56,107],
   ['tunnel',2,'summit',-51,-140],['falls',0,null,-22,-92]
 ]){
   await page.evaluate(({line,branch,x,z})=>{
     const t=probe.trains[0],f=probe.forks.find(f=>f.id===branch)
     probe.resetTrain(t,probe.closest(f?.track||probe.lines[line],x,z),f,probe.lines[line])
   },{line,branch,x,z})
   assert((await snap(name)).engineView)
 }
 await page.evaluate(starts=>{
   for(const t of probe.trains)probe.resetTrain(t,probe.closest(t.base,...starts[t.id]))
 },starts)
 await page.keyboard.press('c')
 assert(!(await snap('chase')).engineView)
 await page.evaluate(()=>document.getElementById('name').click())
 assert((await snap('cab')).cab)
 await page.setViewportSize({width:412,height:844})
 await page.evaluate(()=>{window.dispatchEvent(new Event('resize'));document.getElementById('engineCam').click()})
 await snap('phone')
 for(const [i,name] of ['phone-blue','phone-green'].entries()){
   await page.evaluate(()=>document.getElementById('next').click())
   assert.equal((await snap(name)).ride,0)
   assert.equal(await page.evaluate(()=>probe.trains[0].style),i+1)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
