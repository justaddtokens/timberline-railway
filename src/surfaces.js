import {farmMap,pastureShader} from './farmground.js'
import {T,clamp,smooth,mix} from './world.js'

// Periodic value noise shared by the rock profiles and the ground material.
const field=new Float32Array(256*256)
let seed=398453
for(let i=0;i<field.length;i++)field[i]=(seed=seed*16807%2147483647)/2147483647
export function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j)
 const a=(i&255),b=((i+1)&255),c=(j&255)*256,d=((j+1)&255)*256
 return mix(mix(field[c+a],field[c+b],u),mix(field[d+a],field[d+b],u),v)
}
const maps={},styles=new Map()
export async function loadLandscape(onTile){
 const loader=new T.TextureLoader()
 const tiles=Object.entries(__LANDSCAPE__)
 let ready=0
 await Promise.all(tiles.map(async ([name,url])=>{
   const map=await loader.loadAsync(url).catch(()=>{throw new Error('Could not open '+name+'.png. Check the game files or your connection.')})
   map.colorSpace=T.SRGBColorSpace
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=4
   maps[name]=map
   onTile?.(++ready,tiles.length)
 }))
 maps.sky.anisotropy=1
 const n=512,data=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=4*(x+y*n)
   const a=noise(x*.017,y*.017),b=noise(x*.067,y*.067),c=noise(x*.25,y*.25)
   data[i]=255*(a*.53+b*.29+c*.18)
   data[i+1]=255*noise(x*.125+42,y*.125)
   data[i+2]=255*noise(x*.89,y*.91)
   data[i+3]=255
 }
 const map=maps.grit=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
}
export const texture=name=>maps[name]
export function stonework(kind){
 if(styles.has(kind))return styles.get(kind)
 const shared=kind==='farmland',ranch=shared||kind==='pasture',mill=shared||kind==='windfield',grass=kind==='land'||ranch||mill
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:grass||kind==='mesa'||kind==='peak'})
 mat.name=kind
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=shader=>{
   const vars='varying vec3 wpos; varying vec3 wnorm;\n'
   shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      wpos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      wnorm=normalize(mat3(instanceMatrix)*normal);
    #else
      wpos=(modelMatrix*vec4(position,1.)).xyz;
      wnorm=normal;
    #endif
   `)
   for(const k of ['grit','granite','sandstone','meadow'])shader.uniforms[k]={value:maps[k]}
   if(ranch)shader.uniforms.plot={value:farmMap()}
   if(mill)shader.uniforms.millPlot={value:farmMap(true)}
   shader.fragmentShader=vars+`
   ${ranch||mill?'uniform sampler2D plot,millPlot;':''}
   uniform sampler2D granite,sandstone,meadow,grit;
   vec3 strata(sampler2D rock,vec3 p,vec3 w){
     return texture2D(rock,p.zy).rgb*w.x+texture2D(rock,p.xz).rgb*w.y+texture2D(rock,p.xy).rgb*w.z;
   }
   `+shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 p=wpos;
     vec3 n=abs(normalize(wnorm));
     vec3 w=n*n;w*=w;w/=max(.001,w.x+w.y+w.z);
     vec3 d=texture2D(grit,p.xz*.037+p.y*vec2(.012,.021)).rgb;
     vec3 s=texture2D(grit,p.xz*.152-p.y*vec2(.034,.047)).rgb;
     vec3 q=p+vec3(0.,1.15*sin(p.x*.129+p.z*.091)+.38*d.x,0.);
     float grain=.70+.25*d.x+.24*s.g+.24*s.b+.17*d.z;
     ${kind==='mesa'||kind==='rust'?`
       vec3 layers=strata(sandstone,q/vec3(16.,13.,16.),w);
       float beds=.82+.16*sin(q.y*1.33+1.6*d.x)+.15*smoothstep(.52,.81,d.x);
       diffuseColor.rgb*=layers*grain*beds;
     `:grass?`
       float dry=smoothstep(76.,106.,p.x+8.*sin(p.z*.17)+d.r*9.)*(1.-smoothstep(18.,44.,p.z))*(1.-smoothstep(19.,41.,p.y));
       float steep=1.-smoothstep(.22,.72,n.y+.32*(d.r-.5)+.23*(s.g-.5));
       float bench=smoothstep(.28,.75,d.r+.27*s.g+.08*sin(.53*p.y+p.x*.14));
       steep*=1.-.74*bench*smoothstep(.21,.51,n.y)*(1.-smoothstep(46.,79.,p.y));
       // Bare rock on steep faces. Keep tufted grass on ledges, without
       // stretching the top-down meadow texture into vertical streaks.
       float scarp=1.-smoothstep(.35,.72,n.y+.17*(s.r-.5)+.12*(d.b-.5));
       float cliff=max(max(scarp,steep),smoothstep(61.,97.,p.y+15.*(d.r-.5)));
       float cap=smoothstep(95.,113.,p.y+29.*(d.x-.5)+6.*s.y+7.*sin(.221*p.x+p.z*.079))*
             smoothstep(.31,.72,n.y+.15*d.y+.092*s.x+.0023*max(0.,p.y-110.));
       float vein=texture2D(grit,vec2(p.x*.041+p.z*.008,p.y*.006)).r;
       float drift=smoothstep(102.,134.,p.y+41.*(vein-.43)+12.*(s.x-.4));
       cap=max(cap,drift*smoothstep(.11,.39,n.y+.23*(d.x-.4)));
       cap*=.09+.91*smoothstep(.10,.32,n.y+.21*(vein-.5));
       // A windblown apron around the ski landing, high above the valley.
       float skiBowl=length((p.xz-vec2(5.,-138.))*vec2(.83,.61));
       float crust=1.-smoothstep(7.,13.1,skiBowl+3.1*(d.r-.5)+.91*(s.g-.53));
       cap=max(cap,crust*smoothstep(85.,88.,p.y)*smoothstep(.52,.86,n.y));
       vec3 wall=strata(granite,p/vec3(24.,32.,24.),w)*(.46+.65*d.r+.21*s.y);
       wall*=.74+.41*vein;
       vec3 meadowColor=mix(texture2D(meadow,p.xz*.096+p.y*.018).rgb,
                            strata(meadow,p/9.1,w),1.-smoothstep(.53,.88,n.y));
       steep=max(steep,(1.-smoothstep(1.3,5.2,p.y))*.85);
       meadowColor*=.57+.56*d.x+.17*s.g;
       vec3 alpine=mix(meadowColor*vec3(1.39,1.23,1.03),wall*vec3(.7,.72,.77),cliff);
       vec3 redRock=strata(sandstone,q/15.,w);
       vec3 arid=mix(vec3(.49,.239,.091)*(.72+.54*d.r+.17*s.z),redRock*1.07,max(steep,.35*d.y));
       vec3 bed=mix(alpine,arid,dry);
       bed=mix(bed,mix(vec3(.26,.217,.155),vec3(.51,.36,.2),dry)*(.88+.26*d.x),1.-smoothstep(.2,2.2,p.y+1.7*(d.x-.5)));
       { ${ranch?pastureShader:''} }
       { ${mill?pastureShader.replace('248.,-56.','172.,-18.').replace('texture2D(plot,','texture2D(millPlot,'):''} }
       diffuseColor.rgb*=mix(bed*grain,vec3(.85,.925,1.)*(.86+.23*s.x),cap);
     `:`
       vec3 wall=strata(granite,p/13.3,w);
       float moss=smoothstep(.56,.92,n.y+.51*(d.x-.5))*(1.-smoothstep(62.,89.,p.y));
       vec3 bed=mix(wall,texture2D(meadow,p.xz*.19).rgb,moss*.69);
       float snow=smoothstep(107.,123.,p.y+11.*(d.x-.5))*smoothstep(.21,.6,n.y+.12*s.y);
       diffuseColor.rgb*=mix(bed*grain,vec3(.89,.94,1.),snow);
     `}
   `)
 }
 styles.set(kind,mat)
 return mat
}
export function dress(object,type){
 const old=object.material
 object.material=stonework(type)
 old.dispose()
 return object
}
