import {boulder,plant} from './wilderness.js'
import {texture} from './surfaces.js'
import {T,mesh,anim,sin,cos,range,PI,bake,smooth,dusk} from './world.js'

// The downstream coordinate v is flight time. Gravity stretches the same
// ripples into longer, faster strands as they approach the pool.
const fx=-22
function sheet(layer){
 const back=layer==='back',spray=layer==='spray'
 const geom=new T.PlaneGeometry(1,1,168,96)
 const {position:p,uv}=geom.attributes
 for(let i=0;i<p.count;i++){
   const u=back?1-uv.getX(i):uv.getX(i),v=1.92*(1-uv.getY(i))-.88
   const a=u*2-1,t=Math.max(v,0),lip=smooth(-.46,.06,v)
   const spread=14.65+3.1*t*t-4.3*(1-lip)-5.5*smooth(-.44,-.87,v)
   const x=a*14.65
   // Distinct creases from the uneven ledge continue into the hanging water.
   const folds=.62*sin(.82*x)+.35*sin(x*1.67+1.65)+.15*cos(3*x)+.06*sin(6.9*x)
   const stream=(.62*sin(x*.39)+folds)*(1+.22*t)
   const edge=Math.sqrt(Math.max(0,1-a**12))
   const depth=(back?-1:1)*edge*(1.84+.4*cos(.52*x))
   const bend=Math.atan(t*4)
   const drift=(.5*sin(8*t+x*.45)+.31*cos(15*t-x*.76))*t
   const veil=spray?(.42+1.18*t+sin(x*1.18)*.41)*lip:0
   const upstream=smooth(-.39,-.78,v)
   const relief=back?1-.68*edge:1
   const y=40.18-42*t*t+.95*folds*lip*relief+.18*cos(x*.8+v*19)+9.35*upstream
   const z=-100.16+21.24*v+(stream*lip+.34*sin(x*.7+v*6))*relief
   p.setXYZ(i,fx+a*(spread+veil*.88)+drift,y+(depth+veil)*cos(bend),z+(depth+veil)*sin(bend))
   uv.setXY(i,u,v)
 }
 return geom
}
function cascade(uniforms){
 const vertexShader=`
 varying vec2 flow; varying vec3 wp;
 uniform sampler2D grit;uniform float time;
 void main(){
   vec3 p=position;
   flow=uv;
   float a=smoothstep(-.36,.23,uv.y);
   vec2 wave=texture2D(grit,vec2(.49*uv.x,.54*(uv.y-.317*time))).rg-.5;
   p.xy+=wave*.25*a;
   p.z+=a*(wave.r*.53+wave.g*.18);
   p.x+=a*smoothstep(.37,.5,abs(uv.x-.5))*wave.g*(.47+.85*uv.y);
   wp=p;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`
 const fragmentShader=`
 varying vec2 flow; varying vec3 wp;
 uniform float time,dusk;uniform sampler2D grit;
 void main(){
   float x=flow.x,v=flow.y,t=v-.315*time;
   float edge=smoothstep(.395,.51,abs(x-.5));
   float drop=smoothstep(.1,1.,v);
   float breakUp=smoothstep(.58,1.,v);
   float lip=1.-smoothstep(.0,.24,abs(v-.05));
   float river=smoothstep(-.65,-.46,v)*(1.-smoothstep(-.35,-.08,v));
   vec3 surge=texture2D(grit,vec2(.77*x+1.24,.39*t)).rgb;
   vec3 churn=texture2D(grit,vec2(x*.56+.24,t*.91+.72)+.016*surge.gr).rgb;
   x+=(.005+.022*drop)*(surge.r-.5)+(.002+.013*breakUp)*(churn.g-.5);
   float flute=texture2D(grit,vec2(x*.3+.38,.009*v+.78)).g;
   float lane=texture2D(grit,vec2(x*.85+.12,.028*t+.23)).r;
   vec3 current=texture2D(grit,vec2(x*.61,t*.096+.07)+.004*surge.rg).rgb;
   vec3 fine=texture2D(grit,vec2(.96*x+.24,.18*t-.65)+.006*current.rg).rgb;
   vec3 splash=texture2D(grit,vec2(1.27*x+.19,.81*t)+.013*churn.rg).rgb;
   float froth=flute*.21+lane*.42+current.g*.25+current.b*.21+fine.b*.13+fine.g*.12;
   float ropes=smoothstep(.571,.98,froth+.035*lip+.043*drop+.085*edge);
   float glints=smoothstep(.62,.91,.52*current.b+.29*fine.g+.19*fine.b);
   float bubbles=smoothstep(.4,.87,churn.r*.49+surge.g*.13+splash.g*.19+splash.b*.19);
   float fluff=smoothstep(.49,.875,bubbles*.48+ropes*.36+breakUp*.36);
   vec3 deep=vec3(.003,.115,.34),shallow=vec3(.016,.54,.915);
   float light=clamp(lane*.74+flute*.52+surge.r*.59-.5+.25*lip+.1*drop,0.,1.);
   vec3 c=mix(deep,shallow,light);
   c=mix(c,vec3(.006,.256,.32)*(.54+surge.g),river*.92);
   float foam=clamp(ropes*.91+glints*.43+fluff*.54+bubbles*(.03+.48*breakUp),0.,1.);
   foam*=1.-.63*river;
   foam+=.31*bubbles*(1.-smoothstep(.02,.14,abs(v+.43)));
   c=mix(c,vec3(.79,.954,1.),pow(min(1.,foam),1.65));
   c+=vec3(.1,.17,.2)*max(0.,splash.b-.52)*(.5+drop);
   float fray=smoothstep(.45,.5,abs(x-.5)+.023*(churn.g-.5)+.008*(fine.g-.5));
   float opacity=1.;
   #ifdef VEIL
     float strands=smoothstep(.41,.93,ropes*.68+.51*fine.g+.25*splash.b);
     opacity=(.08+.18*drop+.39*edge)*strands*smoothstep(-.085,.19,v)*(1.-fray);
     c=mix(vec3(.2,.68,1.),vec3(.95,1.,1.),.22+strands*.76);
   #endif
   #ifdef UNDER
     c=mix(c*vec3(.24,.61,.81),vec3(.015,.34,.57),.18);
     opacity=(.74+.22*foam)*(1.-fray);
   #endif
   c*=mix(vec3(1.),vec3(.29,.37,.66),dusk);
   float d=length(wp-cameraPosition);
   c=mix(c,mix(vec3(.53,.725,.903),vec3(.29,.24,.39),dusk),smoothstep(115.,489.,max(0.,d-1.24*cameraPosition.y)));
   gl_FragColor=vec4(c,opacity);
   #include <colorspace_fragment>
 }`
 for(const layer of ['body','back','spray']){
   const defines=layer==='back'?{UNDER:1}:layer==='spray'?{VEIL:1}:{}
   const mat=new T.ShaderMaterial({uniforms,defines,vertexShader,fragmentShader,transparent:layer!=='body',depthWrite:layer==='body'})
   const fall=mesh(sheet(layer),mat)
   fall.name='Curtain Falls '+layer
   fall.renderOrder=layer==='spray'?3:1
 }
}

