import {T,V,box,cyl,ball,beam,batch,finish,bake,PI,TAU,cos,sin,dusk} from './world.js'
import {texture} from './surfaces.js'
import {coat} from './finishes.js'

// Local +X leads the train. Rails are at +/-1.03 with the tread at y=.064.
const pair=[-1,1],black=0x141a20,iron=0x262e34,steel=0x8b989b,silver=0xc4cbbe
const brass=0xe9a549,bronze=0x90511e,bright=0xffdb83,leather=0x6b3120,ivory=0xffedc0,red=0xb8271f
export const fleet=[
 {name:'Falls Express',no:'101',paint:0xc62420,accent:0x801b1e,coach:0xd39030,trim:brass,stack:1.81},
 {name:'Coastal Flyer',no:'202',paint:0x14568b,accent:0x0e3053,coach:0xac4526,trim:bright,stack:1.88},
 {name:'Alpine Freight',no:'303',paint:0x177052,accent:0x0e3c34,coach:0x227769,trim:0xeccc8d,stack:1.77}
]
const axle=(x,y,z,r,w,c,n=20)=>cyl(x,y,z,r,w,c,r,n,PI/2)
const barrel=(x,y,z,r,w,c,n=32)=>cyl(x,y,z,r,w,c,r,n,0,PI/2)
const rim=(x,y,z,r,w,c,n=16)=>cyl(x,y,z,r,w,c,r,n)
const plated=new T.MeshPhongMaterial({vertexColors:true,specular:0x494844,shininess:39})
// Broad bands of reflected sky, with a narrow glint on polished fittings.
plated.onBeforeCompile=shader=>{
 shader.uniforms.grit={value:texture('grit')}
 shader.uniforms.dusk=dusk
 shader.vertexShader='varying vec3 stockPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   stockPos=position;
 `)
 shader.fragmentShader='varying vec3 stockPos;uniform sampler2D grit;uniform float dusk;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   // Keep wear attached to each moving part as the wheelsets turn.
   vec3 p=stockPos;
   vec2 coord=vec2(.48*p.x-.33*p.z,.42*p.y+.19*p.z);
   vec3 fleck=texture2D(grit,coord).rgb;
   vec3 patina=texture2D(grit,coord*.247).rgb;
   float gritFactor=.82+.17*fleck.b+.14*patina.r+.075*fleck.g;
   float soot=smoothstep(3.35,4.37,p.y)*smoothstep(.88,1.8,p.x);
   float grease=1.-smoothstep(.09,.37,length(p.xy));
   float dust=1.-smoothstep(.1,1.66,abs(p.y));
   vec3 skyDir = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float sky = smoothstep(-.24,.42,skyDir.y);
   float glint = pow(max(0.,1.-abs(skyDir.y-.51)),12.);
   outgoingLight += (.012+.115*diffuseColor.rgb)*sky + (.029+.172*diffuseColor.rgb)*glint;
   outgoingLight *= gritFactor*(1.-(.5*soot+.34*grease)*(.47+patina.r));
   outgoingLight += vec3(.024,.014,.007)*dust*(.57+.38*fleck.g)*patina.r;
   float interior=(1.-smoothstep(1.015,1.25,abs(p.z)))*smoothstep(2.09,2.54,p.y)*(1.-smoothstep(3.45,3.62,p.y));
   outgoingLight+=dusk*interior*vec3(.62,.262,.062)*(.27+diffuseColor.r);
   #include <opaque_fragment>
 `)
}
const glass=finish(new T.BoxGeometry(),new T.MeshPhongMaterial({color:0x82bccd,transparent:true,opacity:.27,depthWrite:false,shininess:64,specular:0xc6edff}))
// Weld each rigid part into one draw, retaining separate glass, paint decals
// and lit materials. Wheels share a single copy of their geometry per type.
function assemble(parent,name){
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
   const m=new T.Mesh(g,plated)
   m.receiveShadow=true;part.add(m)
 }
 if(parent)parent.add(part)
 return part
}

