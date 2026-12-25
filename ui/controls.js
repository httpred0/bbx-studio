// Each look remembers its own theme.
const themeKey=document.documentElement.dataset.look?'bbxTheme-'+document.documentElement.dataset.look:'bbxTheme'
const defaultTheme=document.documentElement.dataset.look?'light':'dark'
function reveal(){
 const active=list.querySelector('.on')
 if(active)list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight*.35)
}
function setTheme(t){
 document.documentElement.dataset.theme=t;theme.setAttribute('aria-checked',t==='dark')
 theme.title=t==='dark'?'Switch to light mode':'Switch to dark mode'
 try{localStorage.setItem(themeKey,t)}catch{}
}
try{setTheme(localStorage.getItem(themeKey)||defaultTheme)}catch{setTheme(defaultTheme)}
theme.onclick=()=>{
 setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark')
 draw()
 const day=document.documentElement.dataset.theme==='light'?1:0
 for(const img of document.querySelectorAll('img[data-url]')){
  img.dataset.url=img.dataset.url.replace(/day=[01]/,'day='+day)
  if(img.closest('#list')&&img.complete){img.dataset.refresh='1';observer.unobserve(img);observer.observe(img)}
  else if(img.hasAttribute('src'))loadThumb(img)
 }
}
const panel=document.getElementById('lightPanel'), adjustBtn=document.getElementById('adjust')
function toggleLight(open){if(open){panel.hidden=false;softEntry(panel)}else if(!panel.hidden){const anim=panel.animate([{opacity:1},{opacity:0,transform:'translateY(6px)'}],{duration:190});anim.onfinish=()=>{if(adjustBtn.getAttribute('aria-expanded')==='false')panel.hidden=true}};adjustBtn.setAttribute('aria-expanded',String(open))}
adjustBtn.onclick=()=>toggleLight(panel.hidden)
document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!adjustBtn.contains(e.target))toggleLight(false)})
const expand=document.getElementById('focusMode')
expand.onclick=()=>{const full=document.body.classList.toggle('expanded');expand.title=full?'Show library':'Expand viewer';expand.setAttribute('aria-label',expand.title)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleLight(false);if(document.body.classList.contains('expanded'))expand.click()}})

