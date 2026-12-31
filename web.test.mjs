// Run against the local web build by default, or pass a deployed site URL.
import {chromium} from 'playwright-core'
import http from 'node:http'
import fs from 'node:fs'
import {extname} from 'node:path'
import assert from 'node:assert/strict'

let site=process.argv[2],server
const assets=fs.readdirSync('dist/assets').map(n=>'/assets/'+n)
if(!site){
 const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.mp3':'audio/mpeg','.png':'image/png'}
 server=http.createServer((req,res)=>{
   const file=req.url==='/'?'/index.html':req.url
   if(![...assets,'/index.html','/favicon.svg'].includes(file))return res.writeHead(404).end()
   res.writeHead(200,{'Content-Type':types[extname(file)]})
   fs.createReadStream('dist'+file).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 site='http://127.0.0.1:'+server.address().port
}
let browser
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 page.setDefaultTimeout(90000)
 const failures=[],loaded=new Set()
 page.on('pageerror',e=>{failures.push(e.message);console.error(e)})
 page.on('requestfailed',req=>failures.push(req.url()+' '+req.failure().errorText))
 page.on('response',r=>{
   if(r.status()>=400)failures.push(r.status()+' '+r.url())
   else if(r.ok())loaded.add(new URL(r.url()).pathname)
 })
 const home=await page.goto(site,{waitUntil:'domcontentloaded'})
 assert.equal(home.status(),200)
 await page.locator('#load').waitFor({state:'hidden'})
 await page.click('#ride')
 await page.keyboard.press('Shift+Digit5')
 await page.locator('#stationChoice').waitFor({state:'visible'})
 fs.mkdirSync('checks/hosting',{recursive:true})
 await page.screenshot({path:'checks/hosting/'+(server?'local':'live')+'-switch.jpg',quality:90})
 await page.locator('#stationTracks').getByRole('button',{name:'Mountains'}).click()
 await page.waitForFunction(()=>document.querySelector('#name small').textContent.includes('Mountains'))
 await page.locator('#stationChoice').waitFor({state:'hidden'})
 assert.equal(await page.textContent('#speed'),'5×')
 await page.waitForFunction(()=>!document.querySelector('#music').hidden&&!document.querySelector('#whistle').hidden)
 await page.screenshot({path:'checks/hosting/'+(server?'local':'live')+'.jpg',quality:90})
 assert.deepEqual(assets.filter(url=>!loaded.has(url)),[])
 assert.deepEqual(failures,[])
 console.log('Loaded '+site+' and all '+assets.length+' game assets. Rode the train onto the mountain line at 5×.')
}finally{
 await browser?.close()
 server?.close()
}
