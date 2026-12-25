function loadThumb(el){
 if(typeof webRenderer!=='undefined')return webRenderer.thumbnail(el)
 el.src=el.dataset.url
}
const queue=new Set()
let loadingThumb=false
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting)queue.add(entry.target);else queue.delete(entry.target)
 pump()
},{root:document.querySelector('#list'),rootMargin:'120px 0px'})
function pump(){
 if(loadingThumb||touches.size)return
 while(queue.size){
  const el=queue.values().next().value
  queue.delete(el)
  if(!el.isConnected||(el.hasAttribute('src')&&!el.dataset.refresh))continue
  delete el.dataset.refresh
  loadingThumb=true
  el.queued=true
  loadThumb(el)
  break
 }
}
function thumb(pieces,immediate=false,paint=null,stickers=null){
 const el=new Image()
 el.alt=''
 let tries=0
 function release(){
  if(el.queued){el.queued=false;loadingThumb=false;pump()}
 }
 el.onload=()=>{el.classList.add('ready');observer.unobserve(el);release()}
 el.onerror=()=>{
  el.removeAttribute('src');release()
  if(++tries<=5)setTimeout(()=>{
   if(!el.isConnected||el.hasAttribute('src'))return
   if(immediate)loadThumb(el)
   else{observer.unobserve(el);observer.observe(el)}
  },400*2**tries)
 }
 el.dataset.url='/preview?fit=3&day='+(document.documentElement.dataset.theme==='light'?1:0)+'&id='+encodeURIComponent(pieces.map(k=>'E:'+k).join('~'))
 if(stickers&&Object.keys(stickers).length)el.dataset.url+="&stickers="+encodeURIComponent(JSON.stringify(stickers))
 if(paint)el.dataset.url+="&paint="+encodeURIComponent(JSON.stringify(paint))
 if(immediate)loadThumb(el)
 else observer.observe(el)
 return el
}
function renderLoadout(selected){
 if(model.dataset.hoverPart&&!combo.includes(model.dataset.hoverPart)){delete model.dataset.hoverPart;partHint.classList.remove('visible')}
 const dock=document.getElementById('loadout')
 const paint=window.paintStudio?.colors
 const signature=combo.join()+JSON.stringify(paint||{})+(window.stickers?.revision??0)
 if(dock.dataset.combo!==signature){
  dock.dataset.combo=signature
  dock.replaceChildren()
  for(const k of combo){
   const b=document.createElement('button')
   b.dataset.code=k
   b.title='Change '+types[type(k)]+' · '+nameOf(k)
   const small=document.createElement('small'),label=document.createElement('b')
   small.textContent=types[type(k)]
   small.dataset.short=({LC:'Chip',MB:'Main',MtB:'Metal',OB:'Over',AB:'Assist'})[type(k)]||small.textContent
   label.textContent=nameOf(k)
   b.append(thumb([k],true,paint),small,label)
   b.onclick=()=>{
    const active=b.classList.contains('on')
    panelOpen(false)
    setSheet(true)
    if(active&&!window.deckView?.active){switchTab('Game');return}
    if(!isPart())window.workspace?.remember()
    category.value=type(k)
    group='parts';isolated=false;search.value='';menu()
   }
   dock.append(b)
  }
  if(window.stickers)dock.append(stickers.card())
 }
 for(const b of dock.children)b.classList.toggle('on',isPart()&&selected===b.dataset.code)
}
const ease='cubic-bezier(.34,.02,.16,1)'
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function softEntry(el){
 if((el.tagName==='DIALOG'||el.id==='toast')&&document.documentElement.dataset.look==='box')return
 if(motion.matches)return
 const searching=el===document.getElementById('list')&&document.activeElement===search
 if(searching)return
 el.getAnimations().filter(a=>a.id==='softEntry').forEach(a=>a.cancel())
 el.animate([{opacity:.58,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:255,easing:ease,id:'softEntry'})
}
let shown='',camFrame,zoomTarget=0
const dialElement=document.querySelector('.dial')
const sample=document.createElement('canvas')
sample.width=sample.height=96
const pixels=sample.getContext('2d',{willReadFrequently:true})
// What the Bey on screen is made of: how much of each hue (36 bins of 10 degrees) and how much of it is black.
// A look that prints more than the one hue reads it here, and hears of each new reading through the "paintsample" event.
let paintSample=null
// Use the dominant chromatic hue of the first frame, stable while orbiting.
function samplePaint(data){
 const weights=new Float32Array(36)
 let seen=0,dark=0
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]<150)continue
  const r=data[i],g=data[i+1],b=data[i+2]
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b),chroma=hi-lo
  seen++
  if(chroma<32&&hi<80)dark++
  if(chroma<32||hi<50)continue
  const h=hi===r?(g-b)/chroma:hi===g?2+(b-r)/chroma:4+(r-g)/chroma
  const bin=Math.round(6*h+36)%36
  const weight=chroma/255
  weights[bin]+=weight
  weights[(bin+35)%36]+=weight*.45
  weights[(bin+1)%36]+=weight*.45
 }
 const peak=Math.max(...weights)
 document.documentElement.style.setProperty('--paint-hue',peak>14?weights.indexOf(peak)*10:210)
 document.documentElement.style.setProperty('--paint-sat',peak>14?'76%':'19%')
 paintSample={weights,dark:seen?dark/seen:0}
 document.dispatchEvent(new CustomEvent('paintsample',{detail:paintSample}))
}
// Weight the visible silhouette against the bounds already centered by the renderer.
// Keep the spin axis stationary when only the azimuth changes.
let opticalKey=''
// A look may play the view for a moment (the Box look launches the Bey at you). While it holds the view, the optical
// fit below waits: it reads the canvas back, which is too slow to do on every frame of a flight.
let viewHeld=false
// Extra turn about the Bey's axis that a look adds for a moment (a Bey leaving or arriving), on top of the camera's.
let viewTurn=0
// A released drag carries on for a moment and runs down, like a Bey turned by hand. Radians per millisecond.
let coastFrame=0,coastLast=0,coastX=0,coastY=0,coastAt=0
function stopCoast(){cancelAnimationFrame(coastFrame);coastFrame=0}
function startCoast(){
 if(motion.matches)return
 const pace=Math.hypot(coastX,coastY)
 if(pace<.0008)return
 if(pace>.011){coastX*=.011/pace;coastY*=.011/pace}
 coastLast=performance.now()
 const step=now=>{
  const dt=Math.min(48,now-coastLast),keep=Math.exp(-dt/220)
  coastLast=now
  y+=coastY*dt;x+=coastX*dt
  turnDial(-coastY*dt/.012,coastX*dt/.012)
  coastX*=keep;coastY*=keep
  if(Math.hypot(coastX,coastY)<.00007){coastFrame=0;endDrag();return}
  queueDrag()
  coastFrame=requestAnimationFrame(step)
 }
 coastFrame=requestAnimationFrame(step)
}
function fitDial(pic,readPaint=false,resize=true){
 if(viewHeld&&!readPaint)return
 const spin=Math.min(1,speed*2)
 const key=spin===1?[id,x,z,spread].join('|'):''
 if(key&&key===opticalKey&&!readPaint)return
 opticalKey=key
 pixels.clearRect(0,0,96,96)
 pixels.drawImage(pic,0,0,96,96)
 const data=pixels.getImageData(0,0,96,96).data
 if(readPaint)samplePaint(data)
 let radius2=0,mass=0,mx=0,my=0
 for(let i=0;i<9216;i++){
  if(data[4*i+3]<28)continue
  const dx=i%96-47.5,dy=Math.floor(i/96)-47.5
  const weight=data[4*i+3]
  mass+=weight;mx+=dx*weight;my+=dy*weight
  radius2=Math.max(radius2,dx*dx+dy*dy)
 }
 if(mass){
  const limit=Math.min(4,Math.max(0,47-Math.sqrt(radius2)))
  const adjust=v=>Math.max(-limit,Math.min(limit,-v/mass*.46))*(1-spread)
  const scene=dialElement.parentElement
  scene.style.setProperty('--center-x',(adjust(mx)*(1-spin)).toFixed(3)+'cqmin')
  scene.style.setProperty('--center-y',adjust(my).toFixed(3)+'cqmin')
 }
 if(resize)dialElement.style.width=Math.min(116,Math.round(Math.sqrt(radius2)*100/48+37))+'cqmin'
}
function presentModel(pic,request){
 fitDial(pic,shown!==request,!touches.size&&(!speed||shown!==request))
 if(shown!==request&&!motion.matches){
  if(model.src){
   const prior=model.cloneNode();prior.removeAttribute('id');prior.className='prior'
   prior.style.pointerEvents='none';model.after(prior)
   prior.animate([{opacity:1},{opacity:0,transform:'scale(.96)'}],{duration:320,easing:ease,fill:'forwards'}).onfinish=()=>prior.remove()
  }
  model.animate([{opacity:0,scale:.945},{opacity:1,scale:1.009,offset:.78},{opacity:1,scale:1}],{duration:480,easing:ease})
 }
 shown=request;model.src=pic.src
 if(!touches.size&&dragPreview.isConnected){
  const generation=dragGeneration
  const reveal=()=>{if(!touches.size&&dragGeneration===generation){dragPreview.remove();model.style.opacity=''}}
  model.decode().then(reveal,()=>{})
 }
}
function camera(tx,ty,tz){
 stopCoast()
 if(!speed && spinAngle){if(ty===y)ty+=spinAngle;y+=spinAngle;spinAngle=0}
 cancelAnimationFrame(camFrame)
 if(x===undefined||motion.matches){x=tx;y=ty;z=tz;draw();return}
 const start=performance.now(),from=[x,y,z],delta=[tx-x,ty-y,tz-z]
 zoomTarget=tz
 function step(now){
  const f=Math.min(1,(now-start)/520),r=f*f*(3-2*f)
  ;[x,y,z]=from.map((n,i)=>n+delta[i]*r)
  draw()
  if(f<1)camFrame=requestAnimationFrame(step);else zoomTarget=0
 }
 camFrame=requestAnimationFrame(step)
}


