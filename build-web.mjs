import {createHash} from 'node:crypto'
import {mkdir,copyFile,readFile,writeFile,cp,access,rm} from 'node:fs/promises'

const original=process.argv.includes('--original')
// The site has one look, Box. Stadium, the look it had before, is kept for us in looks/stadium and is not published:
// "node build-web.mjs --stadium" builds it on its own into dist-stadium, to open on this machine.
const stadium=process.argv.includes('--stadium')
// BBX_OUT builds into another folder, to check a change before it reaches the folder the local preview serves.
const output=process.env.BBX_OUT||(original?'dist-original':stadium?'dist-stadium':'dist')
const parts=JSON.parse(await readFile('assets/parts.json','utf8'))
// UX-21 has no native 8-80. Fit the eight-contact ring to the 80-height core.
if(!original){
  const [mounts,core]=parts.RA_980_00_0
  const ring=parts.RA_870_00_0[1][4]
  parts.RA_880_00_0=[mounts,core.map((draw,i)=>i===1?ring:draw)]
}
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
// Each look owns its styles. The markup, scripts, models and data are shared.
if(original||stadium)await cp('looks/stadium',output+'/ui',{recursive:true})
else{
 await cp('looks/box',output+'/ui/box',{recursive:true})
 // The stage: the page a desktop browser is sent to, which shows this site in a frame scaled to the window (stage.js).
 await copyFile('looks/box/stage.html',output+'/stage.html')
 // On a touch screen :hover stays on the last thing tapped. Every :hover of the look's stylesheets is written so that
 // it holds only while the page is not being used by touch (box.js marks the root with .touch); :where() adds nothing
 // to a selector's weight, so no rule changes rank. (hover:hover) in a media query is left as it is.
 for(const sheet of ['studio.css','paint.css','box.css']){
  const css=await readFile('looks/box/'+sheet,'utf8')
  await writeFile(output+'/ui/box/'+sheet,css.replace(/(?<!hover\s*):hover(?![\w-])/g,':hover:where(html:not(.touch) *)'))
 }
}
for(const file of ['paint.js','transfer.js','studio.js','catalog.js','controls.js','webgl.js','x-tower.png']){
  await copyFile('ui/'+file,output+'/ui/'+file)
}
await cp('ui/bladers',output+'/ui/bladers',{recursive:true})
await cp('assets',output+'/assets',{recursive:true})
const colors=original?{}:JSON.parse(await readFile('ui/physical.json','utf8'))
const stock=original?{}:JSON.parse(await readFile('ui/stock-colors.json','utf8'))
const archive=JSON.parse(await readFile('archive/evo-stock.json','utf8'))
const finishes=original?{}:JSON.parse(await readFile('ui/finishes.json','utf8'))
const donors={}
const data=original?archive:{names:archive.names,ids:[],sets:[]}
const colorKey=(key,color)=>key+'_real_'+color.replaceAll(/[- ]/g,'')
if(!original){
  // Standard CX chip shells. Artwork and color are keyed by the release.
  for(const [name,shell] of Object.entries({AFC:'Dran',NFC:'Dran',EVA:'Dran',Kid:'Fox',Tiga:'Dran'})){
    data.names['LC_'+name]=name
    parts['LC_'+name+'_00_0']=parts['LC_'+shell+'_00_0']
  }
  data.editionNames={BD_55_real_Red:'Spinosaurus',BD_39_real_Blue:'Quetzalcoatlus'}
  data.names.RA_880='8-80'
  colors.RA_880=colors['5/8-80']
  data.weights=JSON.parse(await readFile('ui/weights.json','utf8'))
  data.packages=JSON.parse(await readFile('ui/products.json','utf8'))
  await cp('ui/stickers',output+'/ui/stickers',{recursive:true})
  await copyFile('ui/workspace.js',output+'/ui/workspace.js')
  await copyFile('ui/inventory.js',output+'/ui/inventory.js')
  await copyFile('ui/deck.js',output+'/ui/deck.js')
  await copyFile('ui/stickers.js',output+'/ui/stickers.js')
  await cp('ui/brands',output+'/ui/brands',{recursive:true})
  await writeFile(output+'/assets/parts.json',JSON.stringify(parts))
  for(const part of Object.keys(data.names)){
    for(const color of Object.keys(colors[part]))data.ids.push(colorKey(part,color))
  }
  data.partPhotos=JSON.parse(await readFile('ui/part-photos.json','utf8'))
  data.assemblyPhotos=JSON.parse(await readFile('ui/assembly-photos.json','utf8'))
  for(const file of new Set([...Object.values(data.partPhotos),...Object.values(data.assemblyPhotos)]))await access('ui/part-photos/'+file)
  await cp('ui/part-photos',output+'/ui/part-photos',{recursive:true})
  data.photos=JSON.parse(await readFile('ui/photo-catalog.json','utf8'))
  await cp('ui/photos',output+'/ui/photos',{recursive:true})
  data.aliases=JSON.parse(await readFile('ui/aliases.json','utf8'))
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
    const match=data.sets.find(s=>s[2].join()===combo.join() ||
      (products.includes('TT UX-17') && s[2][0]===combo[0] && s[2][2]===combo[2]))
    if(match)match[2]=combo
    const id=match?.[1]||'release-'+combo.join('-')
    data.products[id]=products
    if(!match)data.sets.push(['Physical',id,combo])
  }
}
// A shared outer color can hide different core colors. Keep existing save IDs
// for the first finish and split only distinct pairs for the same part.
if(!original){
  for(const file of ['ratchets','bits']){
    const profiles=JSON.parse(await readFile('ui/'+file+'.json','utf8'))
    const assigned=new Map(), seen=new Set()
    for(const [,id,combo] of data.sets){
      const products=data.products[id]
      const ref=profiles[products[0]]
      if(!ref)continue
      const index=combo.indexOf(ref.key)
      if(index<0)continue
      seen.add(products[0])
      const [part]=ref.key.split('_real_')
      const variants=colors[part]
      const color=Object.keys(variants).find(c=>colorKey(part,c)===ref.key)
      const signature=ref.key+':'+ref.swatch+ref.core
      let variant=assigned.get(signature)
      if(!variant){
        const first=!ref.label&&![...assigned.values()].some(v=>v.original===ref.key)
        const label=first?color:color+' '+(ref.label||products[0].split(' ')[1])
        const key=colorKey(part,label)
        if(!first){
          if(data.ids.includes(key))throw Error('Duplicate variant '+key)
          variants[label]=[]
          data.ids.push(key)
        }
        variant={original:ref.key,key,label}
        assigned.set(signature,variant)
        finishes[key]={...ref,view:'part'}
      }
      if(variant.key!==ref.key){
        variants[color]=variants[color].filter(code=>!products.includes(code))
        variants[variant.label].push(...products)
        combo[index]=variant.key
      }
    }
    if(seen.size!==Object.keys(profiles).length)throw Error('Unmapped '+file+': '+Object.keys(profiles).filter(k=>!seen.has(k)))
  }
}
if(!original){
  // Package-specific finishes apply after resolving the base stock variants.
  const editions=JSON.parse(await readFile('ui/edition-finishes.json','utf8'))
  for(const {product,blade,key,variant,...finish} of editions){
    const matches=data.sets.filter(([,id,parts])=>data.products[id].includes(product)
      && parts[0].startsWith(blade+'_real_') && parts.includes(key))
    if(matches.length!==1)throw Error('Ambiguous edition '+product+' / '+key)
    const [,id,combo]=matches[0]
    const part=key.split('_real_')[0]
    let target=key
    if(variant){
      target=colorKey(part,variant)
      if(data.ids.includes(target))throw Error('Duplicate finish '+target)
      const originalColor=Object.keys(colors[part]).find(c=>colorKey(part,c)===key)
      const products=data.products[id]
      const remaining=colors[part][originalColor].filter(code=>!products.includes(code))
      if(!remaining.length&&!data.sets.some(s=>s!==matches[0]&&s[2].includes(key)))throw Error('Unused finish '+key)
      colors[part][originalColor]=remaining
      colors[part][variant]=products.slice()
      data.ids.push(target)
      combo[combo.indexOf(key)]=target
    }
    finishes[target]={...finish,view:data.partPhotos[target]?'part':'assembly'}
  }
  // Colors sampled from part photos, projected onto each material slot.
  // "metal" is the unpainted alloy, for shells the source model tints.
  const sampled=JSON.parse(await readFile('ui/photo-colors.json','utf8'))
  for(const [key,slots] of Object.entries(sampled)){
    if(!data.ids.includes(key)||!finishes[key]?.slots)throw Error('Unknown sampled color '+key)
    const finish=finishes[key]={...finishes[key],slots:{...finishes[key].slots}}
    for(const [slot,hex] of Object.entries(slots)){
      if(hex!=='metal'&&finish.swatch===finish.slots[slot])finish.swatch=hex
      finish.slots[slot]=hex
    }
  }
  const {audit}=await import('./audit-catalog.mjs')
  await audit(data,colors,colorKey,output)
  const unique=(values,label)=>{
    if(new Set(values).size!==values.length)throw Error('Duplicate '+label)
  }
  unique(data.ids,'part ID')
  unique(data.sets.map(s=>s[2].join()),'stock combo')
  unique(data.photos.map(p=>p.key),'photo ID')
  for(const [,id,combo] of data.sets){
    if(!data.products[id]?.length||combo.some(k=>!data.ids.includes(k)))throw Error('Invalid stock '+id)
  }
}
const catalog=await readFile('ui/catalog.js','utf8')
await writeFile(output+'/ui/catalog.js',catalog.replace(/^const data=.*$/m,()=> 'const data='+JSON.stringify(data)))
console.log(output,data.sets.length,'combos',data.ids.length,'choices')

