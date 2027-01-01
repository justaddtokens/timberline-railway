import {T,scene} from './world.js'
import {texture} from './surfaces.js'

// Keep a full-resolution seam around every tile and at cuts, banks and ridges.
// On smooth slopes two triangles can cover a 2x2 patch instead of eight.
export function distantGround(g,width,height){
 const pos=g.attributes.position,stride=width+1,indices=[]
 const bend=(a,b)=>Math.abs(pos.getY(a)+pos.getY(b)-2*pos.getY((a+b)/2))>.38
 for(let z=0;z<height;z+=2)for(let x=0;x<width;x+=2){
   const a=z*stride+x,b=a+2,c=b+2*stride,d=a+2*stride,mid=(a+c)/2
   const left=!x||bend(a,d),bottom=z+2===height||bend(d,c)
   const right=x+2===width||bend(c,b),top=!z||bend(b,a)
   if(!left&&!bottom&&!right&&!top&&!bend(a,c)){
     indices.push(a,d,c,a,c,b)
     continue
   }
   edge(a,d,left);edge(d,c,bottom);edge(c,b,right);edge(b,a,top)
   function edge(i,j,split){
     if(split)indices.push(i,(i+j)/2,mid,(i+j)/2,j,mid)
     else indices.push(i,j,mid)
   }
 }
 const coarse=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(g.attributes))coarse.setAttribute(key,attr)
 coarse.setIndex(indices)
 return coarse
}

function simpler(g){
 const p=g.parameters
 if(g.type==='SphereGeometry'&&p.widthSegments>=8)return new T.SphereGeometry(p.radius,6,4)
 if(g.type==='DodecahedronGeometry')return new T.IcosahedronGeometry(p.radius,0)
 if(g.type==='CylinderGeometry'&&p.radialSegments>8){
   return new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,8,1,p.openEnded,p.thetaStart,p.thetaLength)
 }
 return g
}

// Store the smallest pieces at the tail of each static batch. Reducing count
// then drops distant trim without extra draws or per-frame buffer uploads.
function orderBySize(m){
 const matrix=m.instanceMatrix.array,color=m.instanceColor.array
 const sizes=new Float32Array(m.count),order=[]
 for(let i=0;i<m.count;i++){
   const j=i*16
   sizes[i]=Math.max(Math.hypot(matrix[j],matrix[j+1],matrix[j+2]),
     Math.hypot(matrix[j+4],matrix[j+5],matrix[j+6]),Math.hypot(matrix[j+8],matrix[j+9],matrix[j+10]))
   order.push(i)
 }
 order.sort((a,b)=>sizes[b]-sizes[a])
 const transforms=matrix.slice(),colors=color.slice()
 for(let i=0;i<order.length;i++){
   const j=order[i]
   matrix.set(transforms.subarray(16*j,16*j+16),16*i)
   color.set(colors.subarray(3*j,3*j+3),3*i)
 }
 return order.map(i=>sizes[i])
}

export function landscapeDetail(){
 const parts=[],near=[],cache=new Map()
 for(const m of scene.children){
   const g=m.geometry
   if(m.userData.distantGround){
     g.computeBoundingSphere()
     parts.push({m,full:g,low:m.userData.distantGround,bounds:g.boundingSphere,limit:220})
     continue
   }
   if(!m.isInstancedMesh||!m.instanceColor)continue
   const mat=m.material
   if(mat.map===texture('plants')||mat.map===texture('crops')||
      (g.type==='IcosahedronGeometry'&&g.parameters.detail===0)||['wild meadow','wheat'].includes(mat.name)){
     m.computeBoundingSphere();near.push(m)
     continue
   }
   if(!['BoxGeometry','CylinderGeometry','SphereGeometry','DodecahedronGeometry'].includes(g.type)||mat.transparent)continue
   m.computeBoundingSphere()
   // Textured towers have hand-scaled UVs. Keep those and their silhouettes.
   if(!cache.has(g))cache.set(g,mat.map?g:simpler(g))
   const sizes=orderBySize(m)
   const limit=Math.max(76,(g.type==='CylinderGeometry'?38:20)*sizes[0])
   parts.push({m,full:g,low:cache.get(g),sizes,bounds:m.boundingSphere,limit})
 }
 return (camera,scale)=>{
   const p=camera.position
   const lens=scale*.52/Math.tan(camera.fov*Math.PI/360)
   for(const m of near)m.visible=p.distanceTo(m.boundingSphere.center)<m.boundingSphere.radius+135*lens
   for(const part of parts){
     const {m,full,low,sizes,bounds,limit}=part
     const distance=(p.distanceTo(bounds.center)-bounds.radius)/lens
     // A small overlap prevents flickering when orbiting at a threshold.
     if(distance>limit)m.geometry=low
     else if(distance<limit*.88)m.geometry=full
     if(!sizes)continue
     const cutoff=Math.min(.48,Math.max(0,distance-48)*.00135)
     let lo=0,hi=sizes.length
     while(lo<hi){
       const mid=(lo+hi)>>1
       if(sizes[mid]<cutoff)hi=mid
       else lo=mid+1
     }
     m.count=lo
     m.visible=lo>0
   }
 }
}