const emblems=new Map()
function emblem(spec,number,x,y,z,w,h,ry){
 const key=spec.no+number
 if(!emblems.has(key)){
   const ratio=number?1.64:7.1
   let map=null
   if(typeof document!=='undefined'){
     const canvas=document.createElement('canvas')
     canvas.width=1024;canvas.height=Math.round(1024/ratio)
     const ctx=canvas.getContext('2d'),b=canvas.height
     ctx.fillStyle=number?'#651e17':'#101d2b';ctx.fillRect(0,0,1024,b)
     ctx.strokeStyle='#ffcb76';ctx.lineWidth=b*.044
     ctx.strokeRect(b*.046,b*.046,1024-b*.092,b*.908)
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffe3a0'
     ctx.font='bold '+Math.round(b*(number?.77:.646))+'px Georgia'
     ctx.fillText(number?spec.no:spec.name.toUpperCase(),512,.54*b,1024-b*.28)
     map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   }
   emblems.set(key,finish(new T.PlaneGeometry(),new T.MeshBasicMaterial({map})))
 }
 batch(emblems.get(key),0xffffff,x,y,z,w,h,1,ry)
}

function roof(cx,y,length,width,trim){
 const a=width*.5,slices=14
 for(let j=0;j<slices;j++){
   const z0=a*(2*j/slices-1),z1=z0+2*a/slices
   const dy=z=>-.139*z*z
   const dz=z1-z0,span=Math.hypot(dz,dy(z1)-dy(z0)),angle=Math.atan2(dy(z0)-dy(z1),dz)
   const z=(z0+z1)/2,h=y+(dy(z0)+dy(z1))/2
   box(cx,h,z,length,.092,span+.008,iron,0,angle)
   for(const x of [-.479,-.22,.22,.479])box(cx+length*x,h+.051,z,.047,.041,span+.009,x===.479||x===-.479?trim:0x4a535a,0,angle)
 }
 for(const side of pair){
   box(cx,y-.28,side*a,length,.078,.047,trim)
   box(cx,y-.358,side*(a-.07),length-.07,.088,.079,black)
 }
}
function vent(x,y,r){
 rim(x,y+.08,0,r,.18,black)
 rim(x,y+.19,0,r*1.42,.063,steel)
 ball(x,y+.22,0,r*2.72,.091,r*2.72,iron)
}
// Axles, buffer beams, draw hooks, steps and underframe.
function underframe(engine,color,tail){
 box(0,.88,0,5.22,.32,1.57,black)
 box(0,1.19,0,5.33,.21,2.55,iron)
 box(0,1.32,0,5.39,.084,2.74,color)
 box(0,1.383,0,5.39,.049,2.77,black)
 for(const s of pair){
   box(0,1.207,1.291*s,5.26,.055,.04,brass)
   for(let k=-6;k<=6;k++)axle(k*.41,1.21,1.323*s,.027,.032,bronze,6)
   if(engine&&s===1)continue
   box(s*2.637,1.038,0,.205,.38,2.59,engine?red:color)
   box(s*2.9,.883,0,.62,.164,.22,black)
   for(const k of pair){
     barrel(s*2.764,1.02,.884*k,.118,.24,black,12)
     barrel(s*2.883,1.02,.884*k,.172,.068,steel,16)
     if(tail&&s===-1){
       barrel(-2.689,1.58,1.03*k,.133,.23,black,14)
       coat('light',-2.814,1.58,1.03*k,.032,.173,.173,0xff3121)
     }
   }
 }
}

