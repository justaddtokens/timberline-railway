import {T,V,PI,TAU,cos,sin,smooth,scene,anim,dusk,assemble,local,batch,box,beam,cyl,ball,finish} from './world.js'
import {pedestrian} from './people.js'

const brass=0xf6ba51,bronze=0xb1652d,iron=0x243247,leather=0x703922
const navy='#203c64',gold='#ffbf43',ivory='#ffedb8'

// Paint a repeat for the offline build without advancing the scenery seed.
function textile(width,height,paint){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 let seed=156
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 paint(ctx,rect,random)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4
 return map
}

// Two gores per repeat. The star and piping echo the castle's rose windows
// and the gold edging of the slate roofs.
function silk(ctx,rect,random){
 const band=(c,y,h)=>rect(c,0,y,512,h)
 function star(x,y,w,h,n,c){
   ctx.beginPath()
   for(let j=0;j<n*2;j++){
     const a=PI*j/n,r=j%2?.39:1
     ctx.lineTo(x+w*r*sin(a),y+h*r*cos(a))
   }
   ctx.closePath();ctx.fillStyle=c;ctx.fill()
 }
 rect('#da3726',0,0,256,2048);rect('#ffce50',256,0,256,2048)
 for(const x of [0,256,512]){
   // Narrow ivory welts frame the crimson panels.
   rect('#8b201e',x-5,0,10,2048)
   rect(ivory,x-3,0,6,2048)
 }
 // Double loops of braid with a pendant at the foot of each arc.
 for(const x of [0,256]){
   ctx.beginPath();ctx.moveTo(x,575);ctx.quadraticCurveTo(x+128,854,x+256,575)
   for(const [width,c] of [[17,'#762219'],[13,gold],[5,ivory]]){
     ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()
   }
   star(x+128,752,28,53,4,'#92262a')
   star(x+128,752,19,40,4,x?navy:ivory)
 }
 for(const [y,h] of [[0,94],[446,162],[1442,108],[1880,168]]){
   band('#701c20',y-5,h+10);band(gold,y,h);band(navy,y+12,h-24)
   for(const v of [y+18,y+h-22])band(ivory,v,4)
 }
 for(const x of [128,384]){
   star(x,527,62,56,8,gold);star(x,527,38,34,8,ivory)
   star(x,1496,50,37,4,gold)
   for(const s of [-1,1]){
     star(x+90*s,527,12,18,4,ivory)
     rect(gold,x+s*90-3,1470,6,52)
   }
 }
 band(gold,2008,9);band('#7e2a21',2032,16)

 // Broad folds alongside the load tapes, lapped seams and fine thread.
 for(const x of [0,256]){
   const shade=ctx.createLinearGradient(x,0,x+256,0)
   for(const [t,c] of [[0,'#23091088'],[.08,'#48110b24'],[.41,'#fff6cb15'],[.8,'#ffeac200'],[1,'#3b130c73']])shade.addColorStop(t,c)
   rect(shade,x,0,256,2048)
   for(let j=0;j<10;j++){
     const y=131+j*186
     rect(j%2?'#812f170d':'#fff3bd09',x,y,256,186)
     rect('#5a241938',x,y,256,4);rect('#fff9d548',x,y+4,256,2)
     for(let k=0;k<256;k+=7)rect('#ffefcc8a',x+k,y+1,4,1)
   }
   for(const dx of [0,248]){
     rect('#521d1c60',x+dx,0,8,2048)
     for(let k=0;k<2048;k+=8)rect('#fff0c288',x+dx+3,k,1,5)
   }
 }
 for(let i=0;i<4400;i++){
   const x=random()*512,y=random()*2048
   rect(i%2?'#fffad515':'#47101110',x,y,1,random()*86)
 }
 for(let i=0;i<2048;i+=3)band('#3814090c',i,1)
}