// Individual airborne ribbons peel away from the two sides. Their paths
// leave the ledge together, then separate with different launch speeds.
function fringe(uniforms,seeds){
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,1,54))
 g.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
 g.instanceCount=seeds.length/4
 g.boundingSphere=new T.Sphere(new T.Vector3(fx,20,-89),37)
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`
   attribute vec4 seed;
   uniform float time;
   varying vec2 vUv;varying vec4 r;
   void main(){
     vUv=uv;r=seed;
     float side=seed.x>.5?1.:-1.;
     float v=(1.-uv.y)*1.04;
     float w=v-.315*time+seed.z*33.;
     float x=13.6+seed.w*1.06+v*(seed.y-.32)*4.6+v*v*2.9;
     float z=-100.+v*(16.3+9.75*seed.z);
     float bend=sin(9.*v+side*6.6)+.61*cos(14.*v-10.5*side);
     x+=.4*side*v*bend+.26*sin(14.*w)*v+.093*sin(46.*w+seed.y);
     z+=.68*cos(5.*v+seed.w*27.)+.23*sin(18.*w);
     float y=41.37-42.*v*v+.38*sin(28.*seed.w);
     vec3 p=vec3(-22.+x*side,y,z);
     vec4 view=viewMatrix*vec4(p,1.);
     view.x+=position.x*(.16+seed.y*.78)*(.56+v);
     gl_Position=projectionMatrix*view;
   }`,
 fragmentShader:`
   varying vec2 vUv;varying vec4 r;
   uniform float time,dusk;
   uniform sampler2D grit;
   void main(){
     float t=1.-vUv.y;
     vec3 a=texture2D(grit,r.xy+vec2(.033*vUv.x,.54*(t-.317*time))).rgb;
     float strength=smoothstep(.39,.84,.45*a.r+.24*a.g+.31*a.b);
     float fade=(1.-smoothstep(.02,.51,abs(vUv.x-.5)))*smoothstep(.01,.28,t);
     gl_FragColor=vec4(mix(vec3(.67,.923,1.),vec3(.204,.358,.68),dusk),fade*strength*.56);
     #include <colorspace_fragment>
   }`})
 mat.forceSinglePass=true
 const edge=mesh(g,mat)
 edge.name='Windblown streams'
 edge.renderOrder=3
}

