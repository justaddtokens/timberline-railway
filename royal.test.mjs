import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {byId,lines,closest} from './src/routes.js'
import {gateLift} from './src/palace.js'
// Both moving grilles must stay clear until the last coach has passed.
for(const k of [-1,1])for(let d=-4;d<29;d+=.025)assert(gateLift(d-21*k,k)>6.9)
const folder=process.argv[2]||'checks/royal',mill=closest(lines[1],-130,36)
fs.mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1300,height:782}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1100));errors.push(m.text())}})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:250,timeout:105000})
 async function frame(name,id,s,behind=false){
   const data=await page.evaluate(({name,id,s,behind,mill})=>{
     const {renderer,place,trains,resetTrain,forks}=probe
     const f=forks.find(o=>o.id==='castle'),t=trains[0],get=id=>document.getElementById(id)
     place(id,true)
     if(s!=null){
       get('splash').click()
       if(probe.step().ride!==0)throw Error('Ride failed '+name)
       if(id===8)resetTrain(t,f.pickup.s+s,f)
       else resetTrain(t,mill+s,null,f.base)
       if(behind)get('name').click()
     }
     if(name==='evening')get('dusk').click()
     window.frame(0)
     if(s!=null&&id===8&&Math.abs(s)<33&&(get('splash').hidden||get('splash').textContent!=='Ring the bells'))throw Error('No bell')
     if(name==='bell'){get('splash').click();window.frame(100);window.frame(200);window.frame(300)}
     if(name==='evening')get('dusk').click()
     return renderer.domElement.toDataURL('image/jpeg',.95)
   },{name,id,s,behind,mill})
   fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'))
   console.log(name)
   assert.deepEqual(errors,[])
   if(['bell','portrait','phoneMill','phoneCab'].includes(name))await page.screenshot({path:folder+'/'+name+'-ui.jpg',quality:92,timeout:45000})
 }
 await frame('mill',24)
 await frame('castle',8)
 await frame('hall',26)
 await frame('gate',8,-32)
 await frame('bell',8,-15)
 await frame('platform',8,7)
 await frame('exit',8,13.5)
 await frame('chase',8,2,true)
 await frame('wheat',24,0)
 await frame('sails',24,10)
 await frame('golden',4)
 await frame('evening',26)
 if(process.argv.includes('mobile')){
  await page.setViewportSize({width:412,height:844})
  await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
  await frame('portrait',26)
  await frame('phoneMill',24)
  await frame('phoneCab',8,-11)
  await frame('portraitExterior',8)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
