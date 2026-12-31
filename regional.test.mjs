// Exercise the four in-scene job shortcuts, independent of rendering speed.
// routes.test.mjs separately drives every leg without skipping travel time.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try {
 const page=await browser.newPage({viewport:{width:864,height:512}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:90000})
 await page.waitForFunction(()=>window.probe!==undefined,undefined,{timeout:90000,polling:160})
 const result=await page.evaluate(()=>{
   probe.renderer.render=()=>{}
   const tick=()=>window.frame(window.tickTime=(window.tickTime||0)+100)
   const get=id=>document.getElementById(id)
   const expect=(ok,msg)=>{if(!ok)throw Error(msg)}
   tick()
   expect(get('list').children.length===31,'Place count')
   for(const [i,name] of [[27,'Platform Level'],[28,'Roadside'],[29,'Snowdrop Platform'],[30,'River Bend Bridge']]){
     const t=probe.trains[0],before=t.s
     get('places').click()
     const b=document.querySelector('#list [data-place="'+i+'"]')
     b.click()
     expect(probe.step().index===i&&b.textContent.startsWith(name)&&t.s===before,'Lookout '+name)
   }
   expect([...get('list').children].slice(0,4).map(b=>b.dataset.place).join(',')==='2,7,25,23','Featured landscapes')
   expect(get('jobs').children.length===6,'Switch count')
   const done=[]
   for(const [i,name] of [[2,'summit'],[7,'mine'],[25,'mill'],[23,'farm']]){
     const fork=probe.forks.find(f=>f.id===name),t=probe.trains[0],choice=fork.job[3]
     get('places').click()
     const place=document.querySelector('#list [data-place="'+i+'"]')
     place.click();tick()
     expect(probe.step().index===i&&place.classList.contains('selected'),'Menu link '+i)
     expect(!get('splash').hidden,'Missing job at '+i)
     const before=t.s
     get('splash').click()
     expect(t.s===before&&!t.paused&&fork.choice===choice,'Start in place '+name)
     for(let n=0;n<4;n++)get('speed').click()
     tick()
     expect(get('goalTitle').innerText.includes(fork.pickup.name),'Pickup prompt '+name)
     for(let n=0;n<850&&t.cargo!==fork;n++)tick()
     expect(t.edge===fork.pickup.edge&&t.cargo===fork&&get('goalTitle').textContent.includes('aboard'),'Loading '+name)
     for(let n=0;n<500&&t.delivered!==fork;n++)tick()
     expect(t.edge===fork.drop.edge&&t.delivered===fork&&get('goalTitle').textContent.includes(fork.drop.name),'Delivery '+name)
     done.push(get('goalTitle').textContent)
     get('ride').click();tick()
   }
   get('places').click();get('shops').click()
   expect([...get('list').children].filter(b=>!b.hidden).length===10,'Buildings filter')
   get('dusk').click();tick()
   expect(get('dusk').getAttribute('aria-pressed')==='true','Dusk')
   return done
 })
 console.log(result)
 assert.deepEqual(errors,[])
} finally {await browser.close()}
