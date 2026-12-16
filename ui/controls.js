function reveal(){
 const active=list.querySelector('.on')
 if(active)list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight*.35)
}
function setTheme(t){
 document.documentElement.dataset.theme=t;theme.setAttribute('aria-checked',t==='dark')
 theme.title=t==='dark'?'Switch to light mode':'Switch to dark mode'
 try{localStorage.setItem('bbxTheme',t)}catch{}
}
try{setTheme(localStorage.getItem('bbxTheme')||'dark')}catch{setTheme('dark')}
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
function persist(next){
 try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{return false}
 builds=next;redrawCollection();return true
}
function panelOpen(on){
 const aside=savedPanel.parentElement
 if(on===aside.classList.contains('collectionOpen'))return
 closeParts()
 if(on){
  document.body.classList.remove('expanded')
  setSheet(true)
  savedPanel.hidden=false
  redrawCollection()
  savedPanel.getBoundingClientRect()
 }else if(mobileLayout.matches)setSheet(false)
 collection.setAttribute('aria-expanded',String(on))
 for(const child of aside.children){
  if(child.id!=='sheetHandle')child.inert=child===savedPanel?!on:on
 }
 aside.classList.toggle('collectionOpen',on)
 if(!on){
  const hide=()=>{if(!aside.classList.contains('collectionOpen'))savedPanel.hidden=true}
  if(motion.matches)hide()
  else setTimeout(hide,270)
 }
}
function openBuild(b){
 cancelAnimationFrame(camFrame);zoomTarget=0
 initial=sets.find(s=>s[1]===b.source)||sets[0];combo=b.parts.slice()
 editing=b.uid;isolated=false;group='Game';line='All';search.value=''
 brightness.value=b.light;clarity.value=b.opacity
 spinAngle=speed=0;spinBtn.setAttribute('aria-pressed','false');showSpeed(false)
 ;[x,y,z]=b.view
 panelOpen(false);menu();draw();flash('Opened '+b.name)
}
function redrawCollection(){
 total.textContent=builds.length?' ('+builds.length+')':''
 savedList.replaceChildren()
 if(!builds.length){
  const blank=document.createElement('div');blank.className='empty'
  blank.innerHTML='<b>No saved combos yet</b><p>Choose your parts and colors, then select Save.</p>'
  savedList.append(blank)
 }
 for(const b of builds){
  const row=document.createElement('div'),open=document.createElement('button'),del=document.createElement('button')
  const label=document.createElement('b'),info=document.createElement('small')
  row.className='savedBey';row.setAttribute('role','group');row.setAttribute('aria-label',b.name)
  label.textContent=b.name;info.textContent=[bitType(b.parts),spec(b.parts)].filter(Boolean).join(' · ')
  open.append(thumb(b.parts,true),label,info);open.onclick=()=>openBuild(b)
  del.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>'
  del.title='Delete '+b.name;del.setAttribute('aria-label',del.title)
  del.onclick=()=>{
   if(del.dataset.confirm!=='true'){
    del.dataset.confirm='true';del.textContent='Delete?';del.setAttribute('aria-label','Confirm delete '+b.name);softEntry(del)
    setTimeout(()=>{if(del.isConnected)redrawCollection()},3500);return
   }
   if(!persist(builds.filter(i=>i.uid!==b.uid)))return flash('Storage unavailable')
   if(editing===b.uid){editing=null;show()}
   flash('Combo removed')
  }
  row.append(open,del);savedList.append(row)
 }
}
collection.onclick=()=>panelOpen(collection.getAttribute('aria-expanded')!=='true')
closeCollection.onclick=()=>panelOpen(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!saveDialog.open)panelOpen(false)})
saveBuild.onclick=()=>{
 const prior=builds.find(b=>b.uid===editing)
 buildName.value=(prior?.name||title(combo)+' '+spec(combo))+(prior?' copy':' Custom')
 summary.textContent=combo.map(nameOf).join(' / ')
 commitSave.textContent='Save'
 saveDialog.querySelector('h2').textContent='Save custom combo'
 saveDialog.showModal();buildName.select()
}
function dismiss(){
 saveDialog.animate([{opacity:1},{opacity:0,transform:'translateY(8px)'}],{duration:180}).onfinish=()=>saveDialog.close()
}
cancelSave.onclick=dismiss
saveDialog.oncancel=e=>{e.preventDefault();dismiss()}
function commit(){
 if(!buildName.value.trim()){buildName.value='';buildName.reportValidity();return}
 const uid=crypto.randomUUID()
 const b={uid,name:buildName.value.trim(),source:initial[1],parts:combo.slice(),light:brightness.value,opacity:clarity.value,view:[x,y+spinAngle,z]}
 if(!persist([b,...builds])){summary.textContent='Unable to save. Enable browser storage.';return}
 editing=uid;dismiss();show();flash('Saved to My Collection')
}
saveForm.onsubmit=e=>{e.preventDefault();commit()}

total.textContent=builds.length?' ('+builds.length+')':''
menu();reset();requestAnimationFrame(reveal)
