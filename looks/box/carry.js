// The site moved from bbx-studio.vercel.app to bbx-station.vercel.app. What a person saves (Beys, inventory, paints,
// weights, settings) lives in their browser under the address it was saved at, and neither address can read the other's.
// So the old address, opened once, hands it over: it reads its own store, opens the new address with the data in the
// link's fragment (a part of the link that browsers never send to a server), and the new address stores it, once, and
// wipes the link. A store too large for one link goes in pieces, back and forth.
// This needs the old address to serve this page: while it only redirects, nothing here runs there.
//
// Printed into the page's head by the build, ahead of everything else, so neither end shows or runs the site meanwhile.
(()=>{
 const OLD='https://bbx-studio.vercel.app',NEW='https://bbx-station.vercel.app',PIECE=400000,DONE='bbx.carried'
 const here=location.origin
 if(here!==OLD&&here!==NEW)return
 const hold=()=>{
  try{window.stop()}catch{}
  // (No closing tags in this text: the build looks for the page's own to print other things beside them.)
  document.documentElement.innerHTML='<head><title>BBX Station<'+'/title><body style="margin:0;height:100vh;display:grid;place-items:center;background:#f3f4f7;color:#0c0d10;font:600 15px system-ui,sans-serif;text-align:center">Opening BBX Station'
 }
 const through=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

 if(here===OLD){
  if(self!==top){try{top.location.replace(OLD+'/')}catch{}return}
  const onward=NEW+location.pathname.replace(/\/stage\.html$/,'/')+location.search
  const asked=location.hash.match(/^#next=(\d+)$/)
  hold()
  ;(async()=>{
   const saved={}
   try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('bbx'))saved[k]=localStorage.getItem(k)}}catch{}
   if(!Object.keys(saved).length)return location.replace(onward)
   let bytes=new TextEncoder().encode(JSON.stringify(saved)),kind='p'
   if(self.CompressionStream)try{bytes=await through(bytes,new CompressionStream('gzip'));kind='z'}catch{}
   let text='';for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768))
   text=btoa(text).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
   const count=Math.ceil(text.length/PIECE),n=Math.min(asked?+asked[1]:0,count-1)
   location.replace(onward+'#carry='+[kind,n,count,text.length,text.slice(n*PIECE,(n+1)*PIECE)].join('.'))
  })().catch(()=>location.replace(onward))
  return
 }

 const got=location.hash.match(/^#carry=([zp])\.(\d+)\.(\d+)\.(\d+)\.([\w-]+)$/)
 if(!got)return
 const clean=location.pathname+location.search
 // Only the old address may hand anything over, and only once: a link anyone else wrote is dropped, and so is a second visit.
 let taken=true
 try{taken=!!localStorage.getItem(DONE)}catch{}
 history.replaceState(null,'',clean)
 if(taken||self!==top||!document.referrer.startsWith(OLD+'/'))return
 hold()
 ;(async()=>{
  const [,kind,at,of,size,piece]=got,n=+at,count=+of,slot='bbx.carry'
  let text=piece
  if(count>1){
   const before=n?sessionStorage.getItem(slot)||'':''
   if(before.length!==n*PIECE)throw Error('A piece is missing')
   text=before+piece
   if(n+1<count){sessionStorage.setItem(slot,text);location.replace(OLD+clean+'#next='+(n+1));return true}
   sessionStorage.removeItem(slot)
  }
  if(text.length!==+size)throw Error('Incomplete')
  let bytes=Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
  if(kind==='z')bytes=await through(bytes,new DecompressionStream('gzip'))
  const saved=JSON.parse(new TextDecoder().decode(bytes)),read=(s,none)=>{try{return JSON.parse(s)??none}catch{return none}}
  // Nothing already saved here is lost: collections are joined, inventories keep the larger count, and work in progress stays.
  const joined=(k,old)=>{
   const now=localStorage.getItem(k)
   if(now===null)return old
   if(/^bbx\.studio\.(physical|collection)\.v1$/.test(k)){
    const a=read(old,[]),b=read(now,[]);if(!Array.isArray(a)||!Array.isArray(b))return now
    const known=new Set(a.map(x=>x.uid));return JSON.stringify([...a,...b.filter(x=>!known.has(x.uid))])
   }
   if(k==='bbx.inventory.v1'){const all=read(now,{});for(const [p,c] of Object.entries(read(old,{})))all[p]=Math.max(c,all[p]||0);return JSON.stringify(all)}
   if(k==='bbx.weights.1')return JSON.stringify({...read(old,{}),...read(now,{})})
   return k==='bbx.workspace.1'?now:old
  }
  const before=new Map()
  try{
   for(const [k,v] of Object.entries(saved)){
    if(!k.startsWith('bbx')||k===DONE||typeof v!=='string')continue
    const next=joined(k,v);before.set(k,localStorage.getItem(k));localStorage.setItem(k,next)
   }
   localStorage.setItem(DONE,'1')
  }catch(e){for(const [k,v] of before)v===null?localStorage.removeItem(k):localStorage.setItem(k,v);throw e}
 })().then(hopping=>{if(!hopping)location.reload()},()=>location.reload())
})()
