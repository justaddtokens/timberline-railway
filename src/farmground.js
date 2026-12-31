import {T,V,clamp,mix,smooth,cos,sin,abs,hypot,min,max} from './world.js'

// Paths, furrows and plant roots use the same world coordinates. Paint the
// existing heightfield so there are no extra sheets of ground above the grass.
export const lane=[[-199.6,76],[-204.8,78.41],[-205.04,81.88],[-201.11,88.17],[-200.79,93],[-201.2,99],[-196,106],[-195.97,112],[-201,124],[-199.4,128],[-195,130],[-190,130.8],[-184,133.6]]
export const yard=[[-201,98],[-196,98.6],[-192,98],[-190,94]]
export const porch=[[-209,97],[-207.5,99.1],[-205.2,99.7],[-201.1,99]]
export const sunflower=(i,z)=>-222.81-2.09*i-3.67*cos((z-89)*.174)+.123*(z-91)-6.4*smooth(94,104,z)
export const garden=(i,z)=>-222.4+2.32*i+3.76*sin((z-102)*.189)+.105*(z-103)
export const vegetables=[1,2,1,2,1,2,3,3]
export const rows=[]
for(let i=0;i<6;i++)rows.push({kind:0,i,a:75.51+i*.395,b:102.1+1.147*i,x:z=>sunflower(i,z)})
for(let i=0;i<vegetables.length;i++)rows.push({kind:vegetables[i],i,a:102.39+.028*(i-3)**2,b:117.7-.093*(i-3)**2,x:z=>garden(i,z)})

// Grade the barn and house pads. The vegetable beds spill down the south
// slope and the taller field follows the arcing shoulder above the lake.
export function pasture(x,z,y){
 const w=smooth(-245,-234,x)*smooth(-172,-182,x)*smooth(53,65,z)*smooth(136,119,z)
 if(!w)return y
 const west=smooth(0,19,sunflower(-.8,z)-x)
 const south=smooth(97,133,z)
 const crest=smooth(85,67,z)
 const h=6.78+.67*crest-4.07*west-3.15*south+.29*sin((x+190)*.293+z*.062)*south
 const basin=smooth(69,61,z)
 return mix(y,h+basin*(1.3+.76*sin(x*.38)),w)
}

export function path(points){
 return new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)))
}