let spread=0,spinAngle=0,speed=0,actionFrame=0,actionTime=0
const explodeBtn=document.getElementById('explodeBtn'),spinBtn=document.getElementById('spinBtn')
const pressed=btn=>btn.getAttribute('aria-pressed')==='true'
function viewURL(png=false,angle=y+spinAngle){
 const params=new URLSearchParams({day:document.documentElement.dataset.theme==='light'?1:0,spin:Math.min(1,speed*2),id,x,y:angle,z,light:brightness.value/100,clarity:clarity.value/100,spread:spread*spread*(3-2*spread)})
 if(png)params.set('png','1')
 else if(speed||actionFrame||touches.size)params.set('fast','1')
 return '/view?'+params
}
// Right-spin Beys turn clockwise from above. These Blades are left-spin.
const leftSpin=/^(BD_22|BD_35|BD_36|BD_42|BD_64)_/
const spinWay=(parts=combo)=>leftSpin.test(parts[0])?-1:1
function advanceActions(now){
 const dt=Math.min(.15,Math.max(0,(now-actionTime)/1000))
 actionTime=now
 const target=pressed(explodeBtn)?1:0,run=pressed(spinBtn)
 const next=Math.min(1,Math.max(0,spread+(target?1:-1)*dt*1.2))
 spread=motion.matches?target:next
 // A launch gathers speed over most of a second; switched off, the Bey runs down for about two, as a real one does.
 speed=Math.min(1,Math.max(0,speed+(run?1.1:-.55)*dt))
 // Turning speed against that: slow to start and long to die away, so the last turns can be seen.
 const pace=(Math.exp(5.5*speed)-1)/(Math.exp(5.5)-1)
 currentRPM+=(Number(rateInput.value)-currentRPM)*(1-Math.exp(-dt*15))
 if(speed&&!motion.matches){
  dialGoal+=spinWay()*dt*pace*currentRPM*.095
  if(!dialRAF){dialLast=now;dialRAF=requestAnimationFrame(easeDial)}
 }
 spinAngle=(spinAngle-spinWay()*dt*pace*currentRPM*Math.PI/30)%(2*Math.PI)
 actionFrame=(speed||run||spread!==target)?requestAnimationFrame(advanceActions):0
 draw()
}
for(const btn of [explodeBtn,spinBtn])btn.onclick=()=>{
 btn.setAttribute('aria-pressed',String(!pressed(btn)))
 if(btn===spinBtn)showSpeed(pressed(btn))
 if(btn===explodeBtn&&pressed(btn))camera(-.24,y,Math.min(z,1))
 if(!actionFrame){actionTime=performance.now();actionFrame=requestAnimationFrame(advanceActions)}
}
document.getElementById('exportPNG').onclick=exportImage
async function exportImage(){
 const filename=titleId.textContent+' '+spec(combo)+'.png'
 try{
  const response=typeof webRenderer==='undefined'?await fetch(viewURL(true)):new Response(await new Promise(resolve=>model.toBlob(resolve)))
  if(!response.ok)throw Error()
  const link=document.createElement('a')
  link.href=URL.createObjectURL(await response.blob())
  link.download=filename.replace(/[^a-zA-Z0-9_ .-]/g,'_');link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }catch{flash('Could not export PNG')}
}




