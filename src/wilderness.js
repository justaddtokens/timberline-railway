import {T,V,TAU,PI,abs,sin,cos,hypot,grid,batch,finish,bake,smooth,clamp,mix,min,max} from './world.js'
import {near,height,roadDist,bank,city,millRun} from './land.js'
import {stopList} from './routes.js'
import {dress,noise,stonework,texture} from './surfaces.js'

let seed=4691
const random=()=> (seed=seed*16807%2147483647)/2147483647
const between=(a,b)=>mix(a,b,random())
const plants={},stones={}
const tone=new T.Color()
// In the orbit camera, ignore foreground trees between the lens and engine.
// The normal views and the shadow pass retain all of the forest.
export const treeCutoff={value:0}

// Two intersecting crowns with upward-biased normals, fixed in world space.
// Cropped UVs keep the transparent gutters outside the adjacent foliage.
export function plant(x,y,z,h,id,w=1,blossom=false){
 const tree=id<6,tile=id%6,key=blossom?'blossom':id
 if(!plants[key]){
   const geom=new T.PlaneGeometry(),uv=geom.attributes.uv
   for(let j=0;j<4;j++){
     const u=uv.getX(j),v=uv.getY(j)
     uv.setXY(j,(tile%3+.011+u*.978)/3,((tile<3?1:0)+.009+v*.982)/2)
     geom.attributes.normal.setXYZ(j,(u-.5)*.67,.91,.19)
   }
   const mat=new T.MeshLambertMaterial({map:texture(tree?'trees':'plants')??null,side:T.DoubleSide,alphaTest:tree?.345:.29})
   mat.customProgramCacheKey=()=>blossom?'blossom':'vegetation'
   mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('normal *= faceDirection;', '')
      // Tint the autumn crown, keeping the trunk and dark branches visible.
      if(blossom)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec3 leaf=diffuseColor.rgb;
        float bloom=smoothstep(.0,.025,leaf.r-leaf.b)*smoothstep(.084,.19,vMapUv.y);
        vec3 petals=mix(vec3(.23,.024,.062),vec3(1.,.67,.76),clamp(leaf.r*2.15,0.,1.));
        diffuseColor.rgb=mix(leaf,petals,bloom);`)
      shader.uniforms.treeCutoff=treeCutoff
      shader.vertexShader='uniform float treeCutoff;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         if(treeCutoff>0. && -(modelViewMatrix * instanceMatrix[3]).z < treeCutoff) gl_Position=vec4(2.,2.,2.,1.);`)
   }
   plants[key]=finish(geom,mat)
 }
 const pine=id<3
 const tint=between(.73,1.19),rotation=random()*PI
 tone.setRGB(pine?.83:1,1,pine?1.12:.96).multiplyScalar(tint)
 const width=h*w*(pine?between(.56,.83):1)
 // A tree needs a ledge under its roots, not just one point on a crag.
 if(tree&&z<-85&&y>30){
   const dx=height(x+.7,z)-height(x-.7,z),dz=height(x,z+.7)-height(x,z-.7)
   if(hypot(dx,dz)>2.65)return
 }
 // Leave the headwater channel above Curtain Falls free of tree trunks.
 if(z< -94&&z> -119&&abs(x+22)<16.2&&y<61)return
 const base=y-h*(tree?.056:.127)
 for(let j=0;j<2;j++)batch(plants[key],tone,x,base+h*.5,z,width*(1-.12*j),h,1,rotation+PI*.5*j)
}
export function boulder(x,y,z,w,h,l,red=false,angle=0){
 const surface=red?'rust':'stone',small=w<2.2
 const kind=surface+(small?'Small':'')
 if(!stones[kind]){
   const g=new T.IcosahedronGeometry(.5,small?0:1),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.28*noise(5+x*8+z*2,3+y*7)
     p.setXYZ(i,x*k+.12*y,Math.min(.37,y*k),z*k)
   }
   g.computeVertexNormals()
   stones[kind]=finish(g,stonework(surface))
 }
 tone.setScalar(between(.7,1.2))
 batch(stones[kind],tone,x,y,z,w,h,l,angle,between(-.16,.16),between(-.23,.23))
}