const storageKey=physicalMode?'bbx.studio.physical.v1':'bbx.studio.collection.v1'
let builds=[],editing=null,timer
try{builds=JSON.parse(localStorage.getItem(storageKey)||'[]').filter(b=>b.parts?.length&&b.parts.every(k=>ids.includes(k)||(typeof retail!=='undefined'&&retail.entries.has(k)&&names[base(k)])))}catch{}
function flash(message){
 clearTimeout(timer);toast.textContent=message;toast.hidden=false;softEntry(toast)
 timer=setTimeout(()=>{toast.animate([{opacity:1},{opacity:0}],{duration:200}).onfinish=()=>toast.hidden=true},2300)
}
function persist(next,titles=builds.map(b=>b.deck)){
 next=next.map((b,i)=>({...b,deck:i%3?undefined:titles[i]||undefined}))
 try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{return false}
 builds=next;redrawCollection();return true
}
const panelSwitch=collection.parentElement
const libraryButton=document.getElementById('browseBeys')
let panelAnimation,paintRequested=false
async function panelOpen(on,fromSwitch=false,startBuild=false,paint=false,enterDeck=false){
 if(window.deckView?.active&&fromSwitch)return deckView.leave(on)
 // The parts panel is shared by Library and the Collection deck editor.
 const inventory=on==='inventory'
 on=on===true
 const overlay=inventory||on
 const inCollection=on||enterDeck||!!window.deckView?.active
 window.inventory?.nav(inventory)
 panelSwitch.dataset.view=inventory?'inventory':inCollection?'collection':'library'
 collection.setAttribute('aria-pressed',String(inCollection))
 libraryButton.setAttribute('aria-pressed',String(!inCollection&&!inventory))
 const studio=window.paintStudio
 const wasPainting=!!studio?.active
 paintRequested=paint
 const aside=savedPanel.parentElement
 const visible=wasPainting||!mobileLayout.matches||document.body.classList.contains('browsing')
 const changed=wasPainting!==paint||aside.classList.contains('collectionOpen')!==overlay||savedPanel.classList.contains('inventoryOpen')!==inventory
 if(!changed&&!panelAnimation&&!fromSwitch)return
 closeParts()
 panelAnimation?.cancel()
 panelAnimation=null
 if(!wasPainting&&!paint&&(on||fromSwitch)){
  document.body.classList.remove('expanded')
  setSheet(true)
 }else if(!wasPainting&&mobileLayout.matches)setSheet(false)
 const animate=!motion.matches&&changed&&(fromSwitch||!mobileLayout.matches||paint||wasPainting)
 const offset=mobileLayout.matches?'0 42px':'65% 0'
 const center={translate:'0 0',opacity:1}
 const edge={translate:offset,opacity:0}
 if(animate&&visible){
  const outgoing=wasPainting?studio.panel:aside
  panelAnimation=outgoing.animate([center,edge],{duration:195,easing:'cubic-bezier(.45,0,.8,.45)',fill:'forwards'})
  try{await panelAnimation.finished}catch{return}
  panelAnimation.cancel()
  panelAnimation=null
 }
 if(wasPainting&&!paint){
  studio.close()
  if(on||fromSwitch)setSheet(true)
 }
 document.body.classList.toggle('choosingBuild',on)
 if(on)redrawCollection()
 savedPanel.hidden=!overlay
 window.inventory?.display(inventory)
 for(const child of aside.children){
  if(child.id!=='sheetHandle')child.inert=child===savedPanel?!overlay:overlay
 }
 aside.classList.toggle('collectionOpen',overlay)
 if(!overlay&&fromSwitch){
  if(startBuild){
   line='All'
   partFilters.get('BD')?.clear()
   switchTab('parts')
   list.scrollTop=0
  }else{
   switchTab('Game')
   requestAnimationFrame(reveal)
  }
 }
 if(paint&&!wasPainting){studio.open();if(!mobileLayout.matches)tipOnce('paint','Hold a surface on the Bey to select it.')}
 if(on&&!mobileLayout.matches)tipOnce(builds.length?'order':'import',builds.length?'Drag the grip to reorder. Every three Beys form a deck.':'Use Import to bring in a saved combo from another device.')
 if(animate&&(paint||!mobileLayout.matches||on||fromSwitch)){
  const incoming=paint?studio.panel:aside
  panelAnimation=incoming.animate([edge,center],{duration:340,easing:'cubic-bezier(.16,.85,.25,1)'})
  try{await panelAnimation.finished}catch{return}
  panelAnimation=null
 }
}
function openBuild(b){
 cancelAnimationFrame(camFrame);zoomTarget=0
 initial=sets.find(s=>s[1]===b.source)||sets[0];combo=b.parts.slice()
 window.stickers?.load(b.stickers);window.paintStudio?.load(b.paint)
 editing=b.uid;isolated=false;group='Game';line='All';search.value=''
 brightness.value=b.light;clarity.value=b.opacity
 spinAngle=speed=0;spinBtn.setAttribute('aria-pressed','false');showSpeed(false)
 ;[x,y,z]=b.view
 panelOpen(false);menu();draw();flash('Opened '+b.name)
}
const collectionPrompt=document.createElement('strong')
collectionPrompt.className='collectionPrompt'
document.querySelector('.caption').append(collectionPrompt)
function deckTitle(start){
 const heading=document.createElement('h3'),input=document.createElement('input')
 heading.className='deckTitle'
 const trio=document.createElement('span')
 trio.className='deckTrio';trio.setAttribute('aria-hidden','true')
 for(const row of [...savedList.querySelectorAll('.savedBey')].slice(start,start+3)){
  const img=row.querySelector('img')
  if(!img)continue
  const mini=new Image();mini.alt='';mini.onload=()=>mini.classList.add('ready')
  const sync=()=>{mini.src=img.src}
  if(img.complete&&img.naturalWidth)sync()
  img.addEventListener('load',sync)
  trio.append(mini)
 }
 const label=start?'Deck '+(1+start/3):'Deck'
 input.value=builds[start].deck||label
 input.maxLength=44;input.setAttribute('aria-label','Rename '+label)
 input.onfocus=()=>input.select()
 input.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape')input.value=builds[start].deck||label
  if(e.key==='Escape'||e.key==='Enter')input.blur()
 }
 input.onblur=()=>{
  const title=input.value.trim()||label
  input.value=title
  if(title===(builds[start].deck||label))return
  const next=builds.slice()
  next[start]={...next[start],deck:title===label?undefined:title}
  // Keep focus and pointer targets stable while committing a rename.
  try{localStorage.setItem(storageKey,JSON.stringify(next));builds=next}
  catch{input.value=builds[start].deck||label;flash('Storage unavailable')}
 }
 heading.append(input)
 if(window.deckView&&builds.length-start>=3){
  function iconButton(cls,title,shape,click){
   const button=document.createElement('button')
   button.type='button';button.className=cls
   button.title=title;button.setAttribute('aria-label',title)
   button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+shape+'</svg>'
   button.onclick=click
   return button
  }
  heading.prepend(iconButton('openDeck','View deck in 3D','<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.25"/>',()=>deckView.open(start,input.value)))
  heading.append(iconButton('exportDeck','Export deck as TXT','<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',()=>window.exportDeck(start,input.value)))
 }
 input.before(trio);savedList.append(heading)
}
function reorder(from,to){
 if(from===to||to<0||to>=builds.length)return
 const next=builds.slice(),scroll=savedList.scrollTop
 next.splice(to,0,...next.splice(from,1))
 if(!persist(next))return flash('Storage unavailable')
 savedList.scrollTop=scroll
 const row=savedList.querySelectorAll('.savedBey')[to]
 if(row&&!motion.matches)row.animate([{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:230,easing:'ease-out'})
 return row
}
function bindOrder(row,open,index){
 const handle=document.createElement('button')
 handle.className='deckGrip'
 handle.title='Drag to move · Arrow keys to reorder'
 handle.setAttribute('aria-label','Move '+builds[index].name)
 handle.innerHTML='<svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor">'+[5,10,15].map(y=>'<circle cx="4" cy="'+y+'" r="1.25"/><circle cx="10" cy="'+y+'" r="1.25"/>').join('')+'</svg>'
 row.insertBefore(handle,row.lastChild)
 handle.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  reorder(index,index+(e.key==='ArrowUp'?-1:1))?.querySelector('.deckGrip').focus()
 }
 row.ondragstart=e=>e.preventDefault()
 row.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||(!handle.contains(e.target)&&(!open.contains(e.target)||e.pointerType==='touch')))return
  const start=e.clientY,rect=row.getBoundingClientRect(),bounds=savedList.getBoundingClientRect()
  const rows=[...savedList.querySelectorAll('.savedBey')]
  let y=start,to=index,ghost,frame,origin,home
  function position(){
   if(!row.isConnected)return stop()
   const dy=y>bounds.bottom-36?9:y<bounds.top+36?-9:0
   savedList.scrollTop+=dy
   ghost.style.top=rect.top+y-start-origin.top+'px'
   const mid=y
   let target=index
   rows.forEach((r,i)=>{
    // Measured where each row rests, not where it has been moved to make room.
    const center=home[i][0]-savedList.scrollTop+home[i][1]/2
    if(i>index&&mid>center)target=i
    if(i<index&&mid<center)target=Math.min(target,i)
   })
   if(target!==to){
    rows[to].classList.remove('insertBefore','insertAfter')
    to=target
    if(to!==index)rows[to].classList.add(to<index?'insertBefore':'insertAfter')
    // The rows in between make room, and the one in hand shows where it would land.
    const room=home[index][1]+(home[1]?Math.max(0,home[1][0]-home[0][0]-home[0][1]):0)
    rows.forEach((r,i)=>{r.style.translate=i===index?'0 '+(home[to][0]-home[index][0])+'px':i>index&&i<=to?'0 '+-room+'px':i<index&&i>=to?'0 '+room+'px':''})
   }
   frame=requestAnimationFrame(position)
  }
  row.onpointermove=ev=>{
   if(ev.pointerId!==e.pointerId)return
   y=ev.clientY
   if(!ghost&&Math.abs(y-start)>5){
    row.setPointerCapture(e.pointerId)
    ghost=row.cloneNode(true)
    ghost.classList.add('dragCopy');ghost.inert=true
    Object.assign(ghost.style,{width:rect.width+'px',top:'0px',left:'0px'})
    home=rows.map(r=>{const b=r.getBoundingClientRect();return [b.top+savedList.scrollTop,b.height]})
    savedList.classList.add('sorting')
    savedList.append(ghost);origin=ghost.getBoundingClientRect()
    ghost.style.left=rect.left-origin.left+'px';row.classList.add('dragSource');position()
   }
  }
  function stop(ev){
   row.onpointermove=row.onpointerup=row.onpointercancel=row.onlostpointercapture=null
   if(!ghost)return
   cancelAnimationFrame(frame);ghost.remove();row.classList.remove('dragSource')
   savedList.classList.remove('sorting');rows.forEach(r=>r.style.translate='')
   rows[to].classList.remove('insertBefore','insertAfter')
   if(ev?.type==='pointerup')reorder(index,to)
  }
  row.onpointerup=row.onpointercancel=row.onlostpointercapture=stop
 }
}
const savedTools=document.createElement('div')
savedTools.className='savedTools'
savedTools.innerHTML='<input type="search" placeholder="Search collection" aria-label="Search collection"><button type="button" title="Change display order">Deck order</button>'
const [savedQuery,orderButton]=savedTools.children
savedList.before(savedTools)
let alphabetical=false
savedQuery.oninput=redrawCollection
orderButton.onclick=()=>{alphabetical=!alphabetical;orderButton.textContent=alphabetical?'Name A–Z':'Deck order';redrawCollection()}
function redrawCollection(){
 if(!builds.length){savedQuery.value='';alphabetical=false;orderButton.textContent='Deck order'}
 savedTools.hidden=!builds.length
 const term=savedQuery.value.trim().toLowerCase(),filtered=alphabetical||!!term
 const results=[...builds.entries()].filter(([i,b])=>[b.name,spec(b.parts),...b.parts.map(nameOf),builds[i-i%3].deck||'Deck '+(1+Math.floor(i/3))].join(' ').toLowerCase().includes(term))
 if(alphabetical)results.sort((a,b)=>a[1].name.localeCompare(b[1].name,'en',{numeric:true}))

 collectionPrompt.textContent=builds.length?'Choose a saved combo':'Choose a Bey to get started'
 total.textContent=builds.length?' ('+builds.length+')':''
 savedList.replaceChildren()
 if(!builds.length){
  const blank=document.createElement('div');blank.className='empty'
  blank.innerHTML='<b>Your collection is empty</b><p>Pick a Bey, customize its parts and colors, then select Save.</p><button type="button">Build your first combo</button>'
  blank.prepend(thumb(initial[2],true))
  blank.querySelector('button').onclick=()=>panelOpen(false,true,true)
  savedList.append(blank)
 }
 if(builds.length&&!results.length){
  const reset=document.createElement('button');reset.className='clearResults';reset.textContent='No matches · Clear search'
  reset.onclick=()=>{savedQuery.value='';redrawCollection()};savedList.append(reset)
 }
 for(const [index,b] of results){
  const row=document.createElement('div'),open=document.createElement('button'),del=document.createElement('button')
  const label=document.createElement('b'),info=document.createElement('small')
  row.className='savedBey';row.setAttribute('role','group');row.setAttribute('aria-label',b.name)
  label.textContent=b.name;info.textContent=[bitType(b.parts),spec(b.parts)].filter(Boolean).join(' · ')
  open.append(thumb(b.parts,true,b.paint,b.stickers),label,info);open.onclick=()=>openBuild(b)
  del.textContent='•••'
  del.setAttribute('aria-label','Manage '+b.name)
  del.onclick=()=>manageCombo(b,index,open,label)
  row.append(open,del);savedList.append(row)
  if(filtered){info.textContent+=' · '+(builds[index-index%3].deck||'Deck '+(1+Math.floor(index/3)));continue}
  bindOrder(row,open,index)
  if(index%3===2||index===builds.length-1)deckTitle(index-index%3)
 }
}
collection.onclick=()=>panelOpen(true,true)
closeCollection.onclick=()=>panelOpen(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))panelOpen(false)})
saveBuild.onclick=()=>{
 const prior=builds.find(b=>b.uid===editing)
 buildName.value=prior?.name||title(combo)+' '+spec(combo)+' Custom'
 summary.textContent=combo.map(nameOf).join(' / ')
 commitSave.textContent='Save'
 saveDialog.querySelector('h2').textContent=prior?'Update combo':'Save custom combo'
 saveDialog.showModal();buildName.select()
}
function dismiss(){
 if(document.documentElement.dataset.look==='box')return saveDialog.close()
 saveDialog.animate([{opacity:1},{opacity:0,transform:'translateY(8px)'}],{duration:180}).onfinish=()=>saveDialog.close()
}
cancelSave.onclick=dismiss
saveDialog.oncancel=e=>{e.preventDefault();dismiss()}
function snapshot(name){
 return {name,stickers:window.stickers?.value,paint:window.paintStudio?.colors,source:initial[1],parts:combo.slice(),light:brightness.value,opacity:clarity.value,view:[x,y+spinAngle,z]}
}
function commit(){
 if(!buildName.value.trim()){buildName.value='';buildName.reportValidity();return}
 const prior=builds.find(b=>b.uid===editing)
 const uid=prior?.uid||crypto.randomUUID()
 const b={uid,...snapshot(buildName.value.trim())}
 if(!persist(prior?builds.map(old=>old.uid===uid?b:old):[...builds,b])){summary.textContent='Unable to save. Enable browser storage.';return}
 editing=uid;dismiss();show();window.bbxSound?.('save');document.dispatchEvent(new CustomEvent('bbx:saved',{detail:{updated:!!prior}}));flash(prior?'Combo updated':'Saved to Collection')
}
saveForm.onsubmit=e=>{e.preventDefault();commit()}