const mobileLayout=matchMedia('(max-width:800px) and (orientation:portrait), (max-width:599px)')
const handleSheet=document.getElementById('sheetHandle')
function setSheet(raised){
 const on=raised&&mobileLayout.matches
 if(!on)document.body.classList.remove('sheetTall','sheetMini')
 else document.body.classList.remove('sheetMini')
 if(on){
  mobileTools(false)
  if(document.body.classList.contains('expanded'))document.getElementById('focusMode').click()
 }
 if(!on&&mobileLayout.matches&&typeof isolated!=='undefined'&&isolated){isolated=false;show()}
 document.body.classList.toggle('browsing',on)
 handleSheet.setAttribute('aria-expanded',String(on))
 handleSheet.setAttribute('aria-label',on?'Collapse library':'Expand library')
 if(!on){
  if(document.activeElement===search)search.blur()
  if(!raised&&!typeOptions.hidden)filterPanel(false)
 }
}
mobileLayout.addEventListener('change',()=>setSheet(false))
let sheetOrigin=null,swiped=false
const sheetClasses=document.body.classList
function sheetSnap(level){
 sheetClasses.toggle('sheetTall',level===2)
 sheetClasses.toggle('sheetMini',level===0)
 handleSheet.setAttribute('aria-label',level?'Collapse panel':'Expand panel')
 handleSheet.setAttribute('aria-expanded',String(level>0))
}
handleSheet.onclick=e=>{
 if(!swiped||!e.detail){
  if(sheetClasses.contains('sheetMini'))sheetSnap(1)
  else closeMobileSheet()
 }
 swiped=false
}
handleSheet.onpointerdown=e=>{
 if(!e.isPrimary)return
 movingPanel.dataset.startTime=e.timeStamp;sheetOrigin=e.clientY;swiped=false;handleSheet.setPointerCapture(e.pointerId)
}
const movingPanel=handleSheet.closest('aside')
function stopSheetDrag(){
 sheetClasses.remove('draggingPanel')
 document.body.style.removeProperty('--sheetHeight')
 movingPanel.style.removeProperty('transition')
 movingPanel.style.removeProperty('height')
}
handleSheet.onpointermove=e=>{
 if(sheetOrigin===null||!e.isPrimary||sheetClasses.contains('deckMode'))return
 const dy=e.clientY-sheetOrigin
 if(Math.abs(dy)<4&&!movingPanel.style.height)return
 if(!movingPanel.style.height)movingPanel.dataset.start=movingPanel.offsetHeight
 movingPanel.style.transition='none'
 movingPanel.style.height=Math.max(46,Math.min((window.visualViewport?.height||innerHeight)*.88,movingPanel.dataset.start-dy))+'px'
 sheetClasses.add('draggingPanel')
 document.body.style.setProperty('--sheetHeight',movingPanel.style.height)
}
handleSheet.onpointerup=e=>{
 stopSheetDrag()
 if(sheetOrigin===null)return
 const delta=e.clientY-sheetOrigin
 sheetOrigin=null
 if(Math.abs(delta)<8)return
 swiped=true
 if(Math.abs(delta)<14||Math.abs(delta)<32&&Math.abs(delta)/(e.timeStamp-movingPanel.dataset.startTime)<.35)return
 document.activeElement?.blur()
 const level=sheetClasses.contains('sheetMini')?0:sheetClasses.contains('sheetTall')?2:1
 if(!level&&delta>0)closeMobileSheet()
 else sheetSnap(Math.min(2,Math.max(0,level-Math.sign(delta))))
}
handleSheet.onpointercancel=()=>{sheetOrigin=null;stopSheetDrag()}
document.getElementById('search').addEventListener('focus',()=>{if(mobileLayout.matches)setSheet(true)})
const touches=new Map()
let partFrame=0,partTap
const partHint=document.createElement('div')
partHint.className='partHint'
partHint.setAttribute('aria-hidden','true')
document.body.append(partHint)
function positionHint(e){
 const w=partHint.offsetWidth
 const left=Math.max(8,Math.min(innerWidth-w-8,e.clientX+16))
 partHint.style.translate=left+'px '+Math.max(8,e.clientY-44)+'px'
}
function highlightPart(key=''){
 if((model.dataset.hoverPart||'')===key)return
 model.dataset.hoverPart=key
 if(key)partHint.textContent=types[type(key)]+' · '+nameOf(key)
 partHint.classList.toggle('visible',!!key)
 for(const b of document.querySelectorAll('#loadout [data-code]'))b.classList.toggle('pointed',b.dataset.code===key)
 draw()
}
function hitPart(e){
 if(window.paintStudio?.active||window.deckView?.active||window.workspace?.preview||touches.size||speed||document.body.classList.contains('choosingBuild'))return
 return typeof webRenderer==='undefined'?null:webRenderer.pick(e)?.key
}
model.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||e.buttons||partFrame)return
 partFrame=requestAnimationFrame(()=>{partFrame=0;highlightPart(model.matches(':hover')?hitPart(e):'');if(model.dataset.hoverPart)positionHint(e)})
})
for(const event of ['pointerleave','pointerdown'])model.addEventListener(event,()=>{cancelAnimationFrame(partFrame);partFrame=0;highlightPart()})

