import * as T from 'three'
export {T}
export const scene=new T.Scene(), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const {sin,cos,PI,sqrt,abs,hypot,max,min,floor,atan2,pow}=Math, TAU=2*PI
export const clamp=(v,a=0,b=1)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let seed=71231
export function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
export const range=(a,b)=>mix(a,b,rnd()), pick=arr=>arr[floor(rnd()*arr.length)]
export const anim=[]
export const cream=0xffedbe, ink=0x253c52, wood=0x95552d, gold=0xffb52a, red=0xd84429, teal=0x19747a
const cube=new T.BoxGeometry(), sphere=new T.DodecahedronGeometry(.5,0),orb=new T.SphereGeometry(.5,10,7)
const geoCache={}, groups=new Map(), color=new T.Color(), mat=new T.MeshLambertMaterial()
const finishes=new WeakMap()
// Each distinct geometry is already a batch key. Share its finish across instances.
export function finish(geometry,material){
 finishes.set(geometry,material)
 return geometry
}
export const dusk={value:0}
const tmp=new T.Object3D(), basis=new T.Matrix4()
let frame=null
export function local(x,y,z,ry,fn,scale=1){
 const parent=frame
 frame=new T.Matrix4().makeRotationY(ry).setPosition(x,y,z)
 if(scale!==1)frame.scale(V(scale,scale,scale))
 if(parent)frame.premultiply(parent)
 try{fn()}finally{frame=parent}
}
export function batch(g,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
 tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
 if(frame)tmp.matrix.premultiply(frame)
 add(g,c,tmp.matrix)
}
function add(g,c,matrix){
 let group=groups.get(g)
 if(!group){group={a:[],b:[]};groups.set(g,group)}
 group.a.push(...matrix.elements)
 color.set(c);group.b.push(color.r,color.g,color.b)
}
export function bake(root=scene,shadow=true){
 for(const [geometry,{a,b}] of groups){
  const chunks=new Map()
  for(let k=0;k<a.length/16;k++){
   const key=(a.length/16>1050&&root===scene)?Math.floor(a[16*k+12]/99)+20*Math.floor(a[16*k+14]/99):0
   let chunk=chunks.get(key)
   if(!chunk){chunk={transforms:[],colors:[]};chunks.set(key,chunk)}
   chunk.transforms.push(...a.slice(k*16,k*16+16))
   chunk.colors.push(...b.slice(k*3,k*3+3))
  }
  for(const {transforms,colors} of chunks.values()){
  const material=finishes.get(geometry)??mat
  const m=new T.InstancedMesh(geometry,material,transforms.length/16)
  m.instanceMatrix.array.set(transforms);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
  m.castShadow=shadow&&!material.transparent;m.receiveShadow=!material.isMeshBasicMaterial;root.add(m)
  }
 }
 groups.clear()
}
// Weld each rigid part into one draw, retaining separate glass, paint decals
// and lit materials. Shared parts can be cloned without copying geometry.
export function assemble(parent,name,material){
 const part=new T.Group()
 part.name=name
 bake(part,false)
 const verts=[],normals=[],colors=[],indices=[]
 const m=new T.Matrix4(),normal=new T.Matrix3(),v=V()
 for(const item of [...part.children]){
   if(!item.material.isMeshLambertMaterial||item.material.map||item.material.name)continue
   const {position,normal:n}=item.geometry.attributes
   for(let j=0;j<item.count;j++){
     item.getMatrixAt(j,m);normal.getNormalMatrix(m)
     const offset=verts.length/3
     const col=item.instanceColor
     for(let i=0;i<position.count;i++){
       v.fromBufferAttribute(position,i).applyMatrix4(m);verts.push(v.x,v.y,v.z)
       v.fromBufferAttribute(n,i).applyNormalMatrix(normal);normals.push(v.x,v.y,v.z)
       colors.push(col.getX(j),col.getY(j),col.getZ(j))
     }
     const index=item.geometry.index
     for(let i=0;i<(index?.count??position.count);i++)indices.push(offset+(index?index.getX(i):i))
   }
   part.remove(item);item.dispose()
 }
 if(verts.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setIndex(indices)
   const m=new T.Mesh(g,material)
   m.receiveShadow=true;part.add(m)
 }
 if(parent)parent.add(part)
 return part
}

export const box=(x,y,z,w,h,d,c,ry,rx,rz)=>batch(cube,c,x,y,z,w,h,d,ry,rx,rz)
export const lump=(x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>batch(sphere,c,x,y,z,w,h,d,ry,rx,rz)
export const ball=(x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>batch(orb,c,x,y,z,w,h,d,ry,rx,rz)
export function cyl(x,y,z,r,h,c,top=r,n=10,rx=0,rz=0,ry=0){
 const key=n+'_'+Math.round(top/r*1000)
 const g=geoCache[key]??=new T.CylinderGeometry(top/r,1,1,n)
 batch(g,c,x,y,z,r,h,r,ry,rx,rz)
}
export function beam(a,b,w,d,c,geometry=cube){
 const mid=a.clone().lerp(b,.5), dir=b.clone().sub(a)
 const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize())
 basis.compose(mid,q,V(w,dir.length(),d))
 if(frame)basis.premultiply(frame)
 add(geometry,c,basis)
}
export function arch(x,y,z,r,width,d,c,n=12){
 for(let i=0;i<n;i++){
  let t=PI*(i+.5)/n
  box(x+r*cos(t),y+r*sin(t),z,width,2*(r+width/2)*Math.tan(PI/(2*n)),d,c,0,0,t)
 }
}
export function panel(x,y,z,w,h,c,trim=cream){
 box(x,y,z,w+.22,h+.22,.15,trim)
 box(x,y,z+.07,w,h,.12,c)
 box(x,y,z+.15,.08,h,.06,trim);box(x,y+h*.11,z+.15,w,.085,.06,trim)
 box(x,y-h/2-.08,z+.06,w+.34,.12,.29,trim)
}
export function gable(x,y,z,w,d,h,c){
 for(let s of [-1,1])box(x+s*w*.25,y+h*.5,z,hypot(w/2,h)+.2,.28,d,c,0,0,-s*atan2(h,w/2))
}
export function hip(x,y,z,w,d,h,c){
 const g=geoCache.hip??=new T.CylinderGeometry(.15,.707,1,4,1,false,PI/4)
 batch(g,c,x,y+h*.5,z,w,h,d)
}
export function mesh(geo,material,shadow=false){
 const obj=new T.Mesh(geo,material);scene.add(obj);obj.receiveShadow=true;obj.castShadow=shadow;return obj
}
export function surface(vertices,index,colors,options={},shadow=false){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(index)
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return mesh(g,new T.MeshLambertMaterial({vertexColors:!!colors,side:T.DoubleSide,...options}),shadow)
}
export function grid(nx,nz,fn,options={},shadow=false){
 const verts=[],colors=[],idx=[]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const [x,y,z,c]=fn(i/nx,j/nz,i,j)
   verts.push(x,y,z); color.set(c);colors.push(color.r,color.g,color.b)
   let k=j*(nx+1)+i
   if(i&&j)idx.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
 }
 return surface(verts,idx,colors,options,shadow)
}
export function sign(text,x,y,z,width,height,bg,fg,size=89){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192
 const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,192)
 ctx.strokeStyle=fg;ctx.lineWidth=6;ctx.strokeRect(10,10,1004,172)
 ctx.fillStyle=fg;ctx.font='bold '+size+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,99,965)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const p=mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}))
 p.position.set(x,y,z)
}
