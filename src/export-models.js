import {T,bake} from './world.js'
import {catalog} from './catalog.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

function inspect(root){
 let triangles=0,maps=0
 root.traverse(o=>{
   if(!o.isMesh)return
   triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
   if(o.material.map?.image?.width>0)maps++
 })
 const bounds=new T.Box3().setFromObject(root)
 return {triangles,maps,bounds}
}
window.exportShop=async name=>{
 const source=new T.Group(),asset=new T.Group()
 asset.name=name
 const item=catalog.find(entry=>entry.name===name)
 if(!item)throw new Error('Unknown property '+name)
 item.make()
 bake(source,false)
 const groups=new Map(),matrix=new T.Matrix4(),color=new T.Color()
 for(const mesh of source.children){
   const mat=mesh.material
   // Additive light-spill planes are a renderer effect and have no opaque surface.
   if(mat.transparent)continue
   if(!groups.has(mat))groups.set(mat,[])
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,matrix)
     mesh.getColorAt(i,color)
     const geometry=mesh.geometry.clone().applyMatrix4(matrix)
     const count=geometry.attributes.position.count
     if(!geometry.index)geometry.setIndex(Array.from({length:count},(_,k)=>k))
     const rgb=new T.BufferAttribute(new Float32Array(count*3),3)
     for(let k=0;k<count;k++)rgb.setXYZ(k,color.r,color.g,color.b)
     geometry.setAttribute('color',rgb)
     groups.get(mat).push(geometry)
   }
 }
 // Bake instance transforms and colors so editors need no instancing support.
 for(const [mat,pieces] of groups){
   const surface=mat.isMeshBasicMaterial?mat.clone():
     new T.MeshStandardMaterial({map:mat.map,roughness:.79,metalness:0})
   surface.vertexColors=true
   surface.name=mat.name||'Painted trim'
   const geom=mergeGeometries(pieces,false)
   const mesh=new T.Mesh(geom,surface)
   mesh.name=surface.name
   asset.add(mesh)
 }
 const glb=await new GLTFExporter().parseAsync(asset,{binary:true})
 const before=inspect(asset)
 const copy=await new GLTFLoader().parseAsync(glb,'')
 const {triangles,maps,bounds}=inspect(copy.scene)
 if(!triangles||before.triangles!==triangles||maps<4||before.maps!==maps||
    bounds.min.distanceTo(before.bounds.min)>.001||bounds.max.distanceTo(before.bounds.max)>.001)
   throw new Error('Round-trip verification failed for '+name)
 const buffer=new Uint8Array(glb)
 let raw=''
 for(let i=0;i<buffer.length;i+=16384)raw+=String.fromCharCode(...buffer.subarray(i,i+16384))
 const bytes=btoa(raw)
 for(const o of copy.scene.children) o.traverse(mesh=>{
   if(mesh.isMesh)mesh.material.map?.image?.close?.()
 })
 return {triangles,maps,bytes}
}
