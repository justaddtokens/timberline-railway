import {T,V,scene,anim,PI,TAU,sin,cos,box,cyl,ball,lump,beam,local,batch,finish,bake,cream,arch,smooth} from './world.js'
import {height,near,roadDist} from './land.js'
import {grainRows,farmMap} from './farmground.js'
import {tuftMesh,fence,bale} from './farm.js'
import {windowBay,lantern,flowerBox} from './shops.js'
import {gableRoof} from './buildings.js'
import {drum,coat,pitched,banner} from './finishes.js'
import {plant,boulder} from './wilderness.js'
const walnut=0x513626,oak=0x91603b,bone=0xffefd1,iron=0x393531,green=0x236759,gold=0xd59236
const both=[-1,1]
let state=45391
const rand=()=> (state=state*16807%2147483647)/2147483647
function sails(){
 const axis=new T.Group(),rotor=new T.Group()
 axis.position.set(-126,6.8+12.284,55)
 axis.rotation.y=.243;rotor.position.z=5.939
 rotor.name='Canvas sails';axis.add(rotor);scene.add(axis)
 cyl(0,0,-2.247,.398,4.721,walnut,.386,16,PI/2)
 for(let n=0;n<4;n++){
   const a=n*PI/2
   // The spars, sailcloth panels and diagonal stays rotate as a single unit.
   function plank(x,y,z,w,h,d,tint,angle=0){
     box(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z,w,h,d,tint,0,0,a+angle)
   }
   function p(u,v,z){return V(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),z)}
   plank(5.051,0,0,10.304,.253,.268,walnut)
   plank(6.075,.132,.017,8.185,.114,.27,oak)
   for(const r of [.37,1.128,1.901])plank(6.391,r,-.02,7.597,.083,.091,walnut)
   for(let i=0;i<=13;i++)plank(2.638+i*.574,.892,.019,.092,2.354,.151,oak)
   for(let i=0;i<11;i++){
     const x=2.915+.574*i,y=1.041
     coat('canvas',x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),-.071,.561,1.581,.039,i%3?0xffebc2:0xffe4b4,0,0,a)
   }
   for(let i of [1.4,2.2,6.4,9.934]){
     plank(i,0,.021,.138,.326,.319,iron)
     ball(i*cos(a),i*sin(a),.205,.088,.092,.068,gold)
   }
   for(let r of [.14,1.877])beam(p(8.914,r,.11),p(10.1,1.95-r,.112),.038,.038,oak)
   beam(p(0,0,.869),p(8.9,-.09,.127),.046,.046,iron)
 }
 cyl(0,0,0,.837,.982,0x893823,.837,16,PI/2)
 for(const k of both)cyl(0,0,k*.476,.858,.155,iron,.857,16,PI/2)
 for(let j=0;j<12;j++)ball(.629*cos(j*PI/6),.629*sin(j*PI/6),.566,.111,.119,.13,gold)
 cyl(0,0,.757,.392,.511,gold,.257,14,PI/2)
 bake(rotor,false)
 anim.push(t=>{rotor.rotation.z=.666+.347*t+.047*sin(t*.74)})
}
function mill(){
 local(-126,6.8,55,0,()=>{
   drum('ashlar',0,3.033,0,4.274,7.168,0xb7a78e,3.647,28)
   drum('clapboard',0,9.741,0,3.598,7.238,bone,2.726,28)
   for(let y of [.38,1.064,5.497,6.572,11.718,13.104]){
     const r=y<6?4.345-.087*y:3.711-.122*(y-6)
     cyl(0,y,0,r,.21,y===6.572?green:walnut,r,28)
   }
   for(let j=0;j<24;j++)local(0,0,0,TAU*j/24,()=>{
     coat('oak',0,5.74,4.211,1.29,.146,1.566,j%2?oak:0xa27247)
     box(0,5.553,4.874,1.31,.283,.196,walnut)
     for(let y of [6.311,6.857])box(0,y,4.902,1.34,.081,.102,bone)
     box(0,6.26,4.902,.104,1.28,.103,green)
     beam(V(0,4.087,3.816),V(0,5.52,4.863),.138,.164,walnut)
     if(j%2===0)beam(V(0,6.728,3.503),V(0,12.822,2.786),.104,.114,walnut)
     if(j%4===1){
       windowBay(0,9.193,3.151,1.078,1.615,green,j%3)
       flowerBox(0,8.202,3.413,1.412)
       for(const k of both)box(.829*k,9.183,3.041,.352,1.721,.098,green)
     }
     if(j%4===0&&j!==0){
       windowBay(0,2.84,3.993,1.15,1.806,walnut,j%3)
       arch(0,3.778,4.016,.696,.197,.26,0x966146,11)
       box(0,1.729,4.051,1.737,.176,.493,bone)
     }
   })
   coat('oak',0,1.514,4.063,2.249,3.162,.359,walnut)
   coat('barnwood',0,1.41,4.302,1.792,2.941,.226,green)
   for(let y of [.7,2.157])box(0,y,4.444,1.837,.128,.096,iron)
   box(0,1.4,4.448,.047,2.881,.071,walnut)
   for(let k of both){
     lantern(1.411*k,2.79,3.924)
     ball(.212*k,1.41,4.542,.164,.164,.182,gold)
   }
   box(0,3.774,4.074,3.609,.755,.192,walnut)
   banner('GOLDEN MILL',3.468,0,3.773,4.19,'#1f5243','#ffe7ae')
   drum('barnwood',0,13.428,0,2.937,1.23,0x9b4132,3.184,28)
   cyl(0,14.021,0,3.519,.223,walnut,3.543,28)
   drum('clay',0,15.141,0,3.641,2.126,0xc85131,2.001,28)
   drum('clay',0,17.084,0,2.023,1.788,0xd65e39,.265,28)
   for(let j=0;j<12;j++)local(0,0,0,j*PI/6,()=>{
     beam(V(0,14.164,3.645),V(0,16.229,2.037),.103,.093,0x753425)
     beam(V(0,16.229,2.037),V(0,17.984,.25),.093,.092,0x753425)
   })
   cyl(0,18.609,0,.066,1.654,iron)
   ball(0,18.057,0,.575,.56,.575,gold)
   box(0,19.111,0,1.881,.077,.082,iron)
   box(-.846,19.111,0,.389,.389,.098,gold,0,0,PI/4)
   box(.899,19.111,0,.441,.494,.057,gold)
 })
}
function granary(){
 local(-145,6.81,51,0,()=>{
   coat('ashlar',0,.01,0,9.156,1.058,10.242,0xaa9e92)
   coat('barnwood',0,3.021,0,9,5.792,10,0xb23e26)
   gableRoof(9,10,5.879,3.276,0x304051,'slate',0xc45132)
   for(let k of both){
     local(0,0,0,k*PI/2,()=>{
       for(let i=-1;i<=1;i++)windowBay(3.149*i,3.26,4.561,1.264,1.514,cream,i===0)
       for(let i of [-4.96,-1.635,1.635,4.96])box(i,3.011,4.546,.146,5.92,.144,bone)
       box(0,1.421,4.547,10.19,.183,.144,bone)
     })
     local(0,0,0,k===1?0:PI,()=>{
       box(0,5.861,5.19,9.248,.22,.248,bone)
       windowBay(0,6.878,5.137,1.344,1.267,cream,true)
       for(let j of both){
         box(2.546*j,2.331,5.184,.174,4.67,.211,bone)
         lantern(j*3.519,3.461,5.171)
         coat('barnwood',j*1.201,2.312,5.148,2.34,4.492,.278,0x993724)
         for(let y of [1.233,3.391])for(let r of both)
           box(1.2*j,y,5.331,3.001,.102,.093,bone,0,0,.735*r)
         for(let y of [.212,2.311,4.446])box(j*1.203,y,5.327,2.377,.204,.141,bone)
       }
       box(0,2.313,5.32,.181,4.529,.133,bone)
       box(0,4.714,5.154,5.498,.251,.347,cream)
     })
   }
   coat('clapboard',0,9.479,0,1.525,1.67,1.571,bone)
   for(let k of both)for(let j=0;j<5;j++)box(0,9.597+.145*j,k*.806,1.202,.097,.079,green)
   pitched('slate',10.29,2.219,2.31,1.043,0x314560)
   cyl(0,12.047,0,.05,1.462,iron)
   box(.409,12.337,0,.861,.449,.088,gold)
 })
 local(-151.795,6.77,49.56,0,()=>{
   drum('silo',0,4.098,0,2.057,9.293,0xc2c1b0,2.057,28)
   for(let j=0;j<7;j++)cyl(0,.541+j*1.344,0,2.088,.116,iron,2.088,28)
   drum('galvanized',0,9.289,0,2.335,1.326,0x727f82,.492,24)
   for(let j=0;j<23;j++)box(0,.361+j*.362,2.139,.631,.061,.097,iron)
   for(let j of both)box(j*.318,4.546,2.114,.063,8.883,.111,iron)
 })
 for(let j=0;j<3;j++)for(let k=0;k<3-j;k++)bale(-140.83-j*1.643,6.79+.829*k,57.162,-.057)
 for(let j=0;j<8;j++){
   let x=-130.983+(j%4)*1.052,z=58.848+Math.floor(j/4)*1.072
   let y=height(x,z)
   ball(x,y+.659,z,.972,1.578,.947,0xe0be8a)
   cyl(x,y+1.389,z,.132,.275,0xf2d9a8,.275)
   cyl(x,y+1.309,z,.217,.082,walnut)
 }
}

