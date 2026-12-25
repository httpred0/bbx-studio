// EvoBattle interface effects and cardboard cut by Sadiquecat (CC0, https://freesound.org/people/Sadiquecat/sounds/815423/). Offsets and lengths in 32 kHz mono frames.
;(()=>{
 const clips={"cursor": [0, 2967], "color": [4247, 4000], "part": [9527, 4000], "back": [14807, 2000], "select": [18087, 24217], "slide": [43584, 13867], "out": [58731, 12750], "page": [72761, 11017], "save": [85058, 25017], "launch": [111355, 35117], "lock": [147752, 15134], "pop": [164166, 21200], "carton": [186646, 20800]}

 // The language: one cue per intention, so that what happened can be told by ear. Each is a clip with its level, its
 // speed (pitch), how many seconds of it are kept (tails are cut) and whether it plays backwards. Levels follow three
 // steps of loudness, measured on each clip's loudest 50 ms: very low about .004, low about .009, medium about .02.
 const cues={
  hover:   ['cursor',.016,.9],          // the pointer comes onto a control
  hoverBey:['cursor',.024,1.08],        // ... onto a Bey, a part or a saved combo
  select:  ['select',.064,1,.4],        // a Bey is chosen
  part:    ['part',.17],                // a part seats on the Bey
  unlatch: ['part',.085,.84],           // the first part lets go of the Bey
  latch:   ['part',.04,1.22],           // ... each further part letting go, or seating again
  spread:  ['slide',.11,.55],           // ... the parts travelling out
  gather:  ['out',.1,.52],              // ... and back
  color:   ['color',.05],               // a colour or another plain choice
  tick:    ['cursor',.05,.78],          // a selector: BX/UX/CX, a filter, a tab inside a panel
  nudge:   ['cursor',.02,.9],           // one step of zoom
  tab:     ['slide',.094,1.35,.3],      // Library, Collection, Inventory
  panelIn: ['slide',.094],              // a panel unfolds
  panelOut:['out',.09],                 // ... and folds
  menu:    ['cursor',.045,.7],          // a dropdown opens
  open:    ['pop',.062,1,.32],          // a window opens
  close:   ['pop',.03,1,.28,true],      // ... and closes: the same sound backwards, quieter
  confirm: ['select',.034,1.06,.25],    // a window's main button
  back:    ['back',.03],                // back, done, reset
  cancel:  ['back',.017],               // cancel weighs less than confirm
  remove:  ['back',.031,.66],           // delete: low and short
  stock:   ['part',.085,1.2],           // a part added to the Inventory
  save:    ['save',.1],                 // saved: no other action shares it
  launch:  ['launch',.087],             // Spin
  stop:    ['out',.1,.5],               // ... and its run-down
  // The carton at the start: a knife through cardboard, nothing electronic. The clip is broad noise and lasts over half a
  // second, so it sits at the medium tier of the other sounds (.25 was well above the loudest of them, .09 a little shy).
  tape:    ['carton',.13,1]
 }
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 const url=new URL('interface.wav?v=cut2',document.currentScript.src)
 let ctx,buffer,backwards,loading,lastHover=-Infinity,lastAction=-Infinity,lastMove=-Infinity,lastScroll=-Infinity,serial=0
 const voices=new Set()
 let actionId=0
 // A committed swap has its own delayed sound at the mechanical stop.
 document.addEventListener('bbx:fit',()=>{actionId++})
 // The first part to let go is a latch giving, the last to seat is the fit of a part; the ones between only tick.
 // One click per part as it lets go or seats. A Bey of six or seven parts would rattle, so the clicks in between keep
 // at least 120 ms apart; the first to let go and the last to seat always sound.
 let latched=0
 document.addEventListener('bbx:latch',e=>{
  const {opening,first,last}=e.detail,now=performance.now()
  if(opening&&first)play('unlatch')
  else if(!opening&&last)play('part')
  else if(now-latched>=120)play('latch')
  else return
  latched=now
 })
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
  if(enabled){unlock();play('tick')}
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
   if(!loading)loading=(bytes??=preload()).then(data=>ctx.decodeAudioData(data)).then(b=>{bytes=null;buffer=b;backwards=null}).catch(()=>{bytes=loading=null})
  }catch{}
 }
 function reversed(){
  if(backwards)return backwards
  backwards=ctx.createBuffer(1,buffer.length,buffer.sampleRate)
  backwards.copyToChannel(buffer.getChannelData(0).slice().reverse(),0)
  return backwards
 }
 // name: a cue, or a clip by its own name. tune: values that replace the cue's own (the sound lab uses them).
 function play(name,tune){
  const cue=cues[name]||(clips[name]?[name,.08]:null)
  if(!enabled||!ctx||document.hidden||!cue)return
  const [clip,level,rate=1,cut,flip]=Array.isArray(tune)?tune:cue
  const now=performance.now(),soft=!tune&&(name==='hover'||name==='hoverBey')
  if(name==='latch'){if(voices.size>=3||!buffer||ctx.state!=='running')return}
  else if(soft){
   // A hover never talks over an action, never comes in a volley, and never takes a voice from another sound.
   if(now-lastHover<155||now-lastAction<220||voices.size>=2||!buffer||ctx.state!=='running')return
   lastHover=now
  }else{lastAction=now;actionId++}
  const ticket=++serial
  function start(){
   if(!enabled||(soft&&ticket!==serial)||!buffer||ctx.state!=='running'||document.hidden||performance.now()-now>(name==='tape'?1200:240))return
   const [offset,length]=clips[clip],node=ctx.createBufferSource(),gain=ctx.createGain()
   // Clips are counted in frames of the 32 kHz file; the decoded buffer has the rate of the device.
   const from=offset/32000,kept=Math.min(length/32000,cut||Infinity),lasts=kept/rate,at=ctx.currentTime
   node.buffer=flip?reversed():buffer
   node.playbackRate.value=rate
   gain.gain.setValueAtTime(level,at)
   // A cut tail fades out instead of stopping dead; a reversed clip ends on its attack, which is closed quickly.
   if(cut||flip){gain.gain.setValueAtTime(level,at+Math.max(0,lasts-(flip?.012:.04)));gain.gain.linearRampToValueAtTime(0,at+lasts)}
   node.connect(gain).connect(ctx.destination)
   if(voices.size>=3){
    const old=voices.values().next().value
    old.gain.gain.cancelScheduledValues(ctx.currentTime)
    old.gain.gain.setTargetAtTime(0,ctx.currentTime,.005)
    old.node.stop(ctx.currentTime+.025);voices.delete(old)
   }
   const voice={node,gain}
   voices.add(voice)
   node.onended=()=>{voices.delete(voice);node.disconnect();gain.disconnect()}
   node.start(0,flip?buffer.duration-from-kept:from,kept)
   play.heard++
  }
  if(buffer&&ctx.state==='running')start()
  else Promise.all([loading,ctx.resume()]).then(start).catch(()=>{})
 }
 window.bbxSound=play
 play.cues=cues;play.clips=clips;play.unlock=unlock
 play.needsGesture=()=>enabled&&ctx?.state==='suspended'
 // How many sounds have started: lets a check tell that one played without listening.
 play.heard=0
 // The sound lab loads this file for its table and its player, and wants none of the page's own triggers.
 if(window.bbxSoundLab)return
 for(const event of ['pointerdown','pointerup','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true})
 // The clips are also made ready as the page loads, so the carton at the start can sound wherever the browser lets a
 // page play before a first click or key. The lid checks needsGesture before opening.
 unlock()
 // The carton opens: the knife through the cardboard, and the music steps back to play under the studio.
 document.addEventListener('bbx:unbox',()=>{play('tape');music('under')})

 // ---- Music ----
 // One track from the game, the music of the X Tower: in full while the carton is shut ('full'), and quietly under the
 // studio once it is open ('under'). One slider in Appearance sets how loud it is (0 stops it); the Sound effects switch
 // does not touch it. The track loops by crossing into a second copy of itself, since an MP3 cannot loop without a gap.
 const musicKey='bbx.music',tracks={tower:{file:'music-hall.mp3',base:.5,rise:.7}},under=.56
 let musicLevel=40,musicOn=null,musicClock=0
 try{const kept=localStorage.getItem(musicKey);if(kept!==null&&kept!==''&&isFinite(+kept))musicLevel=Math.min(100,Math.max(0,+kept))}catch{}
 const loudness=()=>(musicLevel/100)**1.5
 function deck(name){
  const t=tracks[name]
  if(!t.a){
   t.a=[0,1].map(i=>{const a=new window.Audio();a.preload=i?'metadata':'auto';a.src=new URL(t.file,url).href.split('?')[0];a.volume=0;return a})
   t.now=0;t.gain=0;t.goal=0;t.cross=0
  }
  return t
 }
 // A browser may refuse to play before a first press: the music then waits for it instead of asking again and again.
 let held=false
 // (bbx:held tells the carton, which then asks for the sound before it asks to be opened: box.js.)
 const start=a=>{const p=a.play();if(p)p.catch(e=>{if(e?.name!=='NotAllowedError'||held)return;held=true;document.dispatchEvent(new CustomEvent('bbx:held'))})}
 function mix(){
  const dt=.04
  let busy=false
  for(const name in tracks){
   const t=tracks[name]
   if(!t.a)continue
   const cur=t.a[t.now],next=t.a[1-t.now],silent=!musicLevel||document.hidden
   const goal=silent||held?0:t.goal
   // Fades: in at the track's own pace, out in under a second (slower when it only steps back).
   t.gain+=Math.max(-dt/(t.fall||.85),Math.min(dt/t.rise,goal-t.gain))
   if(goal&&cur.paused&&!t.cross)start(cur)
   // Near its end the track crosses into its other copy, over 1.2 s.
   if(!t.cross&&cur.duration&&cur.currentTime>cur.duration-1.5&&goal){next.currentTime=0;start(next);t.cross=performance.now()}
   let w=1
   if(t.cross){
    w=Math.min(1,(performance.now()-t.cross)/1200)
    if(w>=1){cur.pause();t.now=1-t.now;t.cross=0;w=0}
   }
   const level=Math.max(0,Math.min(1,t.gain*t.base*loudness()))
   t.a[t.now].volume=t.cross?level*(1-w):level
   t.a[1-t.now].volume=t.cross?level*w:0
   if(t.gain<=0&&!goal){for(const a of t.a)a.pause();t.cross=0}
   else busy=true
  }
  if(!busy){clearInterval(musicClock);musicClock=0}
 }
 function music(mode){
  musicOn=mode
  const t=tracks.tower
  // With the slider at zero nothing is fetched at all.
  if(!musicLevel&&!musicClock&&!t.a)return
  // Stepping back under the studio takes a few seconds; any other fade out is quick.
  t.fall=mode==='under'?5:0
  deck('tower').goal=mode==='under'?under:1
  if(!musicClock)musicClock=setInterval(mix,40)
 }
 play.music=music
 // True while the browser keeps the music from playing on the carton until the page is pressed.
 play.musicHeld=()=>held&&musicLevel>0&&musicOn==='full'
 // What is playing, for a check that cannot listen.
 play.musicState=()=>({on:musicOn,level:musicLevel,held,tracks:Object.fromEntries(Object.entries(tracks).filter(([,t])=>t.a).map(([k,t])=>[k,{gain:+t.gain.toFixed(2),playing:t.a.some(a=>!a.paused),at:+t.a[t.now].currentTime.toFixed(1),volume:+Math.max(...t.a.map(a=>a.volume)).toFixed(3)}]))})
 // A browser that holds sound back until a first press lets the music start then; a hidden tab keeps quiet.
 for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,()=>{held=false;if(musicOn&&!musicClock)music(musicOn)},{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{if(musicOn)music(musicOn)})
 const musicRow=document.createElement('label')
 musicRow.className='musicRow'
 musicRow.innerHTML='Music<input type="range" id="musicLevel" min="0" max="100" step="1" aria-label="Music volume">'
 const fader=musicRow.firstElementChild
 fader.value=musicLevel;fader.style.setProperty('--f',(musicLevel/100).toFixed(4))
 fader.oninput=()=>{
  musicLevel=+fader.value;fader.style.setProperty('--f',(musicLevel/100).toFixed(4))
  try{localStorage.setItem(musicKey,String(musicLevel))}catch{}
  if(musicOn)music(musicOn)
 }
 row.after(musicRow)
 // In full on the carton; with no carton on the page it plays under the studio from the start.
 music(document.querySelector('.lid:not(.opening)')?'full':'under')
 // Every control ticks softly as the pointer comes onto it, a Bey or a part a little more clearly. A card or a row with
 // buttons of its own counts as one piece, so moving about inside it stays silent, and the piece that is already chosen
 // says nothing. Silence is part of it: nothing sounds while the page scrolls or redraws under a pointer at rest, while
 // something is dragged, or for text, typing and sliders.
 const piece='.savedBey,.invList>div',control=piece+',button,summary,a[href],[role="button"],[role="tab"],[role="option"],[role="menuitem"]'
 // A pointer that really moved onto a control reports that move right after; a page redrawn under a pointer at rest
 // reports none, and stays silent.
 let arriving=null,arrivedAt=0
 document.addEventListener('pointermove',()=>{
  lastMove=performance.now()
  if(arriving&&lastMove-arrivedAt<90)play(arriving)
  arriving=null
 },{capture:true,passive:true})
 for(const event of ['wheel','scroll'])document.addEventListener(event,()=>{lastScroll=performance.now()},{capture:true,passive:true})
 document.addEventListener('pointerover',e=>{
  const now=performance.now()
  if(e.pointerType!=='mouse'||e.buttons||now-lastScroll<260)return
  const hit=e.target.closest?.(control),unit=hit?.closest(piece)||hit
  // (The carton at the start is one large hidden button: moving over it is not a hover.)
  if(unit&&unit.id!=='skipIntro'&&!unit.contains(e.relatedTarget)&&!choice.contains(unit)&&!unit.matches('.on,:disabled,[aria-disabled="true"],[aria-pressed="true"],[aria-selected="true"]')){
   const cue=unit.matches('#list button,#loadout button,.savedBey,.invList>div')?'hoverBey':'hover'
   if(now-lastMove<120)play(cue)
   else{arriving=cue;arrivedAt=now}
  }
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,summary,[role="button"],[role="tab"],[role="option"],[role="menuitem"],input[type="checkbox"],input[type="radio"]')
  // The carton at the start is closed by a hidden button the page presses itself: its sound is the carton's own.
  if(!enabled||!b||b.id==='skipIntro'||choice.contains(b)||b.matches(':disabled,[aria-disabled="true"]'))return
  if(!ctx)unlock()
  const action=++actionId
  const is=selector=>b.matches(selector)
  const open=new Set(document.querySelectorAll('dialog[open]')),was=b.getAttribute('aria-expanded')
  const label=(b.getAttribute('aria-label')||b.textContent).trim(),pressed=b.getAttribute('aria-pressed')==='true'
  // Analyze shares the deck's Spin button style but opens a sheet: it is left to the rule for what a click opens.
  if(is('#spinBtn')||is('.deckSpin')&&!/analy/i.test(b.textContent))play(pressed?'stop':'launch')
  else if(is('#explodeBtn')){
   // Apart, the parts slide out; together, they travel back. The clicks are not played here: the renderer reports
   // each part as it lets go or seats (bbx:latch), so they land with the movement whatever its length.
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)play(pressed?'gather':'spread')
  }
  else if(is('#beyCharm'))play('launch')
  else if(is('#list [data-format="3D"],.savedBey>button:first-child'))play('select')
  else if(is('#browseBeys,#collection,#inventoryTab,.openDeck'))play('tab')
  else if(is('.series button,#typeChoices button,.invTabs button,.invTypes button,#theme'))play('tick')
  else if(is('[aria-label^="Zoom"],[aria-label="Reset zoom"]'))play('nudge')
  else if(is('#focusMode'))play(document.body.classList.contains('expanded')?'panelOut':'panelIn')
  else if(is('#list [data-group],#loadout button:not(#stickerCard),#adjust,#typeToggle,#paintToggle,#solo,#sheetHandle'))play(is('.on,[aria-expanded="true"],[aria-pressed="true"]')?'panelOut':'panelIn')
  else if(is('#surfacePicker,#partMenuToggle,#speedToggle,#moreTools,#mobileView,[aria-haspopup="menu"]')){if(!is('[aria-expanded="true"]'))play('menu')}
  else if(is('#back,.deckBack,#closeCollection'))play('back')
  else {
   // Let the click handler run first, then name what the click did: a window that opened, a panel that unfolded or
   // folded, a window that closed (by its main button, or by anything else), something deleted, put back or added;
   // what is left is a plain choice. A save, a fitted part and a nested action have their own sound and silence this.
   const undo=is('[data-do="cancel"],[data-do="done"],[data-do="undo"],[data-do="reset"],[data-do="restore"],#restore,#clearTypes')||/^(cancel|close|back|done|undo|clear|reset|collapse)\b/i.test(label)
   const main=is('.primary,[type="submit"]')&&!undo
   setTimeout(()=>{
    if(action!==actionId)return
    const now=new Set(document.querySelectorAll('dialog[open]')),turned=b.getAttribute('aria-expanded')
    if([...now].some(d=>!open.has(d)))play('open')
    else if(turned!==was&&turned!==null)play(turned==='true'?'panelIn':'panelOut')
    else if([...open].some(d=>!now.has(d)))play(main?'confirm':'close')
    else if(/^(delete|remove|discard|trash)\b/i.test(label))play('remove')
    else if(/^(add\b|\+|increase)/i.test(label))play('stock')
    else if(/^(−|-|decrease)/.test(label))play('cancel')
    else play(undo?(/^cancel/i.test(label)?'cancel':'back'):'color')
   },0)
  }
 },true)
})()
