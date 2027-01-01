import {T,scene} from './world.js'

const panel=document.getElementById('load')
const message=document.getElementById('loadStage')
const meter=document.getElementById('loadTrack')
const percent=document.getElementById('loadPercent')

// The percentage represents milestones, not an estimate of download time.
export function report(value,label){
 // Other images can finish after the first download has already failed.
 if(panel.classList.contains('failed'))return
 if(message.textContent!==label)message.textContent=label
 meter.setAttribute('aria-valuenow',value)
 meter.style.setProperty('--loaded',value+'%')
 percent.textContent=value+'%'
}

// Yield between CPU-heavy tasks so the browser can paint the last milestone.
// Timers also work when the animation loop is paused or the tab is hidden.
export async function stage(value,label){
 report(value,label)
 await new Promise(resolve=>setTimeout(resolve,16))
}

async function uploaded(gl){
 const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(!sync)return
 gl.flush()
 try{
   while(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED){
     await new Promise(resolve=>setTimeout(resolve,16))
   }
   if(gl.isContextLost())throw new Error('Graphics connection lost. Reload the game.')
 }finally{gl.deleteSync(sync)}
}

// Compiling alone leaves texture uploads and first draws for the player's
// first pan. Draw both detail levels behind the poster without moving the
// game camera, advancing the simulation or paying for two full-size frames.
export async function warmUp(renderer,detail){
 const survey=new T.PerspectiveCamera(65,1,.2,2100)
 survey.position.set(0,670,10);survey.lookAt(0,0,0)
 await stage(77,'Polishing the brass')
 await renderer.compileAsync(scene,survey)
 await stage(84,'Painting the scenery')
 const original=renderer.getViewport(new T.Vector4())
 try{
   renderer.setViewport(0,0,48,48)
   renderer.render(scene,survey)
   await uploaded(renderer.getContext())
   await stage(92,'Checking the mountain line')
   detail(survey)
   renderer.render(scene,survey)
   await uploaded(renderer.getContext())
 }finally{renderer.setViewport(original)}
 await stage(97,'Pulling into the station')
}

export async function reveal(renderer){
 await uploaded(renderer.getContext())
 await stage(100,'All aboard!')
 panel.hidden=true
 document.getElementById('interface').inert=false
}

export function failure(error){
 panel.classList.add('failed')
 meter.hidden=true
 percent.hidden=true
 message.textContent=error.message||'Check your connection and reload the game.'
 document.getElementById('retry').hidden=false
}