for(const [id,profile] of Object.entries(finishes)){
  if(!data.ids.includes(id))throw Error('Unexpected finish '+id)
  const prefix=id.split('_real_')[0]
  if(profile.model&&!profile.model.startsWith(prefix+'_'))throw Error('Wrong model '+id)
  const donor=profile.model||(parts[prefix+'_00_0']?prefix+'_00_0':Object.keys(parts).find(k=>k.startsWith(prefix+'_')))
  if(profile.printSheet)await access('ui/part-photos/'+profile.printSheet)
  if(profile.printModel){
    const from=parts[profile.printModel]?.[1].filter(d=>d[3]===1&&d[1])||[]
    const to=parts[donor][1].filter(d=>d[3]===1)
    if(!profile.printModel.startsWith(prefix+'_')||!(from.length===1&&to.length===1||
        from.length&&to.every(d=>from.some(p=>p[0]===d[0]))))throw Error('Invalid print source '+id)
  }
  for(const [slot,hex] of Object.entries(profile.slots||{})){
    const draw=parts[donor]?.[1][slot]
    if(!draw||draw[3]===1||hex==='metal'&&draw[3]!==2||!/^([0-9a-f]{6}|metal)$/i.test(hex))throw Error('Invalid finish '+id+' / '+slot)
  }
}
const prints=original?{}:JSON.parse(await readFile('ui/prints.json','utf8'))
for(const [key,print] of Object.entries(prints)){
  const base=key.split('_real_')[0]
  if(!data.ids.includes(key)||!print.source)throw Error('Unknown print '+key)
  if(print.sheet)await access('ui/part-photos/'+print.photo)
  else if(print.badge==='victory'){
    if(base!=='BD_44'||parts.BD_44_00_0[1][print.centerSlot]?.[3]!==0)throw Error('Invalid badge surface')
  }else if(print.model){
    if(!print.model.startsWith(base+'_')||!parts[print.model]?.[1].filter(d=>d[3]===1)[print.layer??0]?.[1]||
      Object.entries(print.inks||{}).flat().some(c=>!/^[a-f0-9]{6}$/i.test(c)))
      throw Error('Incompatible print '+key)
  }else{
    if(!/^[A-Za-z0-9-]+[.]png$/.test(print.photo)||!(print.diameter>0&&print.diameter<=512))
      throw Error('Invalid print crop '+key)
    await access('ui/part-photos/'+print.photo)
  }
}
await writeFile(output+'/ui/retail.js','const editionPrints='+JSON.stringify(prints)+';const finishProfiles='+JSON.stringify(finishes)+';const stockDonors='+JSON.stringify(donors)+';const physicalColors='+JSON.stringify(colors)+';\n'+await readFile('ui/retail.js','utf8'))
const html=(await readFile('index.html','utf8'))
  .replace(/<style id="localTower">.*?<\/style>/,'')
  .replace(/<script type="application\/json" id="localPortraits">.*?<\/script>/,'')
  .replace(/<img id="model"[^>]*>/,'<canvas id="model" src="webgl" width="960" height="960" aria-label="3D Beyblade"></canvas>')
  .replace('<script src="/ui/studio.js">','<script src="/ui/retail.js"></script><script src="/ui/webgl.js"></script><script src="/ui/studio.js">')
