window.inventory=(()=>{
 const storage='bbx.inventory.v1'
 const tab=document.createElement('button')
 tab.id='inventoryTab';tab.title='My Inventory';tab.setAttribute('aria-label','Inventory')
 tab.innerHTML='<svg viewBox="0 0 24 24" stroke-linejoin="round"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/></svg><span>Inventory</span>'
 panelSwitch.append(tab)
 function alignNav(){
  const selected=panelSwitch.querySelector('[aria-pressed=true]')
  if(selected)panelSwitch.style.setProperty('--nav-x',(selected.offsetLeft+selected.offsetWidth/2-16)+'px')
 }
 new ResizeObserver(alignNav).observe(panelSwitch)
 new MutationObserver(alignNav).observe(panelSwitch,{attributes:true,attributeFilter:['data-view']})
 alignNav()
 document.querySelector('header .navDivider').remove()
 const themeRow=document.createElement('div')
 themeRow.className='themeRow'
 themeRow.append('Theme',theme)
 brightness.closest('label').before(themeRow)
 const mobileStock=document.createElement('small')
 mobileStock.className='mobileStock'
 tab.append(mobileStock)
 tab.onclick=()=>panelOpen('inventory',true)
 const pane=document.createElement('section')
 pane.id='inventoryPanel'
 pane.innerHTML='<div class="library"><h2>My Inventory</h2><button aria-label="Close inventory"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><input type="search" placeholder="Search parts, colors or products" aria-label="Search inventory"><div class="invTabs"><button>Current Bey</button><button>Owned</button><button>All</button></div><div class="invTypes"></div><div class="invList"></div><small aria-live="polite"></small>'
 savedPanel.append(pane)
 const field=pane.querySelector('input'),results=pane.querySelector('.invList'),summary=pane.querySelector('small')
 const tabs=[...pane.querySelectorAll('.invTabs button')],categories=pane.querySelector('.invTypes')
 pane.querySelector('button').onclick=()=>panelOpen(false)
 const entries=retail.entries,keys=[...ids].sort((a,b)=>nameOf(a).localeCompare(nameOf(b),'en',{numeric:true})||entries.get(a).color.localeCompare(entries.get(b).color))
 const terms=new Map(keys.map(k=>[k,norm([nameOf(k),names[base(k)],types[type(k)],short(k),entries.get(k).color,...entries.get(k).releases,...data.regionalNames[nameOf(k)]||[]].join(' '))]))
 let filter=0,kind='',owned=read()
 function read(){
  try{
   const obj=JSON.parse(localStorage.getItem(storage)||'{}')
   return new Map(keys.filter(k=>Number.isSafeInteger(obj[k])&&obj[k]>0).map(k=>[k,obj[k]]))
  }catch{return new Map()}
 }
 const count=k=>owned.get(k)||0
 const node=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e}
 const visible=new IntersectionObserver(items=>{
  for(const {target,isIntersecting} of items)if(isIntersecting){
   visible.unobserve(target)
   observer.unobserve(target);queue.add(target)
  }
  pump()
 },{root:results,rootMargin:'90px'})
 function totals(){
  const total=[...owned.values()].reduce((a,b)=>a+b,0)
  summary.textContent=total+' '+(total===1?'piece':'pieces')+' · '+owned.size+' '+(owned.size===1?'variant':'variants')+' · Saved in this browser'
 }
 function commitCounts(parts,delta){
  const next=new Map(owned)
  for(const k of parts){
   const n=(next.get(k)||0)+delta
   if(!entries.has(k)||n<0||!Number.isSafeInteger(n))return false
   if(n)next.set(k,n);else next.delete(k)
  }
  try{localStorage.setItem(storage,JSON.stringify(Object.fromEntries(next)));globalThis.stockedAt=performance.now()}
  catch{flash('Storage unavailable. Inventory unchanged.');return false}
  owned=next
  if(libraryOptions.size||partOptions.size){const y=list.scrollTop;menu();list.scrollTop=y}
  refresh()
  return true
 }
 function markStock(note,k){
  const state=count(k)?'exact':variantsOf(k).some(count)?'other':'missing'
  note.dataset.stock=state
  note.textContent=state==='exact'?'Owned':state==='other'?'Owned in another color':'Missing'
 }
 function update(k,delta,row){
  if(!commitCounts([k],delta))return
  if(filter===1&&!count(k))render()
  else{
   if(!filter)markStock(row.querySelector('[data-stock]'),k)
   row.querySelector('output').textContent=count(k)
   row.querySelector('button').disabled=!count(k)
   totals()
  }
 }
 function action(text,fn){
  const b=node('button',text);b.type='button';b.onclick=fn;return b
 }
 const landing=node('div','')
 landing.className='invWelcome'
 landing.append(tab.querySelector('svg').cloneNode(true),node('b','Start your inventory'),node('p','Add a complete Bey or track individual parts by color and quantity.'),action('Add a Bey',()=>choose(combo)),action('Add individual parts',()=>change(2)))
 pane.querySelector('.library').after(landing)
 const addMore=action('Add a Bey',()=>choose(combo))
 addMore.className='invMore'
 const actions=node('section','')
 actions.className='invTools'
 actions.append(addMore,action('Add by product',productPicker),action('Shopping list',()=>workspace.shopping()))
 summary.before(actions)
 function productPicker(){
  const d=retail.details('Add by product','Find a product, then confirm the combos you own.')
  const field=document.createElement('input'),list=node('section','')
  field.type='search';field.placeholder='Product code, name or Bey';field.setAttribute('aria-label',field.placeholder)
  d.classList.add('packPicker');d.append(field,list)
  const packs=new Map()
  for(const s of sets)for(const release of data.products[s[1]]||[]){
   const code=retail.sku(release.replace(/^(TT|Hasbro) /,''))||release
   if(!packs.has(code))packs.set(code,new Set())
   packs.get(code).add(s)
  }
  function renderPacks(){
   list.replaceChildren()
   for(const [code,items] of packs){
    const [name,,,lines]=data.packages[code]||[]
    const label=(name?code+' · '+name:retail.brand(code))
    const combos=[...items],text=s=>title(s[2])+' '+spec(s[2])
    if(!norm([label,...combos.map(text)].join(' ')).includes(norm(field.value)))continue
    list.append(action(label,()=>{
     field.hidden=true;list.replaceChildren(action('← Products',()=>{field.hidden=false;renderPacks()}),node('h3',label))
     const multi=/deck set|battle set|dual pack|double pack|2.pack|3.pack/i.test(name)&&lines?.length===combos.length&&!/random/i.test(name)
     list.append(node('p','Only checked combos are added. Check your pack for extra parts or unlisted variants.'))
     const selected=new Set()
     const submit=action('Add to inventory',()=>{
      const parts=[...selected].flatMap(s=>s[2])
      if(parts.length&&commitCounts(parts,1)){d.close();change(1);flash(parts.length+' pieces added')}
     })
     function update(){
      submit.disabled=!selected.size
      submit.textContent='Add '+[...selected].reduce((n,s)=>n+s[2].length,0)+' pieces'
     }
     for(const s of combos){
      const row=node('label',''),box=document.createElement('input')
      box.type=/random|booster select/i.test(name)?'radio':'checkbox';box.name='pack'
      box.checked=!!multi||items.size===1
      if(box.checked)selected.add(s)
      box.onchange=()=>{if(box.type==='radio')selected.clear();if(box.checked)selected.add(s);else selected.delete(s);update()}
      row.append(box,thumb(s[2],true),node('span',text(s)+' · '+s[2].map(k=>entries.get(k).color).join(' / ')))
      list.append(row)
     }
     if(combos.length>1&&!/random|booster select/i.test(name)){
      const all=action('Select all combos',()=>{
       for(const box of list.querySelectorAll('input[type=checkbox]'))if(!box.checked)box.click()
      })
      list.append(all)
     }
     update();list.append(submit);d.scrollTop=0
    }))
   }
   if(!list.childElementCount)list.append(node('p','No matched 3D combos. Try a product code or add individual parts.'))
  }
  field.oninput=renderPacks;renderPacks();if(!mobileLayout.matches)field.focus()
 }
 let picking=false
 function pickMode(on){
  picking=on
  addCombo.textContent=on?'Cancel selection':'Add to Inventory'
  if(!isPart())search.placeholder=on?'Choose a Bey to add':'Search Beyblades'
 }
 const addCombo=action('Add to Inventory',()=>picking?pickMode(false):choose(combo))
 addCombo.id='addInventory'
 restore.before(addCombo)
 const modal=document.createElement('dialog')
 modal.id='inventoryDialog'
 modal.setAttribute('aria-label','Add to Inventory')
 document.body.append(modal)
 const close=action('×',()=>modal.close())
 close.setAttribute('aria-label','Close');close.className='invClose'
 function choose(parts){
  let quantity=1
  const chosen=parts.slice()
  const stepper=node('section','');stepper.className='addQuantity'
  const amount=node('output','1')
  const less=action('−',()=>{quantity--;recount()}),more=action('+',()=>{quantity++;recount()})
  less.setAttribute('aria-label','Decrease quantity');more.setAttribute('aria-label','Increase quantity')
  stepper.append(node('span','Quantity'),less,amount,more)
  const heading=node('h2','Add to Inventory')
  const hero=node('div','');hero.className='invHero'
  hero.append(thumb(chosen,true),node('b',title(chosen)+' '+spec(chosen)))
  const list=node('div','');list.className='invItems'
  const confirm=action('Complete Bey',()=>{
   const selected=chosen.filter((_,i)=>checks[i].checked)
   if(!selected.length||!commitCounts(selected,quantity))return
   modal.close()
   if(savedPanel.classList.contains('inventoryOpen'))change(1)
   const total=selected.length*quantity
   document.querySelector('.undoNotice')?.remove()
   const notice=node('div',total+(total===1?' part added':' parts added'))
   notice.className='undoNotice';notice.setAttribute('role','status')
   notice.append(action('Undo',()=>{
    if(!commitCounts(selected,-quantity))return flash('Inventory changed. Check quantities.')
    notice.remove();if(savedPanel.classList.contains('inventoryOpen'))render()
   }))
   document.body.append(notice);softEntry(notice);setTimeout(()=>notice.remove(),6500)
  })
  const checks=chosen.map(k=>{
   const row=document.createElement('label'),check=document.createElement('input')
   check.type='checkbox';check.checked=true;check.hidden=true
   const info=node('div','')
   info.append(node('b',nameOf(k)),node('small',types[type(k)]+' · '+entries.get(k).color))
   row.append(thumb([k],true),info,node('small',count(k)+' owned'),check)
   list.append(row);return check
  })
  function recount(){
   const n=checks.filter(c=>c.checked).length*quantity
   amount.textContent=quantity;less.disabled=quantity===1;more.disabled=quantity===99
   checks.forEach((c,i)=>{
    const before=count(chosen[i])
    c.previousElementSibling.textContent=before+' → '+(before+(c.checked?quantity:0))
   })
   confirm.disabled=!n;confirm.textContent='Add '+n+(n===1?' part':' parts')
  }
  list.onchange=recount
  const select=action('Select parts',()=>{
   const editing=list.classList.toggle('selecting')
   select.textContent=editing?'Cancel selection':'Select parts'
   for(const c of checks){c.hidden=!editing;c.checked=!editing}
   recount()

  })
  const controls=node('div','');controls.className='invActions'
  controls.append(select,confirm)
  recount()
  modal.replaceChildren(close,heading,hero,stepper,list,node('p','Adds one of each selected physical variant. Custom paint and stickers are excluded.'),controls)
  if(savedPanel.classList.contains('inventoryOpen')){
   const browse=action('Choose another Bey',()=>{
    modal.close()
    panelOpen(false,true).then(()=>{
     if(panelSwitch.dataset.view==='library'&&!isPart()){
      pickMode(true);flash('Select a Bey to add to Inventory')
     }
    })
   })
   hero.append(browse)
  }
  modal.showModal()
 }
 const step=node('div','');step.id='invStep'
 const amount=node('output','0')
 const adjust=delta=>{
  const k=get(combo,category.value)
  if(k)commitCounts([k],delta)
 }
 step.append(action('−',()=>adjust(-1)),amount,action('+',()=>adjust(1)))
 function syncStep(){
  if(picking&&isPart())pickMode(false)
  addCombo.hidden=isPart()
  if(!isPart())addCombo.closest('footer').hidden=false
  const k=isPart()&&get(combo,category.value)
  if(!k||!variantLabel.querySelector('button'))return
  if(!variantLabel.contains(step)){
   const label=node('span',variantLabel.firstChild.textContent)
   label.className='invColor';label.title=label.textContent
   if(mobileLayout.matches&&document.documentElement.dataset.look==='box')label.textContent=retail.entries.get(k)?.color||label.textContent
   variantLabel.firstChild.replaceWith(label);label.after(step)
  }
  amount.textContent=count(k)
  step.firstChild.disabled=!count(k)
  for(const b of step.querySelectorAll('button')){
   b.title=(b===step.firstChild?'Remove from':'Add to')+' inventory: '+nameOf(k)+' · '+entries.get(k).color
   b.setAttribute('aria-label',b.title)
  }
 }
 function render(){
  const empty=filter===1&&!owned.size
  pane.classList.toggle('welcome',empty)
  landing.hidden=!empty
  addMore.hidden=empty||filter!==1
  visible.disconnect()
  for(const img of results.querySelectorAll('img'))queue.delete(img)
  const words=field.value.trim().split(/\s+/).map(norm)
  const source=filter===0?combo:keys
  field.placeholder=filter===0?'Search current Bey parts':filter===1?'Search owned parts':'Search parts, colors or products'
  const found=source.filter(k=>(filter!==1||count(k))&&(!kind||type(k)===kind)&&words.every(w=>terms.get(k).includes(w)))
  results.replaceChildren()
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===filter))
  categories.hidden=!filter
  for(const b of categories.children)b.setAttribute('aria-pressed',b.value===kind)
  const fragment=document.createDocumentFragment()
  for(const k of found){
   const item=entries.get(k),row=node('div',''),info=node('div',''),image=thumb([k])
   observer.unobserve(image);visible.observe(image)
   const label=nameOf(k)+' · '+item.color
   info.append(node('b',nameOf(k)),node('small',types[type(k)]+' · '+item.color))
   if(!filter){
    const note=node('small','')
    markStock(note,k);info.append(note)
   }
   info.title=label+' · '+item.releases.join(' / ')
   row.append(image,info)
   for(const d of [-1,1]){
    const b=node('button',d===1?'+':'−')
    b.setAttribute('aria-label',(d===1?'Add ':'Remove ')+label)
    b.disabled=d<0&&!count(k);b.onclick=()=>update(k,d,row)
    row.append(b)
    if(d<0)row.append(node('output',count(k)))
   }
   fragment.append(row)
  }
  if(!found.length)fragment.append(node('p',filter===1&&!owned.size?'No parts yet. Use + in Current Bey or All to add your first piece.':'No matching parts.'))
  results.append(fragment);totals()
 }
 function change(i){
  filter=i;kind='';field.value='';results.scrollTop=categories.scrollLeft=0;render()
 }
 tabs.forEach((b,i)=>b.onclick=()=>change(i))
 for(const [code,name] of [['','All parts'],...Object.entries(types)]){
  const b=node('button',name);b.value=code
  b.onclick=()=>{kind=code;results.scrollTop=0;render();b.scrollIntoView({block:'nearest',inline:'nearest'})}
  categories.append(b)
 }
 field.oninput=()=>{results.scrollTop=0;render()}
 const fitKeyboard=()=>{
  if(window.visualViewport)pane.style.setProperty('--inventoryHeight',visualViewport.height+'px')
 }
 window.visualViewport?.addEventListener('resize',fitKeyboard)
 field.onfocus=fitKeyboard
 const status=node('div','');status.id='partAvailability';status.hidden=true
 variantLabel.after(status)
 const labels={exact:'Owned',other:'Other color',missing:'Missing'}
 function availability(groups){
  // Reserve exact finishes across the deck before allocating substitutes.

  const stock=new Map(owned),slots=groups.flatMap((parts,i)=>parts.map(k=>({k,i})))
  for(const slot of slots){
   const n=stock.get(slot.k)
   if(n){stock.set(slot.k,n-1);slot.state='exact'}
  }
  for(const slot of slots)if(!slot.state){
   const spare=variantsOf(slot.k).find(k=>stock.get(k)>0)
   slot.spare=spare
   slot.state=spare?'other':'missing'
   if(spare)stock.set(spare,stock.get(spare)-1)
  }
  return slots
 }
 function refresh(){
  syncStep()
  const slots=availability(window.deckView?.parts||[combo]),active=window.deckView?.index??0
  const missing=slots.filter(slot=>slot.state==='missing').length
  const summary=owned.size?(missing?missing+' missing':'Buildable'):''
  tab.title=summary?'My Inventory · '+summary:'My Inventory'
  tab.dataset.availability=summary
  tab.setAttribute('aria-label',tab.title)
  mobileStock.textContent=summary
  const prior=builds.find(b=>b.uid===editing)
  const dirty=prior?prior.parts.join()!==combo.join()||JSON.stringify(prior.paint||{})!==JSON.stringify(window.paintStudio?.colors||{})||JSON.stringify(prior.stickers||{})!==JSON.stringify(window.stickers?.value||{}):combo.join()!==initial[2].join()||!!window.paintStudio?.changed||!!window.stickers?.changed
  saveBuild.classList.toggle('unsaved',!!dirty)
  saveBuild.title=dirty?'Save unsaved changes':'Save combo'
  status.hidden=true
  for(const b of document.querySelectorAll('#loadout button[data-code]')){
   const k=b.dataset.code,slot=slots.find(s=>s.i===active&&s.k===k)
   const hint='Change '+types[type(k)]+' · '+nameOf(k)
   if(!owned.size||!slot){delete b.dataset.stock;b.title=hint;b.removeAttribute('aria-label');continue}
   const wanted=slots.filter(s=>s.k===k).length
   const text=labels[slot.state]+' · '+count(k)+' owned'+(wanted>1?' / '+wanted+' needed':'')
   b.dataset.stock=slot.state;b.title=hint+' · '+text;b.setAttribute('aria-label',b.title)
   if(isPart()&&category.value===type(k)){
    status.dataset.stock=slot.state
    status.textContent=slot.state==='other'?'Available in another color':slot.state==='missing'?(wanted>1?text:'Missing from inventory'):'Owned · '+count(k)+' in inventory'
    if(slot.spare){
     const use=node('button','Use '+entries.get(slot.spare).color)
     use.onclick=()=>swap(slot.spare)
     status.append(use)
    }
    status.hidden=false
   }
  }
 }
 window.addEventListener('storage',e=>{
  if(e.key!==storage&&e.key!==null)return
  owned=read();if(libraryOptions.size||partOptions.size){const y=list.scrollTop;menu();list.scrollTop=y};refresh();if(savedPanel.classList.contains('inventoryOpen'))render()
 })
 tab.setAttribute('aria-pressed','false')
 return {choose,availability,refresh,count,onSelected(){
  if(picking){pickMode(false);choose(combo)}
 },nav(on){
  if(picking)pickMode(false)
  tab.setAttribute('aria-pressed',on)
 },display(on){
  savedPanel.classList.toggle('inventoryOpen',on)
  if(on){change(1);fitKeyboard()}
  else{visible.disconnect();results.replaceChildren()}
 }}
})()
inventory.refresh()
