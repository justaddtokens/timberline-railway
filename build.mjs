import {build} from 'esbuild'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {parse} from 'node:path'

const web=process.argv.includes('--web')
const output=new Map()
function asset(name,bytes){
 const {name:base,ext}=parse(name)
 const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16)
 const dest='assets/'+base+'-'+hash+ext
 output.set(dest,bytes)
 return '/'+dest
}

// The desktop edition works from file://. On the web, the browser can
// download textures in parallel and reuse unchanged assets across builds.
const tiles=Object.fromEntries(fs.readdirSync('src/textures').filter(n=>n.endsWith('.png')).map(name=>{
 const bytes=fs.readFileSync('src/textures/'+name)
 return [parse(name).name,web?asset(name,bytes):'data:image/png;base64,'+bytes.toString('base64')]
}))
function audio(name){
 const bytes=fs.readFileSync('src/sounds/'+name)
 return JSON.stringify(web?{url:asset(name,bytes)}:bytes.toString('base64'))
}
const define={__WEB__:String(web),__LANDSCAPE__:JSON.stringify(tiles),__WHISTLE__:audio('whistle.mp3'),__MUSIC__:audio('curious-world.mp3')}
const js=await build({define,entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true})
// Keep the first paint independent of the game bundle, network and WebGL.
const page=fs.readFileSync('src/view.html','utf8')
 .replace('<!--POSTER-->',()=>fs.readFileSync('src/poster.svg','utf8'))
 .replace('<!--EXPRESS-->',()=>fs.readFileSync('src/express.svg','utf8'))
const license=[
 'Timberline Railway code',
 fs.readFileSync('LICENSE','utf8'),
 'Separate media rights: https://github.com/justaddtokens/timberline-railway#license-and-remixing',
 'Three.js',
 fs.readFileSync('node_modules/three/LICENSE','utf8')
].join('\n')
if(web){
 const script=asset('railway.js',Buffer.from('/*\n'+license+'*/\n'+js.outputFiles[0].text))
 const preload=Object.values(tiles).map(url=>'<link rel="preload" href="'+url+'" as="image" crossorigin>').join('\n')
 output.set('index.html',page.replace('</head>','<link rel="icon" href="/favicon.svg">\n'+preload+'\n</head>').replace('<!--APP-->','<script defer src="'+script+'" onerror="document.getElementById(\'loadStage\').textContent=\'Could not load the game. Check your connection.\';document.getElementById(\'retry\').hidden=false"></script>'))
 output.set('_headers',fs.readFileSync('src/_headers'))
 output.set('favicon.svg',fs.readFileSync('src/favicon.svg'))
 // Only emit the game and its own media. Never publish the workspace.
 fs.mkdirSync('dist/assets',{recursive:true})
 for(const name of fs.readdirSync('dist/assets')){
   if(/^[\w-]+-[a-f0-9]{16}\.(js|mp3|png)$/.test(name)&&!output.has('assets/'+name))fs.unlinkSync('dist/assets/'+name)
 }
 for(const [name,content] of output)fs.writeFileSync('dist/'+name,content)
 console.log('Web build ready in dist ('+output.size+' files)')
}else{
 fs.writeFileSync('Explore the Railway.html',page.replace('<!--APP-->',()=>'<script>/*\n'+license+'*/\n'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>'))
 const viewer=await build({entryPoints:['src/viewer.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true})
 const template=fs.readFileSync('src/viewer.html','utf8')
 fs.mkdirSync('Building Library',{recursive:true})
 fs.writeFileSync('Building Library/Viewer.html',template.replace('<!--APP-->',()=>'<script>/*\n'+license+'*/\n'+viewer.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>'))
}