const stops=stopList.map(s=>s.edge.pos(s.s))
function skip(x,z,y){
 return (x>205&&x<239&&z>-57&&z<-39)||y<.26||y>76||roadDist(x,z)<5||city(x,z)<1.055||
  (x>-136&&x<-94&&z>-105&&z<-78)||(x< -189&&x> -236&&z>75&&z<114)||
  (abs(x)>12&&abs(x)<52&&z>60&&z<84)||hypot(x+86,z-103)<36||
  (abs(x)<6&&z>64&&z<150)||(abs(x)<39&&z>136)||
  (x>158&&x<202&&z>77&&z<111)||hypot(x+132,z-52)<30||
  hypot(x+109,z+52)<18||hypot(x-4,z-125)<32||(hypot(x-118,z-84)<12||(abs(x-118)<7.42&&z>89&&z<109))||
  stops.some(p=>abs(p.x-x)<10&&abs(p.z-z)<9)
}
export function woods(){
 for(let i=0;i<30900;i++){
   const forest=i>=16600
   let x=forest?between(-274,-89):between(-288,282)
   let z=forest?between(-134,16):between(-202,206)
   const y=height(x,z)
   if(skip(x,z,y)||near(x,z)<4.1||y<1.7||y>70)continue
   if(x>87&&z<34)continue
   const thicket=noise(x*.062,z*.066)*.63+noise(x*.149,z*.15)*.37
   if(random()>smooth(.19,.72,thicket)*(z>8?.37:.96))continue
   if(abs(height(x+1,z)-y)+abs(height(x,z+1)-y)>(y>26?3.82:1.87))continue
   const glen=x<-97&&z<8&&z>-122
   const evergreen=z<-23||y>16
   let id=evergreen?Math.floor(random()*2.42):3
   if(glen&&z> -98&&random()<.24)id=random()>.45?4:5
   let h=between(4.8,10.5)*(glen?(id<3?between(1.23,2.47):1.12):1)
   if(y>39)h*=smooth(76,37,y)
   if(near(x,z)<min(6.5,h*(id<3?.25:.48)+2.8))continue
   if(glen && (hypot(x+188,z+61)<17||bank(x,z)<7||hypot(x+112,z+27)<15))continue
   if(y>22&&x>78&&z<-54)continue
   if(x< -178&&x> -240&&z>68&&z<137)continue
   plant(x,y,z,h,id)
 }
 // Small fir groves follow the contours of the middle slopes.
 for(let i=0;i<5600;i++){
   const x=between(-145,80),z=between(-148,-79),y=height(x,z)
   if(skip(x,z,y)||y<24||y>73||near(x,z)<4.7||abs(x+22)<13&&z>-113)continue
   const cluster=noise(x*.039,z*.082)
   if(cluster<.37||random()<.36||height(x,z+1)<y-3.6)continue
   plant(x,y-.36,z,between(4,11)*(1-.39*smooth(50,72,y)),Math.floor(random()*2.3))
 }
 for(let i=0;i<46;i++){
   const x=between(-159,-134),z=between(-38,-14),y=height(x,z)
   if(near(x,z)>5.8&&y>1)plant(x,y,z,between(5,12),random()<.74?4:5)
 }
 // Break up both banks where the logging line crosses the mill run.
 for(let i=0;i<620;i++){
   const x=between(-188,-151),z=millRun(x)+(i%2?1:-1)*between(6.05,13.94)
   if(near(x,z)<4.5||hypot(x+183,z+56)<4)continue
   const y=height(x,z)
   if(i%4===0){
     const size=between(1.32,4.08)
     boulder(x,y-.49,z,size*1.24,size*1.24,size,false,x)
   }else plant(x,y-.05,z,between(.68,2.31),i%5?9:11,1.49)
 }
 for(let i=0;i<114;i++){
   const x=between(-205,-139),z=millRun(x)+between(-6.2,6.2)
   const y=height(x,z),r=between(1.45,4.27)
   if(near(x,z)>4.5&&y<2.8)boulder(x,max(-.74,y-.5),z,r,r*.82,r*.7,false,z)
 }
 bake()
 for(let i=0;i<330;i++){
   const z=between(-72,19),x=134+10*sin(z*.078)+(i%2?1:-1)*between(4,10.8)
   const y=height(x,z),r=between(.55,3.72)
   if(near(x,z)>4.84)boulder(x,max(-.44,y-.4),z,r*1.22,r,r,true,z)
 }
 for(let i=0;i<29500;i++){
   let x=between(-272,273),z=between(-146,75),y=height(x,z)
   if(skip(x,z,y)||near(x,z)<2.7||x< -183&&x> -224&&z>69)continue
   const desert=x>87&&z<32,forest=x<-82&&z<12
   const slope=abs(height(x+.81,z)-y)+abs(height(x,z+.81)-y)
   const patch=noise(x*.24,z*.17)
   if(slope>1.23&&random()<.86)continue
   if(random()<.19||slope>1.23){
     const size=between(.27,slope>1.23?3.65:2.45)
     if(near(x,z)>size*.66+2.55)boulder(x,y-.06,z,size,size*between(.56,1.26),size*.8,desert&&y<23,x)
   }else if(desert){
     if(patch<.32)continue
     const id=random()<.066?6:random()<.26?7:8
     const h=id===6?between(2.06,5.7):between(.46,1.28)
     plant(x,y,z,h,id,id===6?.68:1.34)
   }else if(patch>.42){
     plant(x,y,z,between(.42,1.36),forest&&random()<.47?9:random()<.2?11:10,1.38)
   }
 }
 // Sandstone talus lies on the exposed side of the mine approach.
 for(let i=0;i<105;i++){
   const x=between(202,244),z=between(-34.26,-21.31)
   const y=height(x,z),d=near(x,z)
   if(d<3.42||y<.67||noise(x*.183,z*.244)<.37)continue
   const size=between(.55,2.818)
   if(i%3===0)boulder(x,y-.147,z,size,size*.91,size*.848,true,x)
   else if(i%8===1&&d>4.26)plant(x,y,z,between(2.528,4.339),6,.688)
   else plant(x,y,z,between(.623,1.332),i%2?7:8,1.49)
 }
 // Break up the grassy basin under the mountain trestles and add
 // clusters of low growth where rock meets the alpine walkway.
 for(let i=0;i<214;i++){
   const x=between(-122,-85),z=between(-85.9,-67.31)
   const y=height(x,z),d=near(x,z)
   const patch=noise(x*.131,z*.166)
   if(y<1||d<2.69||patch<.374||z<-82&&x<-104)continue
   const r=between(.48,2.292)
   if(i%4===0&&d>3.18)boulder(x,y-.09,z,r*1.28,r*1.145,r*.92,false,x)
   else plant(x,y,z,between(.558,1.419),i%3===1?11:9,1.56)
 }
 for(let i=0;i<31;i++){
   const x=between(-113,-103),z=between(-80.84,-74.15)
   if(near(x,z)>4.23&&noise(x*.25,z*.2)>.528)plant(x,height(x,z),z,between(2.1,4.71),i%3)
 }
 bake()
}