const brandIcon=html.match(/<div class="logo">(<svg.*?<\/svg>)/)?.[1]
const icon=brandIcon?'<link rel="icon" href="data:image/svg+xml,'+encodeURIComponent(brandIcon.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('currentColor','#83959f'))+'">':''
const page=original?html:html.replace('<title>',icon+'<title>').replace('<body>','<link rel="stylesheet" href="/ui/paint.css"><body>').replace('</body>','<script src="/ui/paint.js"></script><script src="/ui/stickers.js"></script><script src="/ui/transfer.js"></script><script src="/ui/deck.js"></script><script src="/ui/inventory.js"></script><script src="/ui/workspace.js"></script></body>')
// The page is printed in the Box look: its own styles, fonts and script, and its own theme, which starts in light.
const boxTheme="<script>try{document.documentElement.dataset.theme=localStorage.getItem('bbxTheme-box')||'light'}catch{}</script>"
// ...and on the stage: the first thing the page does on a desktop is hand itself over to stage.html (looks/box/stage.js).
// Ahead of both: what was saved at the site's old address is handed over to the new one (looks/box/carry.js).
const carryScript=original||stadium?'':'<script>'+(await readFile('looks/box/carry.js','utf8')).replace(/^\s*\/\/.*$/gm,'').replace(/\n\s*\n+/g,'\n').replaceAll('</script','<\\/script')+'</script>'
const stageScript=original||stadium?'':'<script>'+(await readFile('looks/box/stage.js','utf8')).replace(/^\s*\/\/.*$/gm,'').replace(/\n\s*\n+/g,'\n').replaceAll('</script','<\\/script')+'</script>'
const publicSite='https://bbx-station.vercel.app/'
const shareImage=publicSite+'ui/box/bbx-share.jpg'
const description='Build and paint Beyblade X combos in 3D, track your parts and plan your next deck.'
const previewTags=`
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BBX Station">
<meta property="og:title" content="BBX Station">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${publicSite}">
<meta property="og:image" content="${shareImage}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="BBX Station: Aero Pegasus 3-70A in the 3D viewer">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="BBX Station">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${shareImage}">`
const boxPage=original||stadium?'':page
  .replace('</title>', '</title>'+previewTags)
  .replace('<html lang="en"','<html lang="en" data-look="box"')
  .replace(/<script>try\{document\.documentElement\.dataset\.theme=localStorage\.getItem\('bbxTheme'\)\|\|'dark'\}catch\{\}<\/script>/,()=>carryScript+boxTheme+stageScript)
  .replace(/<link href="https:\/\/fonts\.googleapis[^>]*>/,'<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..900;1,62..125,400..900&family=Inter+Tight:wght@500;600;700&family=Noto+Sans+JP:wght@900&family=Covered+By+Your+Grace&display=swap" rel="stylesheet">')
  .replace('/ui/studio.css','/ui/box/studio.css').replace('/ui/paint.css"','/ui/box/paint.css"><link rel="stylesheet" href="/ui/box/box.css"')
  .replace('</body>','<script src="/ui/box/box.js"></script><script src="/ui/box/audio.js"></script></body>')
const site=boxPage||page
// The handover must reach the page whole: the replacements above could land inside it.
if(boxPage&&!boxPage.includes(carryScript))throw Error('The handover script was altered')
if(boxPage&&(!boxPage.includes('data-look="box"')||!boxPage.includes('bbxTheme-box')||!boxPage.includes('/stage.html#')||!boxPage.includes('box.css')||!boxPage.includes('box.js')))throw Error('The Box page was not generated')
const versioned=new Map()
for(const [,path] of site.matchAll(/(?:src|href)="(\/ui\/[^"]+\.(?:js|css))"/g)){
 const hash=createHash('sha256').update(await readFile(output+path)).digest('hex').slice(0,12)
 versioned.set(path,path+'?v='+hash)
}
// Addresses the site no longer has ("/stadium/", "/box/", "/package/", "/futurista/") may still be here from an older build.
if(!original&&!stadium){
  for(const folder of ['stadium','box','package','futurista'])await rm(output+'/'+folder,{recursive:true,force:true})
  for(const file of ['studio.css','paint.css'])await rm(output+'/ui/'+file,{force:true})
}
await writeFile(output+'/index.html',site.replace(/((?:src|href)=")(\/ui\/[^"]+\.(?:js|css))"/g,(_,attr,path)=>attr+versioned.get(path)+'"'))
console.log('Ready:',Object.keys(parts).length,'parts and variants,',files.size,'shared assets')