let pinchStart=0,pinchZoom=1,tapStart=null,prevTap=0
function fingerDistance(){
 const [a,b]=touches.values()
 return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
}
model.onpointerdown=e=>{
 cancelAnimationFrame(camFrame);zoomTarget=0
 stopCoast();coastX=coastY=0;z=Math.min(4,Math.max(.4,z))
 clearTimeout(partTap);model.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)
 tapStart=touches.size===1?e:null
 if(window.paintStudio?.active)paintStudio.press(tapStart)
 if(touches.size===2){pinchStart=Math.max(1,fingerDistance());pinchZoom=z}
}
let trailShift=0,printStrokes
model.addEventListener('pointerdown',()=>{printStrokes=document.querySelector('.box .strokes')})
function settlePrint(){
 trailShift=0
 printStrokes?.style.removeProperty('translate')
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])model.addEventListener(name,settlePrint)
model.onpointermove=e=>{
 const prev=touches.get(e.pointerId)
 if(!prev)return
 if(window.paintStudio?.active&&tapStart){
  if(Math.hypot(e.clientX-tapStart.clientX,e.clientY-tapStart.clientY)<=7)return
  tapStart=null;paintStudio.cancelPress()
 }
 touches.set(e.pointerId,e)
 if(touches.size===2)z=Math.max(.4,Math.min(4,pinchZoom*fingerDistance()/pinchStart))
 else if(touches.size===1){
  turnDial(e.clientX-prev.clientX,e.clientY-prev.clientY)
  if(!motion.matches&&printStrokes){
   trailShift=Math.max(-12,Math.min(12,trailShift+(e.clientX-prev.clientX)*.08))
   printStrokes.style.translate=trailShift+'px '+(-trailShift*.268)+'px'
  }
  y-=(e.clientX-prev.clientX)*.012;x+=(e.clientY-prev.clientY)*.012
  // The pace of the hand, smoothed over the last few moves: what the Bey keeps when it is let go.
  const dt=Math.max(1,e.timeStamp-prev.timeStamp),share=Math.min(1,dt/50)
  coastY+=(-(e.clientX-prev.clientX)*.012/dt-coastY)*share
  coastX+=((e.clientY-prev.clientY)*.0072/dt-coastX)*share
  coastAt=e.timeStamp
  if(tapStart&&Math.hypot(e.clientX-tapStart.clientX,e.clientY-tapStart.clientY)>6)tapStart=null
 }
 queueDrag()
}
model.onpointerup=e=>{
 touches.delete(e.pointerId)
 const flung=!tapStart&&!touches.size&&!window.paintStudio?.active&&e.timeStamp-coastAt<90
 if(window.paintStudio?.active)paintStudio.release(e)
 else if(tapStart&&e.timeStamp-tapStart.timeStamp<260){
  if(prevTap&&e.timeStamp-prevTap<310){clearTimeout(partTap);prevTap=0;reset()}
  else {
   prevTap=e.timeStamp
   const key=hitPart(e),current=id
   if(key)partTap=setTimeout(()=>{
    if(current!==id||touches.size||window.paintStudio?.active||document.querySelector('dialog[open]'))return
    const card=[...document.querySelectorAll('#loadout [data-code]')].find(b=>b.dataset.code===key)
    if(card&&!card.classList.contains('on'))card.click()
   },310)
  }
 }
 if(!touches.size)endDrag()
 tapStart=null
 if(flung)startCoast()
}
model.onlostpointercapture=model.onpointercancel=e=>{
 if(touches.delete(e.pointerId)){window.paintStudio?.cancelPress();tapStart=null;if(!touches.size)endDrag()}
}

