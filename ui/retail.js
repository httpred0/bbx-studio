// Main colors and release identifiers from Fabel'd Beyblades, TT and Hasbro.
// Swatches are visual estimates, not manufacturer color measurements.
const retail=(()=>{
 const palette={'Black Coat':'19191f','Purple Coat':'9958bf','Black Amber':'312727',Red:'e32236',Brown:'784325',Yellow:'ffdb14',Pink:'fc78ab',Teal:'00bba9','Pinkish Pearl':'f2bfd0',White:'f5f6fa',Grey:'838991',Navy:'183474',Silver:'bdc9d2',Bronze:'b87342','Sparkling Black':'32323d',Magenta:'e61696',Mint:'70e6bd','Sparkling Clear':'d0e1ee','Off-White':'ede7da',Purple:'7939ca',Metal:'9ea6af',Green:'00b666',Gold:'efb629',Clear:'c5d8dc',Turquoise:'08d6e4',Tan:'cca676',Lavender:'ba92eb',Pearl:'ebe7fa',Blurple:'554cec','Dark Purple':'511480',Chartreuse:'bced16',Black:'22232b',Orange:'ff7417','Steel Blue':'4879a4',Indigo:'432993',Blue:'1666e8'}
 const entries=new Map()
 for(const [part,colors] of Object.entries(physicalColors)){
  for(const [color,releases] of Object.entries(colors)){
   const key=part+'_real_'+color.replaceAll(/[- ]/g,'')
   const hex=finishProfiles[key]?.swatch||palette[color]
   entries.set(key,{part,color:finishProfiles[key]?.displayColor||color,releases,hex,key,rgb:hex.match(/../g).map(v=>parseInt(v,16)/255)})
  }
 }
 // Color the selected material before lighting. Preserve printed chips, metal,
 // clear covers and the white ratchet housing when painting the outer ring.
 function recolor([nodes,draws],item){
  const family=item.part.split('_')[0]
  const spread=rgb=>Math.max(...rgb)-Math.min(...rgb)
  const solid=draws.filter(d=>d[3]!==1&&d[4]>.32)
  const coat=['BD_01_real_BlackCoat','BD_22_real_White','BD_23_real_Black'].includes(item.key)
  const ring=solid.filter(d=>d[3]===2&&d[4]<1)
  const colored=solid.filter(d=>spread(d[2])>.065)
  const plastic=solid.filter(d=>d[3]===0||d[4]<1)
  let selected=colored.length?colored:plastic.length?plastic:solid
  if(family==='RA'&&ring.length)selected=ring
  if(coat)selected=solid.filter(d=>d[3]===2&&d[4]===1&&spread(d[2])<.06)
  if(!selected.length&&coat)selected=solid.filter(d=>d[3]===2&&d[4]===1)
  if(family==='RA'&&selected.length>1)selected=selected.slice(0,1)
  if(!selected.length)throw Error('Missing paint surface '+item.key)
  return [nodes,draws.map(d=>{
   if(!selected.includes(d))return d
   const row=d.slice()
   const metal=row[3]===2
   row[2]=item.rgb.map(c=>Math.pow(c,1.4)*(metal?.46:.68))
   if(metal)row[5]=item.rgb.map(c=>.07+.28*c)
   if(item.color.includes('Clear'))row[4]=.45
   return row
  })]
 }
 // Photo-matched sRGB midtones. Convert per draw call, keeping the original
 // UVs, transparency and specular response of each material.
 function fromPhoto([nodes,draws],profile,id){
  return [nodes,draws.map((draw,index)=>{
   if(draw[3]===1&&isStripe(draw))return draw
   if(draw[3]===1&&profile.inks)return [draw[0],draw[1]+'#finish:'+id,...draw.slice(2)]
   if(draw[3]===1&&profile.decal){
    const printed=draw.slice()
    printed[3]=({G3497:3,DranzerBlack:4,DranzerRed:5,DranzerTeal:6,NavyWing:7,BlueScythe:8,PrizeBronze:9,PrizeSilver:10,PrizeGold:11,WizardCX20:12,SharkCX20:13})[profile.decal]??1
    return printed
   }
   const hex=profile.slots[index]
   if(!hex)return draw
   if(hex==='metal')return [draw[0],'83fc3fb929eaa8b9d2f5f0c8.webp',[.047,.047,.047],2,1,[.9,.93,.94],draw[6]]
   const rgb=hex.match(/../g).map(channel=>parseInt(channel,16)/255)
   const layer=draw.slice()
   const reflective=draw[3]===2
   layer[2]=rgb.map(v=>Math.pow(v,1.51)*(reflective?.60:.74))
   if(reflective)layer[5]=rgb.map(v=>.09+.38*v)
   if(profile.opacity?.[index]!=null)layer[4]=profile.opacity[index]
   if(profile.pearl===index){
    layer[2]=[1.09,1.09,1.12]
    layer[5]=[.25,.25,.27]
   }
   return layer
  })]
 }
 const isStripe=draw=>Object.values(bladeOverlays).includes(draw[1])
 function attach(models){
  const donors=new Map()
  for(const [key,model] of Object.entries(models)){
   const part=key.split('_').slice(0,-2).join('_')
   if(!donors.has(part)||key.endsWith('_00_0'))donors.set(part,model)
  }
  for(const [id,item] of entries){
   const donor=donors.get(item.part)
   if(!donor)continue
   const source=models[stockDonors[id]]
   const profile=finishProfiles[id]
   if(profile?.slots){
    const model=models[profile.model]||donor
    // A print variant can share the mesh while using different shell colors.
    // Match layers by mesh, so optional stripes keep their own artwork.
    const prints=models[profile.printModel]?.[1].filter(draw=>draw[3]===1)||[]
    const artwork=d=>{
     if(d[3]!==1||isStripe(d))return d
     if(profile.printSheet)return [d[0],'/ui/part-photos/'+profile.printSheet,...d.slice(2)]
     const print=prints.find(p=>p[0]===d[0])||(prints.length===1?prints[0]:null)
     return print?[d[0],print[1],...d.slice(2)]:d
    }
    models[id]=fromPhoto([model[0],model[1].map(artwork)],profile,id)
   }
   else if(id==='BD_33_real_Blue'){
    const [nodes,draws]=source
    models[id]=[nodes,draws.map(d=>d[3]===2&&d[4]===1
     ?[d[0],d[1],[.027,.025,.27],d[3],d[4],[.18,.21,.76],d[6]]:d)]
   }else if(id==='BD_01_real_BlackCoat')models[id]=recolor(models.BD_01_01_1,item)
   else models[id]=source||recolor(donor,item)
   const edition=editionPrints[id]
   if(edition){
    const [nodes,draws]=models[id]
    const texture=edition.badge?'badge':edition.model?models[edition.model][1].filter(d=>d[3]===1)[edition.layer??0][1]:'/ui/part-photos/'+edition.photo
    const printLayers=edition.centerSlot!=null?[draws[edition.centerSlot]]:draws.filter(d=>d[3]===1||d[3]>=3)
    if(printLayers.length!==1)throw Error('Ambiguous print '+id)
    models[id]=[nodes,draws.map(d=>d===printLayers[0]?[d[0],edition.inks||edition.badge?texture+'#'+id:texture,d[2],edition.centerSlot!=null?d[3]:1,...d.slice(4)]:d)]
   }
  }
  return models
 }
 const brand=s=>s.replace(/^TT /,'Takara Tomy ')
 function picture(item){
  const image=new Image()
  image.className='ready'
  image.alt=item.name
  image.loading='lazy'
  image.src='/ui/photos/'+item.key+'.png?v=full4'
  return image
 }
 function element(tag,text){
  const el=document.createElement(tag)
  el.textContent=text
  return el
 }
 function finishStatus(id){
   const profile=finishProfiles[id]
   return stockDonors[id]&&!profile?.slots?'Model finish':profile?.reconstructed?'Reconstructed model':profile?.slots&&!profile.estimated?
     (profile.view==='assembly'?'Assembly reference':data.partPhotos?.[id]?'Photo reference':'Estimated finish'):'Estimated finish'
 }
 function details(title,subtitle){
  const dialog=document.createElement('dialog')
  dialog.className='productSheet'
  const close=element('button','')
  close.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l12 12M16 4L4 16"/></svg>'
  close.setAttribute('aria-label','Close')
  close.onclick=()=>dialog.close()
  dialog.append(close,element('h2',title),element('p',subtitle))
  dialog.onclose=()=>dialog.remove()
  dialog.onclick=e=>{
   if(e.target!==dialog)return
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }
  document.body.append(dialog)
  dialog.showModal()
  return dialog
 }
 function field(dialog,name,value){
  const row=element('div','')
  row.append(element('small',name),element('strong',value))
  dialog.append(row)
 }
 function link(dialog,label,url){
  const a=element('a',label+' ↗')
  a.href=url;a.target='_blank';a.rel='noopener'
  dialog.append(a)
 }
 function sku(code){return data.packages[code]?code:code.match(/^(?:[BCU]X-\d{2}|[FG]\d{4})/)?.[0]}
 function keywords(product,parts){
  const code=sku(product.replace(/^(Hasbro|Takara Tomy) /,''))
  const pack=data.packages[code]
  // Dual packs can contain two unrelated blades with different regional names.
  const combo=spec(parts).replaceAll(' ','')
  const matches=combo&&pack?.[3].filter(line=>line.replaceAll(' ','').endsWith(combo))
  if(pack?.[3].length>1&&matches?.length===1)return [matches[0],/ and /i.test(pack[0])?'':pack[0]].join(' ')
  return [pack?.[0],data.aliases[code],''].join(' ')
 }
 function product(parent,maker,code,context=[],full=false){
  const key=sku(code),info=data.packages[key]
  const card=element('article','')
  card.className='productCard'
  const head=element('section',''),logo=new Image()
  logo.src='/ui/brands/'+(maker==='Hasbro'?'hasbro.png':'tt.svg')
  logo.alt=maker;logo.loading='lazy'
  const text=element('section','')
  text.append(element('small',maker+(key?'  ·  '+code:'')),element('b',info?.[0]||code))
  head.append(logo,text);card.append(head)
  if(full&&key==='CX-20'){
   const box=new Image()
   box.src='/ui/brands/cx20.jpg';box.alt='CX-20 Customize Set C packaging';box.className='packShot'
   card.append(box)
  }
  const list=full?info?.[3]||[]:context
  if(list.length){
   const box=element('section','')
   box.className='packContents'
   if(full&&list.length>1)box.append(element('small',/Random Booster/i.test(info[0])?'Possible pulls · One per pack':'In the box'))
   for(const line of list)box.append(element('span',line))
   card.append(box)
  }
  const links=element('nav','')
  if(info)link(links,info[2]?'Official product':'Product reference',info[2]||'https://beyblade.phstudy.org/p/en-US/Series/'+info[1]+'.html')
  const terms=['Beyblade X',maker,key||code,info?.[0]||context[0]].filter(Boolean).join(' ')
  link(links,'Search stores','https://www.google.com/search?tbm=shop&q='+encodeURIComponent(terms))
  if(!full&&info?.[3].length>1){
   const see=element('button','View set')
   see.onclick=()=>directory(key)
   links.prepend(see)
  }
  card.append(links);parent.append(card)
 }
 function directory(start=''){
  const dialog=details('Products','Search by Bey, product code or manufacturer.')
  dialog.classList.add('directory')
  const stickers=element('button','Stickers')
  stickers.className='openStickers'
  stickers.onclick=()=>{dialog.close();window.stickers.open(true)}
  dialog.append(stickers)
  const input=element('input',''),results=element('section','')
  input.type='search';input.placeholder='Search products';input.value=start
  input.setAttribute('aria-label','Search products')
  const makerOf=code=>/^[FG]/.test(code)?'Hasbro':'Takara Tomy'
  const records=Object.entries(data.packages).map(([code,[name,,,items]])=>{
   const combos=sets.filter(s=>data.products[s[1]].some(p=>sku(p.replace(/^(TT|Hasbro) /,''))===code))
   const terms=[code,makerOf(code),name,...items,...combos.map(s=>retail.entries.get(s[2][0])?.color),code==='CX-20'?'Yellow':'',...combos.flatMap(s=>[title(s[2])+' '+spec(s[2]),...(data.regionalNames[title(s[2])]||[])]),data.aliases[code]]
   return [code,norm(terms.join(' '))]
  })
  const selected=new Set((data.products[initial[1]]||[]).map(p=>sku(p.replace(/^(TT|Hasbro) /,''))))
  records.sort(([a],[b])=>Number(selected.has(b))-Number(selected.has(a)))
  function filter(){
   const words=input.value.split(/\s+/).map(norm)
   results.replaceChildren()
   for(const [code,label] of records)if(words.every(w=>label.includes(w)))product(results,makerOf(code),code,[],true)
   if(!results.childElementCount)results.append(element('p','No matching products in this catalog.'))
   results.scrollTop=0
  }
  const report=element('a','Catalog audit (CSV)')
  report.href='/catalog-audit.csv';report.download='BBX-Studio-catalog.csv'
  input.oninput=filter;dialog.append(input,results,report);filter()
 }
 function comboProducts(){
  let button=document.getElementById('productBrowser')
  if(!button){
   button=element('button','Products')
   button.id='productBrowser'
   restore.before(button)
  }
  const stock=!isPart()&&!window.paintStudio?.changed&&!window.stickers?.changed&&sets.find(s=>s[2].join()===combo.join())
  button.hidden=!stock
  if(!stock)return
  const label=title(combo)+' '+spec(combo)
  button.title='Products containing '+label
  button.onclick=()=>{
   const dialog=details(label,'Products · '+entries.get(stock[2][0]).color)
   dialog.append(thumb(stock[2],true))
   for(const release of new Set(data.products[stock[1]])){
    const maker=release.startsWith('TT ')?'Takara Tomy':'Hasbro'
    product(dialog,maker,release.replace(/^(TT|Hasbro) /,''),[label])
   }
   for(const k of stock[2]){
    const row=element('div','')
    row.append(element('b',nameOf(k)),element('small',entries.get(k).color+' · '+finishStatus(k)))
    dialog.append(row)
   }
   const report=element('a','Catalog audit (CSV)')
   report.href='/catalog-audit.csv';report.download='BBX-Studio-catalog.csv'
   dialog.append(report)
  }
 }
 function photo(item){
  const dialog=details(item.name+(item.variant?' · '+item.variant:''),item.ratchet+item.bit+' · '+item.family+' · Photo only')
  const jp=window.boxJapaneseName?.(item.name)
  if(jp){
   const line=document.createElement('small');line.lang='ja';line.textContent=jp
   dialog.querySelector('h2')?.append(line)
  }
  dialog.append(picture(item))

  product(dialog,item.brand,sku(item.product)||item.product,[item.name+' '+item.ratchet+item.bit])
  for(const code of item.otherProducts||[])product(dialog,'Hasbro',code,[item.name+' '+item.ratchet+item.bit])
  if(item.also)field(dialog,'Takara Tomy',item.also+' · Double Starter')
  for(const [kind,name] of item.parts)field(dialog,kind,name)
  field(dialog,'Ratchet',item.ratchet||'Integrated')
  field(dialog,'Bit',names['BT_'+item.bit]||({MO:'Metal Orb',MT:'Metal Taper',LP:'Low Point',LC:'Low Cyclone'}[item.bit]||item.bit))
  link(dialog,'Product & photo',item.link)
 }
 function sources(label,id){
  const item=entries.get(id)
  label.textContent='Colors · '+item.color
  const button=element('button','')
  button.append(element('span','Products'))
  button.insertAdjacentHTML('beforeend','<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.3"/><path d="M9.4 9.6a2.6 2.6 0 1 1 4 2.2Q12 12.6 12 13.5"/><circle cx="12" cy="17.1" r="1.5" fill="currentColor" stroke="none"/></svg>')
  label.append(button)
  button.onclick=()=>partDetails(id)
 }
 function partDetails(id){
   const item=entries.get(id)
   const profile=finishProfiles[id]
   const status=finishStatus(id)
   const dialog=details(nameOf(id),types[type(id)]+' · '+item.color+' · '+status)
   const assembly=data.assemblyPhotos?.[id]
   const photoFile=data.partPhotos?.[id]||assembly
   const preview=photoFile?new Image():thumb([id],true)
   if(photoFile)preview.src='/ui/part-photos/'+photoFile
   preview.alt=(assembly?'Assembled blade with ':'')+nameOf(id)+' · '+item.color
   dialog.append(preview)
   if(assembly)dialog.append(element('small','Assembled blade - '+nameOf(id)+' is shown installed'))
   else if(!photoFile)dialog.append(element('small','3D preview'))
   for(const [prefix,maker] of [['TT ','Takara Tomy'],['Hasbro ','Hasbro']]){
    const codes=new Set(item.releases.filter(v=>v.startsWith(prefix)).flatMap(v=>v.slice(prefix.length).split(/, (?=[BCU]X-|[FG]\d{4})/)))
    for(const [release,products] of Object.entries(data.products)){
     if(!sets.find(s=>s[1]===release)?.[2].includes(id))continue
     for(const product of products)if(product.startsWith(prefix))codes.add(product.slice(prefix.length))
    }
    for(const code of codes){
     const combos=sets.filter(s=>s[2].includes(id)&&data.products[s[1]]?.includes(prefix+code))
     const namesForCode=combos.map(s=>title(s[2])+' '+spec(s[2]))
     const pack=data.photos.find(p=>p.product.startsWith(code+' '))
     product(dialog,maker,code,namesForCode.length?namesForCode:pack?[pack.product]:[])
    }
    if(!codes.size)dialog.append(element('p',maker+' · No confirmed release for this color'))
   }
   if(profile?.source)link(dialog,'View reference','https://beyblade.phstudy.org/p/en-US/'+profile.source+'.html')
   link(dialog,'Color chart','https://docs.google.com/spreadsheets/d/1WThlEwh0r5HhnjixXQ7TmN_4BRToVweYaiiFVT1UaKY/edit')
 }
 return {partDetails,product,sku,details,entries,attach,brand,sources,picture,photo,keywords,comboProducts}
})()