// The walls and arch share world-space bedding so that the layers wrap
// around eroded ledges instead of restarting at each change of radius.
function butte(x,z,h,r){
 const base=max(0,height(x,z))-12
 const phase=between(0,TAU),levels=Math.floor(h*1.54)
 dress(grid(40,levels,(u,v,i,j)=>{
   const a=u*TAU,dx=cos(a),dz=sin(a),y=base+(h+12)*v
   const bedding=sin(.92*y+phase)+.45*cos(y*3.21)+.24*sin(y*6.4)
   const seam=noise(6*dx+x,5*dz+z+v)
   const ledge=.11*sin(a*3+phase)+.15*(seam-.5)+.075*sin(a*7+v*2.1)
   const width=(1.2-.51*v+ledge+.039*bedding+.22*(1-smooth(0,.42,v)))*(1-.18*smooth(.91,1,v))
   const rad=j===levels?0:r*width
   const value=.87+.12*seam+.094*bedding+.2*smooth(.9,1,v)
   return [x+dx*rad,y+sin(2*a+phase)*.43*v+(j===levels?-.02:0),z+dz*rad*.89,tone.setScalar(value)]
 },{},true),'mesa')
}
export function canyon(){
 for(const args of [[103,-28,31,10],[116,-40,21,7],[155,-36,35,8.9],[179,-5,39,10],[137,30,19,9],[163,14,16,5],[123,-78,31,11],[95,-50,19,7],[91,-13,20,5],[179,-82,29,8],[196,-11,24,8],[208,-74,28,13],[232,-64,21,9],[223,-82,34,12],[202,-92,23,10],[270,-46,19,10],[223,3,33,15],[199,17,16,9],[265,-19,35,12]])butte(...args)
 // A swept asymmetric arch. Its long axis follows the normal of the bend.
 const angle=-.292,ax=cos(angle),az=sin(angle)
 dress(grid(44,104,(u,v)=>{
   const a=u*TAU,t=clamp((v-.3)/.4)*PI
   const foot=abs(v-.5),span=-12.3*cos(t),rise=19+12.6*sin(t)-max(0,foot-.2)*116
   const r=4.1+2.05*smooth(.18,.48,foot)+.65*cos(3*a+v*8)+.38*sin(7*a+v*6)+
     .52*sin(rise*1.33)+1.21*(noise(9*v,3*cos(a)+1.3)-.5)+.25*sin(132*v)
   const depth=sin(a)*r*1.22+1.2*cos(9*v)
   const across=span-cos(t)*cos(a)*r
   const y=rise+sin(t)*cos(a)*r+.68*cos(a*4+v*7)
   return [140+ax*depth-az*across,y,-9+az*depth+ax*across,tone.setScalar(.91+.08*sin(y*1.54)+.14*cos(a))]
 },{},true),'mesa')
}