let dialGoal=0,dialAngle=0,dialRAF=0,dialLast=0,dialTimer
function easeDial(now){
 const dt=Math.max(1,Math.min(48,now-dialLast))
 dialLast=now
 dialAngle+=(dialGoal-dialAngle)*(1-Math.exp(-dt/62))
 if(Math.abs(dialGoal-dialAngle)<.04)dialAngle=dialGoal
 dialElement.style.rotate=dialAngle+'deg'

 dialRAF=dialGoal===dialAngle?0:requestAnimationFrame(easeDial)
}
function turnDial(dx,dy){
 if(motion.matches)return
 dialGoal+=dx*.75+dy*.54
 dialElement.classList.add('turning')
 clearTimeout(dialTimer)
 dialTimer=setTimeout(()=>dialElement.classList.remove('turning'),200)
 if(!dialRAF){dialLast=performance.now();dialRAF=requestAnimationFrame(easeDial)}
}
function restDial(){
 dialAngle%=360;dialGoal=Math.round(dialAngle/360)*360
 if(!dialRAF&&dialAngle)dialRAF=requestAnimationFrame(easeDial)
}

// Keep one revolution of the current camera and material settings in memory.
let loopKey='',loopFrames=[],loopLoading=false
function clearRevolution(){
 loopKey=''
 for(const frame of loopFrames)if(frame)URL.revokeObjectURL(frame.src)
 loopFrames=[]
}
async function fillRevolution(key,index){
 loopLoading=true
 let url
 try{
  const response=await fetch(viewURL(false,index*Math.PI/15))
  if(!response.ok)return
  const frame=new Image()
  url=URL.createObjectURL(await response.blob())
  frame.src=url
  await frame.decode()
  if(loopKey===key){loopFrames[index]=frame;url=null}
 }finally{
  if(url)URL.revokeObjectURL(url)
  loopLoading=false
 }
}
function playSpinFrame(){
 if(speed!==1||touches.size||spread!==Number(pressed(explodeBtn))){
  if(loopKey)clearRevolution()
  return false
 }
 const key=viewURL(false,0)
 if(key!==loopKey){clearRevolution();loopKey=key}
 const index=(Math.round((y+spinAngle)*15/Math.PI)%30+30)%30
 if(!loopLoading){
  let next=index
  for(let i=0;i<30&&loopFrames[next];i++)next=(next+7)%30
  if(!loopFrames[next])fillRevolution(key,next).catch(()=>{})
 }
 if(!loopFrames[index])return false
 presentModel(loopFrames[index],id)
 return true
}

