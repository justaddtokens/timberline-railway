import {T,V,PI,box,cyl,beam,ball,batch,local,scene,assemble,anim,range,sin,cos} from './world.js'

const brass=0xe8a743,teak=0x985328,cream=0xffefd0,iron=0x213844
const paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x343637,shininess:27})
const colors=[0xb44631,0x275a82,0x14756b,0x9c3731,0x30748d]
// A reusable patch for planked hulls and the camber of the canvas.
function patch(rows,cols,point){
 const vertices=[],indices=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   vertices.push(...point(i/rows,j/cols))
   const k=i*(cols+1)+j
   if(i&&j)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
const draw=(g,c)=>batch(g,c,0,0,0,1,1,1)
const point=(u,v,side)=>[side*1.631*(.665+.335*v)*(1-.088*u-u**3*.912),-.614+1.859*v+.416*u**4,(-4.367+9.716*u)*(.861+.139*v)]
function sail(side,color){
 const cloth=(u,v)=>[.493*sin(PI*u)*(1-v),2.544+v*(side>0?6.947:7.766)+.362*u*(1-v),
                     side*(.218+u*(side>0?4.332:3.831)*(1-v))]
 for(const [lo,hi,c] of [[0,.051,color],[.051,.152,cream],[.152,.255,color],[.255,.98,cream]]){
   draw(patch(8,4,(u,v)=>cloth(u,lo+(hi-lo)*v)),c)
 }
 for(let j=0;j<5;j++){
   const a=cloth(j/5,0),b=cloth((j+1)/5,0)
   beam(V(...a),V(...b),.067,.067,teak)
 }
}
export function sailboats(){
 for(const [i,[x,z]] of [[-14.194,181],[4.041,183],[20.062,181],[-2,205],[68,212]].entries()){
   const color=colors[i]
   for(const side of [-1,1]){
     for(const [lo,hi,tint] of [[0,.411,iron],[.411,.828,color],[.828,.961,cream],[.961,1,teak]]){
       draw(patch(15,2,(u,v)=>point(u,lo+v*(hi-lo),side)),tint)
     }
     for(let j=0;j<9;j++){
       const here=V(...point(j/9,1,side)),next=V(...point((j+1)/9,1,side))
       beam(here,next,.091,.104,teak)
       if(j%2===0)cyl(here.x,here.y+.198,here.z,.035,.438,iron)
       beam(here.add(V(0,.371,0)),next.add(V(0,.371,0)),.036,.036,cream)
     }
     for(let j=0;j<4;j++){
       const p=point(.177+j*.156,.706,side)
       cyl(...p,.157,.157,brass,.157,12,0,PI/2)
       cyl(p[0]+.084*side,p[1],p[2],.113,.081,iron,.113,12,0,PI/2)
     }
     box(side*.891,1.73,-1.639,.071,.369,2.272,iron)
     for(let j=0;j<4;j++)box(side*.935,1.751,-2.747+j*.68,.065,.452,.058,teak)
     beam(V(.006,10.134,0),V(0,1.544,side>0?5.21:-4.253),.037,.036,iron)
     beam(V(0,7.784,0),V(1.535*side,1.258,-.569),.024,.025,iron)
     sail(side,color)
   }
   draw(patch(15,2,(u,v)=>point(u,1,v*2-1)),0xc89155)
   box(0,.36,-4.053,2.981,1.58,.373,color)
   box(0,1.596,-1.652,1.776,.747,2.497,cream)
   box(0,1.996,-1.652,2.031,.167,2.794,color)
   box(0,1.661,-2.927,1.436,.337,.084,iron)
   cyl(0,6.073,0,.12,10.932,teak,.076,12)
   ball(0,11.576,0,.211,.253,.212,brass)
   draw(patch(7,2,(u,v)=>[.099*sin(u*8),11.41-.83*v*(1-u)-.422*u,-1.514*u]),color)
   const boat=assemble(scene,'Harbor sloop '+i,paint)
   const heading=range(-2,2)
   boat.position.set(x,.077,z)
   boat.rotation.y=i<3?heading*.166:heading
   anim.push(t=>{
     boat.rotation.z=.044*sin(t*.699+x)
     boat.rotation.x=.021*sin(t*.931+z)
     boat.position.y=.083+.113*sin(t*1.28+x)
   })
 }
}
