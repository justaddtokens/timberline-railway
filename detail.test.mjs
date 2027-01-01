import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const dir='checks/details'
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{timeout:120000,polling:160})
 const count=await page.evaluate(()=>{
   const {renderer}=probe
   window.render=renderer.render.bind(renderer)
   renderer.render=scene=>window.world=scene
   window.frame(0)
   world.updateMatrixWorld(true)
   window.train=probe.trains[0]
   window.traffic=world.children.filter(o=>o.name.startsWith('Motorcar '))
   return world.children.filter(o=>o.material?.name==='Portrait').reduce((n,o)=>n+o.count,0)
 })
 console.log('Pedestrians',count)
 assert(count>130)
 async function shot(name,eye,target,fov=38,vehicle=null){
   const result=await page.evaluate(({eye,target,fov,vehicle})=>{
     const {renderer,camera}=probe
     const anchor=vehicle==null?world:typeof vehicle==='number'?traffic[vehicle]:train.cars[Number(vehicle)]
     const point=v=>anchor.localToWorld(camera.position.clone().set(...v))
     const c=camera.clone()
     c.fov=fov;c.updateProjectionMatrix()
     c.position.copy(point(eye));c.lookAt(point(target))
     render(world,c)
     return {img:renderer.domElement.toDataURL('image/jpeg',.95),calls:renderer.info.render.calls,tri:renderer.info.render.triangles}
   },{eye,target,fov,vehicle})
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(result.img.split(',')[1],'base64'))
   console.log(name,result.calls,result.tri)
   assert.deepEqual(errors,[])
 }
 async function lookout(index,name){
   const {eye,target,fov}=await page.evaluate(index=>{
     probe.place(index,true);frame(0)
     const c=probe.camera
     return {eye:c.position.toArray(),target:c.getWorldDirection(c.position.clone()).add(c.position).toArray(),fov:c.fov}
   },index)
   await shot(name,eye,target,fov)
 }
 if(!process.argv.includes('--cars')){
   await lookout(27,'platform-view')
   await shot('station',[8.06,7.23,40.24],[8.32,6.46,35.95],32)
   await shot('travelers',[-14.97,7.14,40.43],[-14.52,6.43,35.99],32)
   await shot('platform',[8.2,7.34,50.35],[2.57,6.578,48],28)
   await shot('crew',[.65,3.53,4.48],[-1.42,3.011,.94],31,'0')
   await shot('coach',[1.4,3.1,5.55],[0,2.73,1.05],35,'2')
   await page.evaluate(()=>{const f=probe.forks.find(f=>f.id==='summit');train.cargo=f;frame(0)})
   await shot('skiers',[2.6,3.58,5.45],[.21,2.63,.37],34,'1')
   // The clock is still at zero, with the balloon over the fields.
   await page.evaluate(()=>{probe.place(4,true);frame(0)})
   await shot('balloon',[-169,48,4],[-118,47,55])
   await shot('basket',[-119,44.3,31],[-117,44.8,38],48)
   await page.evaluate(()=>{document.getElementById('dusk').click();frame(0)})
   await shot('balloon-dusk',[-126,60.5,5],[-112,51.5,38],51)
   await page.evaluate(()=>{document.getElementById('dusk').click();frame(0)})
 }
 if(!process.argv.includes('--people')){
   await lookout(28,'roadside')
   const n=await page.evaluate(()=>traffic.length)
   assert.equal(n,8)
   for(let i=0;i<n;i++){
     const eye=[2,3,5,6,7].includes(i)?[4.29,2.94,-4.22]:[4.85,2.33,4.92]
     await shot('car-'+i,eye,[0,1.031,0],33,i)
   }
   await shot('road',[-43,15,58],[-56,5,43],54)
   await page.evaluate(()=>{document.getElementById('dusk').click();frame(0)})
   await shot('evening',[6.38,2.751,-5.39],[1.102,.77,0],31,0)
 }
}finally{await browser.close()}
