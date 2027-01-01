import {sites} from './src/depot-sites.js'
import {T,V,scene} from './src/world.js'
import {allTracks as lines} from './src/routes.js'
import {terrain,rails,height,near} from './src/land.js'
import {town} from './src/town.js'
import {regions,cable} from './src/regions.js'
import {water} from './src/water.js'
import {centralSignal} from './src/traffic.js'
import assert from 'node:assert/strict'
terrain(); rails();water();town();regions();centralSignal()
// Check the full width of the passenger decks, including the curved
// mountain approach. A clear rail centerline alone won't catch buried steps.
let deckClearance=Infinity,maxCut=0
assert.equal(sites.length,8)
for(const site of sites){
 for(let i=-28;i<=28;i++)for(let j=-9;j<=9;j++){
   const gap=site.y-height(...site.point(i/4,j/4))
   assert(gap>.45,'Ground breaking through '+site.stop.name+' deck at '+i/4+', '+j/4)
   deckClearance=Math.min(deckClearance,gap)
 }
}
for(let x=-196;x<=147;x++)for(let z=-196;z< -60;z++){
 if(near(x,z)>9)continue
 const y=height(x,z)
 maxCut=Math.max(maxCut,y-Math.min(height(x-1,z),height(x+1,z),height(x,z-1),height(x,z+1)))
}
assert(maxCut<12,'Abrupt cliff at edge of railway excavation')
console.log('Minimum station deck clearance',deckClearance.toFixed(2),'Maximum single-cell change along alpine cuts',maxCut.toFixed(2))
// Sample the complete moving cabin footprint, including the roof overhang.
let airGap=Infinity
for(let j=0;j<=240;j++){
 const p=cable.lower.clone().lerp(cable.upper,.5+cable.travel*(j/120-1))
 for(const side of [-1,1])for(let x=-2.25;x<=2.25;x+=.45)for(let z=-1.9;z<=1.91;z+=.38){
    airGap=Math.min(airGap,p.y-3.4-height(p.x+x,p.z+side*cable.offset+z))
 }
}
assert(cable.offset>1.9&&airGap>2,'Cable car clearance')
console.log('Minimum cabin height above terrain',airGap.toFixed(2))
const positions=new Map()
const key=(x,z)=>Math.floor(x/4)+Math.floor(z/4)*1000
let errors=0
for(let [route,l] of lines.entries()){
 for(let s=0;s<l.len;s+=.48){
  const p=l.pos(s),d=l.pos(s+.12).sub(p).normalize()
  for(let offset of [-1.35,-.68,0,.68,1.35]){
   let x=p.x+offset*d.z,z=p.z-offset*d.x
   if(height(x,z)>p.y+.1)errors++
   for(let h of [.5,1.3,2.35,3.4,4.15,4.66]){
    if(h>4.2&&Math.abs(offset)>.7||h>3.4&&route===2&&Math.abs(offset)>1.1)continue
    let k=key(x,z)
    if(!positions.has(k))positions.set(k,[])
    positions.get(k).push({point:V(x,p.y+h,z),route,s})
   }
  }
 }
}
console.log('Terrain intrusions',errors)
let n=0
function check(m,g,c){
 const type=g.type
 let [x,y,z]=new T.Vector3().setFromMatrixPosition(m).toArray()
 let scale=new T.Vector3().setFromMatrixScale(m)
 let b=new T.Box3().copy(g.boundingBox).applyMatrix4(m)
 if(b.min.y>102||b.max.y<4)return
 let inv=m.clone().invert(),q=V()
 for(let i=Math.floor(b.min.x/4);i<=Math.floor(b.max.x/4);i++)for(let j=Math.floor(b.min.z/4);j<=Math.floor(b.max.z/4);j++){
   let list=positions.get(i+1000*j)
   if(!list)continue
   for(let {point,route,s} of list){
    if(!b.containsPoint(point))continue
    q.copy(point).applyMatrix4(inv)
    if(!g.boundingBox.containsPoint(q))continue
    if(type==='CylinderGeometry'&&Math.hypot(q.x,q.z)>1+(g.parameters.radiusTop-1)*(q.y+.5))continue
    if((type==='DodecahedronGeometry'||type==='SphereGeometry')&&q.length()>.5)continue
    if(n++<40)console.log('Line',route,Math.round(s),'obstruction',type,c,[x,y,z,...scale.toArray()].map(a=>+a.toFixed(1)),'point',point.toArray().map(a=>+a.toFixed(1)))
    return
   }
 }
}
scene.updateMatrixWorld(true)
for(let o of scene.children)if(o.isInstancedMesh&&o.instanceColor){
 o.geometry.computeBoundingBox()
 for(let i=0;i<o.count;i++){
  let m=new T.Matrix4(),c=new T.Color()
  o.getMatrixAt(i,m);o.getColorAt(i,c);check(m,o.geometry,c.getHexString())
 }
}
// Custom terrain features are triangle meshes, not instanced props. Sweep a
// small volume at each sample so an arch or a tunnel roof cannot clip a cab.
let cliffs=0
const tri=new T.Triangle(),extent=new T.Box3(),gauge=new T.Box3()
for(const obj of scene.children){
 const falls=obj.name.startsWith('Curtain Falls ')
 const vault=obj.name.startsWith('Summit Cave ')
 if(!falls&&!vault&&!['mesa','peak'].includes(obj.material?.name))continue
 if(vault){
   const v=obj.geometry.attributes.position
   for(let i=0;i<v.count;i+=39)for(const j of [i,i+38]){
     assert(v.getY(j)<height(v.getX(j),v.getZ(j)),obj.name+' edge above ground')
   }
 }
 // The shader displaces the falling water by up to .65 units horizontally.
 const padding=falls?1.04:.37
 const geom=obj.geometry,pos=geom.attributes.position,indices=geom.index.array
 let hit=false
 for(let k=0;k<indices.length&&!hit;k+=3){
   tri.a.fromBufferAttribute(pos,indices[k])
   tri.b.fromBufferAttribute(pos,indices[k+1])
   tri.c.fromBufferAttribute(pos,indices[k+2])
   extent.setFromPoints([tri.a,tri.b,tri.c]).expandByScalar(padding+.16)
   for(let x=Math.floor(extent.min.x/4);x<=Math.floor(extent.max.x/4);x++)
    for(let z=Math.floor(extent.min.z/4);z<=Math.floor(extent.max.z/4);z++){
     for(const {point,route,s} of positions.get(x+1000*z)||[]){
       if(!extent.containsPoint(point))continue
       gauge.min.copy(point).addScalar(-padding);gauge.max.copy(point).addScalar(padding)
       if(!gauge.intersectsTriangle(tri))continue
       console.log(obj.material.name||obj.name,route,s.toFixed(2),point.toArray(),pos.getX(0),pos.getZ(0))
       cliffs++;hit=true;break
     }
    }
 }
}
console.log('Cliff intrusions',cliffs)
assert.equal(cliffs,0)
console.log('Scenery intrusions',n)
assert.equal(errors+n,0)
