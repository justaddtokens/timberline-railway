import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// Run the actual animation, dispatch and camera loops at 30 Hz. The visual
// suite renders selected frames, so omit redundant GPU draws during sweeps.
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({viewport:{width:802,height:510}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>{
   window.requestAnimationFrame=fn=>(window.frame=fn,1)
   window.tones=[]
   const start=OscillatorNode.prototype.start
   OscillatorNode.prototype.start=function(...args){window.tones.push(this.frequency.value);return start.apply(this,args)}
 })
 await page.goto(pathToFileURL('Explore the Railway.html').href+'#check',{timeout:120000})
 await page.waitForFunction(()=>window.probe,undefined,{polling:180,timeout:120000})
 const report=await page.evaluate(()=>{
   const {place,renderer,trains,forks,camera}=probe,get=id=>document.getElementById(id)
   const f=forks.find(f=>f.id==='castle'),t=trains[0]
   const ensure=(v,message)=>{if(!v)throw Error(message)}
   let scene,ms=0
   renderer.render=world=>scene=world
   const tick=()=>window.frame(ms+=1000/30)
   tick()
   const gates=['East portcullis','West portcullis'].map(s=>scene.getObjectByName(s))
   const sails=scene.getObjectByName('Canvas sails'),result=[]
   const start=sails.rotation.z
   probe.resetTrain(t,probe.closest(f.base,-130,36)-34,null,f.base)
   place(24,true);tick();get('splash').click()
   for(let n=0;n<93;n++)tick()
   ensure(sails.rotation.z!==start&&probe.step().ride===0&&!t.branch,'Mill drive and sails')
   get('ride').click()
   for(let k=0;k<5;k++){
     probe.resetTrain(t,f.pickup.s-41,f)
     place(8,true);tick();get('splash').click()
     for(let i=0;i<k;i++)get('speed').click()
     if(k%2)get('name').click()
     ensure(t.branch===f&&probe.step().cab===(k%2===0)&&t.speed===12*(k+1),'Castle route')
     let checks=0,loaded=false,rang=false,ticks=0
     const seen=new Set()
     while(t.branch===f&&t.s-f.pickup.s<63&&ticks++<1300){
       tick()
       if(t.cargo===f)loaded=true
       const s=t.s-f.pickup.s
       if(!rang&&s>-14){
         ensure(!get('splash').hidden,'Bell control not shown')
         if(k)window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyB',key:'b'}))
         else get('splash').click()
         rang=true
       }
       if(s>-12&&s<-11){
         ensure(scene.getObjectByName('Bell stars').visible,'Light response')
         ensure(Math.abs(scene.getObjectByName('Royal bell').rotation.x)>.01,'Bell swing')
       }
       for(const gate of gates){
         for(const [i,car] of t.cars.entries()){
           const p=car.position
           if(Math.abs(p.x-gate.position.x)>3.32||Math.abs(p.z-gate.position.z)>3.54)continue
           ensure(!gate.visible||gate.position.y>p.y+4.85,gate.name+' obstructed car '+i)
           seen.add(gate.name+i);checks++
         }
         if(Math.abs(camera.position.x-gate.position.x)<1&&Math.abs(camera.position.z-103)<4){
           ensure(!gate.visible||gate.position.y>camera.position.y+.43,'Camera hit gate')
         }
       }
     }
     ensure(ticks<1300&&loaded&&rang&&seen.size===2*t.cars.length,'Incomplete pass')
     ensure(gates.every(g=>g.visible&&g.position.y<20),'Gate failed to close')
     result.push({speed:k+1,checks,passages:seen.size,seconds:ticks/30})
     get('ride').click()
   }
   ensure(window.tones.length===16*result.length,'Bell score missing')
   return {result,partials:window.tones.length}
 })
 console.log(report)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
