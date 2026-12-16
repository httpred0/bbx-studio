import {mkdir,copyFile,readFile,writeFile,cp,access} from 'node:fs/promises'

const original=process.argv.includes('--original')
const output=original?'dist-original':'dist'
const parts=JSON.parse(await readFile('assets/parts.json','utf8'))
const files=new Set()
for(const [key,[,draws]] of Object.entries(parts)){
  if(!draws.length)throw Error('Empty part '+key)
  for(const [mesh,texture] of draws){
    files.add(mesh)
    if(texture)files.add(texture)
  }
}
await Promise.all([...files].map(name=>access('assets/'+name)))
await mkdir(output+'/ui',{recursive:true})
for(const file of ['studio.css','studio.js','catalog.js','controls.js','webgl.js','x-tower.png']){
  await copyFile('ui/'+file,output+'/ui/'+file)
}
await cp('ui/bladers',output+'/ui/bladers',{recursive:true})
await cp('assets',output+'/assets',{recursive:true})
const colors=original?{}:JSON.parse(await readFile('ui/physical.json','utf8'))
const stock=original?{}:JSON.parse(await readFile('ui/stock-colors.json','utf8'))
const archive=JSON.parse(await readFile('archive/evo-stock.json','utf8'))
const donors={}
const data=original?archive:{names:archive.names,ids:[],sets:[]}
const colorKey=(key,color)=>key+'_real_'+color.replaceAll(/[- ]/g,'')
if(!original){
  for(const part of Object.keys(data.names)){
    for(const color of Object.keys(colors[part]))data.ids.push(colorKey(part,color))
  }
  data.photos=JSON.parse(await readFile('ui/photo-catalog.json','utf8'))
  await cp('ui/photos',output+'/ui/photos',{recursive:true})
  data.products={}
  const seen=new Set()
  for(const [group,id,keys] of archive.sets){
    if(!stock[id])continue
    const combo=keys.map((key,i)=>{
      const part=key.split('_').slice(0,-2).join('_')
      const physical=colorKey(part,stock[id][i])
      if(!data.ids.includes(physical))throw Error('Unknown physical color '+physical)
      donors[physical]??=key
      return physical
    })
    if(seen.has(combo.join()))continue
    seen.add(combo.join())
    data.sets.push([group,id,combo])
  }
  // Map verified material slots before falling back to a simulated finish.
  const materials=JSON.parse(await readFile('ui/materials.json','utf8'))
  Object.assign(donors,materials)
  const used=new Set()
  for(const [id,source] of Object.entries(donors)){
    if(!data.ids.includes(id)||!parts[source]||!source.startsWith(id.split('_real_')[0]+'_'))
      throw Error('Invalid material mapping '+id+' / '+source)
    if(used.has(source))throw Error('Two physical colors reuse '+source)
    used.add(source)
  }
  const releases=JSON.parse(await readFile('ui/releases.json','utf8'))
  for(const {products,parts:combo} of releases){
    for(const id of combo)if(!data.ids.includes(id))throw Error('Invalid release '+id)
    const match=data.sets.find(s=>s[2].join()===combo.join())
    const id=match?.[1]||'release-'+combo.join('-')
    data.products[id]=products
    if(!match)data.sets.push(['Physical',id,combo])
  }
}
const catalog=await readFile('ui/catalog.js','utf8')
await writeFile(output+'/ui/catalog.js',catalog.replace(/^const data=.*$/m,()=> 'const data='+JSON.stringify(data)))
console.log(output,data.sets.length,'combos',data.ids.length,'choices')
await writeFile(output+'/ui/retail.js','const stockDonors='+JSON.stringify(donors)+';const physicalColors='+JSON.stringify(colors)+';\n'+await readFile('ui/retail.js','utf8'))
const html=(await readFile('index.html','utf8'))
  .replace(/<style id="localTower">.*?<\/style>/,'')
  .replace(/<script type="application\/json" id="localPortraits">.*?<\/script>/,'')
  .replace(/<img id="model"[^>]*>/,'<canvas id="model" src="webgl" width="960" height="960" aria-label="3D Beyblade"></canvas>')
  .replace('<script src="/ui/studio.js">','<script src="/ui/retail.js"></script><script src="/ui/webgl.js"></script><script src="/ui/studio.js">')
await writeFile(output+'/index.html',html)
console.log('Ready:',Object.keys(parts).length,'parts and variants,',files.size,'shared assets')
