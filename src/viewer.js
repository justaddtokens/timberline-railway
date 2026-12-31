import {T,bake} from './world.js'
import {catalog} from './catalog.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),stage=document.querySelector('main')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const room=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,150)
const fill=new T.HemisphereLight(0xfffdf4,0xd6d9e3,1.95)
const key=new T.DirectionalLight(0xffefcf,2.28)
key.position.set(-12,22,15);key.castShadow=true
Object.assign(key.shadow.camera,{left:-16,right:16,top:17,bottom:-17,near:.1,far:68})
key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.033
room.add(fill,key)
const floor=new T.Mesh(new T.PlaneGeometry(110,110),new T.ShadowMaterial({opacity:.22}))
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.position.y=.012;room.add(floor)
const control=new OrbitControls(camera,canvas)
control.enablePan=false;control.minDistance=4;control.maxDistance=89;control.maxPolarAngle=Math.PI*.51
const render=()=>renderer.render(room,camera)
let index=0,current,evening=false,dim,center
const groups=new Map(),areas={town:'Old Town',farm:'Golden Fields',ridge:'Summit Ridge',harbor:'Lantern Harbor'}
for(const [n,p] of catalog.entries()){
 const type=n<4?'Original shops':p.goods?'Businesses and inns':'Houses'
 if(!groups.has(type)){
   const group=document.createElement('optgroup')
   group.label=type;groups.set(type,group);$('names').append(group)
 }
 groups.get(type).append(new Option(p.name,n))
}
function frame(){
 renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
 camera.aspect=canvas.clientWidth/canvas.clientHeight;camera.updateProjectionMatrix()
 const fit=Math.max(dim.y+dim.z*.26,(dim.x+.44*dim.z)/camera.aspect)
 control.target.copy(center)
 camera.position.set(.4,.239,1).normalize().multiplyScalar(1.97*fit+1).add(control.target)
 control.update();render()
}
function show(n){
 index=(n+catalog.length)%catalog.length
 const p=catalog[index]
 if(current){
   room.remove(current)
   for(const part of current.children)part.dispose()
 }
 p.make()
 current=new T.Group();bake(current);room.add(current)
 const bounds=new T.Box3().setFromObject(current)
 // Include each retaining wall and staircase when framing mountain buildings.
 const hill=p.area==='ridge'
 floor.position.y=hill?bounds.min.y+.012:.011
 dim=bounds.getSize(new T.Vector3())
 center=bounds.getCenter(new T.Vector3())
 center.y-=dim.y*.039
 $('names').value=String(index)
 $('title').textContent=p.name
 $('number').textContent=(index+1)+' / '+catalog.length
 $('description').textContent=areas[p.area]+' · '+p.style[0].toUpperCase()+p.style.slice(1)+(p.floors?' · '+p.floors+' floors':'')
 frame()
}
$('next').onclick=()=>show(index+1)
$('back').onclick=()=>show(index-1)
$('names').onchange=e=>show(Number(e.target.value))
$('reset').onclick=frame
$('time').onclick=()=>{
 evening=!evening
 stage.classList.toggle('evening',evening)
 $('time').textContent=evening?'Daylight':'Dusk'
 key.color.set(evening?0xffb18a:0xffefcf);key.intensity=evening?1.18:2.28
 fill.color.set(evening?0x9cbafa:0xfffdf4);fill.intensity=evening?1.01:1.95
 render()
}
control.addEventListener('change',render)
window.onresize=frame
window.onkeydown=e=>{
 if(e.target.tagName!=='SELECT'&&e.key.startsWith('Arrow'))show(index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
}
show(0)
