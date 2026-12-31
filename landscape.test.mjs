import { chromium } from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'checks/landscape'
const views=process.argv.slice(3).filter(a=>a!=='rides').map(Number)
fs.mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try {
 const page=await browser.newPage({viewport:{width:1280,height:760}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(-2100))}})
 // Capture one real frame per camera. No UI or simulation drift between shots.
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:95000})
 await page.waitForFunction(()=>window.probe!==undefined,undefined,{timeout:90000,polling:200})
 for(const id of views.length?views:[2,7,25,3,1,10,13,0]){
   const t=Date.now()
   const {info,jpg}=await page.evaluate(id=>{
     probe.place(id,true)
     window.frame(0)
     return {info:probe.step(),jpg:probe.renderer.domElement.toDataURL('image/jpeg',.944)}
   },id)
   console.log(id,info.tri,info.calls,Date.now()-t)
   fs.writeFileSync(folder+'/view'+id+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
 }
 if(process.argv.includes('rides')){
   for(const [label,i,x,z,cab,branch] of [
     ['arch',0,119,-1,true],['logging',0,-161,-47,false],['cave',2,-51,-140,true,'summit'],
     ['mine',0,217,-40,false,'mine'],['summit',2,3,-122,true,'summit']
   ]){
     const jpg=await page.evaluate(({i,x,z,cab,branch})=>{
       probe.board(0)
       const t=probe.trains[0],fork=probe.forks.find(f=>f.id===branch)
       probe.resetTrain(t,probe.closest(fork?.track||probe.lines[i],x,z),fork,probe.lines[i])
       if(cab!==probe.step().cab)document.getElementById('name').click()
       window.frame(0)
       return probe.renderer.domElement.toDataURL('image/jpeg',.93)
     },{i,x,z,cab,branch})
     fs.writeFileSync(folder+'/ride-'+label+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
