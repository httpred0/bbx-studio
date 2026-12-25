// EvoBattle interface effects. Offsets and lengths in 32 kHz mono frames.
;(()=>{
 const clips={"cursor": [0, 2967], "color": [4247, 4000], "part": [9527, 4000], "back": [14807, 2000], "select": [18087, 24217], "slide": [43584, 13867], "out": [58731, 12750], "page": [72761, 11017], "save": [85058, 25017], "launch": [111355, 35117], "lock": [147752, 15134], "pop": [164166, 21200]}

 const levels={cursor:.036,color:.075,part:.15,back:.045,select:.09,slide:.12,out:.11,page:.08,save:.12,launch:.085,lock:.06,pop:.075}
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 const url=new URL('interface.wav',document.currentScript.src)
 let ctx,buffer,loading,lastHover=-Infinity,lastAction=-Infinity,serial=0
 const voices=new Set()
 let actionId=0
 // A committed swap has its own delayed sound at the mechanical stop.
 document.addEventListener('bbx:fit',()=>{actionId++})
 const preference='bbx.sound'
 let enabled=true
 try{enabled=localStorage.getItem(preference)!=='off'}catch{}
 const row=document.createElement('div')
 row.className='themeRow soundRow'
 row.innerHTML='Sound effects<div id="soundChoice" role="group" aria-label="Sound effects"><button type="button">Off</button><button type="button">On</button></div>'
 const choice=row.querySelector('#soundChoice')
 function sync(){
  choice.dataset.on=String(enabled)
  Array.from(choice.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===enabled)))
 }
 sync()
 document.querySelector('#lightPanel .themeRow')?.after(row)
 choice.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  enabled=button===choice.lastElementChild
  try{localStorage.setItem(preference,enabled?'on':'off')}catch{}
  sync()
  if(enabled){unlock();play('color')}
  else{
   serial++
   for(const voice of voices){
    voice.gain.gain.setTargetAtTime(0,ctx.currentTime,.004)
    voice.node.stop(ctx.currentTime+.02)
   }
  }
 }
 function preload(){
  return fetch(url).then(r=>r.arrayBuffer()).catch(()=>null)
 }
 let bytes=enabled?preload():null
 function unlock(){
  if(!enabled)return
  try{
   ctx??=new Audio()
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   if(!loading)loading=(bytes??=preload()).then(data=>ctx.decodeAudioData(data)).then(b=>{bytes=null;buffer=b}).catch(()=>{bytes=loading=null})
  }catch{}
 }
 function play(name){
  if(!enabled||!ctx||document.hidden||!clips[name])return
  const now=performance.now()
  if(name==='cursor'){
   if(now-lastHover<155||now-lastAction<220||!buffer||ctx.state!=='running')return
   lastHover=now
  }else{lastAction=now;actionId++}
  const ticket=++serial
  function start(){
   if(!enabled||ticket!==serial||!buffer||ctx.state!=='running'||document.hidden||performance.now()-now>240)return
   const [offset,length]=clips[name],node=ctx.createBufferSource(),gain=ctx.createGain()
   node.buffer=buffer
   gain.gain.value=levels[name]
   node.connect(gain).connect(ctx.destination)
   if(voices.size>=2){
    const old=voices.values().next().value
    old.gain.gain.setTargetAtTime(0,ctx.currentTime,.005)
    old.node.stop(ctx.currentTime+.025);voices.delete(old)
   }
   const voice={node,gain}
   voices.add(voice)
   node.onended=()=>{voices.delete(voice);node.disconnect();gain.disconnect()}
   node.start(0,offset/32000,length/32000)
  }
  if(buffer&&ctx.state==='running')start()
  else Promise.all([loading,ctx.resume()]).then(start).catch(()=>{})
 }
 window.bbxSound=play
 for(const event of ['pointerdown','pointerup','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true})
 document.getElementById('intro')?.addEventListener('pointerdown',()=>play('slide'),{once:true})
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||e.buttons)return
  const row=e.target.closest('#list button[data-k],#loadout button,.savedBey')
  if(row&&!row.contains(e.relatedTarget)&&!row.matches('.on,:disabled'))play('cursor')
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,summary,[role="button"],[role="tab"],[role="option"],[role="menuitem"],input[type="checkbox"],input[type="radio"]')
  if(!enabled||!b||choice.contains(b)||b.matches(':disabled,[aria-disabled="true"]'))return
  if(!ctx)unlock()
  const action=++actionId
  const is=selector=>b.matches(selector)
  if(is('#spinBtn,.deckSpin'))play(b.getAttribute('aria-pressed')==='true'?'out':'launch')
  else if(is('#explodeBtn'))play(b.getAttribute('aria-pressed')==='true'?'lock':'slide')
  else if(is('#beyCharm'))play('launch')
  else if(is('#back,.deckBack,[aria-label="Close"],#cancelSave,#closeCollection'))play('back')
  else if(is('#list [data-format="3D"],.savedBey>button:first-child'))play('select')
  else if(is('#browseBeys,#collection,#inventoryTab,.series button,#theme,.openDeck'))play('page')
  else if(is('#list [data-group],#loadout button,#adjust,#typeToggle,#paintToggle,#solo'))play(is('.on,[aria-expanded="true"]')?'out':'slide')
  else if(is('#saveBuild,#exportPNG,#beyTools,#settingsEntry,#list [data-format="Photo"]'))play('pop')
  else if(is('#surfacePicker,#sheetHandle,#partMenuToggle,[aria-haspopup="menu"]'))play(is('[aria-expanded="true"]')?'out':'slide')
  else if(is('#typeChoices button,.invTabs button,.invTypes button,#surfaceMenu button,#paintPanel [data-do]'))play('color')
  else {
   // Let the click handler run first. Nested actions, successful saves and
   // part changes take precedence over this short confirmation.
   const cue=is('[aria-label*="Back"],[data-do="cancel"]')||/^(cancel|close|back|done)$/i.test(b.textContent.trim())?'back':'color'
   setTimeout(()=>{if(action===actionId)play(cue)},0)
  }
 },true)
})()
