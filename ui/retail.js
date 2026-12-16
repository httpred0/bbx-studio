// Main colors and release identifiers from Fabel'd Beyblades, TT and Hasbro.
// Swatches are visual estimates, not manufacturer color measurements.
const retail=(()=>{
 const palette={'Black Coat':'19191f','Purple Coat':'9958bf','Black Amber':'312727',Red:'e32236',Brown:'784325',Yellow:'ffdb14',Pink:'fc78ab',Teal:'00bba9','Pinkish Pearl':'f2bfd0',White:'f5f6fa',Grey:'838991',Navy:'183474',Silver:'bdc9d2',Bronze:'b87342','Sparkling Black':'32323d',Magenta:'e61696',Mint:'70e6bd','Sparkling Clear':'d0e1ee','Off-White':'ede7da',Purple:'7939ca',Metal:'9ea6af',Green:'00b666',Gold:'efb629',Clear:'c5d8dc',Turquoise:'08d6e4',Tan:'cca676',Lavender:'ba92eb',Pearl:'ebe7fa',Blurple:'554cec','Dark Purple':'511480',Chartreuse:'bced16',Black:'22232b',Orange:'ff7417','Steel Blue':'4879a4',Indigo:'432993',Blue:'1666e8'}
 const entries=new Map()
 for(const [part,colors] of Object.entries(physicalColors)){
  for(const [color,releases] of Object.entries(colors)){
   const hex=palette[color],key=part+'_real_'+color.replaceAll(/[- ]/g,'')
   entries.set(key,{part,color,releases,hex,key,rgb:hex.match(/../g).map(v=>parseInt(v,16)/255)})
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
   if(id==='BD_22_real_BlackAmber'){
    // BX-48 shares the black coat but has an amber inner ring.
    const [nodes,draws]=models.BD_22_03_0
    models[id]=[nodes,draws.map(d=>d[3]===2&&d[4]<1&&d[2][1]>.1
     ?[d[0],d[1],[.56,.14,.004],d[3],d[4],[.82,.26,.01],d[6]]:d)]
   }else if(id==='BD_33_real_Blue'){
    const [nodes,draws]=source
    models[id]=[nodes,draws.map(d=>d[3]===2&&d[4]===1
     ?[d[0],d[1],[.027,.025,.27],d[3],d[4],[.18,.21,.76],d[6]]:d)]
   }else if(id==='BD_01_real_BlackCoat')models[id]=recolor(models.BD_01_01_1,item)
   else models[id]=source||recolor(donor,item)
  }
  return models
 }
 const brand=s=>s.replace(/^TT /,'Takara Tomy ')
 function picture(item){
  const image=new Image()
  image.className='ready'
  image.alt=item.name
  image.loading='lazy'
  image.src='/ui/photos/'+item.key+'.png'
  return image
 }
 function element(tag,text){
  const el=document.createElement(tag)
  el.textContent=text
  return el
 }
 function details(title,subtitle){
  const dialog=document.createElement('dialog')
  dialog.className='productSheet'
  const close=element('button','×')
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
 function photo(item){
  const dialog=details(item.name,item.ratchet+item.bit+' · '+item.family+' · Photo only')
  dialog.append(picture(item))
  if(item.key==='CX19')dialog.append(element('p','Assortment photo · '+item.variant+' edition'))
  field(dialog,item.brand,item.product)
  if(item.also)field(dialog,'Takara Tomy',item.also+' · Double Starter')
  for(const [kind,name] of item.parts)field(dialog,kind,name)
  field(dialog,'Ratchet',item.ratchet||'Integrated')
  field(dialog,'Bit',names['BT_'+item.bit]||({LP:'Low Point',LC:'Low Cyclone'}[item.bit]||item.bit))
  link(dialog,'Product & photo',item.link)
 }
 function sources(label,id){
  const item=entries.get(id)
  label.textContent='Colors · '+item.color
  const button=element('button','Products ↗')
  label.append(button)
  button.onclick=()=>{
   const dialog=details(nameOf(id),types[type(id)]+' · '+item.color+(stockDonors[id]?' · Model finish':' · Estimated finish'))
   for(const [prefix,maker] of [['TT ','Takara Tomy'],['Hasbro ','Hasbro']]){
    const codes=new Set(item.releases.filter(v=>v.startsWith(prefix)).flatMap(v=>v.slice(prefix.length).split(/, (?=[BCU]X-|[FG]\d{4})/)))
    for(const [release,products] of Object.entries(data.products)){
     if(!sets.find(s=>s[1]===release)?.[2].includes(id))continue
     for(const product of products)if(product.startsWith(prefix))codes.add(product.slice(prefix.length))
    }
    const desc=Array.from(codes,code=>{
     const combos=sets.filter(s=>s[2].includes(id)&&data.products[s[1]]?.includes(prefix+code))
     const namesForCode=combos.map(s=>title(s[2])+' '+spec(s[2]))
     const pack=data.photos.find(p=>p.product.startsWith(code+' '))
     return pack?pack.product:[code,...namesForCode].join(' · ')
    })
    field(dialog,maker,desc.join('\n')||'No confirmed release for this color')
   }
   link(dialog,'Color chart','https://docs.google.com/spreadsheets/d/1WThlEwh0r5HhnjixXQ7TmN_4BRToVweYaiiFVT1UaKY/edit')
  }
 }
 return {entries,attach,brand,sources,picture,photo}
})()
