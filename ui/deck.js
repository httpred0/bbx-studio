window.deckView=(()=>{
 const board=document.createElement('section')
 board.id='deckBoard';board.hidden=true
 board.innerHTML='<div class="deckBar"><button class="deckBack" aria-label="Back to Collection"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg><span>Collection</span></button><input maxlength="44" aria-label="Deck name" title="Rename deck" autocomplete="off"><button class="deckSave">Save deck</button></div><div class="deckGrid"></div><div class="deckHint"><span>Drag to rotate</span><button class="deckSpin" aria-pressed="false">Spin</button></div>'
 document.querySelector('main').append(board)
 const grid=board.querySelector('.deckGrid')
 let draft,prior,index,baseline
 const heading=board.querySelector('.deckBar input')
 heading.onfocus=()=>heading.select()
 heading.onkeydown=e=>{
  if(!['Enter','Escape'].includes(e.key))return
  e.stopPropagation()
  if(e.key==='Escape')heading.value=heading.defaultValue
  heading.blur()
 }
 heading.onblur=()=>heading.value=heading.value.trim()||heading.defaultValue
 const spin=board.querySelector('.deckSpin')
 function copyIcon(target,source){
  const icon=source.querySelector('svg').cloneNode(true)
  icon.removeAttribute('id');icon.setAttribute('aria-hidden','true')
  target.prepend(icon)
 }
 copyIcon(board.querySelector('.deckSave'),saveBuild)
 copyIcon(spin,spinBtn)
 let spinning=false,frame,lastTime
 function stop(){
  spinning=false;cancelAnimationFrame(frame)
  spin.setAttribute('aria-pressed','false');spin.lastChild.textContent='Spin'
 }
 function tick(now){
  if(!spinning||!draft)return
  const dt=Math.min(50,now-lastTime)/1000
  lastTime=now
  cards[index].turn(-spinWay(draft[index].parts)*dt*Number(rateInput.value)*Math.PI/30)
  frame=requestAnimationFrame(tick)
 }
 spin.onclick=()=>{
  if(spinning)return stop()
  spinning=true;lastTime=performance.now()
  spin.lastChild.textContent='Stop';spin.setAttribute('aria-pressed','true')
  frame=requestAnimationFrame(tick)
 }
 function ring(cls){
  const layer=document.createElement('span')
  layer.className=cls;layer.setAttribute('aria-hidden','true')
  layer.append(dialElement.querySelector('svg').cloneNode(true))
  return layer
 }
 const cards=Array.from({length:3},(_,i)=>{
  const el=document.createElement('button')
  el.innerHTML='<canvas width="512" height="512"></canvas><b></b><small></small>'
  el.setAttribute('aria-pressed','false')
  grid.append(el)
  const canvas=el.firstElementChild
  const stage=document.createElement('span'),dial=ring('deckRing')
  stage.className='deckStage'
  canvas.replaceWith(stage)
  if(i===1)stage.append(ring('deckBackdrop'))
  stage.append(dial,canvas)
  let angle=0
  function turn(delta){
   ry+=delta;angle+=delta*16;dial.style.rotate=angle+'deg';paint()
  }
  let gpu,scene,key,version=0,rx,ry,drag
  function paint(move=null){
   if(scene&&draft){
    const b=draft[i]
    gpu.paint(scene,rx,ry,1.08,document.documentElement.dataset.theme==='light',b.light/100,b.opacity/100,0,spinning&&index===i?1:0,b.paint||{},false,null,move?.key?move:null)
   }
  }
  function reset(){
   angle=0;dial.style.rotate="0deg";drag=null
   version++;scene?.dispose();scene=key=null;rx=-.65;ry=.24
  }
  async function render(){
   const b=draft[i],next=b.parts.map(k=>'E:'+k).join('~')
   el.querySelector('b').textContent=b.name
   el.querySelector('small').textContent=title(b.parts)+' '+spec(b.parts)
   el.title=b.name+' · '+el.querySelector('small').textContent
   if(key===next)return
   key=next
   const token=++version
   const change=i===index?webRenderer.takeFit(next,true):null
   if(!change)canvas.style.opacity=.3
   try{
    gpu??=webRenderer.device(canvas)
    gpu.prepare(b.stickers)
    const loaded=await gpu.assemble(next)
    await gpu.ready()
    if(version!==token){loaded.dispose();return}
    const valid=()=>version===token&&!!draft
    if(change?.old&&scene)await webRenderer.travel(change,false,paint,valid)
    if(!valid()){loaded.dispose();return}
    scene?.dispose();scene=loaded;canvas.style.opacity=1
    if(change)await webRenderer.travel(change,true,paint,valid)
    if(valid())paint()
   }catch(err){
    if(version===token){key=null;el.querySelector('small').textContent='Unable to load · Retry';console.error(err)}
   }
  }
  el.onclick=()=>{if(index!==i)select(i);else render()}
  canvas.onpointerdown=e=>{
   if(e.button!==0||index!==i)return
   stop()
   canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
  }
  canvas.onpointermove=e=>{
   if(!drag||index!==i)return
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
   ry+=dx*.014;rx+=dy*.014;angle+=dx*.43+dy*.22;dial.style.rotate=angle+"deg"
   drag=[e.clientX,e.clientY];paint()
  }
  canvas.onlostpointercapture=()=>drag=null
  return {el,reset,render,paint,turn}
 })
 new MutationObserver(()=>{if(draft)cards.forEach(c=>c.paint())}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 function select(i){
  stop()
  index=i
  const b=draft[i]
  initial=sets.find(s=>s[1]===b.source)||sets[0]
  combo=b.parts.slice();editing=b.uid;isolated=false
  window.stickers.load(b.stickers);window.paintStudio.load(b.paint)
  group='parts';line='All';search.value=''
  if(!get(combo,category.value))category.value=type(combo[0])
  cards.forEach((c,n)=>c.el.setAttribute('aria-pressed',String(i===n)))
  menu()
 }
 function fitKeyboard(){
  if(draft&&mobileLayout.matches&&window.visualViewport)
   document.body.style.setProperty('--visibleDeckHeight',visualViewport.height+'px')
 }
 window.visualViewport?.addEventListener('resize',fitKeyboard)
 search.addEventListener('focus',fitKeyboard)
 function sync(){
  if(!draft)return
  if(mobileLayout.matches&&document.body.classList.contains('browsing')){
   const dock=document.getElementById('loadout'),active=dock.querySelector('.on')
   if(active)dock.scrollTo({left:active.offsetLeft-(dock.clientWidth-active.offsetWidth)/2,behavior:motion.matches?'instant':'smooth'})
  }
  const b=draft[index]
  b.parts=combo.slice();b.paint=structuredClone(window.paintStudio.colors);b.stickers=structuredClone(window.stickers.value)
  cards[index].render()
 }
 const analyze=document.createElement('button')
 analyze.className='deckSpin';analyze.textContent='Analyze'
 spin.after(analyze)
 analyze.onclick=()=>report(draft)
 function report(draft){
  const single=draft.length===1
  const parts=draft.map(b=>b.parts),usage=new Map(),issues=[],counts=new Map()
  const slots=inventory.availability(parts)
  const measuredKey='bbx.weights.1'
  let measured={}
  try{measured=JSON.parse(localStorage.getItem(measuredKey)||'{}')||{}}catch{}
  const grams=k=>measured[k]??data.weights[base(k)]
  const notices=[]
  for(const [i,b] of draft.entries()){
   const name=title(b.parts)
   if(b.stickers?.chip||b.stickers?.blade)notices.push(name+' · Check sticker origin and placement. Unofficial stickers are not allowed.')
   if(Object.keys(b.paint||{}).length)notices.push(name+' · Check physical paint against event rules. The preview alone cannot establish legality.')
   if(b.parts.some(k=>!retail.entries.get(k).releases.some(r=>r.startsWith('TT '))&&!sets.some(s=>s[2].includes(k)&&data.products[s[1]]?.some(r=>r.startsWith('TT ')))))notices.push(name+' · Confirm regional eligibility with your organizer.')
  }
  const tracked=ids.some(k=>inventory.count(k)>0)
  const d=retail.details(single?'Bey Analysis':'Deck analysis',single?'Physical parts and fit':heading.value+' · Takara Tomy 3on3 · Mar 2026')
  d.classList.add('deckReport');if(single)d.classList.add('soloReport')
  function item(parent,tag,cls,text){
   const el=document.createElement(tag);el.className=cls
   if(text!=null)el.textContent=text
   parent.append(el);return el
  }
  const summary=item(d,'section','reportFacts')
  const warnings=item(d,'section','reportWarnings')
  const grid=item(d,'section','reportGrid')
  for(const [i,group] of parts.entries()){
   for(const k of group){
    if(type(k)==='LC'&&!/valkyrie|emperor/i.test(base(k)))continue
    if(!usage.has(base(k)))usage.set(base(k),[])
    usage.get(base(k)).push(i)
   }
  }
  for(const [key,which] of usage)if(which.length>1){
   const k=parts[which[0]].find(x=>base(x)===key)
   issues.push('Repeated '+types[type(k)]+' · '+nameOf(k)+' in '+which.map(n=>title(parts[n])).join(' and '))
  }
  for(const [i,group] of parts.entries()){
   const kind=bitType(group)||'Unknown'
   counts.set(kind,(counts.get(kind)||0)+1)
   const keys=group.map(base),weights=group.map(grams)
   const integrated=keys.filter(k=>['BD_68','BD_69','BD_71','BD_72','BT_Tr','BT_Op'].includes(k)).length
   if(integrated>1||group.some(k=>type(k)==='RA')!==(integrated===0)||!/^(BD|LC,(MB|MtB,OB),AB),(RA,)?BT$/.test(group.map(type).join(',')))issues.push(title(group)+' · Check the ratchet and integrated parts')
   const card=item(grid,'article','reportBey')
   const head=item(card,'section','reportHead')
   head.append(thumb(group,true,draft[i].paint,draft[i].stickers))
   const info=item(head,'section','')
   item(info,'b','',title(group)+' '+spec(group))
   const mass=weights.every(Number.isFinite)?(group.every(k=>measured[k])?'':'≈ ')+weights.reduce((x,y)=>x+y,0).toFixed(2)+' g':weights.filter(w=>!w).length+' weights needed'
   item(info,'small','',kind+' · '+mass)
   for(const slot of slots.filter(s=>s.i===i)){
    const k=slot.k,variant=retail.entries.get(k),weight=grams(k)
    const row=item(card,'button','reportPart')
    row.append(thumb([k],true))
    const details=item(row,'section','')
    item(details,'small','',types[type(k)])
    item(details,'b','',nameOf(k))
    item(details,'small','',variant.color)
    const right=item(row,'section','reportState')
    item(right,'span','',weight?(measured[k]?'':'≈ ')+weight.toFixed(2)+' g':'Unknown')
    if(usage.get(base(k))?.length>1)item(right,'strong','conflict','Repeated')
    if(tracked){
     const status=item(right,'small','',slot.spare?'Other color':slot.state==='exact'?'Owned':'Missing')
     status.dataset.stock=slot.state
     if(slot.spare)status.title='Available in '+retail.entries.get(slot.spare).color
    }
    row.title='View products · '+types[type(k)]+' · '+nameOf(k)+' · '+variant.color
    row.onclick=()=>retail.partDetails(k)
   }
  }
  function fact(label,value){
   const block=item(summary,'section','')
   item(block,'small','',label);item(block,'b','',value)
  }
  fact('Parts check',issues.length?issues.length+' conflict'+(issues.length===1?'':'s'):'No conflicts')
  const exact=slots.filter(s=>s.state==='exact').length,other=slots.filter(s=>s.spare).length
  fact('Inventory',tracked?(exact+other)+' / '+slots.length+' usable':'Not set up')
  if(!single)fact('Types',[...counts].map(([k,v])=>v+' '+k).join(' · '))
  for(const issue of issues)item(warnings,'section','conflict',issue)
  if(notices.length){
   const more=item(warnings,'details','packAlternatives')
   item(more,'summary','',notices.length+' manual checks')
   for(const n of notices)item(more,'p','',n)
  }
  if(other)item(warnings,'section','',other+' usable in another color')
  const edit=item(d,'button','workRow','Enter measured weights')
  edit.onclick=()=>{
   const dialog=retail.details('Measured weights','Grams per color variant. Leave blank to use the reference weight. Saved on this device.')
   const form=item(dialog,'form','massEditor')
   const fields=new Map()
   for(const k of new Set(parts.flat())){
    const label=item(form,'label','')
    label.append(thumb([k],true))
    const text=item(label,'section','')
    item(text,'b','',nameOf(k));item(text,'small','',retail.entries.get(k).color)
    const input=item(label,'input','')
    input.inputMode='decimal';input.type='number';input.min='0.01';input.max='150';input.step='0.01'
    input.placeholder=data.weights[base(k)]?.toFixed(2)||'g';input.value=measured[k]??''
    fields.set(k,input)
   }
   item(form,'button','workRow','Save weights')
   form.onsubmit=e=>{
    e.preventDefault()
    const next={...measured}
    for(const [k,input] of fields)if(input.value)next[k]=Number(input.value);else delete next[k]
    try{localStorage.setItem(measuredKey,JSON.stringify(next))}catch{return item(form,'p','','Unable to save weights')}
    dialog.close();d.close();analyze.click()
   }
  }
  item(d,'p','reportNote','Select a part for products. ≈ indicates a reference estimate. Checks cover repeated parts and integrated ratchets. Event approval requires physical inspection.')
  const line=(tag,text)=>item(d,tag,'',text)
  for(const [label,url] of [['3on3 rules','https://beyblade.takaratomy.co.jp/beyblade-x/_image/regulation.pdf'],['BeyBase','https://beybase.com/beyblade-part-weights-database/'],['Blader Hub','https://bldr.jpzl.dev/parts?kind=blade'],['Beyblade Wiki','https://beybladewiki.com/toys/parts/x']]){
   const link=line('a',label+' ↗');link.href=url;link.target='_blank';link.style.marginRight='14px'
  }
  if(single)return
  const toggle=line('button',board.classList.contains('allColors')?'Dim other Beys':'Show all colors')
  toggle.className='colorToggle';toggle.onclick=()=>{board.classList.toggle('allColors');d.close()}
 }
 async function open(start,name){
  if(draft)return
  const items=builds.slice(start,start+3)
  if(items.length!==3)return
  prior={initial,editing,combo:combo.slice(),paint:window.paintStudio.colors,stickers:window.stickers.value,category:category.value}
  await panelOpen(false,false,false,false,true)
  if(savedPanel.parentElement.classList.contains("collectionOpen"))return
  setSheet(false)
  if(!mobileLayout.matches)tipOnce('rename','Select the deck name to rename it.')
  draft=structuredClone(items);baseline=JSON.stringify(items.map(b=>b.parts))
  heading.defaultValue=name;heading.value=name
  board.hidden=false;document.body.classList.add('deckMode')
  cards.forEach(c=>c.reset())
  category.value=type(items[0].parts[0]);select(0)
  cards.slice(1).forEach(c=>c.render());softEntry(board)
 }
 function finish(save,toCollection=true,discard=false){
  if(!draft)return
  if(save){
   draft[0].deck=heading.value.trim()||heading.defaultValue
   const next=builds.map(b=>draft.find(d=>d.uid===b.uid)||b)
   if(!persist(next,next.map(b=>b.deck)))return flash('Storage unavailable')
  }else if(!discard&&(heading.value!==heading.defaultValue||baseline!==JSON.stringify(draft.map(b=>b.parts)))){
   const box=retail.details('Discard deck changes?','Your saved deck will stay unchanged.')
   for(const label of ['Keep editing','Discard changes']){
    const action=document.createElement('button')
    action.className='workRow';action.textContent=label
    action.onclick=()=>{box.close();if(label==='Discard changes')finish(false,toCollection,true)}
    box.append(action)
   }
   return
  }
  const current=save?draft.find(b=>b.uid===prior.editing):null
  stop();draft=null;cards.forEach(c=>c.reset())
  board.hidden=true;document.body.classList.remove('deckMode')
  initial=prior.initial;editing=prior.editing;combo=current?.parts.slice()||prior.combo
  window.stickers.load(current?current.stickers:prior.stickers);window.paintStudio.load(current?current.paint:prior.paint)
  category.value=prior.category;switchTab('Game');panelOpen(toCollection,true)
  if(save){window.bbxSound?.('save');flash('Deck saved')}
 }
 board.querySelector('button').onclick=()=>finish(false)
 board.querySelector('.deckBar button:last-child').onclick=()=>finish(true)
 return {analyzeBey:b=>report([b]),open,sync,get parts(){return draft?.map(b=>b.parts)},get index(){return index},leave:on=>finish(false,on),get active(){return !!draft}}
})()