total.textContent=builds.length?' ('+builds.length+')':''
menu();reset();requestAnimationFrame(reveal)

function manageCombo(b,index,open,label){
 const d=document.createElement('dialog')
 d.className='productSheet comboActions'
 d.setAttribute('closedby','any')
 if(!('closedBy' in d)){
  const outside=e=>{
   const r=d.getBoundingClientRect()
   return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
  }
  let startedOutside=false
  d.onpointerdown=e=>{startedOutside=outside(e)}
  d.onclick=e=>{if(startedOutside&&outside(e))d.close()}
 }
 const close=document.createElement('button')
 close.type='button';close.setAttribute('aria-label','Close')
 close.textContent='\u00d7';close.onclick=()=>d.close();d.append(close)
 const h=document.createElement('h2');h.textContent=b.name;d.append(h)
 const add=(text,fn)=>{
  const btn=document.createElement('button');btn.textContent=text
  btn.onclick=()=>{d.close();fn()};d.append(btn)
 }
 if(builds.length>3){
  const move=document.createElement('button');move.textContent='Move to deck'
  move.onclick=()=>{
   d.replaceChildren(close,h)
   const original=index-index%3
   for(let i=0;i<builds.length;i+=3){
    if(i===original)continue
    const deck=builds[i].deck||'Deck '+(i/3+1)
    for(let j=i;j<Math.min(i+3,builds.length);j++)add(deck+' · Swap with '+builds[j].name,()=>{
     const next=builds.slice()
     ;[next[index],next[j]]=[next[j],next[index]]
     flash(persist(next)?'Moved to '+deck:'Storage unavailable')
    })
   }
  }
  d.append(move)
 }
 add('Rename',()=>{
  const field=document.createElement('input')
  field.value=b.name;field.maxLength=buildName.maxLength>0?buildName.maxLength:100
  field.setAttribute('aria-label','Combo name')
  field.onclick=e=>e.stopPropagation()
  field.onkeydown=e=>{
   e.stopPropagation()
   if(['Enter','Escape'].includes(e.key)){e.preventDefault();if(e.key==='Escape')field.value=b.name;field.blur()}
  }
  field.onblur=()=>{
   const name=field.value.trim()
   field.replaceWith(label)
   if(name&&name!==b.name&&!persist(builds.map(x=>x.uid===b.uid?{...x,name}:x)))flash('Storage unavailable')
  }
  label.replaceWith(field);field.focus();field.select()
 })
 add('Duplicate',()=>{
  const copy={...b,uid:crypto.randomUUID(),name:b.name.slice(0,174)+' copy',deck:undefined}
  if(!persist([...builds,copy]))return flash('Storage unavailable')
  savedList.scrollTop=savedList.scrollHeight;flash('Copy added to Collection')
 })
 add('Delete',()=>{
  const titles=builds.map(x=>x.deck)
  if(!persist(builds.filter(x=>x.uid!==b.uid)))return flash('Storage unavailable')
  const wasEditing=editing===b.uid
  if(wasEditing){editing=null;show()}
  document.querySelector('.undoNotice')?.remove()
  const notice=document.createElement('div'),undo=document.createElement('button')
  notice.className='undoNotice';notice.setAttribute('role','status');undo.textContent='Undo'
  notice.append('Combo removed',undo);document.body.append(notice);softEntry(notice)
  undo.onclick=()=>{
   const next=builds.slice();next.splice(index,0,b)
   if(!persist(next,next.map((_,i)=>builds[i]?.deck??titles[i])))return flash('Storage unavailable')
   if(wasEditing&&!editing&&combo.join()===b.parts.join()){editing=b.uid;show()}
   notice.remove()
  }
  setTimeout(()=>notice.remove(),8000)
 })
 add('Cancel',()=>{})
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();softEntry(d)
}
function tipOnce(key,message){
 try{
  if(localStorage.getItem('bbx.tip.'+key))return
  localStorage.setItem('bbx.tip.'+key,'1')
  flash(message)
 }catch{}
}
