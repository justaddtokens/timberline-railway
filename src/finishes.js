import {T,finish,batch,PI} from './world.js'

// Repeatable, in-memory surface maps for the offline game. Keep their random
// stream independent of placement, track and scenery generation.
function paint(type){
 if(typeof document==='undefined')return null
 let seed=3651
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function radial(x,y,r,stops){
   const g=ctx.createRadialGradient(x,y,0,x,y,r)
   stops.forEach(([offset,color])=>g.addColorStop(offset,color))
   return g
 }
 if(type==='halo'){
   rect(radial(128,128,128,[[0,'#ffefadfa'],[.13,'#ffbd57aa'],[.44,'#ff912645'],[1,'#ff800000']]),0,0,256,256)
 }else if(['warm','amber','blue','display','cafe'].includes(type)){
   const lit=type!=='blue', shop=type==='display'
   const g=ctx.createLinearGradient(0,0,0,256)
   const stops=lit?['#6c3527','#cb7340','#ffcb75','#ad5026']:['#7297ad','#396582','#20384a','#284757']
   stops.forEach((c,i)=>g.addColorStop(i/3,c));rect(g,0,0,256,256)
   if(type==='cafe'){
     rect('#8a4727',0,152,256,104)
     for(let j=0;j<10;j++)rect('#b26434',j*26,155,21,100)
     rect('#673e26',117,203,22,53);rect('#f0af65',33,198,190,12)
     rect('#855432',111,173,18,25)
     rect('#fff9ce',116,172,9,8)
     rect(radial(121,172,59,[[0,'#fff4ba'],[1,'#f2882200']]),62,113,118,118)
   }else if(shop){
     for(let j=0;j<3;j++){
       let top=70+69*j
       for(let x=2;x<252;){
         const w=5+10*rand()
         rect(['#642e22','#974421','#bf642a','#cf8542','#864324'][Math.floor(rand()*5)],x,top,w,-20-rand()*31)
         x+=w+1
       }
       rect('#6d361e',0,top,256,7);rect('#ffc665',0,top,256,2)
     }
   }else if(type!=='amber'){
     for(const a of [-1,1]){
       ctx.save()
       if(a<0){ctx.translate(256,0);ctx.scale(-1,1)}
       for(let i=0;i<6;i++){
         ctx.beginPath();ctx.moveTo(i*13,0)
         ctx.quadraticCurveTo(i*4,182,i*9,256)
         ctx.lineTo(0,256);ctx.lineTo(0,0)
         ctx.fillStyle=lit?'#ffcb7d49':'#c2dce626';ctx.fill()
       }
       ctx.restore()
     }
     if(lit){
       rect('#733823',143,223,58,33);rect('#683321',169,175,5,50)
       rect(radial(171,170,77,[[0,'#fffac5'],[.51,'#ffbd487a'],[1,'#fa823500']]),90,90,160,160)
       ctx.fillStyle='#fff6bd';ctx.beginPath()
       ctx.moveTo(152,147);ctx.lineTo(190,147);ctx.lineTo(201,178);ctx.lineTo(142,178);ctx.fill()
     }
   }
   ctx.beginPath();ctx.moveTo(60,0);ctx.lineTo(152,0);ctx.lineTo(0,190);ctx.lineTo(0,95)
   ctx.fillStyle='#fff8ee17';ctx.fill()
   for(let i=0;i<11;i++)rect('#1814270b',i,i,256-i*2,1)
 }else{
   const masonry={ashlar:[64,32],brick:[32,13],stone:[51.2,32],slate:[32,20],tile:[32,32],clay:[16,32]}[type]
   rect('#f8f5f0',0,0,256,256)
   if(masonry){
     const [w,h]=masonry, slate=type==='slate', clay=type==='clay',tiles=type==='tile'
     rect(slate||clay?'#857c79':tiles?'#bbbfb9':'#ffdabc',0,0,256,256)
     for(let j=0;j<Math.round(256/h);j++)for(let i=-1;i<256/w;i++){
       const x=w*(i+(tiles||clay?0:j%2*.5)),y=j*h
       const v=Math.floor((slate?184:205)+50*rand())
       rect('rgb('+v+','+(v-3)+','+(v-5)+')',x,y,w-1.2,h-1.5)
       if(clay){
         for(let k=0;k<15;k++)rect('rgba(72,20,14,'+(.34*Math.abs(k-6)/9)+')',x+k,y,1,h)
       }
       rect('#3c231c2a',x,y,w-1,1.6)
       rect('#fffdeb88',x+1,y+h-2.7,w-2,1)
     }
   }
   if(['clapboard','barnwood','galvanized','hay','silo'].includes(type)){
     const metal=type==='galvanized',hay=type==='hay',silo=type==='silo'
     if(type==='clapboard'||metal){ctx.translate(256,0);ctx.rotate(Math.PI/2)}
     const w=metal?18:silo?32:hay?256:32
     for(let x=0;x<256;x+=w){
       const tone=(metal?187:201)+Math.floor(rand()*(metal?42:51))
       rect('rgb('+tone+','+tone+','+tone+')',x,0,w,256)
       if(!hay){
         rect(metal?'#362e2660':'#24170d67',x,0,metal?2:1.9,256)
         rect('#fff9d348',x+(metal?3:2),0,metal?2:1,256)
         if(!metal&&!silo)for(const y of [10,240])rect('#21180995',x+5,y,2,2)
       }
     }
     for(let i=0;i<(hay?2900:1100);i++){
       const x=rand()*256,y=rand()*256,h=rand()*(hay?19:85)
       ctx.fillStyle=rand()<.38?'#fff9cb47':metal?'#85411c12':'#391a0b20'
       ctx.save();ctx.translate(x,y);ctx.rotate(hay?(rand()-.5)*2.8:(rand()-.5)*.042)
       ctx.fillRect(0,0,rand()*2.4,h)
       ctx.restore()
     }
   }
   if(type==='ashlar'){
     rect('#6b6057',0,0,256,256)
     for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
       const x=i*64+j%2*32,y=j*32
       const t=193+Math.floor(rand()*58)
       rect('rgb('+t+','+(t-4)+','+(t-6)+')',x+1,y+1,62.5,30.6)
       rect('#fff5d978',x+2,y+1,59,1.9)
       rect('#50383354',x+1,y+29,62,2.6)
       rect('#4c391d3c',x+1,y+2,2.5,27)
       for(let k=0;k<108;k++)rect(rand()<.5?'#5d46222c':'#fff1c537',x+rand()*62,y+rand()*31,rand()*5,rand()*2.3)
     }
   }
   if(type==='canvas'){
     for(let y=0;y<256;y+=4)rect('#71583621',0,y,256,1)
     for(let x=0;x<256;x+=3)rect('#b5956930',x,0,1,256)
     for(let y=0;y<256;y+=64)rect('#70533168',0,y,256,2)
   }
   if(type==='oak')for(let i=0;i<105;i++){
     const y=rand()*256
     rect('#753e2433',rand()*124,y,rand()*182,rand()*3)
   }
   const data=ctx.getImageData(0,0,256,256)
   for(let i=0;i<data.data.length;i+=4){
     let delta=(rand()-.5)*(type==='plaster'?22:29)
     for(let k=0;k<3;k++)data.data[i+k]+=delta
   }
   ctx.putImageData(data,0,0)
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4
 return texture
}
const materials=new Map(), shapes=new Map()
function material(type){
 if(!materials.has(type)){
   const map=type==='light'?null:paint(type)
   let mat
   if(type==='halo')mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.52})
   else if(['light','warm','display','amber','cafe'].includes(type))mat=new T.MeshBasicMaterial({map})
   else mat=new T.MeshLambertMaterial({map})
   mat.name=type
   materials.set(type,mat)
 }
 return materials.get(type)
}
export function surfacePart(key,type,make){
 if(!shapes.has(key))shapes.set(key,finish(make(),material(type)))
 return shapes.get(key)
}
export function coat(type,x,y,z,w,h,d,color=0xffffff,ry=0,rx=0,rz=0){
 const span={ashlar:4.29,canvas:2.7,clapboard:2.4,galvanized:5.8,barnwood:3.8,hay:2,brick:3.7,slate:3.3,clay:2.75,oak:2.5,stone:3.2,tile:2.3,plaster:3.4}[type]
 const rep=span?[w,h,d].map(v=>Math.max(1,Math.round(v/span))):[1,1,1]
 const g=surfacePart(type+':'+rep.join(','),type,()=>{
   const unit=new T.BoxGeometry(),uv=unit.attributes.uv
   for(let i=0;i<uv.count;i++){
     const side=Math.floor(i/8)
     uv.setXY(i,uv.getX(i)*rep[side===0?2:0],uv.getY(i)*rep[side===1?2:1])
   }
   return unit
 })
 batch(g,color,x,y,z,w,h,d,ry,rx,rz)
}
export function halo(x,y,z,size,rx=0,depth=size){
 const plane=surfacePart('halo','halo',()=>new T.PlaneGeometry())
 batch(plane,0xffffff,x,y,z,size,depth,1,0,rx)
}
export function banner(text,width,x,y,z,background,letters){
 const key='sign'+text
 if(!shapes.has(key)){
   let map=null
   if(typeof document!=='undefined'){
     const c=document.createElement('canvas');c.width=512;c.height=80
     const ctx=c.getContext('2d')
     ctx.fillStyle=background;ctx.fillRect(0,0,512,80)
     ctx.strokeStyle=letters;ctx.strokeRect(6,5,500,70)
     ctx.font='bold 46px Georgia';ctx.fillStyle=letters;ctx.textAlign='center'
     ctx.fillText(text,256,56,462)
     map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   }
   shapes.set(key,finish(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,name:text})))
 }
 batch(shapes.get(key),0xffffff,x,y,z,width,width/6.4,1)
}
export function pitched(type,y,w,d,h,tint){
 const geo=surfacePart('hip-'+type,type,()=>{
   const geom=new T.CylinderGeometry(.12,.707,1,4,1,false,PI/4)
   const uv=geom.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*1.2)
   return geom
 })
 batch(geo,tint,0,y+h/2,0,w,h,d)
}

// Vertical towers and metal silos use one tile scale around the circumference.
export function drum(type,x,y,z,r,h,tint,top=r,n=16){
 const u=Math.max(1,Math.round((r+top)*PI/3.5)),v=Math.max(1,Math.round(h/3.5))
 const part=surfacePart('drum'+[type,u,v,top/r,n].join(':'),type,()=>{
   const g=new T.CylinderGeometry(top/r,1,1,n)
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v)
   return g
 })
 batch(part,tint,x,y,z,r,h,r)
}