// Render broad vapour plumes and the smaller water jets as two batches.
// World-space heights keep soft particles from spilling through the lake.
function impact(uniforms){
 const seeds=new Float32Array(155*4)
 for(let i=0;i<seeds.length;i++)seeds[i]=range(0,1)
 fringe(uniforms,seeds)
 for(const mist of [true,false]){
   const quad=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
   quad.instanceCount=mist?86:155*8
   quad.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4,false,mist?1:8))
   const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,defines:mist?{MIST:1}:{},
   vertexShader:`
   attribute vec4 seed;
   varying vec2 local;varying vec2 drift;varying float fade;varying float altitude;
   uniform float time;
   void main(){
     vec4 r=seed;
     float x=(r.x-.5)*33.;
     vec3 center=vec3(-22.+x,0.,-78.75+1.3*sin(.8*x)+4.*(r.z-.5));
     vec2 extent;
     #ifdef MIST
       float a=fract(r.y+time*(.103+.067*r.z));
       center.y=.36+a*(5.4+10.1*r.w);
       center.x+=a*(x*.41+3.1*sin(25.*r.w+a*2.));
       center.z+=a*(2.5+6.8*r.z);
       extent=vec2(1.,.81)*(5.+r.w*4.7+8.5*a);
       fade=smoothstep(0.,.21,a)*(1.-smoothstep(.28,1.,a))*.42;
       drift=r.zw+vec2(-time*.042,time*.069);
     #else
       float j=mod(float(gl_InstanceID),8.);
       float a=fract(seed.y+j*.382+time*(.63+.52*r.w));
       float arc=4.*a*(1.-a);
       float size=mix(.31,.021,pow(j/7.,.39))*(.33+r.z);
       center.y=.12+(1.09+3.2*r.w+.14*j)*arc;
       center.x+=a*4.6*sin(19.*r.w+2.4*j);
       center.z+=a*(4.2+5.8*r.z)+.53*cos(j*2.4);
       extent=vec2(.88,1.46)*size;
       fade=smoothstep(0.,.2,arc)*(.85-.25*r.w);
       drift=vec2(0.);
     #endif
     local=position.xy*2.;
     vec4 p=viewMatrix*vec4(center,1.);
     p.xy+=position.xy*extent;
     altitude=center.y+dot(vec2(viewMatrix[1].xy),position.xy*extent);
     gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`
   uniform float dusk;uniform sampler2D grit;
   varying vec2 local;varying vec2 drift;varying float fade;varying float altitude;
   void main(){
     float r=dot(local,local);
     if(r>1.||altitude<.04)discard;
     float alpha=fade;
     vec3 tint=vec3(.86,.98,1.);
     #ifdef MIST
       vec3 billow=texture2D(grit,local*.183+drift).rgb;
       vec3 cloud=texture2D(grit,local*.47+drift*1.34+.034*billow.rg).rgb;
       float density=.74*billow.r+.21*cloud.r+.05*cloud.g;
       float mask=1.-smoothstep(.02,1.,r);
       alpha*=mask*smoothstep(.18,.77,density+.23*mask-.26*r);
       alpha*=smoothstep(.04,.44,altitude);
       tint=mix(vec3(.295,.57,.74),vec3(.95,.99,1.),smoothstep(.072,.81,density+.27*local.y));
     #else
       alpha*=1.-smoothstep(.05,1.,r);
     #endif
     gl_FragColor=vec4(tint*mix(vec3(1.),vec3(.31,.395,.66),dusk),alpha);
     #include <colorspace_fragment>
   }`})
   const spray=mesh(quad,material)
   spray.name=mist?'Rising waterfall mist':'Splash jets'
   spray.geometry.boundingSphere=new T.Sphere(new T.Vector3(fx,6,-76),38)
   spray.renderOrder=mist?5:4
 }
}

export function water(){
 const time={value:0}
 anim.push((t)=>time.value=t)
 const mat=new T.ShaderMaterial({uniforms:{time,dusk,grit:{value:texture("grit")}},vertexShader:`
 varying vec3 wp;
 void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`
 varying vec3 wp;uniform float time,dusk;uniform sampler2D grit;
 void main(){
 vec2 x=wp.xz;
 vec3 view=normalize(cameraPosition-wp);
 float d=distance(wp,cameraPosition);
 vec2 drift=x*vec2(.027,.041)+time*vec2(.033,-.022);
 vec3 ripple=texture2D(grit,drift).rgb;
 vec3 wave=texture2D(grit,x*vec2(.039,.15)+time*vec2(.023,.067)+ripple.xy*.013).rgb;
 vec3 norm=normalize(vec3(ripple.y-.5+wave.x-.5,2.1,wave.y+ripple.x-1.));
 vec3 refl=reflect(-view,norm);
 float sun=pow(max(dot(refl,normalize(vec3(-.61,.74,.47))),0.),95.);
 float f=1.-smoothstep(25.,200.,d);
 vec3 col=mix(vec3(.009,.145,.17),vec3(.012,.088,.149),smoothstep(98.,235.,length(x*vec2(1.,1.25))));
 col*=.68+.7*wave.r+.48*(ripple.b-.5)*f;
 col=mix(col,vec3(.36,.63,.81),.4*smoothstep(.15,.57,refl.y)*(.19+wave.g)*(.67-.42*view.y));
 col+=vec3(.82,.75,.6)*(sun+.43*smoothstep(.81,.97,wave.b)*f);
 // The paddles disturb the stream below Pine Mill.
 if(abs(x.x+113.)<11.&&abs(x.y+42.62)<4.5){
   vec2 q=x-vec2(-113.,-42.62);
   float trail=length(q*vec2(.51,1.0));
   float wake=1.-smoothstep(1.05,3.47,trail+.317*(wave.r-.5));
   float flecks=texture2D(grit,q*vec2(.21,.45)+vec2(time*.156,0.)+.088*ripple.xy).r;
   col=mix(col,vec3(.057,.514,.615),wake*.46);
   col=mix(col,vec3(.79,.938,.926),wake*smoothstep(.43,.83,flecks+.18*wave.b+.1*sin(trail*9.-time*3.41)));
 }
 // Water boils up under the impact line, then fans out into the lake.
 if(abs(x.x+22.)<36.&&abs(x.y+79.)<31.){
   vec2 q=x-vec2(-22.,-79.);
   vec2 axis=vec2(max(0.,abs(q.x)-12.),q.y);
   float radius=length(axis);
   vec2 run=vec2(.044*q.x+.016*q.y,.048*radius-.108*time);
   vec3 lather=texture2D(grit,run*.35+.052*ripple.xy).rgb;
   vec3 bubbles=texture2D(grit,run+.037*lather.gr).rgb;
   float swell=radius+4.*(lather.r-.5)+2.*(ripple.r-.5)+.73*sin(q.x*1.21);
   float crest=.5+.5*sin(swell*1.56-time*3.2);
   float water=1.-smoothstep(3.,21.,swell);
   float foam=smoothstep(.55,1.04,bubbles.g*.19+bubbles.b*.24+lather.r*.56+crest*.17+.58*(1.-smoothstep(1.,14.,swell)));
   col=mix(col,vec3(.012,.46,.63)*(.5+wave.r),water*.88);
   col=mix(col,vec3(.77,.966,1.)*(.59+.57*wave.r),foam*(1.-smoothstep(5.,17.,swell)));
 }
 col*=mix(vec3(1.),vec3(.22,.28,.51),dusk);
 col=mix(col,mix(vec3(.53,.725,.903),vec3(.29,.24,.39),dusk),smoothstep(110.,450.,max(0.,d-1.24*cameraPosition.y)));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
 let ocean=mesh(new T.PlaneGeometry(3200,3200),mat)
 ocean.rotation.x=-PI/2;ocean.position.y=.04
 const uniforms={time,dusk,grit:{value:texture('grit')}}
 cascade(uniforms)
 for(const [x,y,z,size] of [[-29,39,-100,6],[-19,40,-100,5],[-32,36,-99,5],[-13,38,-100,6],[-14,34,-98,3.7]]){
   boulder(x,y,z,size,size*.73,size,false,x)
 }
 impact(uniforms)
 // A short rocky headrace rises into a narrow chute in the mountainside.
 for(const k of [-1,1]){
   for(const [dx,y,z,r] of [[15.9,39.6,-100.7,7.6],[14.1,41,-104,6.2],[13.6,42,-108,6.4],[11.1,43.2,-111,5.9],[9.5,46,-113,5.8],[8.3,50.2,-115.6,7.3],[6.7,56,-117.5,7.2]]){
     const bx=dx+.78*sin(z*.97+2*k)
     boulder(fx+k*bx,y-.42*k,z,r,r*1.34,r*1.26,false,.24*k)
     boulder(fx+k*(bx-r*.28),y+r*.19,z+1.4,r*.58,r*.73,r*.76,false,k*.92)
   }
 }
 for(const [x,y,z,w] of [[-6,41.8,-106,3.1],[3.3,41.58,-104,2.7],[6.3,42.17,-110,3.6],[-9,43.15,-111.6,4.2]]){
   boulder(fx+x,y,z,w,w*.76,w*1.19,false,z)
 }
 for(let i=-6;i<=6;i++){
   const x=fx+i*4
   boulder(x,16,-102,10.4,50+4*sin(i),9.1,false,.06*i)
 }
 for(let k of [-1,1])for(let j=0;j<44;j++){
   const x=fx+k*range(13.6,42),y=range(1.4,39),z=range(-100.3,-98.3)
   const r=range(4.3,11)
   boulder(x,y-3,z,r,range(7.6,14),range(4.3,7.4),false,.17*sin(x))
   if(j%2)plant(x,y+.1,z+1.05,range(3,8),j%3)
 }
 bake()
}
