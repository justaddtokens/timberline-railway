import {T,V,PI,box,beam,cyl,lump,ball,local,batch,arch} from './world.js'
import {coat,halo,banner,pitched,surfacePart} from './finishes.js'

const cream=0xffedcc,sand=0xe0b47c,brass=0xdca451,ink=0x263c46,wood=0x80442c,
      espresso=0x512f28,oak=0xa96536,green=0x194e47,rust=0xbe4932,slate=0x3e5269
const sides=[-1,1]
const lit=(x,y,z,w,h,d,c=0xffda7c)=>coat('light',x,y,z,w,h,d,c)

// Window coordinates are local to a wall, with +Z facing the street.
export function windowBay(x,y,z,w,h,trim,on,cross=true){
 box(x,y,z,w+.23,h+.21,.18,trim)
 coat(on?'warm':'blue',x,y,z+.102,w,h,.073)
 box(x,y+h*.087,z+.157,w,.066,.08,trim)
 if(cross)box(x,y,z+.16,.067,h,.08,trim)
 box(x,y-h*.5-.127,z+.08,w+.38,.125,.34,trim)
}
export function lantern(x,y,z){
 box(x,y+.05,z+.08,.13,.54,.18,ink)
 box(x,y+.36,z+.21,.09,.075,.38,ink)
 cyl(x,y+.27,z+.36,.247,.2,ink,.07,6)
 lit(x,y,z+.36,.25,.36,.25,0xffefac)
 cyl(x,y-.21,z+.36,.13,.12,brass,.20,6)
 halo(x,y,z+.515,1.86)
}
export function flowerBox(x,y,z,w){
 box(x,y,z,w,.25,.32,0x944327)
 box(x,y+.12,z,w+.08,.075,.39,0xc76539)
 for(let i=-2;i<=2;i++){
   const k=x+i*w/5
   lump(k,y+.24,z,.33,.31,.39,i%2?0x386b37:0x739347)
   lump(k+.045,y+.32,z+.1,.15,.16,.15,i%2?0xee4331:0xffbd6e)
 }
}
export function flue(x,y,z,tall=false){
 const h=tall?2.76:2.24
 coat(tall?'brick':'stone',x,y+h/2,z,.84,h,.91,tall?0xaa4e36:0x99877b)
 box(x,y+h-.26,z,.92,.14,1,cream)
 box(x,y+h,z,1.01,.18,1.07,tall?0xc58557:ink)
 if(tall)for(let k of sides){
   cyl(x+k*.21,y+h+.28,z,.144,.5,0xb66545,.128)
   cyl(x+k*.21,y+h+.5,z,.174,.096,0xcd8258)
 }
}
export function rainpipe(x,y,z){
 cyl(x,y/2,z,.057,y,0x815543,.057,8)
 for(let j=1;j<y;j+=2.8)cyl(x,j,z,.081,.094,brass,.081,8)
}
export function awning(w,y,red){
 for(let i=-5;i<=5;i++){
   const c=i%2?red:cream,x=i*w/11
   box(x,y,.66,w/11+.001,.075,1.44,c,0,.32)
   box(x,y-.305,1.321,w/11,.185,.074,c)
   cyl(x,y-.391,1.32,w/22,.076,c,w/22,12,PI/2)
 }
 for(let s of sides)beam(V(s*(w/2-.1),y-.72,.06),V(s*(w/2-.1),y-.26,1.26),.06,.06,ink)
}
function goods(style,x,w){
 const colors=[0xd16b42,0x285c69,0xffd375,0x955078,0x91b366,0xa94333]
 const n=style==='books'?4:2
 for(let i=0;i<n;i++){
   const y=.78+i*(style==='books'?.39:.45)
   coat('oak',x,y,.27,w-.1,.087,.42,oak)
   if(style==='books')for(let j=0;j<12;j++){
     const h=.19+((7*j+3*i)%5)*.033,xx=x+(j-5.5)*(w-.18)/12
     box(xx,y+.04+h*.5,.31,(w-.2)/12,h,.22,colors[(j+5*i)%6])
     box(xx,y+.083,.426,.08,.018,.016,sand)
   }
   if(style==='bakery')for(let j=-2;j<=2;j++){
     let xx=x+j*(w-.17)/5
     ball(xx,y+.145,.31,.287,.21,.31,i===0?0xffb653:0xde8433)
     if(i)box(xx,y+.218,.362,.15,.03,.1,cream,.23)
   }
   if(style==='market'){
     box(x,y+.071,.445,w-.1,.125,.08,wood)
     for(let j=-4;j<=4;j++)lump(x+j*(w-.26)/9,y+.20+Math.sin(j*2)*.034,.32,.225,.24,.23,i?0xffbd19:x>0?0x9fb545:0xf3512f)
   }
 }
}
function shopfront(style,w,theme,title){
 const dark=style==='bakery', market=style==='market',post=w*.5-.235
 coat('oak',0,1.8,.045,w,3.6,.14,theme)
 box(0,.205,.14,w+.08,.41,.24,0xb69776)
 for(let s of sides){
   const x=s*(w*.25+.23),ww=w*.5-1.46
   coat('display',x,1.79,.161,ww,2.21,.09)
   box(x,.49,.255,ww,.5,.39,theme)
   box(x,.7,.33,ww+.08,.096,.43,brass)
   box(x,2.55,.37,ww,.1,.15,theme)
   for(let k of sides)box(x+k*ww*.27,2.71,.37,.045,.32,.08,brass)
   goods(style,x,ww)
   cyl(x,2.59,.36,.022,.47,espresso)
   cyl(x,2.35,.36,.234,.166,brass,.058)
   lit(x,2.24,.36,.225,.11,.196,0xffefab)
   halo(x,2.23,.54,1.29)
   for(let edge of [post,.859]){
     box(s*edge,1.63,.27,.32,3.15,.42,theme)
     for(let y of [.33,2.93])box(s*edge,y,.27,.42,.23,.49,dark?0x316259:oak)
     box(s*edge,1.65,.486,.056,2.31,.028,brass)
   }
   lantern(s*post,2.32,.471)
   if(market)arch(x,2.137,.294,ww/2+.036,.132,.136,cream)
 }
 box(0,1.45,.18,1.48,2.74,.12,espresso)
 coat('warm',0,1.74,.252,1.2,1.84,.06)
 box(0,1.74,.306,.069,1.89,.06,theme)
 box(0,2.25,.307,1.22,.076,.07,theme)
 box(0,.513,.267,1.18,.47,.11,theme)
 cyl(.489,1.11,.35,.045,.41,brass)
 box(0,.073,.49,1.92,.16,.94,cream)
 box(0,3.38,.23,w+.14,.71,.48,theme)
 box(0,3.72,.227,w+.37,.13,.62,dark?brass:cream)
 banner(title,3.67,0,3.39,.48,dark?'#17483e':market?'#83442a':'#583322','#ffebac')
 if(style!=='books')awning(w-.56,2.96,market?0xe04d30:0x9f2933)
 for(let s of sides)halo(s*w*.32,.048,1.03,3.72,-PI/2,2.36)
}
function sideWalls(w,d,top,trim,wall,frames=false){
 for(let turn of [1,2,3])local(0,0,0,turn*PI/2,()=>{
   const half=turn===2?d/2:w/2,span=turn===2?w:d
   for(let j=0;j<3;j++)for(let s of sides){
     const y=5.11+2.71*j,x=s*span*.246
     windowBay(x,y,half,1.01,1.67,trim,(turn+j+s*2)%4===0)
   }
   windowBay(span*.245,1.93,half,1.2,1.7,trim,true)
   box(-span*.24,1.19,half+.059,1.37,2.46,.16,wall)
   box(-span*.24,1.23,half+.15,1.08,2.32,.07,espresso)
   coat('blue',-span*.24,1.74,half+.203,.82,.83,.05)
   if(frames){
     for(let x of [-span*.46,0,span*.46])box(x,(top+3.75)/2,half,.21,top-3.75,.23,trim)
     for(let y of [3.73,6.48,9.2,top])box(0,y,half,span,.2,.27,trim)
   }
 })
}
export function bakery(x,y,z){
 local(x,y,z,PI,()=>{
   const w=7.3,d=7.2,h=12.28
   coat('brick',0,h/2,0,w,h,d,0xc46549)
   box(0,.42,0,w+.18,.94,d+.13,sand)
   sideWalls(w,d,h,cream,sand)
   for(let level of [3.79,6.55,9.29,11.87,12.22]){
     box(0,level,0,w+.29,level>11?.165:.096,d+.29,cream)
     box(0,level-.108,0,w+.19,.094,d+.19,sand)
   }
   local(0,0,d/2,0,()=>{
     shopfront('bakery',w,green,'STATION BAKERY')
     for(let s of sides){
       rainpipe(s*(w/2-.069),h,.161)
       for(let j=0;j<3;j++){
         let px=s*1.68,py=5.13+2.71*j
         if(j===0){
           windowBay(px,py,.54,1.19,1.82,cream,s<0)
           for(let side of sides){
             local(px+side*.927,py,.285,side*.86,()=>windowBay(0,0,0,.55,1.82,cream,true,false))
             box(px+.74*side,3.97,.32,.197,.43,.49,sand,0,-.34)
           }
           box(px,4.06,.34,2.38,.18,.937,cream)
           box(px,6.17,.33,2.42,.17,.98,cream)
           local(px,6.24,.33,0,()=>pitched('slate',0,2.57,1.06,.295,slate))
           flowerBox(px,4.27,.855,1.45)
         }else{
           windowBay(px,py,0,1.43,1.83,cream,j===1?s>0:s<0)
           for(let step=-4;step<=4;step++){
             const a=step*.105
             box(px+2*Math.sin(a),py-.76+2*Math.cos(a),.089,.216,step===0?.387:.244,.204,step===0?cream:0xe6a175,0,0,-a)
           }
           for(let t of sides)box(px+t*.622,py-1.157,.088,.194,.205,.22,sand)
         }
       }
     }
     for(let i=-11;i<=11;i++)box(i*.308,12.04,.158,.153,.231,.334,cream)
   })
   box(0,h+.024,0,w+.59,.21,d+.59,cream)
   pitched('slate',h+.124,w+.71,d+.73,3.19,slate)
   for(let s of sides)flue(s*2.46,h+.37,-.76,true)
   box(0,h+3.33,0,1.1,.13,1.09,ink)
   cyl(0,h+3.7,0,.046,.78,brass)
   ball(0,h+4.116,0,.222,.222,.222,brass)
 })
}
export function market(x,y,z){
 local(x,y,z,0,()=>{
   const w=6.6,d=6.3,h=12.07
   coat('plaster',0,h/2,0,w,h,d,0xffc250)
   coat('stone',0,1.88,0,w+.1,3.85,d+.14,0xe6b783)
   sideWalls(w,d,h,cream,wood)
   local(0,0,d/2+.066,0,()=>{
     shopfront('market',w,wood,'CITRUS MARKET')
     for(let s of sides)for(let j=0;j<3;j++){
       let px=s*1.55,py=5.11+2.71*j
       windowBay(px,py,.01,1.25,j?1.85:2.23,cream,j===1?s<0:s>0)
       for(let a of sides){
         let u=px+a*1.054
         box(u,py,.09,.582,2.08,.132,green)
         for(let i=-5;i<=5;i++)box(u,py+i*.159,.184,.46,.075,.101,0x2e7360,0,.27)
       }
     }
     box(0,3.93,.455,5.94,.188,1.152,cream)
     for(let s of sides){
       for(let u of [.8,2.6])beam(V(u*s,3.46,.143),V(u*s,3.886,.85),.167,.146,sand)
       flowerBox(s*2.37,4.16,.812,.783)
       box(2.903*s,4.879,.5,.072,.073,.98,ink)
     }
     for(let j=-15;j<=15;j++)box(j*.194,4.456,1.013,.035,.877,.037,ink)
     for(let f of [4.16,4.88])box(0,f,1.013,5.9,.064,.075,ink)
   })
   rainpipe(w*.5+.114,h,2.85)
   box(0,h-.165,0,w+.41,.223,d+.43,cream)
   box(0,h,0,w+.79,.112,d+.79,wood)
   pitched('clay',h+.03,w+.89,d+.88,1.91,0xe16632)
   for(let i=-11;i<=11;i++)cyl(i*.323,h+.06,d/2+.395,.122,.225,rust,.122,8,PI/2)
   flue(-1.835,h+.34,-1.19)
 })
}
export function bookshop(x,y,z){
 local(x,y,z,0,()=>{
   const w=6.83,d=6.3,h=11.96
   // A stone retaining wall steps down the steep terrain below the entrance.
   coat('stone',0,-3.78,1.03,w+.5,7.54,d+2.09,0x9e8871)
   coat('stone',0,1.87,0,w,3.77,d,0xbb9f82)
   box(0,-.18,d/2+1,w+.63,.376,2.76,0xdbc098)
   for(let j=0;j<10;j++)box(0,-4.28-j*.108,d/2+2.48+j*.259,2.55,8.16-.216*j,.283,0xc29770)
   box(0,-5.2,8.86,2.56,6.05,1.6,0xc29770)
   for(let s of sides){
     beam(V(s*1.23,.906,5.42),V(s*1.23,-1.345,7.92),.083,.094,wood)
     box(s*1.23,-1.78,7.92,.096,.975,.11,wood)
     for(let j=0;j<22;j++){
       const px=s*(1.396+j*.245)
       box(px,-5.73-j*.109,8.858,.256,6.682-j*.218,1.573,0xb58b6a)
       if(j%4===0)box(px,-1.94-j*.218,9.53,.09,1.015,.102,wood)
     }
     beam(V(s*1.396,-1.47,9.53),V(s*6.58,-6.08,9.53),.095,.088,wood)
   }
   box(0,-1.461,9.53,2.796,.095,.094,wood)
   for(let s of sides){
     for(let i=0;i<3;i++)box(s*(1.48+i*.97),.49,d/2+2.22,.112,.982,.129,wood)
     box(s*2.536,.936,d/2+2.22,2.285,.116,.144,oak)
   }
   coat('plaster',0,(h+3.66)/2,0,w,h-3.66,d,0xffe2b7)
   sideWalls(w,d,h,wood,wood,true)
   local(0,0,d/2,0,()=>{
     shopfront('books',w-.4,espresso,'SUMMIT BOOKS')
     for(let i=-2;i<=2;i+=2)box(i*1.621,7.82,.069,.214,8.29,.248,wood)
     for(let level of [3.79,6.45,9.2,h])coat('oak',0,level,.095,w+.18,.224,.284,oak)
     for(let s of sides){
       for(let j=0;j<3;j++){
         let py=5.11+2.71*j
         windowBay(1.48*s,py,.012,1.36,1.62,wood,j===0||s===1)
         beam(V(3.16*s,py+.897,.083),V(2.386*s,py-.1,.083),.166,.21,wood)
       }
       for(let k of [.7,2.65])beam(V(s*k,8.72,.116),V(s*k,9.21,.976),.138,.132,espresso)
       box(s*2.835,9.735,.613,.096,1.11,1.09,wood)
     }
     coat('oak',0,9.22,.666,5.91,.188,1.373,oak)
     for(let i=-13;i<=13;i++){
       const px=i*.211
       box(px,9.79,1.267,.117,1,.119,oak)
       for(let s of sides)box(px,9.79+s*.365,1.277,.192,.269,.125,oak)
     }
     coat('oak',0,10.298,1.27,5.845,.13,.186,wood)
   })
   const gable=surfacePart('plaster-gable','plaster',()=>{
     const shape=new T.Shape()
     shape.moveTo(-.5,0);shape.lineTo(.5,0);shape.lineTo(0,1);shape.closePath()
     return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
   })
   batch(gable,0xffdfb4,0,h,-d/2,w,2.43,d)
   for(let s of sides){
     const a=-s*Math.atan2(2.97,4.13)
     coat('slate',s*2.05,h+.98,0,5.144,.27,d+1.77,slate,0,0,a)
     coat('oak',s*2.05,h+.818,d/2+.884,5.179,.255,.203,wood,0,0,a)
     for(let k of [-3.5,-1.74,0,1.74,3.5]){
       box(s*3.635,h-.385,k,.72,.173,.199,espresso)
       beam(V(s*3.33,h-1.13,k),V(s*3.83,h-.378,k),.164,.187,wood)
     }
     rainpipe(s*3.61,h-.42,2.89)
     for(let j=0;j<8;j++)box(s*(3.66-.049*(j%3)),h-.036,-3.47+j*.956,.71,.16,.964,0xf2f8fc,0,0,a)
   }
   box(0,h+1.132,d/2+.056,.868,.983,.18,espresso)
   for(let i=-2;i<=2;i++)box(0,h+1.133+i*.155,d/2+.198,.777,.072,.08,oak,0,.14)
   flue(2.09,h+.77,-1.33)
   cyl(0,h+2.586,0,.125,d+1.91,espresso,.125,10,PI/2)
 })
}

