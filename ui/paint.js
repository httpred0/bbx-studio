;window.paintStudio=(()=>{
 const button=document.createElement('button')
 button.id='paintToggle';button.title='Paint Studio';button.setAttribute('aria-label','Paint Studio')
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M9 14 18 3a2 2 0 0 1 3 3l-11 9M9 14c-5-2-4 5-7 6 6 2 12-1 7-6Z"/></svg><span>Paint</span>'
 saveBuild.before(button)
 const panel=document.createElement('section')
 panel.id='paintPanel';panel.hidden=true;panel.setAttribute('aria-label','Paint Studio')
 panel.innerHTML=`
 <div class="pRow"><h2>Paint Studio</h2><button data-do="brush" aria-pressed="false" title="Paint directly on tap">Brush</button><button data-do="done">Done</button></div>
 <div class="pRow"><button id="surfacePicker" aria-haspopup="menu" aria-controls="surfaceMenu" aria-expanded="false"><span>Select a surface</span><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button><button data-do="undo" aria-label="Undo"><svg viewBox="0 0 24 24"><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2"/></svg></button><button data-do="redo" aria-label="Redo"><svg viewBox="0 0 24 24"><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2"/></svg></button></div>
 <small role="status">Hold to select a surface · Drag to rotate</small>
 <div class="pColor"><div class="pField"><i></i></div><input aria-label="Hue" type="range" min="0" max="360"></div>
 <div class="pRow pValues"><input type="color" aria-label="Choose color"><input aria-label="HEX" maxlength="7" spellcheck="false"><button data-do="format">RGB</button><button data-do="drop" aria-label="Eyedropper" title="Eyedropper"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 6l3-3a3 3 0 0 1 4 4l-3 3m-7-5 8 8M13 7 4 16l-1 5 5-1 9-9"/></svg></button><button data-do="apply">Apply</button></div>
 <div class="pRow pFinishes">${['Glossy','Metallic','Matte','Translucent'].map((v,i)=>'<button data-finish="'+(i+1)+'">'+v+'</button>').join('')}</div>
 <label class="pRow">Opacity <input aria-label="Opacity" type="range" min="5" max="100"><output></output></label>
 <div class="pRow"><strong>Palette</strong><button data-do="favorite">+ Save color</button></div><div class="pSwatches"></div>
 <strong>Recent</strong><div class="pSwatches"></div>
 <div class="pRow pReset"><button data-do="restore">Reset surface</button><button data-do="reset">Physical Colors</button></div>`
 document.body.append(panel)
 const $=s=>panel.querySelector(s),act=n=>$('[data-do="'+n+'"]')
 const select=$('#surfacePicker'),status=$('small'),field=$('.pField'),hue=$('[aria-label=Hue]'),opacity=$('[aria-label=Opacity]'),input=$('[aria-label=HEX]'),picker=$('[type=color]')
 let colors={},past=[],future=[],target,focus,flashTimer,signature='',rgb=false,brush={hex:'#39c8e8',finish:1,alpha:1}
 let h=190,s=.75,v=.91
 const defaults=['#f1f2f5','#353744','#ed4059','#ff963c','#f8cd46','#34c998','#39c8e8','#4765ed','#ac63eb','#ff65ae']
 function read(key,fallback){try{return JSON.parse(localStorage.getItem('bbx.paint.'+key))||fallback}catch{return fallback}}
 let palette=read('palette',defaults),recent=read('recent',[])
 function store(key,value){try{localStorage.setItem('bbx.paint.'+key,JSON.stringify(value))}catch{flash('Storage unavailable')}}
 // Mobile reuses the desktop controls and paint history.
 const dock=document.createElement('div')
 dock.className='paintDock'
 dock.innerHTML=`
  <div class="dockHead"></div>
  <div class="dockPage" data-page="quick"></div>
  <div class="dockPage" data-page="color"></div>
  <div class="dockPage" data-page="finish"></div>
  <div class="dockPage" data-page="more"><div class="pRow"><strong>Recent colors</strong></div></div>
  <div class="dockTools">
   <button data-tab="color"><i></i>Color</button>
   <button data-tab="finish">Finish</button>
   <button data-tab="more" aria-label="More paint options"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><circle cx="4" cy="10" r="1.6"/><circle cx="10" cy="10" r="1.6"/><circle cx="16" cy="10" r="1.6"/></svg></button>
  </div>`
 const handle=document.createElement('button')
 handle.id='paintHandle';handle.type='button'
 dock.id='paintTools'
 handle.setAttribute('aria-controls',dock.id)
 panel.append(handle,dock)
 let drag=null,collapsed=false
 function fold(next,tall=false){
  panel.classList.toggle("tall",tall)
  drag=null
  collapsed=next
  panel.classList.remove('dragging')
  panel.style.removeProperty('height')
  panel.classList.toggle('folded',next)
  dock.inert=next
  handle.setAttribute('aria-expanded',String(!next))
  handle.setAttribute('aria-label',next?'Expand Paint Studio':'Collapse Paint Studio')
 }
 handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  hideMenu();cancelPress()
  handle.setPointerCapture(e.pointerId)
  const height=panel.getBoundingClientRect().height
  drag={id:e.pointerId,y:e.clientY,height,max:Math.max(dock.offsetHeight+40,innerHeight*.49),moved:false}
  panel.style.height=height+'px'
  panel.classList.add('dragging')
 }
 handle.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dy=e.clientY-drag.y
  if(Math.abs(dy)>5)drag.moved=true
  panel.style.height=Math.min(drag.max,Math.max(46,drag.height-dy))+'px'
 }
 handle.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const dy=e.clientY-drag.y
  const tall=panel.classList.contains('tall')
  if(!drag.moved)fold(!collapsed)
  else if(Math.abs(dy)<24)fold(collapsed,tall)
  else if(dy>0)fold(!tall)
  else{if(!collapsed)page('color');fold(false,!collapsed)}
 }
 handle.onlostpointercapture=handle.onpointercancel=()=>{if(drag)fold(collapsed)}
 handle.onclick=e=>{if(!e.detail)fold(!collapsed)}
 fold(false)
 const pages=[...dock.querySelectorAll('.dockPage')]
 const tabs=[...dock.querySelectorAll('[data-tab]')]
 const [savedColors,recentColors]=panel.querySelectorAll('.pSwatches')
 const positions=new Map()
 const controls=[
  [$('.dockHead'),select,act('brush'),act('done')],
  [pages[0],savedColors],
  [pages[1],$('.pColor'),$('.pValues')],
  [pages[2],$('.pFinishes'),$('label')],
  [pages[3],recentColors,$('.pReset')],
  [$('.dockTools'),act('undo'),act('redo')]
 ]
 const hint=document.createElement('div')
 hint.className='paintHint'
 document.querySelector('main').append(hint)
 function page(key,animate=true){
  hideMenu()
  if(key!=='color')panel.classList.remove('tall')
  panel.dataset.page=key
  for(const el of pages){
   el.hidden=el.dataset.page!==key
   if(!el.hidden&&animate&&!motion.matches)softEntry(el)
  }
  for(const tab of tabs)tab.setAttribute('aria-expanded',String(tab.dataset.tab===key))
  panel.scrollTop=0
 }
 for(const tab of tabs)tab.onclick=()=>page(tab.dataset.tab===panel.dataset.page?'quick':tab.dataset.tab)
 function layout(){
  fold(false)
  if(mobileLayout.matches&&!positions.size){
   for(const [parent,...nodes] of [...controls,[pages[3].firstChild,act('favorite')],[hint,status]]){
    for(const node of nodes){
     const anchor=document.createComment('desktop')
     positions.set(node,anchor);node.before(anchor);parent.append(node)
    }
   }
   page('quick',false)
  }else if(!mobileLayout.matches&&positions.size){
   for(const [node,anchor] of positions)anchor.replaceWith(node)
   positions.clear();delete panel.dataset.page
  }
 }
 mobileLayout.addEventListener('change',layout)
 function remember(){
  if(!target||!colors[target.region])return
  recent=[brush.hex,...recent.filter(c=>c!==brush.hex)].slice(0,10)
  store('recent',recent);swatches()
 }
 function swatches(){
  [savedColors,recentColors].forEach((row,i)=>{
   row.replaceChildren()
   for(const hex of i?recent:palette){
    const b=document.createElement('button');b.style.background=hex;b.title=hex;b.classList.toggle('current',hex===brush.hex);b.setAttribute('aria-label',hex)
    b.onclick=()=>{setHex(hex);apply();remember()};row.append(b)
   }
   row.style.display=row.childElementCount?'grid':'block';if(!row.childElementCount)row.textContent=i?'Your last colors will appear here.':'Save a color to start a palette.'
  })
  act('favorite').textContent=palette.includes(brush.hex)?'− Remove':'+ Save color'
 }
 function hexOf(values){return '#'+values.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')}
 function setHex(hex){
  brush.hex=hex.toLowerCase()
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255)
  v=Math.max(r,g,b)
  const d=v-Math.min(r,g,b)
  s=v?d/v:0
  if(d)h=(360+60*(v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4))%360
  update()
 }
 function mix(){
  brush.hex=hexOf([5,3,1].map(n=>{const k=(n+h/60)%6;return 255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))}))
  update();apply(false)
 }
 function update(){
  dock.style.setProperty('--brushColor',brush.hex)
  for(const b of dock.querySelectorAll('.pSwatches button'))b.classList.toggle('current',b.title===brush.hex)
  tabs[1].textContent=brush.finish===4&&innerWidth<370?'Finish':['Finish','Glossy','Metallic','Matte','Translucent'][brush.finish]
  hue.value=h;field.style.backgroundColor='hsl('+h+' 100% 50%)'
  field.firstChild.style.left=s*100+'%';field.firstChild.style.top=(1-v)*100+'%'
  input.value=rgb?brush.hex.slice(1).match(/../g).map(c=>parseInt(c,16)).join(', '):brush.hex.toUpperCase()
  picker.value=brush.hex;opacity.value=brush.alpha*100;$('output').textContent=opacity.value+'%'
  for(const b of panel.querySelectorAll('[data-finish]'))b.setAttribute('aria-pressed',+b.dataset.finish===brush.finish)
  act('undo').disabled=!past.length;act('redo').disabled=!future.length
  act('restore').disabled=!colors[target?.region];act('reset').disabled=!Object.keys(colors).length
  act('apply').disabled=!target
  act('favorite').textContent=palette.includes(brush.hex)?'− Remove':'+ Save color'
 }
 function checkpoint(){past.push(colors);if(past.length>70)past.shift();future=[]}
 let gesture=null
 function begin(){gesture=colors}
 function end(){
  if(gesture&&gesture!==colors){const next=colors;colors=gesture;checkpoint();colors=next;remember();update()}
  gesture=null;window.workspace?.record()
 }
 function apply(single=true){
  if(stamping&&!target){status.textContent='Tap to paint · Drag to rotate';return}
  if(!target){status.textContent='Select a surface, then press Apply.';return}
  if(single)checkpoint()
  globalThis.paintEase='spread'
  colors={...colors,[target.region]:{...brush}}
  focus=null;status.textContent='Painted · Select another surface or drag to rotate.'
  draw();update();if(single)window.workspace?.record()
 }
 // The surface just chosen lights up for a moment, then lets go.
 let glow=1,glowFrame=0
 function flash(){
  cancelAnimationFrame(glowFrame)
  if(!focus||motion.matches){glow=1;flashTimer=setTimeout(()=>{focus=null;draw()},420);return}
  const began=performance.now(),region=focus
  const step=now=>{
   const t=(now-began)/520
   if(t>=1||focus!==region){glow=1;if(focus===region)focus=null;draw();return}
   glow=t<.16?t/.16:t<.45?1:1-((t-.45)/.55)**2
   draw();glowFrame=requestAnimationFrame(step)
  }
  glow=0;glowFrame=requestAnimationFrame(step)
 }
 function choose(part){
  target=part;setSurface(part)
  status.textContent=part?'Adjust the color or apply your current paint.':'Hold to select a surface · Drag to rotate'
  if(colors[part?.region]){brush={...colors[part.region]};setHex(brush.hex)}
  focus=part?.region;clearTimeout(flashTimer)
  flash()
  update();draw()
 }
 function regions(){
  const parts=webRenderer.regions().slice().sort((a,b)=>combo.indexOf(a.key)-combo.indexOf(b.key)||a.slot-b.slot)
  hideMenu();menuBox.replaceChildren()
  for(const p of parts){
   const label=p.mode===1||p.mode>=3?'Print':p.opacity<1?'Clear':p.mode===2?'Reflective':'Surface'
   const item=document.createElement('button')
   item.textContent=types[type(p.key)]+' · '+label+' '+(p.slot+1)
   item.value=p.region;item.tabIndex=-1;item.setAttribute('role','menuitemradio')
   if(p.slot===0&&menuBox.childElementCount)item.className='newPart'
   item.onclick=()=>{hideMenu(true);brushMode(false);choose(p)}
   menuBox.append(item)
  }
  choose(null)
 }
 const menuBox=document.createElement('div')
 menuBox.id='surfaceMenu';menuBox.hidden=true;menuBox.setAttribute('role','menu')
 menuBox.setAttribute('aria-label','Paint surface');document.body.append(menuBox)
 function setSurface(part){
  let label='Select a surface'
  for(const item of menuBox.children){
   const active=item.value===part?.region
   item.setAttribute('aria-checked',active)
   if(active)label=item.textContent
  }
  select.firstChild.textContent=label
 }
 function hideMenu(back=false){
  if(menuBox.hidden||menuBox.inert)return
  menuBox.inert=true;select.setAttribute('aria-expanded','false')
  if(back)select.focus({preventScroll:true})
  if(motion.matches)menuBox.hidden=true
  else menuBox.animate([{opacity:1},{opacity:0,translate:'0 -5px'}],{duration:155,easing:ease}).onfinish=()=>{if(menuBox.inert)menuBox.hidden=true}
 }
 function openMenu(){
  if(!menuBox.childElementCount)return
  const r=select.getBoundingClientRect(),above=r.top>innerHeight*.56
  menuBox.getAnimations().forEach(a=>a.cancel())
  Object.assign(menuBox.style,{left:r.left+'px',width:r.width+'px',top:above?'auto':r.bottom+8+'px',bottom:above?innerHeight-r.top+8+'px':'auto',maxHeight:Math.min(340,(above?r.top:innerHeight-r.bottom)-22)+'px'})
  menuBox.hidden=false;menuBox.inert=false;select.setAttribute('aria-expanded','true')
  const active=menuBox.querySelector('[aria-checked=true]')||menuBox.firstChild
  active.focus({preventScroll:true});active.scrollIntoView({block:'nearest'})
  softEntry(menuBox)
 }
 select.onclick=()=>menuBox.hidden||menuBox.inert?openMenu():hideMenu(true)
 select.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openMenu()}}
 menuBox.onkeydown=e=>{
  const items=[...menuBox.children],i=items.indexOf(document.activeElement),n=items.length
  const next={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
  if(next!==undefined){e.preventDefault();items[next].focus()}
  if(e.key==='Escape'){e.stopPropagation();hideMenu(true)}
  if(e.key==='Tab')hideMenu(true)
 }
 document.addEventListener('pointerdown',e=>{if(!menuBox.contains(e.target)&&!select.contains(e.target))hideMenu()})
 window.addEventListener('resize',()=>hideMenu())
 panel.addEventListener('scroll',()=>hideMenu())
 layout()
 let stamping=false
 function brushMode(on){
  stamping=on;act('brush').setAttribute('aria-pressed',on)
  if(on){choose(null);status.textContent='Tap to paint · Drag to rotate'}
  else status.textContent='Hold to select a surface · Drag to rotate'
 }
 act('brush').onclick=()=>brushMode(!stamping)
 function open(){
  if(document.body.classList.contains('choosingBuild'))return
  if(document.body.classList.contains('expanded'))expand.click()
  if(spinBtn.getAttribute('aria-pressed')==='true')spinBtn.click()
  setSheet(false);isolated=false;show()
  document.body.classList.add('painting');panel.hidden=false
  document.querySelector('aside').inert=true
  fold(false)
  if(mobileLayout.matches)page('quick',false)
  button.setAttribute('aria-pressed','true');regions();swatches()
 }
 function close(){
  if(panel.hidden)return
  cancelPress();hideMenu();end();stamping=false;act("brush").setAttribute("aria-pressed","false");focus=null;panel.hidden=true;document.body.classList.remove('painting')
  document.querySelector('aside').inert=false
  button.setAttribute('aria-pressed','false');show();draw()
 }
 button.onclick=()=>panelOpen(false,false,false,!paintRequested)

 model.addEventListener('load',()=>{if(!panel.hidden)regions()})

 act('done').onclick=()=>panelOpen(false)
 act('apply').onclick=()=>{apply();remember()}
 act('favorite').onclick=()=>{
  palette=palette.includes(brush.hex)?palette.filter(x=>x!==brush.hex):[brush.hex,...palette]
  store('palette',palette);swatches()
 }
 function change(next){globalThis.paintEase='fade';colors=next;choose(target);focus=null;draw();window.workspace?.record();if(stamping)brushMode(true)}
 act('undo').onclick=()=>{future.push(colors);change(past.pop())}
 act('redo').onclick=()=>{past.push(colors);change(future.pop())}
 act('restore').onclick=()=>{checkpoint();const next={...colors};delete next[target.region];change(next)}
 act('reset').onclick=()=>{checkpoint();change({})}
 for(const b of panel.querySelectorAll('[data-finish]'))b.onclick=()=>{
  brush.finish=+b.dataset.finish;brush.alpha=brush.finish===4?.55:1;update();apply();remember()
  // The new finish is shown under a passing light.
  if(target)window.beyGleam?.(560)
 }
 act('format').onclick=()=>{rgb=!rgb;input.maxLength=rgb?13:7;input.setAttribute('aria-label',rgb?'RGB':'HEX');act('format').textContent=rgb?'HEX':'RGB';update()}
 input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
 input.onchange=()=>{
  const raw=input.value.trim().replace(/^#/,'')
  const channels=raw.split(/\s*,\s*/)
  if(rgb&&channels.length===3&&channels.every(n=>/^\d{1,3}$/.test(n)&&+n<=255))setHex(hexOf(channels.map(Number)))
  else if(!rgb&&/^[a-f\d]{6}$/i.test(raw))setHex('#'+raw)
  else return update()
  apply();remember()
 }
 act('drop').hidden=!window.EyeDropper
 act('drop').onclick=async()=>{try{setHex((await new EyeDropper().open()).sRGBHex);apply();remember()}catch{}}
 function point(e){
  const r=field.getBoundingClientRect()
  s=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));v=1-Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));mix()
 }
 field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);begin();point(e)}
 field.onpointermove=e=>{if(field.hasPointerCapture(e.pointerId))point(e)}
 field.onlostpointercapture=end
 for(const el of [picker,opacity,hue]){
  el.oninput=()=>{
   if(!gesture)begin()
   if(el===hue){h=+hue.value;mix();return}
   if(el===picker)setHex(el.value)
   else{brush.alpha=+opacity.value/100;update()}
   apply(false)
  }
  el.onchange=el.onblur=end
 }
 const tag=document.createElement('div')
 tag.id='partTag';tag.hidden=true;tag.setAttribute('aria-hidden','true')
 tag.innerHTML='<b></b><span></span><i></i>'
 document.body.append(tag)
 let press,holdTimer,hideTimer,hoverFrame,hovered
 function preview(part,e){
  if(!part)return cancelPress()
  clearTimeout(hideTimer)
  tag.firstChild.textContent=nameOf(part.key)
  tag.children[1].textContent=Array.from(menuBox.children).find(b=>b.value===part.region)?.textContent||types[type(part.key)]
  tag.hidden=false
  const box=model.getBoundingClientRect()
  const left=Math.max(8,Math.min(box.right-tag.offsetWidth,innerWidth-tag.offsetWidth-8,e.clientX-tag.offsetWidth/2))
  tag.style.left=left+'px'
  tag.style.top=Math.max(8,e.clientY-tag.offsetHeight-(e.pointerType==='touch'?52:26))+'px'
  if(hovered!==part.region){hovered=part.region;draw()}
 }
 function cancelPress(){
  cancelAnimationFrame(hoverFrame);clearTimeout(holdTimer);clearTimeout(hideTimer)
  press=null;tag.hidden=true;tag.className=''
  if(hovered){hovered=null;draw()}
 }
 function startPress(e){
  cancelPress()
  if(!e||e.button!==0)return
  const part=webRenderer.pick(e)
  if(!part)return
  press={part,id:e.pointerId,x:e.clientX,y:e.clientY}
  preview(part,e);tag.className='holding'
  holdTimer=setTimeout(()=>{
   if(!press||panel.hidden||!touches.has(e.pointerId))return
   press.selected=true
   if(stamping)brushMode(false)
   choose(part);tag.className='selected'
   status.textContent=nameOf(part.key)+' selected · Adjust color or finish'
  },420)
 }
 function release(e){
  if(!press||press.id!==e.pointerId)return
  const {part,selected,x,y}=press
  clearTimeout(holdTimer);press=null
  if(Math.hypot(e.clientX-x,e.clientY-y)>7)return cancelPress()
  if(!selected&&stamping){
   target=part;apply();remember()
   target=null;setSurface(null);update();status.textContent='Painted · Tap another surface'
   return cancelPress()
  }
  if(!selected){tag.className='';status.textContent='Hold to select a surface · Drag to rotate'}
  hideTimer=setTimeout(cancelPress,selected?650:900)
 }
 model.addEventListener('pointermove',e=>{
  if(panel.hidden||collapsed||touches.size||e.pointerType==='touch'||e.buttons)return
  cancelAnimationFrame(hoverFrame)
  hoverFrame=requestAnimationFrame(()=>{if(!panel.hidden&&!touches.size){
   tag.className='';preview(webRenderer.pick(e),e)
  }})
 })
 model.addEventListener('pointerleave',()=>{if(!press)cancelPress()})
 model.addEventListener('contextmenu',e=>{if(!panel.hidden)e.preventDefault()})
 model.addEventListener('wheel',cancelPress)
 window.addEventListener('blur',cancelPress)
 window.addEventListener('resize',cancelPress)
 function load(data={}){globalThis.paintEase='fade';colors={...data};past=[];future=[];target=focus=gesture=null;signature=combo.join();draw()}
 return {get active(){return !panel.hidden&&!collapsed},get changed(){return !!Object.keys(colors).length},get colors(){return colors},get focus(){return hovered||focus},get glow(){return hovered?1:glow},
  panel,open,close,load,sync(){
   if(signature!==combo.join())load(Object.fromEntries(Object.entries(colors).filter(([key])=>combo.includes(key.split(':')[0]))))
  },press:startPress,release,cancelPress
 }
})()
