import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {sites} from './src/depot-sites.js'

const dir='checks/terrain'
fs.mkdirSync(dir,{recursive:true})
const views=[
 ['river-bridge',[101,37.7,-60],[87.65,27.1,-76.37],55],
 ['river-above',[100,46,-59],[89.43,25.6,-74],48],
 ['river-low',[95,17.77,-71],[87.5,24.7,-76.7],68],
 ['river-reverse',[73,31,-91],[87.65,26.4,-76.37],57],
 ['river-deck',[76,31,-69],[87.5,33,-76.7],58],
 ['gate',[126.8,19.35,114],[118,17,96],55],
 ['sloops',[-8,10,196],[3,6,178],47],
 ['lighthouse',[65,15,211],[50,12,186],51],
 ['mill',[-96,21.39,-25.15],[-109,11.1,-52],55],
 ['mill-top',[-95,22,-23.25],[-109,10.574,-52],54],
 ['wheel',[-119,6.57,-33.379],[-112,5.517,-44.663],55],
 ['mill-front',[-103.41,15.91,-33.161],[-108,12.965,-49.8],48],
 ['crane',[-89.6,17.87,-69],[-102.22,13.012,-58],51],
 ['mill-track',[-117,13.52,-67],[-107,13.717,-57],52],
 ['village',[-89,28,-70],[-105,22,-90],43],
 ['gallery',[-111.6,25.7,-82],[-111.49,22.46,-89.89],61],
 ['east',[-89.1,23.4,-87.45],[-97.47,21.29,-91],51],
 ['steps',[-109.3,23.71,-78],[-104,21.14,-88.32],46],
 ['porch',[-92.7,24.01,-83.2],[-101.22,21.41,-90.32],54],
 ['platform',[-106.15,21.54,-83.67],[-98,20.72,-86.87],37],
 ['valley',[-113,23.21,-84],[-94,18.61,-83.25],51],
 ['mine',[234,22,-17],[222,17.52,-50],48],
 ['headframe',[211,20.25,-36],[222,17,-50],54],
 ['ore',[226.72,15.8,-35.71],[222.8,14.72,-42],42],
 ['yard',[239.6,19,-41.7],[226.4,13.45,-49],50],
 ['crossing',[-51.46,16.8,62],[-62,8,42],50],
 ['pass',[-87,42,-52],[-93,15,-80],42],
 ['falls',[-48,29,-59],[-22,25,-95],52]
]
for(const s of sites){
 const [x,z]=s.stop.name==='River Bend'?s.point(7,-11):s.point(-12,-14)
 views.push([s.stop.name.replaceAll(' ',''),[x,s.y+5.6,z],[s.x,s.y+.66,s.z],40])
}
const ids=process.argv.slice(2)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:1056,height:660}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 await page.addInitScript(()=>{window.requestAnimationFrame=fn=>(window.frame=fn,1)})
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{timeout:120000,polling:160})
 await page.evaluate(()=>{
   const {renderer}=probe
   window.render=renderer.render.bind(renderer)
   renderer.render=scene=>window.world=scene
   frame(0)
 })
 const [before,after]=await page.evaluate(()=>{
   const wheel=world.getObjectByName('Pine Mill waterwheel')
   const sling=world.getObjectByName('Pine Mill timber sling')
   const winders=world.getObjectsByProperty('name','Mine winding wheel')
   const sample=()=>[wheel.rotation.z,sling.position.y,...winders.map(w=>w.rotation.z)]
   frame(16)
   const first=sample()
   frame(116)
   return [first,sample()]
 })
 assert.equal(before.length,4,'Expected two mine wheels, the mill wheel and a log sling')
 assert.ok(after.every((v,i)=>Number.isFinite(v)&&Math.abs(v-before[i])>.001),'Machinery should move with game time')
 assert.deepEqual(errors,[])
 for(const [name,eye,target,fov] of views){
   if(ids.length&&!ids.includes(name))continue
   const jpg=await page.evaluate(({eye,target,fov})=>{
     const c=probe.camera.clone()
     c.position.set(...eye);c.lookAt(...target)
     c.fov=fov;c.updateProjectionMatrix()
     render(world,c)
     return probe.renderer.domElement.toDataURL('image/jpeg',.938)
   },{eye,target,fov})
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
   console.log(name)
   assert.deepEqual(errors,[])
 }
 if(!ids.length||ids.includes('river-run')){
   for(const run of ['over','under','portrait']){
     if(run==='portrait')await page.setViewportSize({width:430,height:844})
     const jpg=await page.evaluate(run=>{
       const {trains,lines,forks,place,resetTrain,closest,camera,renderer}=probe
       const t=trains[0],fork=run==='under'?null:forks.find(f=>f.id==='summit')
       const track=fork?.track??lines[0],crossing=closest(track,87.65,-76.37)
       resetTrain(t,crossing-13,fork,fork?.base??lines[0])
       window.dispatchEvent(new Event('resize'))
       place(30,true)
       let image
       // Advance the simulation until the rear coach passes the far bank.
       for(let i=0;i<46;i++){
         frame(window.bridgeClock=(window.bridgeClock??116)+100)
         if(t.edge!==track)throw Error('Unexpected route at River Bend')
         if(!image&&t.s>crossing+(fork?3:-2.5)){
           render(world,camera)
           image=renderer.domElement.toDataURL('image/jpeg',.948)
         }
       }
       if(!image||t.s<crossing+36)throw Error('Train failed to clear the bridge')
       return image
     },run)
     fs.writeFileSync(dir+'/river-'+run+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
     console.log('River Bend train',run)
     assert.deepEqual(errors,[])
   }
 }
}finally{await browser.close()}