export const millLane=[[-109,61],[-114,61.36],[-119,63.68],[-124,65],[-131,64.86],[-137,62],[-143,60.26],[-145,56.2]]
export const grainRows=[]
for(let i=0;i<9;i++){
 const a=-158+i*.37,b=-116.4-i*.58
 grainRows.push({a,b,z:x=>67.42+.923*i+1.87*sin((x+129)*.17)})
}
for(let i=0;i<10;i++){
 const a=-159+.22*i,b=-137.1+.28*i
 grainRows.push({a,b,z:x=>37.13+.811*i+1.4*sin((x+145)*.22)})
}
for(let i=0;i<8;i++)grainRows.push({a:-139.211+.14*i,b:-122.6-.153*i,z:x=>40.27+.863*i+1.51*sin((x+132)*.194)})
const maps=[]
export function farmMap(mill=false){
 if(maps[+mill])return maps[+mill]
 const n=1024, scale=n/80, data=new Uint8Array(n*n*4)
 // R = dirt, G = wheel ruts, B = tilled loam, A = contact shading.
 function mark(x,z,r,stamp){
   let cx=(x+(mill?172:248))*scale-.5,cz=(z-(mill?18:56))*scale-.5
   const w=r*scale
   for(let j=max(0,Math.ceil(cz-w));j<=min(n-1,cz+w);j++)
     for(let i=max(0,Math.ceil(cx-w));i<=min(n-1,cx+w);i++){
       let dx=(i-cx)/scale,dz=(j-cz)/scale,d=Math.sqrt(dx*dx+dz*dz)
       if(d>r)continue
       const k=4*(i+n*j)
       stamp(k,d,dx,dz)
     }
 }
 function set(k,v){data[k]=max(data[k],Math.round(255*clamp(v)))}
 if(mill){
   for(const {a,b,z} of grainRows){
     for(let x=a;x<=b;x+=.197)mark(x,z(x),.821,(k,d)=>set(k+2,smooth(.82,.224,d)))
   }
 }else for(const {kind,x,a,b} of rows){
   const r=kind===0?1.19:1.56
   for(let z=a;z<=b;z+=.17)mark(x(z),z,r,(k,d)=>{
     set(k+2,smooth(r,r*.6,d))
     set(k+3,.67*smooth(.88,.06,d))
   })
 }
 for(const [points,width,ruts] of mill?[[millLane,1.884,.94],[[[-126,64.88],[-127.04,61.861],[-126,58.38]],1.26,.1],[[[-144,57],[-148.71,55.38],[-151.5,52]],1.31,.19]]:[[lane,2.05,1],[yard,2.2,.7],[porch,.84,0]]){
   const line=path(points),count=Math.ceil(line.getLength()*5)
   for(let j=0;j<=count;j++){
     const t=j/count,{x,z}=line.getPointAt(t),v=line.getTangentAt(t)
     const taper=points===lane?smooth(.984,.661,t):1
     const extent=width*(.36+.64*taper)
     mark(x,z,extent,(k,d)=>set(k,smooth(extent,.52*extent,d)*taper))
     if(ruts)for(let s of [-1,1]){
       const off=s*(.93+.052*sin(t*26))*(.36+.64*taper)
       mark(x+v.z*off,z-v.x*off,.48,(k,d)=>set(k+1,ruts*smooth(.445,.104,d)*taper))
     }
   }
 }
 for(const [x,z,w,l] of mill?[[-145,57.6,5.768,3.164],[-126,60,4.43,2.643]]:[[-190.6,96,6.62,4.6],[-186.7,96.2,5.85,3.83],[-199.1,76.1,7.95,4.21],[-210,98,3.3,1.78],[-219,95,3.8,2.7]]){
   mark(x,z,w,(k,d,dx,dz)=>set(k,.97*smooth(1,.56,hypot(dx/w,dz/l))))
 }
 for(const [x,z,w,l,angle] of mill?[[-126,55,4.15,4.15,0],[-145,51,4.714,5.127,0],[-151,50,2.37,2.37,0]]:[[-212,91,5.7,5.4,.14],[-221,91.5,2.54,2.54,0],[-189,88,6.18,6.56,-.21],[-200,72,7,2.6,.25],[-184.5,97.55,1.03,2.02,1.19],[-188.,95.71,1.8,.61,-.21]]){
   mark(x,z,13,(k,d,dx,dz)=>{
    const a=abs(dx*cos(angle)-dz*sin(angle)),b=abs(dx*sin(angle)+dz*cos(angle))
    set(k+3,.72*smooth(2,0,hypot(max(0,a-w),max(0,b-l))))
   })
 }
 const map=maps[+mill]=new T.DataTexture(data,n,n)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}

export const pastureShader=`
 vec2 at=(p.xz+vec2(248.,-56.))/80.;
 if(min(at.x,at.y)>0. && max(at.x,at.y)<1.){
   vec4 mask=texture2D(plot,at+.003*(s.yz-.5)+.004*(d.xy-.5));
   float speckle=texture2D(grit,p.xz*.283).z;
   float rock=dot(texture2D(granite,p.xz*.264).rgb,vec3(.45,.92,.29));
   float clods=(.36+.37*d.x+.36*s.b+.47*speckle)*(.64+.58*rock);
   vec3 furrow=vec3(.141,.069,.029)*clods;
   vec3 earth=vec3(.54,.304,.145)*(.57+.37*d.g+.27*s.y+.27*speckle);
   earth*=(.71+.46*rock)*(1.-.49*mask.g);
   float centre=smoothstep(.73,1.,mask.r)*(1.-smoothstep(.0,.27,mask.g));
   float tuft=centre*smoothstep(.39,.83,s.g+.31*d.y-.19*s.z);
   earth=mix(earth,bed*.94,tuft*.47);
   earth+=.068*smoothstep(.78,.98,speckle);
   bed=mix(bed*vec3(1.08,.965,.94),furrow,smoothstep(.084,.89,mask.b+.22*(s.b-.5)));
   bed=mix(bed,earth,smoothstep(.065,.79,mask.r+.26*(s.z-.5)+.19*(rock-.65)));
   bed*=1.-.77*mask.a;
 }`