// Sample the meridian by arc length so the horizontal seams stay evenly
// spaced. Each inflated panel shares its edge positions with its neighbours
// but has separate normals for the crease between them.
const profile=new T.CurvePath(),p=(r,y)=>new T.Vector2(r,y)
profile.add(new T.CubicBezierCurve(p(1.25,4.78),p(1.5,6.9),p(6.8,9.65),p(6.8,14.22)))
profile.add(new T.CubicBezierCurve(p(6.8,14.22),p(6.8,18.72),p(4.04,21),p(1,21)))
function envelope(rows,cols){
 const pos=[],uv=[],indices=[]
 for(let j=0;j<=rows;j++){
   const v=j/rows,{x:r,y}=profile.getPoint(v),tangent=profile.getTangent(v)
   const puff=.232*smooth(0,.29,v)*smooth(1,.8,v)
   for(let i=0;i<16;i++)for(let k=0;k<=cols;k++){
     const u=k/cols,a=TAU*(i+u)/16,d=puff*4*u*(1-u)
     const radius=r+tangent.y*d
     pos.push(radius*sin(a),y-tangent.x*d,radius*cos(a))
     uv.push((i+u)/2,v)
     const b=uv.length/2-1,t=b-16*(cols+1)
     if(j&&k)indices.push(t-1,t,b,b,b-1,t-1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

function fabric(){
 const cloth=new T.MeshLambertMaterial({map:textile(512,2048,silk),side:T.DoubleSide,emissive:0xffb05e})
 // Warm light transmitted through the cloth follows the burner, strongest
 // at the throat. A local emissive term leaves the rest of the island alone.
 cloth.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     totalEmissiveRadiance *= diffuseColor.rgb * (.14 + 1.8 * (1. - smoothstep(.1, .66, vMapUv.y)));
   `)
 }
 return cloth
}

function wicker(ctx,rect,random){
 rect('#65371f',0,0,512,256)
 for(let j=0;j<16;j++){
   const y=j*16
   for(let i=-1;i<16;i++){
     const x=i*32+(j%2)*16
     const reed=ctx.createLinearGradient(x,y,x+32,y)
     reed.addColorStop(0,'#915027');reed.addColorStop(.4,'#efb768');reed.addColorStop(1,'#8f481f')
     rect(reed,x,y,32,15)
     rect('#ffdc924f',x,y+1,32,3);rect('#602d1b65',x,y+12,32,3)
     rect('#602d1b20',x,y+random()*10,32,2)
   }
 }
 for(const y of [0,23,219,232])rect('#82351a77',0,y,512,13)
}

const floorY=-.42
function basket(){
 const cane=finish(new T.BoxGeometry(),new T.MeshLambertMaterial({map:textile(512,256,wicker),name:'Wicker'}))
 const sack=new T.LatheGeometry([[0,-.33],[.16,-.3],[.21,-.18],[.175,.09],[.07,.23],[.116,.32],[0,.31]]
   .map(([r,y])=>new T.Vector2(r,y)),10)
 const {x:radius,y}=profile.getPoint(.25)
 for(let j=-4;j<=4;j++)box(j*.256,floorY-.17,0,.25,.34,2.32,j%2?0x90512c:0xb06632)
 for(let k=0;k<4;k++)local(0,0,0,k*PI/2,()=>{
   batch(cane,0xffffff,0,-.095,1.161,2.33,1.216,.1,0,.074)
   box(0,-.735,1.13,2.372,.152,.14,leather)
   box(0,.524,1.205,2.574,.188,.168,leather)
   box(0,.616,1.205,2.53,.041,.135,0xb06a39)
   for(const s of [-1,1]){
     const x=.828*s
     box(x,-.107,1.224,.128,1.27,.041,0x542e23,0,.074)
     box(x,.281,1.267,.18,.184,.04,brass)
     box(x,.286,1.291,.115,.105,.021,leather)
     box(x,.548,1.208,.149,.252,.212,0x4e2920)
   }
   // Ballast bags tied to the padded rim.
   batch(sack,0xffdda1,0,-.036,1.424,1,1,.81)
   cyl(0,.192,1.424,.088,.065,leather)
   beam(V(0,.195,1.435),V(0,.623,1.289),.047,.045,0xffce82)
   box(0,.648,1.211,.056,.045,.201,0xffce82)
   beam(V(1.091,-.791,1.091),V(1.188,.54,1.188),.191,.19,leather)
   // Four uprights support the burner frame. A pair of stays fans out
   // from each corner to the load tapes on the lower band.
   const foot=V(1.15,.56,1.15),head=V(.987,2.33,.987)
   beam(foot,head,.076,.076,iron)
   beam(foot,foot.clone().lerp(head,.4),.117,.117,0x9b4b2a)
   for(const t of [0,.4,1]){
     const a=foot.clone().lerp(head,t)
     cyl(a.x,a.y,a.z,.102,.139,brass)
   }
   box(0,2.33,.987,2,.082,.082,iron)
   for(const angle of [PI/8,3*PI/8]){
     const anchor=V(radius*sin(angle),y,radius*cos(angle))
     beam(head,anchor,.052,.052,0x593b29)
     beam(head,head.clone().lerp(anchor,.067),.072,.072,bronze)
     ball(anchor.x,anchor.y,anchor.z,.193,.244,.193,brass)
   }
 })
 // Gas bottle and hose tucked behind the pilot.
 cyl(-.736,.13,.741,.245,1.1,iron,.245,12)
 ball(-.736,.678,.741,.485,.213,.485,iron)
 cyl(-.736,.777,.741,.112,.16,brass)
 beam(V(-.736,.821,.741),V(-.983,2.345,.983),.067,.068,iron)
 beam(V(-.983,2.345,.983),V(-.173,2.366,.141),.056,.059,bronze)
 for(const s of [-1,1])box(.218*s,2.33,0,.077,.087,1.953,iron)
 cyl(0,2.463,0,.302,.416,bronze,.426,16)
 for(let i=0;i<4;i++)cyl(0,2.41+.101*i,0,.385+.024*i,.056,i===3?brass:iron,.385+.024*i,16)
 cyl(0,2.72,0,.376,.063,iron,.374,16)
 cyl(0,2.22,0,.183,.104,brass,.176,12)
 box(0,2.14,0,.394,.064,.097,0xbf2d1b)
 // Reinforced open mouth and the circular vent on the crown.
 const hem=new T.TorusGeometry(1.25,.06,6,48)
 batch(hem,brass,0,4.78,0,1,1,1,0,PI/2)
 cyl(0,21,0,1.08,.091,brass,1.06,40)
 cyl(0,21.078,0,.962,.085,0xab241d,.844,40)
 cyl(0,21.146,0,.287,.068,brass,.221,18)
}

// A pale core, blue base and translucent orange edges, visible from all
// around the basket. The flame tapers and ripples as the hot gas rises.
function burner(){
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{time:{value:0}},
   vertexShader:`
     varying float heat, height;
     uniform float time;
     void main(){
       float h = uv.y;
       float wave = sin(uv.x*31.416 + 9.*h - 11.*time);
       height = h + .08*h*wave;
       vec3 p = position;
       p.xz *= .72 + .18*sin(6.*h) + h*.12*wave;
       p.x += .053*h*sin(16.*h - 13.*time);
       vec4 eye = modelViewMatrix * vec4(p,1.);
       heat = dot(normalize(normalMatrix*normal),normalize(-eye.xyz));
       gl_Position = projectionMatrix * eye;
     }`,
   fragmentShader:`
     varying float heat, height;
     void main(){
       float core = smoothstep(.32,1.,heat-.48*height);
       vec3 fire = mix(vec3(1.,.19,.012),vec3(1.,1.,.64),core);
       fire = mix(vec3(.23,.62,1.),fire,smoothstep(.0,.17,height));
       gl_FragColor = vec4(fire,smoothstep(.06,.74,heat)*(1.-smoothstep(.52,1.,height)));
       #include <colorspace_fragment>
     }`
 })
 const jet=new T.Mesh(new T.CylinderGeometry(.27,.51,1,24,12,true).translate(0,.5,0),material)
 jet.position.y=2.745
 return jet
}

export function hotAirBalloon(){
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:25,specular:0x39302a})
 basket()
 const balloon=assemble(scene,'Royal Castle balloon',metal)
 const cloth=fabric()
 pedestrian(-.38,floorY,-.659,PI+.16,5,'rail')
 pedestrian(.46,floorY,.701,.292,1)
 const passengers=assemble(null,'Balloon passengers',metal)
 const near=new T.Mesh(envelope(40,8),cloth),detail=new T.LOD()
 near.add(passengers)
 detail.addLevel(near,0)
 detail.addLevel(new T.Mesh(envelope(20,4),cloth),108,.1)
 const flame=burner()
 balloon.add(detail,flame)
 anim.push(t=>{
   balloon.position.set(-117+13*sin(t*.075),39+4*cos(t*.18),28+10*cos(t*.047))
   balloon.rotation.y=t*.08
   const burn=smooth(-.25,.72,cos(t*1.12))*(1+.062*sin(t*22)+.035*cos(t*31))
   flame.material.uniforms.time.value=t
   flame.scale.y=.44+1.91*burn
   cloth.emissiveIntensity=.14+.11*burn+dusk.value*(.18+.73*burn)
 })
}