// Sweep a rectangular floor around the two front corners. The footprint stays
// continuous from the tiled plinth to the canopy and roof parapet.
function rounded(type,y,h,w,d,r,color){
 const geom=surfacePart('curve'+[type,w,d,r,h].join(':'),type,()=>{
   const points=[[-w/2,-d/2]]
   for(let s of sides)for(let j=0;j<=9;j++){
     const a=(j+(s===1?9:0))*PI/18
     points.push([s*(w/2-r)-Math.cos(a)*r,d/2-r+Math.sin(a)*r])
   }
   points.push([w/2,-d/2],points[0])
   const pos=[],uv=[],ix=[]
   let u=0
   for(let i=0;i<points.length;i++){
     const [x,z]=points[i]
     if(i)u+=Math.hypot(x-points[i-1][0],z-points[i-1][1])
     pos.push(x,0,z,x,1,z)
     uv.push(u/2.16,0,u/2.16,h/2.16)
     const j=i*2
     if(i)ix.push(j-2,j,j+1,j-2,j+1,j-1)
   }
   for(let k of [0,1]){
     let center=pos.length/3
     pos.push(0,k,0);uv.push(0,0)
     for(let i=0;i<points.length;i++){
       const [x,z]=points[i]
       pos.push(x,k,z);uv.push(x/2,z/2)
       if(i)ix.push(center,center+i+1-k,center+i+k)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
   return g
 })
 batch(geom,color,0,y,0,1,h,1)
}
export function cafe(x,y,z){
 local(x,y,z,0,()=>{
   const w=6.62,d=6.41,r=1.19,h=11.89,bronze=0x53392d,ice=0xffefcf
   const band=(type,base,height,offset,color)=>rounded(type,base,height,w+offset*2,d+offset*2,r+offset,color)
   band('tile',0,h,0,0x6ac5c0)
   band('tile',0,.65,.047,0x185065)
   band('plaster',.64,.134,.087,ice)
   for(let base of [3.53,6.27,9.03,11.79])band('plaster',base,.267,.105,ice)
   band('plaster',11.99,.516,.026,0xf5dabc)
   band('plaster',12.479,.111,.117,ice)
   box(0,12.66,0,w*.704,.306,d+.1,ice)
   box(0,12.848,0,w*.498,.242,d+.128,cream)
   for(let j=0;j<3;j++)cyl(2.047+j*.21,12.531,d/2+.016,.118,1.52-j*.12,ice)
   band('plaster',3.071,.27,.438,ice)
   band('light',3.144,.082,.459,0xffb344)
   for(let s of sides){
     for(let j=0;j<4;j++){
       const cy=j?2.416+j*2.75:1.887,hh=j?1.89:2.18
       const start=j?.366:.909, end=w/2-r,span=end-start
       const isLit=j===0||s===(j%2?1:-1)
       const pane=(cx,width,light,arc=false)=>{
         box(cx,cy,.043,width+.026,hh+.123,.099,bronze)
         coat(light?(j?(arc?'amber':'warm'):'cafe'):'blue',cx,cy,.104,width-.051,hh,.054)
         box(cx,cy+hh*.336,.145,width+.019,.066,.076,bronze)
         box(cx,cy-hh*.53,.11,width+.064,.096,.177,ice)
       }
       local(0,0,d/2,0,()=>pane(s*(start+end)*.5,span,isLit))
       // Each window is a glazed arc assembled from narrow flat panes.
       for(let k=0;k<5;k++){
         const a=s*(k+.5)*PI/10
         local(s*end+r*Math.sin(a),0,d/2-r+r*Math.cos(a),a,()=>pane(0,.408,isLit,true))
       }
       local(s*w/2,0,d/2-r,s*PI/2,()=>{
         pane(s*.771,1.54,isLit)
         pane(s*2.15,1.04,false)
         if(j)pane(s*3.803,1.415,!isLit)
       })
     }
     local(0,0,d/2,0,()=>{
       box(s*.926,1.515,.126,.271,2.931,.263,bronze)
       lantern(s*.929,2.126,.205)
       box(s*.394,1.46,.083,.775,2.82,.163,bronze)
       coat('warm',s*.394,1.61,.176,.648,2.262,.085)
       cyl(s*.113,1.25,.297,.041,.515,brass)
       cyl(s*1.6,2.658,.258,.031,.781,brass)
       lit(s*1.6,2.23,.258,.306,.172,.207,0xffedaf)
       halo(s*1.6,2.23,.411,1.228)
       halo(s*1.525,.066,.913,4.07,-PI/2,2.823)
     })
   }
   box(0,.072,d/2+.326,2.06,.16,.696,ice)
   banner('PIER CAFÉ',2.931,0,3.497,d/2+.461,'#225659','#ffe2a5')
   local(0,0,-d/2,PI,()=>{
     for(let s of sides)for(let j=0;j<4;j++)windowBay(s*1.542,2.24+j*2.75,0,1.842,1.648,bronze,s<0&&j%2)
   })
 })
}
