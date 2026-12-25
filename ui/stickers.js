;window.stickers=(()=>{
 const source='https://beyblade.takaratomy.co.jp/beyblade-x/news/news_stickerlist.html'
 const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
 const button=(text,onclick)=>Object.assign(make('button',text),{onclick,type:'button'})
 const link=(text,href)=>Object.assign(make('a',text),{href,target:'_blank',rel:'noopener'})
 let value={},archive
 const owner=(zone,parts=combo)=>zone==='chip'?parts[0]:parts.find(k=>/^(BD|MB|MtB)_/.test(k))
 function validate(input={},parts){
  const result={}
  for(const [zone,item] of Object.entries(input)){
   if(zone===stripeZone(item?.key)&&parts.includes(item.key)){
    result[zone]={key:item.key,name:nameOf(item.key)+' X stripes'};continue
   }
   if(!['chip','blade'].includes(zone)||!item||item.key!==owner(zone,parts)||!item.key||
      typeof item.name!=='string'||item.name.length>180||typeof item.src!=='string'||
      item.src.length>550000||!/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+=*$/.test(item.src))throw Error('Invalid sticker')
   result[zone]={key:item.key,name:item.name,src:item.src}
  }
  return result
 }
 function sync(){
  for(const [zone,item] of Object.entries(value))if(item.key!==owner(zone)){
   revision++;value={...value};delete value[zone]
  }
 }
 function update(zone,item){
  revision++;value={...value}
  // The renderer lays a sticker down when the user has just applied it.
  if(item)globalThis.stickerLaid=performance.now()
  if(item)value[zone]=item
  else delete value[zone]
  show();webRenderer.schedule()
 }
 function crop(img,name,zone,exit){
  const d=retail.details('Select artwork','Drag a box around one sticker, then choose Place.')
  d.classList.add('stickerUI')
  const canvas=make('canvas'),ctx=canvas.getContext('2d')
  canvas.className='cropSheet'
  const scale=Math.min(1,1300/Math.max(img.width,img.height))
  canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale)
  let start,box
  function point(e){
   const r=canvas.getBoundingClientRect()
   return [Math.max(0,Math.min(canvas.width,(e.clientX-r.left)*canvas.width/r.width)),Math.max(0,Math.min(canvas.height,(e.clientY-r.top)*canvas.height/r.height))]
  }
  function drawBox(){
   ctx.drawImage(img,0,0,canvas.width,canvas.height)
   if(!box)return
   ctx.beginPath();ctx.rect(0,0,canvas.width,canvas.height);ctx.rect(...box)
   ctx.fillStyle='rgba(8,12,18,.64)';ctx.fill('evenodd')
   ctx.lineWidth=Math.max(1,canvas.width/240);ctx.strokeStyle='#6af3ff';ctx.strokeRect(...box)
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=point(e)}
  canvas.onpointermove=e=>{
   if(!start)return
   const [a,b]=start,[x,y]=point(e)
   box=[Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b)]
   drawBox()
  }
  canvas.onlostpointercapture=()=>start=null
  const nav=make('nav')
  nav.append(button('Use whole image',()=>{d.close();editor(img,name,zone,exit)}),button('Place',()=>{
   if(!box||Math.min(box[2],box[3])<4){d.querySelector('p').textContent='Drag to select a larger area.';return}
   const cut=make('canvas')
   cut.width=Math.round(box[2]);cut.height=Math.round(box[3])
   cut.getContext('2d').drawImage(img,...box.map(v=>v/scale),0,0,cut.width,cut.height)
   d.close();editor(cut,name,zone,exit)
  }))
  d.append(canvas,nav);drawBox()
 }
 function editor(img,name,zone,exit){
  const d=retail.details('Place sticker',name+' · Drag to position the artwork.')
  d.classList.add('stickerUI')
  const canvas=make('canvas'),ctx=canvas.getContext('2d'),tabs=make('nav')
  const size=384,c=size/2
  canvas.width=canvas.height=size
  let x=c,y=c,drag
  const knockout=make('input');knockout.type='checkbox';knockout.onchange=render
  const zoom=make('input'),angle=make('input')
  function slider(el,label,min,max){
   const wrap=make('label',label)
   Object.assign(el,{type:'range',min,max,value:0,oninput:render})
   wrap.append(el);d.append(wrap)
  }
  function render(){
   ctx.clearRect(0,0,size,size);ctx.save()
   ctx.beginPath();ctx.arc(c,c,c,0,Math.PI*2)
   if(zone==='blade'){ctx.moveTo(c*1.36,c);ctx.arc(c,c,c*.36,0,Math.PI*2)}
   ctx.clip('evenodd');ctx.translate(x,y);ctx.rotate(angle.value*Math.PI/180)
   const scale=size/Math.max(img.width,img.height)*2**(zoom.value/50)
   ctx.scale(scale,scale);ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore()
   if(knockout.checked){
    const frame=ctx.getImageData(0,0,size,size),p=frame.data
    for(let i=0;i<p.length;i+=4)if(Math.min(p[i],p[i+1],p[i+2])>238)p[i+3]=0
    ctx.putImageData(frame,0,0)
   }
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.zone===zone)
  }
  for(const z of ['chip','blade']){
   const b=button(z==='chip'?'Center':'Blade',()=>{zone=z;render()})
   b.dataset.zone=z;tabs.append(b)
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
  canvas.onpointermove=e=>{
   if(!drag)return
   x=drag[2]+(e.clientX-drag[0])*size/canvas.clientWidth
   y=drag[3]+(e.clientY-drag[1])*size/canvas.clientHeight
   render()
  }
  canvas.onlostpointercapture=()=>drag=null
  d.append(tabs,canvas)
  slider(zoom,'Zoom',-150,300);slider(angle,'Rotate',-180,180)
  if(zone==='blade'){
   zoom.value=-92
   y=c*.36
  }
  const white=make("label","Remove white");white.append(knockout);d.append(white)
  const actions=make('nav')
  actions.append(button('Reset',()=>{x=y=c;angle.value=zoom.value=0;render()}),button('Apply sticker',()=>{
   if(!ctx.getImageData(0,0,size,size).data.some((v,i)=>i%4===3&&v)){
    d.querySelector('p').textContent='Position the artwork inside the guide.';return
   }
   const src=canvas.toDataURL('image/webp',.92)
   if(src.length>550000){d.querySelector('p').textContent='Image too large. Try a smaller design.';return}
   update(zone,{key:owner(zone),name,src})
   d.close();exit()
  }))
  d.append(actions);render()
 }
 const uploadIcon='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-4.5 4.5L12 3l4.5 4.5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>'
 const chipName=()=>combo[0].startsWith('LC_')?'Lock Chip':'Gear Chip'
 let revision=1
 function card(){
  const b=button('',()=>open())
  b.id='stickerCard'
  b.title='Stickers · Upload to '+chipName()
  if(value.chip){
   const img=new Image();img.className='ready';img.src=value.chip.src;img.alt='';b.append(img)
  }else b.innerHTML=uploadIcon
  b.append(make('small',chipName()),make('b','Stickers'))
  return b
 }
 function open(products=false){
  const d=retail.details('Stickers',nameOf(combo[0])+' · '+chipName())
  d.classList.add('stickerUI','stickerHome')
  const file=make('input'),status=d.querySelector('p')
  const exit=()=>{d.close();if(typeof setSheet==='function')setSheet(false)}
  file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true
  file.onchange=()=>upload(file.files[0])
  async function upload(f){
   if(!f)return
   file.value=''
   if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>12*1024**2){status.textContent='Use a PNG, JPG or WebP up to 12 MB.';return}
   const img=new Image(),url=URL.createObjectURL(f)
   try{
    img.src=url;await img.decode()
    if(d.open)editor(img,'Custom · '+f.name.slice(0,100),'chip',exit)
   }catch{status.textContent='Unable to read this image.'}finally{URL.revokeObjectURL(url)}
  }
  const drop=button('',()=>file.click())
  drop.className='chipUpload';drop.innerHTML=uploadIcon
  drop.append(make('b','Upload to '+chipName()),make('small','PNG, JPG or WebP · Up to 12 MB'))
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('dragging')}
  drop.ondragleave=()=>drop.classList.remove('dragging')
  drop.ondrop=e=>{e.preventDefault();drop.ondragleave();upload(e.dataTransfer.files[0])}
  const key=owner('blade'),zone=stripeZone(key)
  if(zone){
   const group=make('section');group.className='braveFinish'
   group.append(make('b',nameOf(key)+' · Main Blade'))
   const choices=make('section')
   for(const on of [false,true]){
    const option=button('',()=>{
     if(!!value[zone]!==on)update(zone,on?{key,name:nameOf(key)+' X stripes'}:null)
     exit()
    })
    option.setAttribute('aria-pressed',String(!!value[zone]===on))
    const style={...value};delete style[zone]
    if(on)style[zone]={key,name:nameOf(key)+' X stripes'}
    option.append(thumb(combo,true,paintStudio.colors,style),make('span',on?'X stickers':'Original'))
    choices.append(option)
   }
   group.append(choices);d.append(group)
  }
  d.append(file,drop)
  for(const [zone,item] of Object.entries(value)){
   if(zone===stripeZone(item.key))continue
   const row=make('section'),img=new Image()
   img.src=item.src;img.alt=''
   row.className='appliedArt'
   row.append(img,make('b',zone==='chip'?chipName():'Blade'),button('Remove',()=>{update(zone);exit()}))
   d.append(row)
  }
  const browse=button('',()=>gallery(exit))
  browse.className='browseSheets'
  browse.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 15V5q0-2 2-2h12q2 0 2 2v8l-6 6H7q-2 0-2-2Z M15 19v-4q0-2 2-2h4M2 7v12q0 3 3 3h9"/></svg><b>View products</b><small>Official stickers from Takara Tomy</small><span>›</span>'
  d.append(browse)
  if(products){d.close();gallery(()=>setSheet(false))}
 }
 async function gallery(exit){
  const d=retail.details('Sticker products','Takara Tomy · Retail sheets, pack-ins and promotions')
  d.classList.add('directory','stickerUI','sheetGallery')
  const input=make('input'),results=make('section'),filters=make('nav')
  input.type='search';input.placeholder='Search by Bey, product or event'
  input.setAttribute('aria-label','Search stickers')
  d.append(input,filters,results)
  function product(title,jp,files,blade){
   const detail=retail.details(title,'Takara Tomy · '+(blade?'Blade artwork':'Official stickers'))
   detail.classList.add('stickerUI','sheetDetail')
   const nav=make('nav')
   nav.append(link('Official listing ↗',source+'#:~:text='+encodeURIComponent(jp)),link('Find release ↗','https://www.google.com/search?q='+encodeURIComponent('BEYBLADE X '+jp)))
   detail.append(nav,make('p','Select a sheet to crop a sticker for your Bey.'))
   for(const file of files){
    const img=new Image()
    img.src='/ui/stickers/'+file;img.alt=title
    const apply=button('',async()=>{
     const full=new Image();full.src=img.src
     try{await full.decode()}catch{return}
     if(detail.open)crop(full,title,blade?'blade':'chip',()=>{detail.close();d.close();exit()})
    })
    apply.className='sheetArt';apply.append(img,make('b','Select artwork'));detail.append(apply)
   }
  }
  let blades=false
  function render(){
   results.replaceChildren()
   const words=input.value.toLowerCase().trim().split(/\s+/)
   for(const row of [...archive].reverse()){
    const [title,jp,files,blade]=row
    if(blades&&!blade||!words.every(w=>(title+' '+jp+' '+(blade?'blade':'')).toLowerCase().includes(w)))continue
    const tile=button('',()=>product(...row)),img=new Image()
    img.alt='';img.loading='lazy';img.src='/ui/stickers/'+files[0]
    tile.append(img,make('b',title))
    if(files.length>1)tile.append(make('small',files.length+' sheets'))
    results.append(tile)
   }
   if(!results.childElementCount)results.append(make('p','No matching stickers.'))
   results.scrollTop=0
   for(const [i,b] of [...filters.children].entries())b.setAttribute('aria-pressed',Boolean(i)===blades)
  }
  try{
   archive??=await fetch('/ui/stickers/index.json').then(r=>r.json())
   filters.append(button('All releases',()=>{blades=false;render()}),button('Blade artwork',()=>{blades=true;render()}))
   input.oninput=render;render()
  }catch{results.append(link('Open the official sticker list ↗',source))}
 }
 const launch=button('Stickers',()=>open())
 launch.id='stickerLaunch'
 document.querySelector('#paintPanel h2').after(launch)
 queueMicrotask(()=>renderLoadout(get(combo,category.value)))
 return {open,card,validate,sync,get revision(){return revision},load(input){revision++;value={...input}},get value(){return value},get changed(){return Object.keys(value).length>0}}
})()