const rateInput=document.getElementById('spinRate')
const ratePanel=document.getElementById('speedPanel')
const rateButton=document.getElementById('speedToggle')
const rateBox=document.getElementById('speedControl')
try{rateInput.value=localStorage.getItem('bbx.spin.rpm')||720}catch{}
let currentRPM=Number(rateInput.value)
function displayRate(){
 const label=rateInput.value+' RPM'
 rateButton.textContent=label
 document.getElementById('rateText').textContent=label
 rateInput.setAttribute('aria-valuetext',label)
}
displayRate()
rateInput.oninput=displayRate
rateInput.onchange=()=>{try{localStorage.setItem('bbx.spin.rpm',rateInput.value)}catch{}}
function openRate(open){
 ratePanel.inert=!open
 rateButton.setAttribute('aria-expanded',String(open))
}
function showSpeed(on){
 spinBtn.title=on?'Stop spin':'Start spin'
 if(on){tipOnce("speed","Select the RPM value to adjust spin speed.");mobileTools(false);rateBox.hidden=false;softEntry(rateBox)}
 openRate(on)
 if(!on)rateBox.hidden=true
}
rateButton.onclick=()=>openRate(ratePanel.inert)
document.addEventListener('pointerdown',e=>{
 if(!rateBox.contains(e.target)&&!spinBtn.contains(e.target))openRate(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!ratePanel.inert){openRate(false);rateButton.focus()}
})

const toolsToggle=document.getElementById('mobileView')
function mobileTools(open){
 document.body.classList.toggle('cameraOpen',open)
 toolsToggle.setAttribute('aria-expanded',String(open))
 if(open)openRate(false)
}
toolsToggle.onclick=()=>mobileTools(!document.body.classList.contains('cameraOpen'))
function closeMobileSheet(){
 if(!document.getElementById('savedPanel').hidden)panelOpen(false)
 else setSheet(false)
}
document.getElementById('browseBeys').onclick=()=>{
 panelOpen(false,true)
}
document.getElementById('sheetDone').onclick=closeMobileSheet
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&mobileLayout.matches&&!document.querySelector('dialog[open]')){
  mobileTools(false);closeMobileSheet()
 }
})
document.addEventListener('pointerdown',e=>{
 if(!mobileLayout.matches)return
 if(!e.target.closest('#mobileView,#viewTools'))mobileTools(false)
})
document.getElementById('focusMode').addEventListener('click',()=>mobileTools(false))