// Each instance is a small sheaf with bent stems, leaves and tapered ears.
function grainMesh(){
 const pos=[],rgb=[],c=new T.Color()
 function v(x,y,z,tone){pos.push(x,y,z);c.set(tone);rgb.push(c.r,c.g,c.b)}
 for(let j=0;j<10;j++){
   const x=rand()*.673-.337,z=rand()*.651-.321,h=.707+rand()*.444,r=.031+.069*rand()
   const a=TAU*rand(),dx=.217*sin(a),dz=.217*cos(a)
   v(x-.023,-.07,z,0x765022);v(x+.024,-.07,z+.031,0x836633);v(x+r,h,z,0xf9c36b)
   v(x,.193,z,0x9b7b31);v(x+.096,.346,z+.044,0xc7af40);v(x+dx,.597,z+dz,0xd5c354)
   for(let i=0;i<2;i++){
     const k=i===0?.043:0,q=i===1?.044:0
     v(x+r-k,h-.177,z-q,0xf7c05d);v(x+r+k,h-.177,z+q,0xffdf85);v(x+r*1.68,h+.083,z,0xffeda8)
   }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const ns=new Float32Array(pos.length)
 for(let k=1;k<ns.length;k+=3)ns[k]=1
 geom.setAttribute('normal',new T.BufferAttribute(ns,3))
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,name:'wheat'})
 const wind={value:0};anim.push(t=>wind.value=t)
 mat.onBeforeCompile=s=>{
   s.uniforms.breeze=wind
   s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec2 site=instanceMatrix[3].xz;
     transformed.x+=position.y*position.y*(.08*sin(breeze*2.2+.58*site.x+.32*site.y)+.06*sin(site.y+breeze*1.49));`)
   s.fragmentShader=s.fragmentShader.replace('normal *= faceDirection;','')
 }
 return finish(geom,mat)
}
function sheep(x,z,angle){
 local(x,height(x,z),z,angle,()=>{
   for(let s of both)for(let k of both)cyl(.486*s,.394,.249*k,.092,.863,iron)
   for(let j=-1;j<=1;j++)ball(j*.471,.917,0,.948,1.017,1.127,j===0?0xf7ecd3:bone)
   ball(.824,1.082,0,.767,.766,.69,0x443729)
   for(let k of both){
     ball(1.087,1.166,.183*k,.137,.117,.125,cream)
     ball(1.14,1.169,.181*k,.064,.079,.065,iron)
     lump(.786,1.318,.39*k,.21,.129,.426,walnut)
   }
   ball(.781,1.417,0,.597,.257,.492,bone)
 })
}
function fields(){
 const wheat=grainMesh()
 for(let [i,row] of grainRows.entries()){
   for(let x=row.a;x<row.b;x+=.366){
     for(let k of [-.218,.201]){
       const z=row.z(x)+k
       if(near(x,z)<3.22||roadDist(x,z)<4.1||Math.hypot(x+144,z-51)<7.52)continue
       let h=.972+rand()*.24+.119*sin(x*1.026+z*.237)
       batch(wheat,i%3?0xffde83:0xffed9d,x,height(x,z),z,.773,h,.764,rand()*PI)
     }
   }
 }
 fence([[-158,64],[-151,64.143],[-144,64.556],[-138,65.649],[-132,67.55],[-125,67.75]])
 fence([[-121.22,66.687],[-116,65.829],[-112.361,65.26]])
 fence([[-157.51,45.361],[-158.77,51.14],[-159.48,58.78],[-158,64]])
 fence([[-158.77,46.891],[-152.182,46.926],[-148.68,46.174]])
 fence([[-153.39,46.811],[-153.82,55.412],[-148.558,58.714],[-149.8,64.387]])
 fence([[-139.228,54.484],[-136.49,56.78],[-133.26,57.04],[-131.38,54.28]])
 for(const a of [[-155.664,50,.129],[-157.121,55,.546],[-154,59,1.333],[-151.58,61,-.394],[-152.6,57.529,-2.23]])sheep(...a)
 const flowers=[0,0xffebe0,0xf33c39,0xffbe15].map(tuftMesh),pixels=farmMap(true).image.data
 for(let j=0;j<7390;j++){
   const x=-162+rand()*52,z=35+rand()*44,y=height(x,z)
   const idx=4*(Math.floor((x+172)*12.8)+1024*Math.floor((z-18)*12.8))
   if(near(x,z)<3.215||roadDist(x,z)<4.7||pixels[idx]>95||pixels[idx+3]>76)continue
   const h=.224+rand()*.613
   if(pixels[idx+2]>148&&rand()>.2)continue
   batch(flowers[rand()>.26?0:1+Math.floor(rand()*3)],0xffffff,x,y,z,h,h,h,rand()*TAU)
 }
 for(let [x,z,h] of [[-153,35,5.63],[-148,35,6.34],[-161,61,7.78],[-162,55,5.09],[-156,79,8.621],[-150,78,6.87],[-137.5,54.7,3.56],[-120,51,2.71],[-115,56,2.278],[-130,79,5.631],[-137,79,6.993]]){
   if(near(x,z)>5)plant(x,height(x,z),z,h,3)
 }
 for(let i=0;i<130;i++){
   const x=-160+rand()*47,z=32+rand()*44,y=height(x,z)
   const r=.218+.82*rand()
   if(near(x,z)>3.35&&near(x,z)<4.57)boulder(x,y-.17,z,1.46*r,r,r,false,x)
 }
}
export function windmill(){
 mill();granary();fields();bake()
 // Animated pieces are baked separately from the stone tower and the field.
 sails()
}
