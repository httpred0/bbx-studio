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
 const bar=el('div');bar.id='workActions'
 const undo=btn('Undo',()=>jump(past,future)),redo=btn('Redo',()=>jump(future,past))
 const more=btn('Tools',tools),mobile=btn('More',tools)
 for(const [b,path] of [[undo,'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v1'],[redo,'M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v1'],[more,'M5 12h.1M12 12h.1M19 12h.1']]){
  b.setAttribute('aria-label',b.title)
  b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(b===more?3:1.7)+'"><path d="'+path+'"/></svg>'
 }
 bar.append(undo,redo,more);document.querySelector('header .logo').after(bar)
 mobile.id='moreTools';mobile.replaceChildren(more.firstChild.cloneNode(true),el('span','More'))
 mobile.firstChild.innerHTML='<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></g>'
 document.querySelector('.viewerActions').append(mobile)
 function buttons(){undo.disabled=!past.length;redo.disabled=!future.length}
 function persistDraft(){
  clearTimeout(timer)
  try{
   localStorage.setItem(key,JSON.stringify(state))
   localStorage.setItem(recentKey,JSON.stringify(recent))
   saved='Draft saved on this device'
  }catch{saved='Draft not saved · Check browser storage';flash(saved)}
 }
 function track(){
  buttons();saved='Saving draft…';clearTimeout(timer);timer=setTimeout(persistDraft,350)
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
 buttons()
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
 function hover(b,k){
  const leave=()=>{clearTimeout(hoverTimer);if(preview){preview=null;draw()}}
  b.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||deckView.active||combo.includes(k))return
   hoverTimer=setTimeout(()=>{
    if(!b.isConnected||!b.matches(':hover'))return
    preview=(isolated?[k]:combo.map(i=>type(i)===type(k)?k:i)).map(i=>'E:'+i).join('~')
    draw()
   },170)
  }
  b.onpointerleave=b.onpointerdown=leave
  b.addEventListener('click',leave,true)
 }
 function row(d,label,fn,disabled=false){
  const b=btn(label,()=>{d.close();fn()});b.className='workRow';b.disabled=disabled;d.append(b);return b
 }
 function tools(){
  const d=retail.details('Bey tools',saved==='Ready'?text(current()):saved);d.classList.add('workMenu')
  const pair=el('section');pair.className='workPair'
  if(mobileLayout.matches){
   pair.append(row(d,'Undo',()=>undo.click(),undo.disabled),row(d,'Redo',()=>redo.click(),redo.disabled));d.append(pair)
   row(d,pressed(explodeBtn)?'Assemble Bey':'Explode parts',()=>explodeBtn.click(),explodeBtn.disabled)
  }
  row(d,'Compare Beys',compare)
  row(d,'Recent parts',()=>{
   const box=retail.details('Recent parts','Select a color variant to use it on this Bey.')
   for(const k of recent){
    const b=row(box,nameOf(k)+' · '+retail.entries.get(k).color,()=>swap(k))
    b.prepend(thumb([k],true))
   }
  },!recent.length)
  row(d,'Shopping list',shopping).classList.add('groupStart')
  row(d,'Add to Inventory',()=>inventory.choose(combo))
  if(mobileLayout.matches)row(d,'Export',()=>document.getElementById('exportPNG').click()).classList.add('groupStart')
  row(d,'Backup & restore',backupMenu)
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
   results.append(el('small','Most matches first. Check pack contents and availability before buying.'))
   const sorted=[...packs].sort((a,b)=>b[1].size-a[1].size)
   let limit=0
   const more=btn('Show more products',appendMatches)
   more.className='workRow'
   function appendMatches(){
    more.remove()
    const batch=sorted.slice(limit,limit+6)
    limit+=batch.length
    for(const [r,keys] of batch){
    const code=r.replace(/^(TT|Hasbro) /,''),name=data.packages[retail.sku(code)]?.[0]||''
    const note=/random|booster select/i.test(name+' '+code)?'Random contents · Not guaranteed':''
    retail.product(results,r.startsWith('TT ')?'Takara Tomy':'Hasbro',code,[[...keys].map(nameOf).join(' + '),note].filter(Boolean))
    }
    if(limit<sorted.length)results.append(more)
   }
   appendMatches()
  }
  render()
 }
 function compare(){
  const a=current(),d=retail.details('Compare Beys','Drag either model to rotate both.')
  d.classList.add('compareSheet')
  const field=el('input'),options=el('section'),stage=el('section'),diff=el('section')
  field.type='search';field.placeholder='Find a Bey or saved combo';field.setAttribute('aria-label',field.placeholder)
  options.className='compareOptions';stage.className='compareStage';diff.className='compareDetails'
  d.append(stage,diff,field,options)
  const pool=[...builds,...sets.map(s=>({parts:s[2],source:s[1]}))]
  let rx=-.58,ry=.24,drag,selected,only=true
  const panes=[0,1].map(()=>{
   const cell=el('section'),canvas=el('canvas'),label=el('b'),hint=el('small')
   canvas.width=canvas.height=512;cell.append(canvas,label,hint);stage.append(cell)
   return {canvas,label,hint,version:0}
  })
  function paint(w){
   if(!w.scene)return
   const b=w.b
   w.gpu.paint(w.scene,rx,ry,1,document.documentElement.dataset.theme==='light',(+b.light||100)/100,(+b.opacity||0)/100,0,0,b.paint||{})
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
    w.hint.textContent=bitType(b.parts)+' · '+retail.entries.get(b.parts[0]).color
   }catch{w.hint.textContent='Unable to load'}
  }
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
  stage.onpointermove=e=>{
   if(!drag)return
   ry+=(e.clientX-drag[0])*.012;rx+=(e.clientY-drag[1])*.012;drag=[e.clientX,e.clientY];panes.forEach(paint)
  }
  stage.onlostpointercapture=()=>drag=null
  d.addEventListener('close',()=>panes.forEach(w=>{w.version++;w.scene?.dispose();w.canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}))
  function differences(){
   diff.replaceChildren()
   const toggle=btn(only?'Show all parts':'Show differences only',()=>{only=!only;differences()})
   toggle.className='workRow';diff.append(toggle)
   for(const t of new Set([...a.parts,...selected.parts].map(type))){
    const left=get(a.parts,t),right=get(selected.parts,t)
    if(left===right&&only)continue
    const r=el('section')
    r.append(el('small',types[t]))
    for(const k of [left,right])r.append(el('span',k?nameOf(k)+' · '+retail.entries.get(k).color:'—'))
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
  load(panes[0],a);select(pool.find(b=>b.parts.join()!==combo.join())||a)
  field.oninput=searchOptions;searchOptions()
 }
 let lastTouch=false
 document.addEventListener('pointerdown',e=>lastTouch=e.pointerType==='touch',true)
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(lastTouch&&!motion.matches&&navigator.vibrate&&b.closest('#loadout,#variants,.viewerActions,.workMenu,.invList'))navigator.vibrate(7)
 },true)
 document.addEventListener('pointerover',e=>{
  const b=e.target.closest('button')
  if(b&&!b.title)b.title=b.getAttribute('aria-label')||b.textContent.trim()
 })
 // A common grip for native dialogs, including those whose content changes in place.
 function fitSheets(){
  const v=window.visualViewport
  const keyboard=v&&v.scale===1?Math.max(0,innerHeight-v.height-v.offsetTop):0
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
    if(close){
     if(motion.matches)d.close()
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
 return {record,hover,get preview(){return preview},
 remember(){context={q:search.value,top:list.scrollTop,variantGroup,line}},
 back(){
  if(!context||deckView.active)return false
  const c=context;context=null;group='Game';isolated=false;line=c.line;search.value=c.q
  filterScope=null;configureFilters('library');variantGroup=c.variantGroup;menu();list.scrollTop=c.top;return true
 }}
})()
