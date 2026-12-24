;(()=>{
 const marker='----- BBX STUDIO DATA v1 -----'
 const finishes=['','Glossy','Metallic','Matte','Translucent']
 const maxBytes=6*1024*1024
 const label=parts=>title(parts)+' '+spec(parts)
 const activeBuild=()=>snapshot(builds.find(b=>b.uid===editing)?.name||label(combo))
 function describe(b){
  const lines=[b.name,label(b.parts),...Object.entries(b.stickers||{}).map(([zone,v])=>zone+' sticker · '+v.name),Object.keys(b.paint||{}).length?'Paint Studio':'Physical Colors']
  for(const k of b.parts){
   const part=retail.entries.get(k)
   const core=finishProfiles[k]?.core
   lines.push(types[type(k)]+' · '+nameOf(k)+' — '+part.color+' (#'+part.hex.toUpperCase()+(core?' / core #'+core.toUpperCase():'')+')')
   for(const [region,ink] of Object.entries(b.paint||{})){
    if(!region.startsWith(k+':'))continue
    lines.push('  Surface '+(Number(region.split(':')[1])+1)+' · '+ink.hex.toUpperCase()+' · '+finishes[ink.finish]+' · '+Math.round(ink.alpha*100)+'% opacity')
   }
  }
  return lines.join('\n')
 }
 function encode(items){
  const records=items.map(({name,source,parts,deck,stickers,paint,light,opacity,view})=>({name,source,parts,deck,stickers,paint:paint||{},light,opacity,view}))
  return ['BBX Studio · '+items.length+' combo'+(items.length===1?'':'s'),
   ...items.map((b,i)=>((items===builds||b.deck)&&i%3===0?(b.deck||(i?'Deck '+(1+i/3):'Deck'))+'\n':'')+describe(b)),'Keep the data below to restore these combos in Collection → Import.',marker,JSON.stringify(records)].join('\n\n')
 }
 window.exportDeck=(start,name)=>{
  const trio=builds.slice(start,start+3)
  if(trio.length!==3)return
  trio[0]={...trio[0],deck:name}
  download(trio,'BBX Studio - '+name)
 }
 function download(items,name){
  const file=new Blob([encode(items)],{type:'text/plain;charset=utf-8'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file);a.download=name.replace(/[^a-zA-Z0-9_ .-]/g,'_')+'.txt'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const dialog=document.createElement('dialog')
 dialog.className='transferDialog'
 dialog.setAttribute('aria-labelledby','transferTitle')
 document.body.append(dialog)
 function action(name,fn){
  const button=document.createElement('button')
  button.type='button';button.textContent=name;button.onclick=fn
  return button
 }
 function display(title,body,buttons){
  const heading=document.createElement('h2'),text=document.createElement('p')
  heading.id='transferTitle';heading.textContent=title;text.textContent=body
  const close=action('×',()=>dialog.close());close.setAttribute('aria-label','Close')
  dialog.replaceChildren(close,heading,text,...buttons)
  if(!dialog.open)dialog.showModal()
 }
 function choice(name,hint,fn){
  const button=action(name,()=>{dialog.close();fn()})
  const small=document.createElement('small');small.textContent=hint;button.append(small)
  return button
 }
 const invKey='bbx.inventory.v1'
 const prefs=['bbxTheme','bbx.spin.rpm','bbx.paint.palette','bbx.paint.recent']
 function writeBackup(full){
  const obj={format:'BBX Studio 1',inventory:JSON.parse(localStorage.getItem(invKey)||'{}')}
  if(full){
   obj.weights=JSON.parse(localStorage.getItem('bbx.weights.1')||'{}')
   obj.collection=builds
   obj.preferences=Object.fromEntries(prefs.map(k=>[k,localStorage.getItem(k)]))
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}))
  a.download=(full?'BBX-Studio-':'BBX-Inventory-')+new Date().toISOString().slice(0,10)+'.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 async function restore(file){
  if(!file)return
  try{
   check(file.size<25000000)
   const obj=JSON.parse(await file.text()),inv=obj.inventory
   check(obj.format==='BBX Studio 1'&&inv&&typeof inv==='object'&&!Array.isArray(inv))
   const full='collection' in obj
   const next=new Map([[invKey,JSON.stringify(inv)]])
   for(const [k,n] of Object.entries(inv))check(retail.entries.has(k)&&Number.isSafeInteger(n)&&n>0)
   if(full){
    const catalog=await webRenderer.manifest
    next.set('bbx.workspace.1',null)
    if(obj.weights){
     check(typeof obj.weights==='object'&&!Array.isArray(obj.weights))
     for(const [k,g] of Object.entries(obj.weights))check(retail.entries.has(k)&&Number.isFinite(g)&&g>0&&g<=150)
     next.set('bbx.weights.1',JSON.stringify(obj.weights))
    }
    check(Array.isArray(obj.collection))
    next.set(storageKey,JSON.stringify(obj.collection.map(b=>parseBuild(b,catalog))))
    for(const k of prefs){
     const val=obj.preferences[k]
     if(val!==null){
      check(typeof val==='string')
      if(k.startsWith('bbx.paint.'))check(JSON.parse(val).every(c=>/^#[a-f0-9]{6}$/i.test(c)))
      else if(k==='bbxTheme')check(['light','dark'].includes(val))
      else check(Number.isFinite(+val)&&+val>=0&&+val<=18000)
     }
     next.set(k,val)
    }
   }
   const scope=full?'collection, decks, preferences and inventory':'inventory'
   display('Replace '+(full?'Studio data':'inventory')+'?',(full?obj.collection.length+(obj.collection.length===1?' combo · ':' combos · '):'')+Object.keys(inv).length+' variants. This replaces your '+scope+' and reloads the page. Unsaved edits will be lost.',[
    choice('Cancel','Keep current data',()=>{}),choice('Replace and reload',file.name,()=>{
     const old=new Map([...next.keys()].map(k=>[k,localStorage.getItem(k)]))
     const write=([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v)
     try{for(const pair of next)write(pair)}
     catch{for(const k of next.keys())localStorage.removeItem(k);for(const pair of old)write(pair);return flash('Storage full. Restore cancelled.')}
     location.reload()
    })])
  }catch{display('Unsupported backup','Choose a valid BBX Studio JSON file. Nothing changed.',[choice('Back','Backup & restore',backupMenu)])}
 }
 function backupMenu(){
  const input=document.createElement('input');input.type='file';input.accept='.json';input.hidden=true
  input.onchange=()=>restore(input.files[0])
  display('Backup & restore','Only saved changes are included.',[input,
   choice('Back up Studio','Combos, decks, paint, stickers, preferences and inventory',()=>writeBackup(true)),
   choice('Export inventory','Physical parts and quantities only',()=>writeBackup(false)),
   action('Restore from JSON',()=>input.click())])
 }
 window.readDraft=parseBuild
 window.backupMenu=backupMenu
 const trigger=document.getElementById('exportPNG')
 trigger.title='Export combo, collection or PNG'
 trigger.onclick=()=>{
  const b=activeBuild()
  const options=[choice('Combo · TXT','Parts, colors and custom finishes',()=>download([b],b.name)),
   choice('Copy text','Copy the full combo and its import data',async()=>{
    try{await navigator.clipboard.writeText(encode([b]));flash('Combo copied')}
    catch{download([b],b.name);flash('Clipboard unavailable. Downloaded TXT instead.')}
   })]
  if(builds.length)options.push(choice('Collection · TXT',builds.length+' saved '+(builds.length===1?'combo':'combos'),()=>download(builds,'BBX Studio Collection')))
  options.push(choice('Backup & restore','Studio or inventory · JSON',backupMenu))
  options.push(choice('Image · PNG','Current view with a transparent background',exportImage))
  display('Export',b.name,options)
 }
 // Accept only known catalog parts and valid material slots. Never import executable content or storage IDs.
 function check(ok){if(!ok)throw Error('Invalid combo')}
 function parseBuild(raw,catalog){
  const {name,source,parts,view,paint={},light,opacity}=raw
  check(typeof name==='string'&&name.trim()&&name.length<=180&&!/[\r\n]/.test(name))
  check(Array.isArray(parts)&&parts.length>=2&&parts.length<=6&&parts.every(k=>retail.entries.has(k)&&catalog[k]))
  check(/^(BD|LC,(MB|MtB,OB),AB),(RA,)?BT$/.test(parts.map(type).join(',')))
  check(Array.isArray(view)&&view.length===3&&view.every(Number.isFinite)&&view[2]>=.4&&view[2]<=4)
  check(Number.isFinite(+light)&&+light>=65&&+light<=150&&Number.isFinite(+opacity)&&+opacity>=0&&+opacity<=100)
  check(paint&&typeof paint==='object'&&!Array.isArray(paint))
  const colors={}
  for(const region of Object.keys(paint).sort()){
   const [key,index]=region.split(':')
   check(parts.includes(key)&&region===key+':'+Number(index)&&Number.isInteger(+index)&&catalog[key][1][index])
   const {hex,finish,alpha}=paint[region]
   check(typeof hex==='string'&&/^#[a-f0-9]{6}$/i.test(hex)&&Number.isInteger(finish)&&!!finishes[finish])
   check(Number.isFinite(alpha)&&alpha>=.05&&alpha<=1)
   colors[region]={hex:hex.toLowerCase(),finish,alpha}
  }
  const stock=sets.find(s=>s[1]===source)||sets.find(s=>s[2][0]===parts[0])||sets[0]
  return {uid:crypto.randomUUID(),deck:typeof raw.deck==='string'?raw.deck.trim().slice(0,44):undefined,name:name.trim(),source:stock[1],parts,stickers:window.stickers.validate(raw.stickers,parts),paint:colors,view,light:String(+light),opacity:String(+opacity)}
 }
 const fingerprint=b=>JSON.stringify([b.name,b.parts,b.stickers||{},Object.entries(b.paint||{}).sort().map(([k,v])=>[k,v.hex.toLowerCase(),v.finish,v.alpha]),b.view,+b.light,+b.opacity])
 async function review(text){
  try{
   check(text.length<=maxBytes&&text.includes(marker))
   const records=JSON.parse(text.slice(text.lastIndexOf(marker)+marker.length))
   check(Array.isArray(records)&&records.length>0&&records.length<=5000)
   const catalog=await webRenderer.manifest
   const seen=new Set(builds.map(fingerprint)),incoming=[]
   for(const raw of records){
    const b=parseBuild(raw,catalog),key=fingerprint(b)
    if(!seen.has(key)){incoming.push(b);seen.add(key)}
   }
   if(!incoming.length)return display('Already in Collection','All these combos are already saved.',[choice('Done','Return to Collection',()=>{})])
   const preview=document.createElement('ul')
   for(const b of incoming){
    const item=document.createElement('li');item.textContent=b.name+' · '+(Object.keys(b.paint).length?'Custom paint':'Physical colors');preview.append(item)
   }
   const skipped=records.length-incoming.length
   display('Import combos','Your saved combos will be kept.'+(skipped?' Duplicates skipped: '+skipped+'.':''),[preview,choice('Add to Collection',incoming.length+' new '+(incoming.length===1?'combo':'combos'),()=>{
    if(!persist([...builds,...incoming],[...builds,...incoming].map(b=>b.deck)))return flash('Storage unavailable. Nothing imported.')
    savedList.scrollTop=savedList.scrollHeight;flash('Added to Collection')
   })])
  }catch{display('Unable to import','Use a complete BBX Studio TXT export with supported parts. Your collection has not changed.',[action('Try again',openImport)])}
 }
 function openImport(){
  const text=document.createElement('textarea')
  text.placeholder='Or paste exported text here';text.setAttribute('aria-label','Exported text')
  const file=document.createElement('input');file.type='file';file.accept='.txt,text/plain';file.hidden=true
  file.onchange=async()=>{
   const selected=file.files[0]
   if(!selected)return
   try{await review(selected.size<=maxBytes?await selected.text():'')}catch{flash('Unable to read file')}
  }
  const reviewButton=action('Review combos',()=>review(text.value));reviewButton.disabled=true
  text.oninput=()=>reviewButton.disabled=!text.value.trim()
  display('Import','Choose a combo or collection exported from BBX Studio.',[file,action('Choose TXT file',()=>file.click()),text,reviewButton])
 }
 const tools=document.createElement('div');tools.className='collectionTransfer'
 const backup=action('Export collection',()=>download(builds,'BBX Studio Collection'))
 tools.append(action('Import',openImport),backup)
 savedList.after(tools)
 const refresh=()=>{
  backup.hidden=!builds.length
  const empty=savedList.querySelector('.empty')
  if(empty&&!empty.querySelector('.emptyImport')){const button=action('Import',openImport);button.className='emptyImport';empty.append(button)}
  tools.hidden=!!empty
 }
 new MutationObserver(refresh).observe(savedList,{childList:true});refresh()
})()