// Keep at most two small renders in flight. Coalesce pointer samples per paint.
const dragPreview=document.createElement('canvas')
dragPreview.className='prior'
dragPreview.style.pointerEvents='none'
dragPreview.width=dragPreview.height=448
const dragCanvas=dragPreview.getContext('2d')
let dragGeneration=0,dragSerial=0,dragShown=0,dragRunning=0,dragFrame=0,dragDirty=false
function queueDrag(){
 if(typeof webRenderer!=='undefined')return webRenderer.schedule()
 dragDirty=true
 if(!dragFrame&&dragRunning<2)dragFrame=requestAnimationFrame(renderDrag)
}
function renderDrag(){
 dragFrame=0
 if(!touches.size||!dragDirty)return
 dragDirty=false
 const generation=dragGeneration,serial=++dragSerial,source=id
 const pic=new Image()
 dragRunning++
 pic.onload=pic.onerror=e=>{
  dragRunning--
  if(e.type==='load'&&generation===dragGeneration&&source===id&&serial>dragShown&&touches.size){
   dragShown=serial
   fitDial(pic,false,false)
   dragCanvas.clearRect(0,0,448,448)
   dragCanvas.drawImage(pic,0,0,448,448)
   if(!dragPreview.isConnected)model.after(dragPreview)
   model.style.opacity='0'
  }
  if(dragDirty)queueDrag()
 }
 pic.src=viewURL()
}
function endDrag(){
 dragGeneration++
 dragDirty=false
 draw()
 pump()
}


function constrainDial(){
 const scene=document.getElementById('scene').getBoundingClientRect()
 const dock=document.getElementById('loadout').getBoundingClientRect()
 const hint=document.getElementById('note').getBoundingClientRect()
 const title=document.querySelector('.caption').getBoundingClientRect()
 const middle=scene.top+scene.height/2
 const ceiling=document.body.classList.contains('expanded')?scene.top:title.bottom
 const floor=document.body.classList.contains('expanded')?scene.bottom:(hint.height?Math.min(hint.top,dock.top):dock.top)
 const diameter=2*Math.min(middle-ceiling-7,floor-middle-7,scene.width/2-75)
 dialElement.style.setProperty('--available',Math.max(0,diameter)+'px')
}
const dialBounds=new ResizeObserver(constrainDial)
for(const el of document.querySelectorAll('#scene,.caption,#loadout,#note'))dialBounds.observe(el)

