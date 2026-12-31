// Run with npm run export:shops. Use the same CanvasTexture path as the game.
import fs from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

import {lots} from './src/lots.js'
const full=process.argv.includes('--all')
const target=full?'Building Library':'Shop Models'
const names=['Station Bakery','Citrus Market','Summit Books','Pier Cafe']
if(full)names.push(...lots.map(p=>p.name))
const catalog=[]
fs.mkdirSync(target,{recursive:true})
const client=await build({
  entryPoints:['src/export-models.js'],bundle:true,write:false,format:'iife',
  platform:'browser',target:'es2020'
})
const browser=await chromium.launch({headless:true,channel:'chrome'})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:client.outputFiles[0].text})
  for(const name of names){
    const result=await page.evaluate(title=>window.exportShop(title),name)
    const buffer=Buffer.from(result.bytes,'base64')
    fs.writeFileSync(target+'/'+name+'.glb',buffer)
    const plan=lots.find(p=>p.name===name)
    const role=plan?(plan.goods||'residential'):'signature shop'
    catalog.push([name,plan?.area||['town','town','ridge','harbor'][names.indexOf(name)],role,result.triangles,result.maps])
    console.log(name,result.triangles,'triangles,',result.maps,'surface maps,',buffer.length,'bytes')
  }
  if(full)fs.writeFileSync(target+'/Catalog.csv',['Name,Area,Use,Triangles,Textured meshes',...catalog.map(row=>row.join(','))].join('\n')+'\n')
}finally{
  await browser.close()
}
