import {readFile,writeFile} from 'node:fs/promises'
const json=async file=>JSON.parse(await readFile('ui/'+file+'.json','utf8'))
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const base=k=>k.split('_real_')[0]
const url=id=>'https://beyblade.phstudy.org/p/en-US/Series/'+id+'.html'

export async function audit(data,colors,colorKey,output){
 const aliases=data.regionalNames=await json('regional-names')
 const refs=await json('catalog-references')
 const related={'Yell Kong':'Wyvern Gale','Clamp Crab':'Wyvern Gale','Gust Bat':'Whale Wave','Hack Viking':'Hells Hammer','Stun Medusa':'Shinobi Shadow','Ridge Triceratops':'Sphinx Cowl','Grogu':'Rhino Horn','Snowtrooper':'Rhino Horn','Red Hulk':'Tyranno Beat','T. Rex':'Tyranno Beat','Spider-Man':'Viper Tail','Optimus Primal':'Shark Edge','Venom':'Dran Sword'}
 const canonical=new Map()
 for(const name of [...data.photos.map(p=>p.name),...Object.keys(aliases)]){
  for(const term of [name,...(aliases[name]||[])])canonical.set(norm(term),name)
 }
 const nameOf=name=>canonical.get(norm(name))||name
 const alternatives=name=>[nameOf(name),...aliases[nameOf(name)]||[]].filter(n=>n!==name)
 const byParts=new Map(),seen=new Set(),models=new Map()
 const rows=[['Library','Regional names','Combo','Display','Products','Decision','Parts / finish IDs','Reference','Second reference']]
 for(const set of data.sets){
  const [,id,a]=set
  const name=a.filter(k=>/^(BD|LC|MB|MtB)_/.test(k)).map(k=>data.editionNames?.[k]||data.names[base(k)]).join(' ')
  const spec=a.filter(k=>/^(RA|AB|OB|BT)_/.test(k)).map(k=>k.startsWith('RA_')?data.names[base(k)]:k.split('_')[1]).join('')
  const products=data.products[id]
  const key=products[0]+' | '+name+' '+spec
  if(!refs[key]||seen.has(refs[key]))throw Error('Check regional reference: '+key)
  seen.add(refs[key])
  const links=[url(refs[key])]
  for(const product of products.slice(1)){
   const ref=refs[product+' | '+name+' '+spec]
   if(ref){if(seen.has(ref))throw Error('Repeated reference '+ref);seen.add(ref);links.push(url(ref))}
  }
  byParts.set(a.join(),{set,name,spec,products,links})
 }
 if(seen.size!==Object.keys(refs).length)throw Error('Unused regional reference')
 for(const [target,duplicate] of await json('regional-merges')){
  const keep=byParts.get(target.join()),other=byParts.get(duplicate.join())
  if(!keep||!other||keep.name!==other.name||keep.spec!==other.spec||target.map(base).join()!==duplicate.map(base).join())throw Error('Invalid regional pair '+target)
  keep.products.splice(0,keep.products.length,...new Set([...keep.products,...other.products]))
  keep.links.push(...other.links)
  byParts.delete(duplicate.join())
 }
 data.sets=Array.from(byParts.values(),x=>x.set)
 for(const {set:[,,target],products} of byParts.values()){
  for(const part of target){
   const key=base(part)
   const codes=Object.entries(colors[key]).find(([color])=>colorKey(key,color)===part)[1]
   const expanded=codes.flatMap(code=>{
    const prefix=code.match(/^(TT |Hasbro )/)?.[0]||''
    return code.split(/, (?=[BCU]X-|[FG]\d{4})/).map((v,i)=>i?prefix+v:v)
   })
   const normalize=v=>v.toLowerCase().replace(/\s+/g,' ')
   const linked=new Map([...expanded,...products].map(v=>[normalize(v),v]))
   codes.splice(0,codes.length,...linked.values())
  }
 }
 const signature=(name,spec)=>norm(nameOf(name))+'|'+norm(spec)
 for(const {set:[,,a],name,spec,products,links} of byParts.values()){
  const key=signature(name,spec)
  if(!models.has(key))models.set(key,[])
  models.get(key).push({name,spec,products,a,links})
 }
 for(const group of models.values())for(const {name,spec,products,a,links} of group){
  const reasons=[]
  if(data.editionNames[a[0]])reasons.push('Shared geometry: '+data.names[base(a[0])])
  if(/^LC_(AFC|NFC|EVA|Kid|Tiga)_/.test(a[0]))reasons.push('Adapted CX chip shell and photographic print')
  if(links.length>1)reasons.push('Regional releases combined')
  if(group.length>1)reasons.push('Distinct finish IDs, check references for color')
  rows.push([name,alternatives(name),spec,'3D',products,reasons.join(' / ')||'One model',a,...links])
 }
 checkPhotos(data.photos,models,signature)

 for(const p of data.photos){
  const spec=p.ratchet+p.bit
  const candidates=[...byParts.values()].filter(x=>nameOf(x.name)===nameOf(p.name))
  const missing=[p.ratchet&&!data.ids.some(k=>k.startsWith('RA_')&&data.names[base(k)]===p.ratchet)?p.ratchet:'',p.bit&&!data.ids.some(k=>base(k)==='BT_'+p.bit)?p.bit:''].filter(Boolean)
  const reason=candidates.length?'Existing blade, different combo: '+[...new Set(candidates.map(x=>x.spec))].join(', '):related[p.name]?'Modified metal, not a color swap: '+related[p.name]
   :p.family==='CX'?'Missing CX geometry: '+p.parts.filter(([type])=>type==='Metal Blade'||type==='Over Blade').map(([,n])=>n.split(' · ')[0]).join(', ')
   :'No matching blade mesh confirmed: '+p.name
  if(candidates.length&&!missing.length)throw Error('Review available photo parts: '+p.name+' '+spec)
  rows.push([p.name,alternatives(p.name),spec,'Photo',[p.product,...p.otherProducts||[],p.also].filter(Boolean),reason+(missing.length?' / Missing '+missing.join(', '):''),p.variant||'',p.link,p.otherProducts?.length?url(data.packages[p.otherProducts[0]]?.[1]||'HB-'+p.otherProducts[0]):''])
 }
 const csv=rows.map(row=>Array.from({length:9},(_,i)=>'"'+String(Array.isArray(row[i])?row[i].join(' / '):row[i]||'').replaceAll('"','""')+'"').join(',')).join('\r\n')
 await writeFile(output+'/catalog-audit.csv','\uFEFF'+csv+'\r\n')
 console.log('Catalog:',seen.size,'sources,',data.sets.length,'3D,',data.photos.length,'photos')
}

function checkPhotos(entries,models,signature){
 const photos=new Set()
 for(const p of entries){
  const spec=p.ratchet+p.bit,key=signature(p.name,spec)
  const variant=key+'|'+norm(p.variant||'')
  if(models.has(key)||photos.has(variant))throw Error('Review duplicate photo: '+p.name+' '+spec)
  photos.add(variant)
 }
}