function crew(x,y,z,s,driver,variant){
 const face=[0xf4b487,0xa1613d,0xf5c895,0xc9885e][variant%4],shirt=driver?0x224875:[red,0x374e6c,0xc3822b,0x416957][variant%4]
 cyl(x,y+.203,z,.214,.412,shirt,.234,10)
 ball(x,y+.55,z,.365,.408,.359,face)
 cyl(x,y+.656,z,.199,.098,driver?0x132b49:leather,.18,12)
 if(driver){
   rim(x,y+.734,z,.21,.113,0x20477d,12)
   rim(x,y+.674,z,.207,.022,brass)
   rim(x,y+.311,z,.243,.055,red)
   for(const k of pair){
     box(x+.221,y+.186,z+.138*k,.045,.231,.036,0x83a1b7)
     ball(x+.058,y+.548,z+.17*k,.071,.065,.051,black)
   }
   box(x+.12,y+.626,z,.264,.031,.318,black)
   box(x+.173,y+.539,z+s*.073,.054,.063,.071,face)
   for(const k of pair){
     beam(V(x+.04,y+.31,z+.19*k),V(x+.244,y+.15,z+.226*k),.117,.139,shirt)
     ball(x+.286,y+.124,z+.218*k,.149,.128,.134,face)
   }
 }else{
   rim(x,y+.361,z,.232,.052,[ivory,red,leather,brass][variant])
   for(const k of pair){
     box(x+.072*k,y+.556,z+s*.168,.034,.041,.018,black)
     beam(V(x+.192*k,y+.331,z),V(x+.233*k,y+.105,z+.191*s),.116,.114,shirt)
     ball(x+.221*k,y+.089,z+.211*s,.124,.108,.115,face)
   }
   ball(x,y+.521,z+.173*s,.076,.063,.063,face)
   if(variant===0||variant===2){
     rim(x,y+.682,z,.254,.042,variant?0x523729:0xbb8635)
     cyl(x,y+.748,z,.165,.116,variant?0x4e342b:ivory,.154,12)
     rim(x,y+.718,z,.171,.037,shirt)
   }else{
     ball(x,y+.689,z,.412,.158,.414,variant===1?black:0x6d3524)
     if(variant===3)ball(x-.168,y+.673,z-.101*s,.216,.234,.21,leather)
   }
 }
}
function cab(i){
 const spec=fleet[i],{paint,accent,trim}=spec
 const cx=-1.732
 box(cx,1.99,0,1.851,1.17,2.49,paint)
 box(cx,2.555,0,1.94,.095,2.61,trim)
 box(cx,2.609,0,1.9,.052,2.57,leather)
 box(cx,3.845,0,1.91,.217,2.518,paint)
 for(const s of pair){
   for(const x of [-2.596,-2.32,-1.701,-.87]){
     box(x,3.171,1.182*s,x===-2.596?.146:.075,1.188,.124,x===-1.701?trim:paint)
   }
   if(s===-1)for(const x of [-2.49,-.942]){
     box(x,3.18,0,.137,1.26,.59,accent)
     for(const k of pair){
       batch(glass,0xffffff,x,3.193,.712*k,.042,1.04,.81)
       box(x,3.206,k*1.118,.094,1.165,.099,trim)
     }
   }
   box(cx,3.758,s*1.251,1.94,.082,.061,trim)
   box(cx,2.584,s*1.294,1.98,.073,.079,bronze)
   box(cx,1.523,s*1.264,1.87,.043,.044,trim)
   box(cx,1.963,s*1.255,1.61,.707,.038,accent)
   emblem(spec,true,cx,1.994,s*1.28,.872,.532,s===1?0:PI)
   for(const x of [-2.448,-1.03]){
     box(x,2.002,1.287*s,.028,.765,.026,brass)
     for(let j=0;j<4;j++)axle(x,1.67+.208*j,s*1.306,.026,.04,bright,7)
   }
   for(const h of [2.19,1.792])box(-2.693,h,s*.79,.043,.044,.78,trim)
   for(const h of [.59,.884,1.158])box(-2.38,h,s*1.401,.49,.046,.213,steel)
   for(const x of [-2.58,-2.174])box(x,.874,s*1.409,.043,.608,.063,iron)
   box(-2.597,2.237,s*1.347,.044,1.475,.048,brass)
   for(const h of [1.52,2.95])box(-2.59,h,s*1.301,.08,.056,.139,bronze)
 }
 crew(-1.438,2.57,.905,1,true,i)
 box(-1.737,3.994,0,1.915,.189,1.795,accent)
 // Polished regulator arm with a dark wooden handle.
 beam(V(-1.263,2.849,.177),V(-1.407,2.772,.576),.048,.044,brass)
 barrel(-1.391,2.772,.602,.045,.191,leather,10)
 barrel(-1.29,2.772,.602,.054,.034,brass,10)
 // Firebox and steam gauges are visible through the open side windows.
 barrel(-1.033,2.741,0,.575,.36,black,24)
 for(const s of pair){
   barrel(-1.239,3.237,.151*s,.122,.057,brass,14)
   barrel(-1.274,3.237,.151*s,.093,.027,ivory,14)
   box(-1.292,3.252,.151*s,.013,.106,.021,black,0,s*.5)
 }
 box(-1.226,2.659,0,.047,.26,.54,bronze)
 coat('light',-1.26,2.665,0,.031,.182,.448,0xff7b24)
 roof(cx,4.193,2.344,2.907,trim)
 vent(-1.966,4.22,.172)
 if(i===1){
   box(-1.504,4.299,0,.3,.148,1.256,paint)
   box(-1.504,4.383,0,.39,.052,1.316,black)
 }
}
function fittings(i){
 const {stack:x,trim,paint,accent}=fleet[i]
 const cap=i===0?.483:i===2?.405:.348
 // Flared wood-burner, straight stovepipe, and capped mountain spark arrestor.
 rim(x,3.354,0,.414,.157,iron,24)
 cyl(x,3.728,0,.294,.675,black,.261,24)
 rim(x,3.54,0,.308,.058,bronze,24)
 cyl(x,4.145,0,.266,.46,iron,cap,28)
 rim(x,4.349,0,cap+.028,.115,black,28)
 rim(x,4.397,0,cap+.045,.039,trim,28)
 if(i===0)cyl(x,4.477,0,.434,.135,iron,.335,28)
 if(i===2){
   rim(x,4.481,0,.322,.161,iron,24)
   rim(x,4.568,0,.37,.048,bronze,24)
 }
 cyl(x,4.503,0,.307,.209,black,.263,24)
 rim(x,4.603,0,.282,.07,black,24)
 rim(x,4.642,0,.216,.014,0x05080c,24)
 for(const dx of i===1?[-.3,.478]:[-.211]){
   const col=i===1?paint:brass
   rim(dx,3.363,0,.42,.118,accent,22)
   rim(dx,3.504,0,.334,.246,col,24)
   rim(dx,3.612,0,.362,.044,trim,24)
   ball(dx,3.63,0,.656,.418,.656,col)
   rim(dx,3.825,0,.124,.045,trim,14)
 }
 // Bell hanging between the two cheeks of its yoke.
 const bx=i===1?1.177:.815
 rim(bx,3.391,0,.281,.085,bronze)
 for(const s of pair){
   box(bx,3.652,.238*s,.053,.516,.058,black)
   axle(bx,3.883,.237*s,.068,.072,brass,12)
 }
 axle(bx,3.88,0,.041,.48,bronze)
 rim(bx,3.84,0,.052,.078,bronze)
 cyl(bx,3.687,0,.172,.301,brass,.08,20)
 rim(bx,3.543,0,.202,.043,bright)
 ball(bx,3.492,0,.075,.089,.085,bronze)
 for(const k of pair){
   rim(-.582,3.592,k*.275,.055,.526,brass,12)
   rim(-.582,3.75,k*.275,.085,.052,bronze,12)
   rim(-.582,3.89,k*.275,.075,.16,trim,12)
 }
}
function pilot(i){
 box(2.591,1.196,0,.247,.342,2.72,red)
 box(2.685,1.383,0,.184,.082,2.79,steel)
 for(const side of pair){
   barrel(2.775,1.197,.864*side,.131,.244,black,16)
   barrel(2.886,1.197,.864*side,.176,.089,steel,16)
   barrel(2.936,1.197,.864*side,.137,.024,iron,16)
   for(let j=0;j<5;j++)barrel(2.723,1.299,side*(.181+.24*j),.032,.03,silver,8)
   beam(V(3.041,.252,0),V(2.854,.252,side*1.31),.134,.132,i===1?0x741816:red)
   beam(V(2.824,.251,side*1.24),V(2.285,1.089,side*1.233),.083,.105,iron)
 }
 for(let j=-7;j<=7;j++){
   const z=j*.177
   beam(V(2.675,1.077,z*.92),V(3.046-.144*Math.abs(z),.256,z),.082,.063,i===1?0x8e1d21:red)
 }
 box(2.778,.923,0,.434,.145,.227,black)
 barrel(2.979,.952,0,.109,.166,iron,10)
 // Cast knuckle and its upright locking pin.
 box(3.079,.962,-.067,.171,.166,.162,iron)
 box(3.13,.962,.011,.092,.151,.164,iron)
 box(3.056,.962,.121,.102,.148,.067,steel)
 rim(3.061,.966,-.076,.041,.211,bronze,10)
 rim(3.061,1.081,-.076,.059,.033,silver,10)
}
function feedPipes(k,tank){
 // Steam supply bends back into the boiler and down to the cylinder.
 const z=k*.981
 for(const x of [1.457,1.656]){
   rim(x,1.796,z,.058,1.092,bronze,12)
   ball(x,2.341,z,.145,.145,.145,brass)
   axle(x,2.341,k*.919,.063,.144,bronze,12)
   axle(x,2.341,k*.958,.099,.047,brass,12)
   rim(x,1.48,z,.094,.097,black,12)
   barrel(x+.191,1.231,z,.075,.462,bronze,12)
   rim(x+.39,1.168,z,.079,.182,iron,12)
 }
 const from=tank?1.136:-.724
 barrel((from+1.862)/2,1.796,k*.886,.066,1.862-from,bronze,12)
 for(const x of [from,1.862]){
   ball(x,1.796,k*.886,.147,.147,.147,brass)
   axle(x,1.796,k*.766,.066,.243,bronze,12)
   axle(x,1.796,k*.747,.102,.055,brass,12)
 }
 if(!tank){
   barrel(.282,2.042,1.006*k,.066,2.061,bronze,10)
   for(const x of [-.742,1.309]){
     ball(x,2.042,k*1.006,.154,.154,.154,bronze)
     axle(x,2.042,k*.921,.069,.201,bronze,12)
     axle(x,2.042,k*.884,.105,.042,brass,14)
   }
   for(const x of [-.58,.21,1.224])barrel(x,2.042,k*1.006,.092,.079,brass,12)
   axle(.21,2.042,k*1.094,.04,.181,steel,10)
   for(let j=0;j<5;j++)box(.21,2.042,k*1.194,.263,.037,.043,red,0,0,j*PI/5)
   axle(.21,2.042,k*1.226,.061,.052,brass,10)
 }
}
function locomotive(i){
 const spec=fleet[i],{paint,accent,trim}=spec
 const g=new T.Group()
 g.name=spec.name+' No. '+spec.no
 underframe(true,paint)
 cab(i)
 const h=2.436
 barrel(.502,h,0,.951,2.722,paint,40)
 barrel(2.087,h,0,.956,.891,iron,40)
 for(const x of [-.684,.076,.842,1.612,2.448]){
   barrel(x,h,0,.975,.101,x>1.62?black:accent,40)
   barrel(x+.013,h,0,.983,.043,trim,40)
 }
 for(const k of pair){
   // Pipework, running board, reversing lever and steam cylinders.
   box(.891,1.489,1.119*k,3.566,.097,.48,iron)
   box(.891,1.504,1.357*k,3.577,.048,.049,trim)
   barrel(.848,2.738,k*.995,.033,3.32,brass,10)
   feedPipes(k,i===2)
   for(const x of [-.523,.129,.962,1.556,2.255]){
     axle(x,2.738,k*.934,.043,.191,steel,8)
     barrel(x,2.738,k*.995,.052,.06,bronze,10)
   }
   if(i===2){
     box(.2,1.946,k*.981,1.938,.802,.53,paint)
     box(.2,2.359,k*.981,2.002,.057,.57,accent)
     box(.2,1.674,k*1.252,1.892,.042,.032,brass)
     rim(.655,2.411,k*1.07,.171,.091,black,14)
     for(let j=-5;j<=5;j++)axle(.2+j*.166,2.275,1.25*k,.021,.032,trim,6)
   }
   for(let j=0;j<12;j++){
     const a=(j-5.5)*.201
     axle(1.72,2.436+.943*sin(a),k*.959*cos(a),.026,.054,steel,6)
   }
   const z=k*(i===2?1.28:1.058)
   box(.366,2.454,z,1.779,.303,.056,trim)
   emblem(spec,false,.366,2.454,z+.034*k,1.758,.249,k===1?0:PI)
   barrel(2.164,.844,k*1.187,.302,.831,iron,20)
   for(const x of [1.778,2.5])barrel(x,.844,k*1.187,.322,.061,steel,20)
   barrel(2.594,.844,k*1.187,.251,.062,black,20)
   barrel(2.637,.844,k*1.187,.112,.052,bronze,12)
   for(let j=0;j<7;j++)barrel(2.635,.844+.199*cos(TAU*j/7),k*1.187+.199*sin(TAU*j/7),.024,.022,silver,6)
   for(let j=0;j<2;j++)box(1.33,.734+.222*j,k*1.369,.92,.041,.064,steel)
   beam(V(2.53,1.475,1.176*k),V(1.921,2.381,k*.824),.054,.062,bronze)
 }
 // Stepped smokebox door, dog clamps, wheel latch and enamel number plate.
 barrel(2.53,h,0,.912,.112,black,40)
 barrel(2.589,h,0,.836,.057,steel,40)
 barrel(2.636,h,0,.796,.076,iron,40)
 barrel(2.676,h,0,.651,.071,black,40)
 for(let j=0;j<16;j++){
   const a=TAU*j/16
   const y=h+.719*cos(a),z=.719*sin(a)
   box(2.702,y,z,.056,.173,.063,0x545656,0,a)
   barrel(2.744,y,z,.044,.056,silver,8)
 }
 for(const k of pair){
   box(2.732,h+.283*k,-.541,.075,.069,.396,steel)
   rim(2.744,h+.283*k,-.719,.049,.168,bronze,10)
 }
 barrel(2.728,h,0,.396,.111,brass,28)
 barrel(2.793,h,0,.351,.033,0x651e17,28)
 emblem(spec,true,2.814,h,0,.541,.311,PI/2)
 const ly=3.465
 box(2.384,3.312,0,.487,.238,.259,black)
 barrel(2.561,ly,0,.32,.482,bronze,28)
 barrel(2.76,ly,0,.343,.121,trim,28)
 barrel(2.823,ly,0,.278,.047,black,28)
 const bulb=finish(new T.CylinderGeometry(.234,.234,.023,28),new T.MeshBasicMaterial({color:0xfff5c9}))
 batch(bulb,0xffffff,2.856,ly,0,1,1,1,0,0,PI/2)
 fittings(i);pilot(i)
 assemble(g,'Boiler and cab')
 return g
}
const hubs=new Map()
function wheelModel(driver,color){
 const key=driver?color:'coach'
 if(hubs.has(key))return hubs.get(key)
 const r=driver?.739:.54
 const tread=new T.CylinderGeometry(r,r,.252,28,1,true)
 const ring=new T.RingGeometry(r*.798,r,28)
 const thin=new T.RingGeometry(.951*r,r,28)
 for(const k of pair){
   batch(tread,steel,0,0,k*1.048,1,1,1,0,PI/2)
   for(const side of pair){
     batch(ring,side===k?color:iron,0,0,k*1.048+side*.126,1,1,1,side===1?0:PI)
   }
   batch(ring,iron,0,0,k*.909,1.05,1.05,1,k===1?0:PI)
   batch(thin,silver,0,0,k*1.176,1,1,1,k===1?0:PI)
   // The two crank pins are a quarter turn apart.
   const a=k*PI/4
   for(let j=0;j<(driver?7:5);j++)box(0,0,1.09*k,r*1.76,.061,.134,color,0,0,a+j*PI/(driver?7:5))
   axle(0,0,k*1.078,r*.256,.29,iron)
   axle(0,0,k*1.224,r*.209,.053,brass,16)
   axle(0,0,k*1.251,r*.11,.035,steel,10)
   if(driver){
     for(let j=-2;j<=2;j++){
       const angle=a+j*.267
       box(-.484*cos(angle),-.484*sin(angle),1.143*k,.266,.158,.135,iron,0,0,angle)
     }
     box(.162*cos(a),.162*sin(a),1.165*k,.367,.135,.1,color,0,0,a)
     axle(.31*cos(a),.31*sin(a),k*1.22,.117,.098,bronze,14)
   }
 }
 axle(0,0,0,.107,2.1,iron,12)
 const wheel=assemble(null,'Wheelset')
 hubs.set(key,wheel)
 return wheel
}
function gear(g,i,engine){
 const radius=engine?.739:.54,H=radius+.064
 const wheels=[],cranks=[]
 const xs=engine?[-1.871,-.28,1.311]:[-1.689,1.689]
 for(const x of xs){
   const set=wheelModel(engine,engine?fleet[i].paint:iron).clone()
   set.position.set(x,H,0)
   wheels.push(set);g.add(set)
 }
 if(engine)for(const k of pair){
   box(0,0,0,3.225,.129,.094,silver)
   box(0,0,.05*k,3.117,.049,.008,0x4a4840)
   for(const x of [-1.591,0,1.591]){
     axle(x,0,0,.126,.138,steel,16)
     axle(x,0,k*.083,.069,.058,bronze,10)
   }
   const side=assemble(g,'Coupling rod')
   box(.779,0,0,1.558,.096,.073,silver)
   box(.787,0,.04*k,1.375,.032,.009,iron)
   for(const x of [0,1.558]){
     axle(x,0,0,.109,.096,iron,12)
     axle(x,0,.049*k,.075,.049,brass,8)
   }
   const link=assemble(g,'Connecting rod')
   box(0,0,0,.201,.16,.142,steel)
   barrel(.25,0,-.127*k,.049,.534,silver,10)
   const shoe=assemble(g,'Crosshead')
   cranks.push({side,link,shoe,k})
 }
 return distance=>{
   const angle=-distance/radius
   for(const wheel of wheels)wheel.rotation.z=angle
   for(const {side,link,shoe,k} of cranks){
     const phase=angle+k*PI/4
     const x=-.28+.31*cos(phase),dy=.31*sin(phase)
     side.position.set(x,H+dy,k*1.318)
     link.position.set(x,H+dy,k*1.442)
     // Fixed-length rod drives a piston constrained to its slide bars.
     link.rotation.z=-Math.asin(dy/1.558)
     shoe.position.set(x+Math.sqrt(1.558**2-dy**2),H,k*1.37)
   }
 }
}
function coach(i,number,tail){
 const {coach,trim,accent}=fleet[i]
 const wood=0x713822
 underframe(false,accent,tail)
 coat('oak',0,1.751,0,5.118,.713,2.496,coach)
 box(0,2.117,0,5.171,.106,2.577,trim)
 box(0,3.498,0,5.186,.287,2.561,coach)
 box(0,3.681,0,5.266,.085,2.683,accent)
 box(0,3.754,0,5.216,.089,2.46,wood)
 for(const s of pair){
   // Vestibules, end windows and a recessed gangway door.
   const end=s*2.49
   box(end,2.825,0,.146,1.545,2.492,accent)
   coat('oak',s*2.594,2.419,0,.095,2.033,.768,wood)
   for(const z of [-.826,0,.826]){
     box(s*2.648,2.834,z,.053,.861,.625,ivory)
     coat('blue',s*2.681,2.834,z,.036,.743,.497)
   }
   box(s*2.695,2.299,.281,.06,.046,.113,brass)
   box(0,3.34,s*1.254,5.159,.103,.085,ivory)
   box(0,3.556,s*1.29,5.113,.031,.036,trim)
   box(0,1.506,s*1.27,5.12,.036,.052,trim)
   box(0,1.948,s*1.27,5.12,.033,.052,trim)
   for(let j=-2;j<=2;j++){
     const x=j*.981
     batch(glass,0xffffff,x,2.766,s*1.216,.851,1.143,.037)
     box(x,3.149,s*1.274,.936,.054,.057,wood)
     box(x,2.169,s*1.275,.934,.062,.077,ivory)
     box(x,1.724,s*1.255,.854,.329,.033,accent)
     if(j===0)emblem({no:String((i+1)*100+number+8)},true,x,1.723,s*1.278,.401,.243,s===1?0:PI)
     for(const k of pair){
       box(x+k*.444,2.741,s*1.258,.063,1.107,.087,ivory)
       box(x+k*.482,2.752,s*1.189,.046,1.193,.136,wood)
       box(x+k*.401,1.724,s*1.278,.023,.303,.025,trim)
     }
     box(x,2.042,s*.718,.826,.294,.792,0x73352a)
     box(x-.353,2.279,s*.718,.144,.896,.781,leather)
     const kind=(j+number*3+8+(s===1?1:0))%4
     if((j+s+number)%3!==0)crew(x+.038,2.224-.058*(kind%2),s*.793,s,false,kind)
     if(j%2===0)coat('light',x,3.468,s*.712,.236,.185,.177,0xffcf71)
   }
   for(const end of pair){
     box(2.493*end,2.773,1.206*s,.144,1.333,.144,coach)
     box(2.394*end,1.989,1.339*s,.044,.992,.052,brass)
     for(let j=0;j<2;j++)box(2.357*end,.754+.286*j,1.283*s,.482,.044,.294,steel)
   }
   for(let k=-1;k<=1;k++)box(.21*k,3.417,s*1.115,.035,.071,.039,bright)
 }
 roof(0,3.977,5.523,2.842,trim)
 if(i===0){
   box(0,4.083,0,4.161,.176,.876,accent)
   box(0,4.218,0,4.283,.105,1.079,iron)
   for(const s of pair)for(let j=-5;j<=5;j++)box(.358*j,4.098,.442*s,.242,.093,.025,0xbd9145)
 }else for(const x of [-1.79,-.589,.589,1.79])vent(x,4,.119)
}
function freight(i){
 const {accent,trim}=fleet[i]
 underframe(false,accent,false)
 coat('oak',0,1.468,0,5.17,.172,2.469,0x936038)
 for(let j=-4;j<=4;j++)box(0,1.559,j*.254,5.06,.012,.016,0x51331e)
 for(const s of pair){
   for(let j=0;j<3;j++){
     const y=1.633+j*.203
     coat('oak',0,y,1.209*s,5.098,.186,.103,j===1?0xbc8051:0x9b5c32)
     coat('oak',2.512*s,y,0,.083,.186,2.367,0x895232)
   }
   for(let k=-2;k<=2;k++){
     const x=k*1.195
     box(x,1.791,1.284*s,.113,.885,.065,black)
     box(x,1.858,1.324*s,.073,.69,.05,steel)
     for(let j=0;j<3;j++)axle(x,1.624+j*.22,1.37*s,.028,.047,iron,7)
   }
   for(const k of pair){
     const x=k*1.995
     box(x,1.758,1.299*s,.351,.307,.047,accent)
     box(x,1.786,1.33*s,.107,.101,.037,trim,0,0,PI/4)
   }
   box(0,2.181,1.221*s,5.202,.057,.155,iron)
   box(2.516*s,2.181,0,.124,.057,2.538,iron)
 }
}
function suspension(){
 for(const s of pair){
   for(const x of [-1.689,1.689]){
     for(let j=0;j<3;j++)box(x,1.005-.075*j,1.224*s,1.116-.185*j,.052,.105,j===0?steel:iron)
     box(x,.745,1.241*s,.219,.546,.16,iron)
     axle(x,.604,1.345*s,.147,.128,steel,14)
     axle(x,.604,1.422*s,.091,.059,black,8)
   }
   box(0,.774,.997*s,1.58,.562,.41,black)
   box(0,.836,1.228*s,1.486,.031,.064,steel)
   for(const k of pair)beam(V(1.137*k,1.091,1.239*s),V(.581*k,.412,1.239*s),.047,.06,iron)
   box(0,.412,1.239*s,1.183,.06,.057,iron)
 }
}
export function rollingStock(i,count){
 const cars=[],motion=[]
 for(let n=0;n<count;n++){
   const g=n?new T.Group():locomotive(i)
   if(n){
     if(n===1)freight(i)
     else coach(i,n,n===count-1)
     suspension()
     assemble(g,n===1?'Goods wagon':'Passenger coach')
   }
   motion.push(gear(g,i,n===0))
   cars.push(g)
 }
 return {cars,roll:distance=>{for(const drive of motion)drive(distance)}}
}
