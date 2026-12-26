window.workspace=(()=>{
 const el=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e}
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.onclick=fn;b.title=label;return b}
 paintStudio.sync()
 const key='bbx.workspace.1',recentKey='bbx.recent.1'
 const text=b=>title(b.parts)+' '+spec(b.parts)
 const current=()=>({...snapshot('Draft'),editing})
 const matches=(x,y)=>x===y||JSON.stringify(x)===JSON.stringify(y)
 const same=(a,b)=>a.source===b.source&&a.parts.join()===b.parts.join()&&matches(a.paint,b.paint)&&matches(a.stickers,b.stickers)&&a.editing===b.editing
 let state=current(),past=[],future=[],recent=[],saved='Ready',timer,context,preview,hoverTimer,restoring=false
 const bar=document.querySelector('.viewerActions')
 const more=btn('Bey tools',tools),mobile=btn('More',mobileMenu)
 more.setAttribute('aria-label','Bey Tools')
 more.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>'
 more.append(el('span','Tools'));more.id='beyTools';bar.append(more)
 mobile.id='moreTools';mobile.replaceChildren(more.firstChild.cloneNode(true),el('span','More'))
 mobile.firstChild.innerHTML='<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></g>'
 document.querySelector('.viewerActions').append(mobile)
 function persistDraft(){
  clearTimeout(timer)
  try{
   localStorage.setItem(key,JSON.stringify(state))
   localStorage.setItem(recentKey,JSON.stringify(recent))
   saved='Draft saved on this device'
  }catch{saved='Draft not saved · Check browser storage';flash(saved)}
 }
 function track(){
  saved='Saving draft…';clearTimeout(timer);timer=setTimeout(persistDraft,350)
 }
 function record(){
  if(restoring||deckView.active)return
  if(preview){preview=null;draw()}
  const next=current()
  if(same(next,state))return
  if(next.parts.join()!==state.parts.join()){
   const changed=next.parts.filter(k=>!state.parts.includes(k))
   recent=[...new Set([...changed,...recent])].slice(0,16)
  }
  if(next.paint!==state.paint||next.stickers!==state.stickers||next.parts.join()!==state.parts.join()||next.source!==state.source){
   past.push(state);if(past.length>36)past.shift();future=[]
  }
  state=next;track()
 }
 function apply(b){
  restoring=true
  try{
   combo=b.parts.slice();initial=sets.find(s=>s[1]===b.source)||initial
   editing=builds.some(x=>x.uid===b.editing)?b.editing:null
   isolated=false;paintStudio.load(b.paint);stickers.load(b.stickers)
   if(isPart()&&!get(combo,category.value))category.value=type(combo[0])
   menu();draw();state=current()
  }finally{restoring=false}
 }
 function jump(from,to){
  if(!from.length)return
  to.push(state);apply(from.pop());track()
 }
 window.addEventListener('pagehide',()=>{if(saved==='Saving draft…')persistDraft()})
 try{
  const raw=JSON.parse(localStorage.getItem(key))
  recent=JSON.parse(localStorage.getItem(recentKey)||'[]').filter(k=>ids.includes(k))
  if(raw&&!queryParams.has('set'))webRenderer.manifest.then(catalog=>{
   if(saved!=='Ready'||deckView.active)return
   apply({...window.readDraft(raw,catalog),editing:raw.editing})
   saved='Draft restored on this device'
  }).catch(()=>flash('Could not restore this draft'))
 }catch{}
 let previewOwner,previewPart,previewFade
 function hover(b,k){
  const leave=()=>{clearTimeout(hoverTimer);if(preview){preview=null;draw()}}
  b.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||deckView.active||combo.includes(k))return
   hoverTimer=setTimeout(()=>{
    if(!b.isConnected||!b.matches(':hover'))return
    previewOwner=b;previewPart=k
    clearTimeout(previewFade)
    previewFade=setTimeout(()=>{previewPart=null;if(preview)draw()},420)
    preview=(isolated?[k]:partsWith(k,combo.slice())).map(i=>'E:'+i).join('~')
    draw()
   },170)
  }
  b.onpointerleave=b.onpointerdown=leave
  b.addEventListener('click',leave,true)
 }
 function row(d,label,fn,disabled=false){
  const b=btn(label,()=>{d.close();fn()});b.className='workRow';b.disabled=disabled;d.append(b);return b
 }
 const settings=btn('Settings',()=>{
  const d=retail.details('Settings',saved==='Ready'?'BBX Station':saved)
  row(d,'Appearance',()=>theme.click()).textContent='Switch to '+(document.documentElement.dataset.theme==='dark'?'light':'dark')+' mode'
  if(navigator.vibrate&&mobileLayout.matches)d.append(haptics())
  row(d,'Data management',backupMenu)
  if(localStorage.getItem(key))row(d,'Discard draft',()=>{
   clearTimeout(timer);localStorage.removeItem(key);saved='Ready';location.reload()
  })
 })
 settings.id='settingsEntry';panel.append(settings)
 const history=btn('Edit history',()=>{
  const d=retail.details('Edit history',saved)
  const describe=b=>{
   if(!b)return ''
   const parts=b.parts.filter(k=>!state.parts.includes(k))
   if(parts.length)return parts.length===1?types[type(parts[0])]+' · '+nameOf(parts[0]):text(b)
   return matches(b.paint,state.paint)?'Sticker change':'Paint change'
  }
  row(d,'Undo  '+describe(past.at(-1)),()=>jump(past,future),!past.length)
  row(d,'Redo  '+describe(future.at(-1)),()=>jump(future,past),!future.length)
 })
 panel.append(history)
 adjustBtn.title='Settings and appearance';adjustBtn.setAttribute('aria-label',adjustBtn.title)
 function mobileMenu(){
  const d=retail.details('More',text(current()));d.classList.add('workMenu')
  row(d,'Bey Tools',tools)
  row(d,pressed(explodeBtn)?'Assemble Bey':'Explode parts',()=>explodeBtn.click(),explodeBtn.disabled)
  row(d,'Export',()=>document.getElementById('exportPNG').click())
  if(past.length||future.length)row(d,'Edit history',()=>history.click())
  row(d,'Settings',()=>settings.click()).classList.add('groupStart')
 }
 function mass(parts){
  let weights={}
  try{weights=JSON.parse(localStorage.getItem('bbx.weights.1')||'{}')}catch{}
  return parts.reduce((sum,k)=>sum+(weights[k]??data.weights[base(k)]),0)
 }
 function massLabel(parts){
  const g=mass(parts)
  return Number.isFinite(g)?'≈ '+g.toFixed(1)+' g':''
 }
 function tools(){
  const d=retail.details('Bey Tools',text(current()))
  d.classList.add('toolsMenu')
  d.setAttribute('aria-label','Bey Tools')
  const head=el('section'),caption=el('section')
  head.className='toolIdentity'
  caption.append(el('small','Bey Tools'),el('b',text(current())))
  head.append(thumb(combo,true,paintStudio.colors,stickers.value),caption)
  d.querySelector('h2').replaceWith(head);d.querySelector('p').remove()
  function add(name,hint,icon,action){
   const button=row(d,name,action)
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
   svg.innerHTML='<path d="'+icon+'"/>'
   button.replaceChildren(svg,el('span',name),el('small',hint))
   const arrow=svg.cloneNode(false)
   arrow.innerHTML='<path d="m9 6 6 6-6 6"/>'
   button.append(arrow)
  }
  const slots=inventory.availability([combo])
  const owned=slots.filter(s=>s.state!=='missing').length
  add('Compare Beys',combo.join()!==initial[2].join()||paintStudio.changed||stickers.changed?'Original':'','M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4zM15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4z',compare)
  add('Bey Analysis',massLabel(combo),'M3 18a10 10 0 1 1 18 0M12 15l5-6M11 15a1 1 0 1 0 2 0 1 1 0 1 0-2 0',()=>deckView.analyzeBey(current()))
  add('Buildability',ids.some(k=>inventory.count(k)>0)?owned+' / '+slots.length:'Set up','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',buildability)
  if(!mobileLayout.matches){
   const box=more.getBoundingClientRect()
   d.style.setProperty('--tool-right',innerWidth-box.left+18+'px')
   d.style.setProperty('--tool-bottom',Math.max(12,Math.min(innerHeight-d.offsetHeight-12,innerHeight-box.bottom))+'px')
  }
 }
 function buildability(){
  const slots=inventory.availability([combo]),missing=slots.filter(s=>s.state==='missing'),other=slots.filter(s=>s.spare)
  const d=retail.details('Buildability',text(current()))
  d.classList.add('deckReport','soloReport')
  const card=el('article');card.className='reportBey';d.append(card)
  const summary=el('section');summary.className='reportHead'
  summary.append(thumb(combo,true,paintStudio.colors,stickers.value),el('b',!ids.some(k=>inventory.count(k))?'Inventory not set up':missing.length?missing.length+' of '+slots.length+' parts missing':other.length?'Buildable in other colors':'Ready to build'))
  card.append(summary)
  for(const slot of slots){
   const k=slot.k,b=btn('View products for '+nameOf(k),()=>retail.partDetails(k))
   b.className='reportPart'
   const info=el('section'),right=el('section')
   right.className='reportState'
   info.append(el('small',types[type(k)]),el('b',nameOf(k)),el('small',retail.entries.get(k).color))
   const status=el('small',slot.spare?'Other color':slot.state==='exact'?'Owned':'Missing')
   status.dataset.stock=slot.state;right.append(status)
   b.replaceChildren(thumb([k],true),info,right);card.append(b)
  }
  if(other.length)row(d,'Use owned colors',()=>{for(const slot of other)combo[combo.indexOf(slot.k)]=slot.spare;show();draw()})
  if(other.length||missing.length)row(d,'Shopping list',shopping)
  row(d,'Add to Inventory',()=>inventory.choose(combo))
 }
 function recentParts(){
  const keys=recent.filter(k=>type(k)===category.value&&(!partOptions.size||inventory.count(k))).slice(0,6)
  if(!keys.length||search.value)return
  const box=el('details');box.className='recentStrip';box.open=sessionStorage.getItem('bbx.recent.closed')!=='yes'
  box.append(el('summary','Recent '+types[category.value].toLowerCase()+'s'))
  const strip=el('section');box.append(strip)
  for(const k of keys){
   const name=nameOf(k)+' · '+retail.entries.get(k).color
   const b=btn(name,()=>swap(k));b.setAttribute('aria-label',name)
   b.replaceChildren(thumb([k],true),el('small',retail.entries.get(k).color));strip.append(b)
  }
  box.ontoggle=()=>{sessionStorage.setItem('bbx.recent.closed',box.open?'no':'yes')}
  list.prepend(box)
 }
 // Each bit represents a distinct required slot in one combo (at most six).
 function minimumPacks(candidates,needed){
  const plans=new Map([[0,[]]])
  for(const [release,keys] of candidates){
   const mask=needed.reduce((m,k,i)=>keys.has(k)?m|(1<<i):m,0)
   for(const [old,plan] of [...plans]){
    const next=mask|old
    if(!plans.has(next)||plans.get(next).length>plan.length+1)plans.set(next,[...plan,release])
   }
  }
  const coverage=n=>n.toString(2).split('1').length-1
  return [...plans].sort(([a,x],[b,y])=>coverage(b)-coverage(a)||x.length-y.length)[0]
 }
 function shopping(){
  const slots=inventory.availability([combo])
  const d=retail.details('Shopping list','Uses your physical inventory. Paint and stickers are excluded.')
  const results=el('section'),toggle=btn('Accept other colors',()=>{any=!any;render()})
  let any=false
  toggle.className='workRow';d.append(toggle,results)
  function render(){
   results.replaceChildren()
   toggle.setAttribute('aria-pressed',String(any))
   toggle.textContent=any?'✓ Other colors accepted':'Accept other colors'
   const needed=slots.filter(s=>s.state==='missing'||!any&&s.spare).map(s=>s.k)
   if(!needed.length){results.append(el('p','You have every part needed.'));return}
   const packs=new Map()
   for(const k of needed){
    const choices=any?variantsOf(k):[k]
    const found=new Set()
    for(const i of choices){
     for(const r of retail.entries.get(i).releases)for(const code of r.replace(/^(Hasbro|TT) /,'').split(/, (?=[BCU]X-|[FG][0-9]{4})/))found.add(r.split(' ')[0]+' '+code)
     for(const s of sets)if(s[2].includes(i))for(const r of data.products[s[1]]||[])found.add(r)
    }
    results.append(el('p',nameOf(k)+' · '+(any?'Any color':retail.entries.get(k).color)+(found.size?'':' · No product match')))
    for(const r of found){
     if(!/^(TT|Hasbro) /.test(r))continue
     if(!packs.has(r))packs.set(r,new Set())
     packs.get(r).add(k)
    }
   }
   const guaranteed=new Map(),random=new Set()
   for(const [release,keys] of packs){
    const code=release.replace(/^(TT|Hasbro) /,''),sku=retail.sku(code),pack=data.packages[sku]
    if(/random|booster select|lottery|prize|raffle/i.test((pack?.[0]||'')+' '+code)){
     random.add(release);continue
    }
    if(!pack||!sku||!/^([BCU]X-\d{2}|[FG]\d{4})$/.test(code))continue
    const stock=sets.filter(s=>data.products[s[1]]?.includes(release))
    if(!stock.length||stock.length>1&&!/deck set|battle set|dual pack|double pack|2.pack|3.pack/i.test(pack[0]))continue
    const verified=new Set([...keys].filter(k=>stock.some(s=>s[2].some(x=>any?base(x)===base(k):x===k))))
    if(verified.size)guaranteed.set(release,verified)
   }
   const [mask,plan]=minimumPacks(guaranteed,needed)
   const gaps=needed.filter((k,i)=>!(mask&(1<<i)))
   const heading=el('b',!plan.length?'No fixed pack match':(gaps.length?'Partial match':'Fewest fixed packs')+' · '+plan.length)
   results.append(heading)
   for(const r of plan){
    const detail=[...guaranteed.get(r)].map(k=>nameOf(k)+(any?'':' · '+retail.entries.get(k).color))
    retail.product(results,r.startsWith('TT ')?'Takara Tomy':'Hasbro',r.replace(/^(TT|Hasbro) /,''),detail)
   }
   if(gaps.length)results.append(el('p','Still needed: '+gaps.map(nameOf).join(', ')))
   results.append(el('small','Based on mapped stock combos. Random packs and prizes are excluded. Check contents before buying.'))
   const sorted=[...packs].filter(([r])=>!plan.includes(r)).sort((a,b)=>Number(random.has(a[0]))-Number(random.has(b[0]))||b[1].size-a[1].size)
   if(sorted.length){
    const alternatives=el('details'),label=el('summary','Other matches ('+sorted.length+')')
    alternatives.className='packAlternatives';alternatives.append(label);results.append(alternatives)
    fillAlternatives(alternatives)
   }
   function fillAlternatives(results){
   let limit=0
   const more=btn('Show more products',appendMatches)
   more.className='workRow'
   function appendMatches(){
    more.remove()
    const batch=sorted.slice(limit,limit+6)
    limit+=batch.length
    for(const [r,keys] of batch){
    const code=r.replace(/^(TT|Hasbro) /,''),name=data.packages[retail.sku(code)]?.[0]||''
    const note=random.has(r)?'Random pack or prize · Not guaranteed':'Verify this edition'
    retail.product(results,r.startsWith('TT ')?'Takara Tomy':'Hasbro',code,[[...keys].map(nameOf).join(' + '),note].filter(Boolean))
    }
    if(limit<sorted.length)results.append(more)
   }
   appendMatches()
   }
  }
  render()
 }
 function compare(){
  let a=current(),d=retail.details('Compare Beys','Drag to rotate. Select a part to change it.')
  d.classList.add('compareSheet')
  const field=el('input'),options=el('section'),stage=el('section'),diff=el('section')
  field.type='search';field.placeholder='Find a Bey or saved combo';field.setAttribute('aria-label',field.placeholder)
  options.className='compareOptions';stage.className='compareStage';diff.className='compareDetails'
  d.append(stage,diff,field,options)
  const pool=[...builds,...sets.map(s=>({parts:s[2],source:s[1]}))]
  let drag,selected,only=true,linked=true,active=0
  const controls=el('section');controls.className='compareControls'
  const link=btn('Linked',()=>{linked=!linked;link.textContent=linked?'Linked':'Independent'
   if(linked){panes[1-active].camera={...panes[active].camera};panes.forEach(paint)}
  })
  const zoom=step=>{panes.forEach((w,i)=>{if(linked||i===active){w.camera.z=Math.max(.6,Math.min(2,w.camera.z+step));paint(w)}})}
  controls.append(link,btn('−',()=>zoom(-.15)),btn('+',()=>zoom(.15)),btn('Swap sides',()=>{const old=a;a=selected;load(panes[0],a);select(old)}))
  stage.after(controls)
  const panes=[0,1].map(()=>{
   const cell=el('section'),canvas=el('canvas'),label=el('b'),hint=el('small')
   canvas.width=canvas.height=512;cell.append(canvas,label,hint);stage.append(cell)
   return {canvas,label,hint,version:0,camera:{rx:-.58,ry:.24,z:1}}
  })
  function paint(w){
   if(!w.scene)return
   const b=w.b
   w.gpu.paint(w.scene,w.camera.rx,w.camera.ry,w.camera.z,document.documentElement.dataset.theme==='light',(+b.light||100)/100,(+b.opacity||0)/100,0,0,b.paint||{})
  }
  async function load(w,b){
   const n=++w.version
   w.label.textContent=b.name&&b.name!=='Draft'?b.name:text(b)
   w.hint.textContent='Loading…';w.canvas.style.opacity='.35'
   try{
    w.gpu??=webRenderer.device(w.canvas)
    w.gpu.prepare(b.stickers||{})
    const scene=await w.gpu.assemble(b.parts.map(k=>'E:'+k).join('~'))
    await w.gpu.ready()
    if(n!==w.version||!d.open){scene.dispose();return}
    w.scene?.dispose();w.scene=scene;w.b=b;paint(w);w.canvas.style.opacity='1'
    w.hint.textContent=[bitType(b.parts),massLabel(b.parts)].filter(Boolean).join(' · ')
   }catch{w.hint.textContent='Unable to load'}
  }
  stage.onpointerdown=e=>{active=panes[1].canvas.parentElement.contains(e.target)?1:0;stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
  stage.onpointermove=e=>{
   if(!drag)return
   panes.forEach((w,i)=>{if(linked||active===i){
    w.camera.ry+=(e.clientX-drag[0])*.012;w.camera.rx+=(e.clientY-drag[1])*.012;paint(w)
   }})
   drag=[e.clientX,e.clientY]
  }
  stage.onlostpointercapture=()=>drag=null
  d.addEventListener('close',()=>panes.forEach(w=>{w.version++;w.scene?.dispose();w.canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}))
  function editPart(b,k){
   const box=retail.details(types[type(k)],'Preview a change on this side only.')
   const filter=el('input'),choices=el('section');box.classList.add('packPicker')
   filter.type='search';filter.placeholder='Search parts and colors'
   box.append(filter,choices)
   const integrated=x=>['BD_68','BD_69','BD_71','BD_72','BT_Tr','BT_Op'].includes(base(x))
   function render(){
    choices.replaceChildren()
    for(const v of ids){
     if(type(v)!==type(k)||integrated(v)!==integrated(k))continue
     const name=nameOf(v)+' · '+retail.entries.get(v).color
     if(!norm(name).includes(norm(filter.value)))continue
     const option=row(box,name,()=>{
      const parts=b.parts.map(x=>x===k?v:x)
      const next={...b,parts,name:text({parts}),paint:Object.fromEntries(Object.entries(b.paint||{}).filter(([key])=>parts.includes(key.split(':')[0]))),stickers:Object.fromEntries(Object.entries(b.stickers||{}).filter(([,s])=>parts.includes(s.key)))}
      if(b===a){a=next;load(panes[0],a);differences()}else select(next)
     })
     choices.append(option)
    }
   }
   filter.oninput=render;render()
  }
  function differences(){
   diff.replaceChildren()
   const toggle=btn(only?'Show all parts':'Show differences only',()=>{only=!only;differences()})
   const delta=mass(selected.parts)-mass(a.parts)
   toggle.className='workRow';diff.append(toggle)
   if(Number.isFinite(delta))toggle.append(el('small','Δ '+(delta>0?'+':'')+delta.toFixed(2)+' g'))
   for(const t of new Set([...a.parts,...selected.parts].map(type))){
    const left=get(a.parts,t),right=get(selected.parts,t)
    if(left===right&&only)continue
    const r=el('section')
    r.append(el('small',types[t]))
    for(const [k,b] of [[left,a],[right,selected]]){
     if(!k){r.append(el('span','—'));continue}
     const action=btn(nameOf(k)+' · '+retail.entries.get(k).color,()=>editPart(b,k))
     action.prepend(thumb([k],true));r.append(action)
    }
    diff.append(r)
   }
   if(diff.childElementCount===1)diff.append(el('small','Same physical parts and colors'))
  }
  function select(b){selected=b;load(panes[1],b);differences()}
  function searchOptions(){
   options.replaceChildren()
   for(const b of pool){
    const terms=norm([b.name,text(b),...b.parts.map(k=>retail.entries.get(k).color),...(data.products[b.source]||[]),...(data.regionalNames[title(b.parts)]||[])].join(' '))
    if(!field.value.split(/\s+/).every(w=>terms.includes(norm(w))))continue
    const button=btn((b.name||text(b))+' · '+retail.entries.get(b.parts[0]).color,()=>{select(b);field.blur()})
    button.className='workRow';options.append(button)
   }
   if(!options.childElementCount)options.append(el('p','No matching Beys'))
   options.scrollTop=0
  }
  const custom=combo.join()!==initial[2].join()||paintStudio.changed||stickers.changed
  if(custom)a.name='Custom · '+text(a)
  load(panes[0],a)
  select(custom?{name:'Original · '+text({parts:initial[2]}),parts:initial[2].slice(),source:initial[1],light:a.light,opacity:a.opacity}:pool.find(b=>b.parts.join()!==combo.join())||a)
  field.oninput=searchOptions;searchOptions()
 }
 let lastPulse=0
 function haptics(){
  const supported=typeof navigator.vibrate==='function'
  const button=btn('',()=>{
   try{localStorage.setItem('bbx.haptic',button.getAttribute('aria-pressed')==='true'?'off':'on')}catch{return flash('Storage unavailable')}
   refresh()
   if(button.getAttribute('aria-pressed')==='true'&&!navigator.vibrate(18))button.textContent='Vibration blocked by device'
  })
  function refresh(){
   const enabled=supported&&localStorage.getItem('bbx.haptic')!=='off'
   button.textContent=supported?'Touch feedback · '+(enabled?'On':'Off'):'Vibration unavailable'
   button.setAttribute('aria-pressed',String(enabled));button.disabled=!supported
  }
  button.className='workRow';refresh();return button
 }
 let lastTouch=false
 document.addEventListener('pointerdown',e=>lastTouch=e.pointerType==='touch',true)
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(lastTouch&&!motion.matches&&navigator.vibrate&&performance.now()-lastPulse>90&&b.closest('#loadout,#variants,.viewerActions,.invList,.deckGrid,.pSwatches,.invActions')){
   try{if(localStorage.getItem('bbx.haptic')!=='off'){lastPulse=performance.now();navigator.vibrate(8)}}catch{}
  }
 },true)
 document.addEventListener('pointerover',e=>{
  const b=e.target.closest('button')
  if(b&&!b.title)b.title=b.getAttribute('aria-label')||b.textContent.trim()
 })
 // A common grip for native dialogs, including those whose content changes in place.
 function fitSheets(){
  const v=window.visualViewport
  const keyboard=v&&v.scale===1?Math.max(0,innerHeight-v.height-v.offsetTop):0
  if(mobileLayout.matches){
   document.body.style.setProperty('--keyboardInset',keyboard+'px')
   document.body.style.setProperty('--visibleHeight',(v?.height||innerHeight)+'px')
  }
  for(const d of document.querySelectorAll('dialog[open]')){
   d.style.setProperty('--keyboard',keyboard+'px')
   d.style.setProperty('--available',(v?.height||innerHeight)+'px')
   if(!mobileLayout.matches||d.querySelector('.sheetGrip'))continue
   const grip=el('span');grip.className='sheetGrip';grip.setAttribute('aria-hidden','true')
   d.prepend(grip);d.scrollTop=0
   d.onscroll=()=>grip.classList.toggle('pinned',d.scrollTop>2)
   let start
   grip.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    grip.setPointerCapture(e.pointerId)
    start={y:e.clientY,time:e.timeStamp}
    d.classList.add('sheetDragging')
   }
   grip.onpointermove=e=>{
    if(!start)return
    const dy=e.clientY-start.y
    d.style.translate='0 '+(dy<0?dy*.1:dy)+'px'
   }
   function release(e){
    if(!start)return
    const dy=e.clientY-start.y
    const close=e.type==='pointerup'&&(dy>Math.min(105,d.offsetHeight*.26)||dy>34&&dy/(e.timeStamp-start.time)>.55)
    start=null;d.classList.remove('sheetDragging')
    if(!close&&!motion.matches&&d.style.translate)d.animate([{translate:d.style.translate},{translate:'0 0'}],{duration:220,easing:'cubic-bezier(.2,.75,.25,1)'})
    if(close){
     if(document.documentElement.dataset.look==='box'){
      d.style.setProperty('--departure','105%')
      d.close()
      d.addEventListener('beforetoggle',()=>d.style.removeProperty('--departure'),{once:true})
     }else if(motion.matches)d.close()
     else d.animate([{translate:d.style.translate||'0 0'},{translate:'0 105%'}],{duration:180,easing:'ease-in'}).onfinish=()=>{if(d.open)d.close()}
    }
    d.style.removeProperty('translate')
   }
   grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=release
  }
 }
 const watch=new MutationObserver(records=>{
  if(records.some(r=>r.target instanceof HTMLDialogElement||[...r.addedNodes].some(n=>n instanceof HTMLDialogElement)))fitSheets()
 })
 watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']})
 window.visualViewport?.addEventListener('resize',fitSheets)
 mobileLayout.addEventListener('change',fitSheets)
 document.addEventListener('close',e=>{
  if(e.target instanceof HTMLDialogElement)e.target.querySelector('.sheetGrip')?.remove()
 },true)
 return {shopping,recentParts,record,hover,get previewPart(){return preview?previewPart:null},get preview(){if(preview&&!previewOwner?.isConnected)preview=null;return preview},
 remember(){context={q:search.value,top:list.scrollTop,variantGroup,line}},
 back(){
  if(!context||deckView.active)return false
  const c=context;context=null;group='Game';isolated=false;line=c.line;search.value=c.q
  filterScope=null;configureFilters('library');variantGroup=c.variantGroup;menu();list.scrollTop=c.top;return true
 }}
})()
