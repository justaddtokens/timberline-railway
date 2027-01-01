// Keep the total angle of a drag, including the last few pixels after release.
// A time-based response feels the same at 30 and 120 Hz.
export function dragMotion(){
 let x=0,y=0
 return {
   add(dx,dy,touch,height){
     const radians=touch?.0046:Math.min(.003,1.85/Math.max(600,height))
     x-=dx*radians;y-=dy*radians
   },
   step(dt,turn){
     if(!dt||(!x&&!y))return
     const f=Math.abs(x)+Math.abs(y)<.000045?1:1-Math.exp(-32*dt)
     turn(x*f,y*f)
     x*=1-f;y*=1-f
   },
   clear(){x=y=0}
 }
}

// React to sustained missed frames, not a single slow event or a background tab.
// Leave UI text at native resolution. Climbing back up takes longer than dropping.
export function adaptiveQuality(resize){
 const scales=[1,.85,.71]
 let level=0,elapsed=0,frames=0,slow=0,good=0,backoff=0
 function reset(full=false){
   elapsed=frames=slow=good=0
   if(full)level=backoff=0
 }
 return {
   get scale(){return scales[level]},
   reset,
   sample(seconds){
     if(seconds<=0||seconds>.25){reset();return}
     elapsed+=seconds;frames++
     if(seconds>.021)slow++
     if(elapsed<1.6)return
     const misses=slow/frames
     good=misses<.08?good+elapsed:0
     backoff=Math.max(0,backoff-elapsed)
     elapsed=frames=slow=0
     if(misses>.32&&level<scales.length-1){
       level++;backoff=6
     }else if(good>7&&level>0&&!backoff){
       level--
     }else return
     reset()
     resize()
   }
 }
}