;(()=>{
 const layer=document.getElementById('intro')
 if(!layer||motion.matches){layer?.remove();return}
 const mark=layer.querySelector('.introMark'),ring=layer.querySelector('.introDial')
 const label=layer.querySelector('#bootMessage'),skip=layer.querySelector('button')
 const timers=[]
 let closed=false,ready=false,minTime=false
 const later=(fn,ms)=>timers.push(setTimeout(fn,ms))
 const animate=(node,frames,duration,delay=0)=>node?.animate(frames,{duration,delay,easing:ease,fill:'backwards'})
 const sections=[...document.querySelectorAll('body>header,body>main,body>aside')]
 sections.forEach(el=>el.inert=true)
 layer.classList.add('running')
 animate(mark,[{opacity:0,transform:'scale(.76) rotate(-12deg)'},{opacity:1,transform:'none'}],670)
 animate(ring,[{opacity:0,transform:'scale(.78) rotate(-38deg)'},{opacity:1,transform:'none'}],800)
 animate(layer.querySelector('.introText'),[{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],450)
 function finish(quick=false){
  // A look that opens its intro by hand (data-manual) ends it itself, with a quick finish.
  if(closed||(!quick&&layer.dataset.manual))return
  closed=true
  timers.forEach(clearTimeout)
  sections.forEach(el=>el.inert=false)
  layer.style.pointerEvents='none'
  document.removeEventListener('keydown',cancel)
  if(quick){layer.animate([{opacity:1},{opacity:0}],{duration:165}).onfinish=()=>layer.remove();return}
  ring.animate([{transform:'none',opacity:1},{transform:'scale(1.18) rotate(18deg)',opacity:0}],{duration:400,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'})
  mark.animate([{opacity:1,scale:1},{opacity:0,scale:.7}],{duration:340,fill:'forwards'})
  layer.querySelector('.introText').animate([{opacity:1},{opacity:0,translate:'0 12px'}],{duration:260,fill:'forwards'})
  animate(layer,[{opacity:1},{opacity:0}],480,340).onfinish=()=>layer.remove()
  const enter=(selector,start,delay)=>animate(document.querySelector(selector),[{opacity:0,...start},{opacity:1,translate:'0 0',scale:1}],650,delay)
  enter('#scene',{scale:.965},390)
  enter('header',{translate:'0 -12px'},240)
  enter('.caption',{translate:'0 14px'},310)
  enter('aside',{translate:'0 12px'},490)
  enter('.controls',{translate:'0 10px'},480)
  enter('.viewerActions',{translate:'0 10px'},480)
  document.querySelectorAll('#loadout button').forEach((el,i)=>animate(el,[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],500,430+i*45))
 }
 function cancel(e){if(e.key==='Escape')finish(true)}
 skip.onclick=()=>finish(true)
 document.addEventListener('keydown',cancel)
 const boxIntro=document.documentElement.dataset.look==='box'
 const messages=boxIntro?['Selecting Blades','Sorting Ratchets','Matching Bits','Applying Stickers','Assembling your Bey']:['Sorting Ratchets','Matching Bits','Assembling your Bey']
 const step=boxIntro?490:630
 const duration=(messages.length+1)*step+60
 if(boxIntro)layer.dataset.openAt=performance.now()+duration
 messages.forEach((text,i)=>later(()=>{
  label.animate([{opacity:1},{opacity:0,translate:'0 -4px'}],{duration:105}).onfinish=()=>{
   if(closed)return
   label.textContent=text
   label.animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:210})
  }
 },(i+1)*step))
 model.addEventListener('load',()=>{ready=true;if(minTime)finish()},{once:true})
 model.addEventListener('error',()=>finish(true),{once:true})
 later(()=>{minTime=true;if(ready)finish()},duration)
 later(()=>{if(!layer.dataset.manual&&!layer.dataset.waitForSound)finish(true)},7000)
})()

// Browser-rendered cursors keep the hotspot synchronized with pointer input.
function studioCursor(shape,x,y){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="46" height="46" viewBox="0 0 46 46">'+
 '<defs><filter id="glow" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="3.1"/></filter></defs>'+
 '<g stroke-linejoin="round" stroke-linecap="round"><path d="'+shape+'" fill="#76afff" stroke="#76afff" stroke-width="3.8" opacity=".72" filter="url(#glow)"/>'+
 '<path d="'+shape+'" fill="#10141c" stroke="#e4f0ff" stroke-width="1.45"/></g></svg>'
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") '+x+' '+y
}
const cursorStyles=document.documentElement.style
cursorStyles.setProperty('--arrow',studioCursor('M12 13Q11.3 10.8 13.6 11.5L28.7 17.2Q31 18.3 28.7 19.7L22 22L19.7 28.6Q18.6 31 17.4 28.6Z',12,12))
cursorStyles.setProperty('--point',studioCursor('M18 25V12a2 2 0 0 1 4 0v8a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v4q0 4-4 8H20l-8-10q-2-4 2-3Z',20,10))
cursorStyles.setProperty('--open-hand',studioCursor('M16 24l-2-8q-.5-3.8 3-2.8l3 7-1-9q1-3.6 3.6-1l1.4 9.4 1-8.2q2-3 3.6.2L28 21l2.8-6q3.3-2 3.5 1.5L32 27q-.5 4-4 7H18l-8-10q-1.5-4 2.3-3Z',22,22))
cursorStyles.setProperty('--closed-hand',studioCursor('M14 23v-5q.8-4 4.5-2.5V19v-4q2-4 5-1v5-4q3-3 5 1v4-2.5q3-2 4.5 1.5v6q0 4-4.5 8h-11l-6-8q-1-4 3-4Z',22,22))

// Two opposed runs of teeth follow the dial, leaving the center clear.
const railSvg=dialElement.querySelector('svg')
for(const start of [48,228]){
 const rail=document.createElementNS(railSvg.namespaceURI,'g')
 rail.setAttribute('class','rail')
 rail.setAttribute('transform','rotate('+start+')')
 for(let i=0;i<9;i++){
  const tooth=document.createElementNS(railSvg.namespaceURI,'path')
  tooth.setAttribute('transform','rotate('+i*3+')')
  tooth.setAttribute('d','M-4 -239H4L1 -231H-4Z')
  tooth.setAttribute('opacity',String(.38+.62*(1-Math.abs(i-4)/5)))
  rail.append(tooth)
 }
 railSvg.append(rail)
}
