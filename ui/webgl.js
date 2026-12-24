const webRenderer=(()=>{
 const manifest=fetch('/assets/parts.json').then(r=>r.json()).then(retail.attach)
 const sockets={RA:'Ratchet_Null',BD:'Blead_Null',AB:'Blead_Null',MB:'MainBlade_Null',MtB:'MainBlade_Null',OB:'OverbBlade_Null',LC:'LockChip_Null'}
 const order=['BT','RA','BD','AB','MtB','OB','MB','LC']
 const group=k=>k.split('_')[0]
 const vertex=`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 nor;
 layout(location=2) in vec2 uv;
 uniform mat3 rot;uniform vec3 move;uniform float scale;
 out vec3 n;out vec2 u;out vec3 surface;
 void main(){vec3 p=rot*pos+move;gl_Position=vec4(-p.x,p.y,p.z*.15,1./scale);n=rot*nor;u=uv;surface=vec3(-pos.x,pos.z,nor.y);}`
 const fragment=`#version 300 es
 precision highp float;
 precision highp int;
in vec3 surface;uniform sampler2D art;uniform bool hasArt;uniform float artRadius,printScale;in vec3 n; in vec2 u; out vec4 frag; uniform vec3 tint,capTint; uniform bool isEvo,daylight; uniform sampler2D tex; uniform vec3 pigment; uniform int finish; uniform float pickCode,highlight; uniform int mode; uniform float opacity,light,clarity;
void main(){vec3 N=normalize(n);vec2 printUV=printScale>0.?vec2(surface.x,-surface.y)*printScale+.5:u;
vec4 t=texture(tex,mode==2?vec2(-N.x,N.y)*.48+.5:printUV);
// G3497 uses the same UV artwork as the red Bison, with a brown head and orange rim.
if(mode==3){
 vec3 ink=t.rgb;
 if(ink.r>.7 && ink.g<.24) t.rgb=vec3(.94,.40,.075);
 else if(ink.r>ink.g*2. && ink.g>.045 && abs(ink.g-ink.b)<.06)
  t.rgb=ink.r*vec3(.69,.46,.29);
 else if(ink.r>.65 && ink.g>.46 && ink.r-ink.b>.15)
  t.rgb=vec3(.52,.36,.205);
}
// Dranzer shares one printed mesh. Replace only the blue sticker backing.
if(mode>=4 && mode<=6){
 float blue=smoothstep(.08,.48,t.b-max(t.r,t.g));
 vec3 backing=mode==4?vec3(.075,.095,.135):mode==5?vec3(.84,.14,.055):vec3(.0,.64,.60);
 t.rgb=mix(t.rgb,backing,blue);

}
// Limited editions use the same outlines with different printed inks.
if(mode==7 && t.b>t.r+.08)t.rgb=mix(vec3(.10,.18,.39),vec3(.78,.93,.18),smoothstep(.25,.72,t.g));
if(mode==8 && t.r>t.b+.09)t.rgb=vec3(.21,.43,.71)*t.r;
if(mode>=9 && mode<=11){
 vec3 metal=mode==9?vec3(.69,.45,.30):mode==10?vec3(.78,.78,.81):vec3(.98,.77,.19);
 t.rgb=metal*max(max(t.r,t.g),t.b);
}
// The CX-20 print uses cool cyan and lavender ink on the original artwork.
if(mode==12 && t.r>t.b+.12){
 vec3 ink=mix(vec3(.73,.61,.91),vec3(.49,.91,.95),smoothstep(.45,.92,t.g));
 t.rgb=ink*max(t.r,t.g);
}
// The gold Shark Scale print has an amber band and a copper snout.
if(mode==13){
 if(t.r>.6 && t.g>.6 && t.b<.38)t.rgb*=vec3(1.,.65,.58);
 else if(t.r>.8 && t.g>.8 && t.b>.8 && t.g-t.r<.04)t.rgb*=vec3(1.,.82,.54);
}
float alpha=opacity*((mode==1||mode>=3)?t.a:1.0); if(alpha<=0.)discard;
float l=max(dot(N,normalize(vec3(.4,.7,-.55))),0.);
vec3 c=mode==2?t.rgb*.83+tint*.55:t.rgb*tint;
float edge=pow(1.-abs(N.z),3.);
vec3 lit=c*(.62+.51*l)+.28*pow(l,18.)+.08*edge;
float soft=max(dot(N,normalize(vec3(-.65,.25,-.72))),0.);
lit=lit*(1.04+.16*soft)+.07*c+.08*pow(soft,10.);
if(mode==2)lit+=.035+.075*soft+.075*max(0.,N.y);
if(opacity<1.){
 vec3 V=N.z>0.?-N:N;
 float rim=pow(1.-abs(V.z),1.65);
 vec3 R=reflect(vec3(0,0,1),V);
 float key=1.-smoothstep(.03,.17,abs(dot(R,normalize(vec3(.42,.89,.17)))-.57));
 float fill=1.-smoothstep(.02,.10,abs(R.x-.32*R.y+.73));
 float shine=clamp(.68*key+.42*fill+.78*rim+.48*pow(l,36.),0.,1.);
 shine*=mix(.22,1.,smoothstep(.035,.28,1.-abs(V.z)));
 float colored=smoothstep(.21,.52,opacity);
 vec3 body=mix(vec3(.30,.48,.57),c, colored);
 lit=mix(body*(.85+.55*l)+.065,vec3(.84,.96,1.),shine);
 alpha=mix(.15,.86,colored)+(1.-mix(.15,.86,colored))*shine;
}
lit=pow(max(lit,vec3(0.)),vec3(.88));
if(isEvo){
 float fres=pow(1.-abs(N.z),2.1);
 vec3 paint=pow(max(tint,vec3(0.)),vec3(.72));
 vec3 reflection=t.rgb*capTint;
 float spec=pow(l,32.)+.38*pow(soft,36.);
 float lum=.66+.49*l+.28*soft;
 float spread=max(tint.r,max(tint.g,tint.b))-min(tint.r,min(tint.g,tint.b));
 if(mode==1||mode>=3)lit=t.rgb*(.88+.18*l+.08*soft);
 else if(mode==2 && opacity>=1. && spread<.065)
  lit=reflection*(.92+.21*l)+paint*.68+.082*soft+.19*spec+.025;
 else if(opacity>.32){
  lit=paint*lum;
  if(mode==2)lit=lit*.83+reflection*(.26+paint*.64);
  lit+=.24*spec+.10*fres;
  if(opacity<1.){
   vec3 R=reflect(vec3(0,0,1),N);
   float strip=1.-smoothstep(.01,.115,abs(dot(R,normalize(vec3(.45,.86,.26)))-.58));
   lit+=vec3(.16,.19,.22)*strip+.13*fres;
   alpha=mix(opacity,1.,fres);
  }
 }else{
  alpha=.18+.54*fres+.14*spec;
  lit=mix(vec3(.38,.55,.64),vec3(.88,.97,1.),min(1.,fres+spec));
 }
 float gray=dot(lit,vec3(.2126,.7152,.0722));
 lit=mix(vec3(gray),lit,1.18);
}
lit*=light;
if(daylight){
 // Preserve midtone contrast under the bright surround and roll off highlights.
 float bounce=max(dot(N,normalize(vec3(-.22,-.82,-.68))),0.);
 vec3 base=max(lit,vec3(0.));
 float peak=max(base.r,max(base.g,base.b));
 float shadow=1.-smoothstep(.08,.62,peak);
 float diffuse=.84+.09*l+.045*soft;
 base*=diffuse+shadow*(.08+.17*bounce);
 base+=vec3(.012+.018*bounce)*shadow;
 vec3 excess=max(base-.72,vec3(0.));
 lit=min(base,vec3(.72))+excess/(1.+3.6*excess);
}
// Clear chip windows must keep the printed emblem visible even at 100%.
if(opacity<1.){
 float target=opacity<=.32?min(.38,alpha+.16):1.;
 alpha=mix(alpha,max(alpha,target),clarity);
}
if(pickCode>0.){frag=vec4(pickCode/255.,0.,0.,1.);return;}
if(finish>0){
 float rim=pow(1.-abs(N.z),3.);
 float diffuse=.55+.41*l+.17*soft;
 float gloss=pow(l,32.)+.45*pow(soft,25.);
 vec3 coat=pigment*diffuse;
 if(finish==1)coat+=.28*gloss+.06*rim;
 if(finish==2){
  vec3 r=reflect(vec3(0.,0.,1.),N);
  float stripe=smoothstep(.54,.96,abs(dot(r,normalize(vec3(.2,.93,.3)))));
  coat=pigment*(.52+.49*l+.52*stripe)+.24*pow(stripe,5.)+.22*rim+.22*gloss;
 }
 if(finish==4)coat+=.34*gloss+.14*rim;
 if(mode==1||mode>=3)coat*=.12+.88*dot(t.rgb,vec3(.3,.59,.11));
 lit=coat*light;
 alpha=opacity*((mode==1||mode>=3)?t.a:1.);
}
// Raised emblems share a mesh with the shell. Limit ink to the badge.
if(printScale>0. && mode==0 && length(surface.xy)<artRadius){
 lit=t.rgb*(.88+.18*l+.08*soft);
 alpha=1.;
}
if(hasArt && artRadius>0. && surface.z>.12){
 vec2 coord=surface.xy/(2.*artRadius)+.5;
 vec4 ink=texture(art,coord);
 if(all(greaterThanEqual(coord,vec2(0.)))&&all(lessThanEqual(coord,vec2(1.))))
  lit=mix(lit,ink.rgb*(.84+.25*l),ink.a);
}
lit=mix(lit,vec3(.62,.88,1.),highlight);
frag=vec4(lit,min(alpha,1.));}
 `
 function device(canvas){
  const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:true})
  if(!gl)throw Error('Enable WebGL 2 to view models.')
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const u={}
  for(const key of 'art hasArt artRadius printScale rot move scale isEvo daylight light clarity mode opacity tint capTint pigment finish pickCode highlight'.split(' '))u[key]=gl.getUniformLocation(program,key)
  gl.uniform1i(u.isEvo,1)
  gl.uniform1i(u.art,1)
  const sheets={}
  let bravePrint=false
  function prepare(value={}){
   bravePrint=value?.brave?.key==='MB_Brave_real_Blue'
   for(const zone of ['chip','blade']){
    const src=value[zone]?.src,old=sheets[zone]
    if(old?.src===src)continue
    if(old?.tex)gl.deleteTexture(old.tex)
    const entry=sheets[zone]={src}
    if(!src)continue
    const img=new Image()
    img.src=src
    entry.ready=img.decode().then(()=>{
     if(sheets[zone]!==entry)return
     entry.tex=gl.createTexture()
     gl.bindTexture(gl.TEXTURE_2D,entry.tex)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
     gl.generateMipmap(gl.TEXTURE_2D)
     if(canvas===model)schedule()
    }).catch(()=>{})
   }
  }
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  // Match inks on the original UV sheet once, before mipmapping, so the
  // outline, lettering and anti-aliased edges stay sharp at every zoom.
  // Club releases share a flat badge, independent of the underlying blade.
  function printSheet(bitmap,{inks,crop,crest},logo){
   const canvas=document.createElement('canvas')
   canvas.width=bitmap.width;canvas.height=bitmap.height
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   if(crest){
    canvas.width=canvas.height=512
    ctx.translate(256,256)
    ctx.fillStyle='#1e1a58';ctx.fillRect(-256,-256,512,512)
    ctx.fillStyle='#17161f';ctx.fillRect(-256,-256,512,65)
    ctx.fillStyle='#a72141';ctx.fillRect(-256,-20,170,275)
    ctx.fillStyle='#38329a';ctx.beginPath();ctx.arc(0,0,201,0,2*Math.PI);ctx.fill()
    ctx.lineWidth=6;ctx.strokeStyle='#f8ece0';ctx.stroke()
    ctx.save()
    for(let i=-18;i<=18;i++){
     ctx.save();ctx.rotate(i*.031)
     ctx.fillStyle='#ffffff';ctx.fillRect(-1.5,-238,3,27);ctx.restore()
    }
    ctx.restore()
    ctx.font='bold 27px Arial';ctx.fillStyle='white';ctx.textAlign='center'
    Array.from('BEYBLADE X').forEach((ch,i)=>{
     ctx.save();ctx.rotate(-1.57-i*.096);ctx.fillText(ch,0,-211);ctx.restore()
    })
    ctx.drawImage(logo,-165,-165,330,330)
    return canvas
   }
   if(crop){
    const [x,y,width]=crop
    ctx.filter='contrast(115%) saturate(108%)'
    ctx.drawImage(bitmap,x-width/2,y-width/2,width,width,0,0,canvas.width,canvas.height)
    return canvas
   }
   ctx.drawImage(bitmap,0,0)
   const frame=ctx.getImageData(0,0,canvas.width,canvas.height),p=frame.data
   const rgb=hex=>hex.match(/../g).map(h=>parseInt(h,16))
   const palette=Object.entries(inks).map(([from,to])=>[...rgb(from),...rgb(to)])
   for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue
    const r=p[i],g=p[i+1],b=p[i+2]
    let best=4900,match
    for(const ink of palette){
     const dist=(r-ink[0])**2+(g-ink[1])**2+(b-ink[2])**2
     if(dist<best){best=dist;match=ink}
    }
    if(!match)continue
    const weight=Math.min(1,(4900-best)/3600)
    for(let c=0;c<3;c++)p[i+c]+=weight*(match[c+3]-match[c])
   }
   ctx.putImageData(frame,0,0)
   return canvas
  }
  // Metallic V on the raised disc of the 25th anniversary Victory Valkyrie.
  function victoryBadge(){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=512
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#27304a';ctx.fillRect(0,0,512,512)
   ctx.strokeStyle='#868ca2';ctx.lineWidth=8;ctx.beginPath()
   ctx.arc(256,256,235,0,2*Math.PI);ctx.stroke()
   const bevel=ctx.createLinearGradient(80,100,340,360)
   for(const [t,c] of [[0,'#dbe2f5'],[.32,'#464f68'],[.56,'#afbbca'],[.8,'#33405c'],[1,'#ccd3df']])bevel.addColorStop(t,c)
   ctx.fillStyle=bevel;ctx.strokeStyle='#b9bed0';ctx.lineWidth=4
   const v=new Path2D('M106 141 L206 200 L256 289 L311 197 L406 141 L256 449 Z')
   ctx.fill(v);ctx.stroke(v)
   ctx.fillStyle='#151f3c';ctx.fill(new Path2D('M170 210 L256 319 L342 210 L256 427 Z'))
   return canvas
  }
  async function asset(file){
   const [name,variant]=file?file.split('#'):[]
   const response=name&&name!=='badge'&&await fetch(name.startsWith('/ui/part-photos/')?name:'/assets/'+name)
   if(response&&!response.ok)throw Error(name)
   if(name?.endsWith('.bin')){
    const buf=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    const count=new DataView(buf).getUint32(0,true)
    const data=new Float32Array(buf,4,count*8),indices=new Uint32Array(buf,4+count*32)
    const vao=gl.createVertexArray(),v=gl.createBuffer(),i=gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    for(let j=0;j<3;j++){
     gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,j*12)
    }
    return {vao,data,count:indices.length,dispose(){gl.deleteVertexArray(vao);gl.deleteBuffer(v);gl.deleteBuffer(i)}}
   }
   const img=response&&await createImageBitmap(await response.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'})
   let logo
   const sheet=variant?.startsWith('finish:')?Object.values(finishProfiles).find(f=>f.source===variant.slice(7)&&f.inks):editionPrints[variant]
   if(sheet?.crest){
    logo=new Image();logo.src='/ui/brands/barcelona.svg';await logo.decode()
   }
   const tex=gl.createTexture()
   gl.bindTexture(gl.TEXTURE_2D,tex)
   if(name==='badge')gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,victoryBadge())
   else if(img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,variant?printSheet(img,sheet,logo):img);img.close()}
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))
   gl.generateMipmap(gl.TEXTURE_2D)
   return {tex,dispose(){gl.deleteTexture(tex)}}
  }
  async function assemble(id){
   const catalog=await manifest,files=new Map(),layers=[],draws=[],mounts={}
   const keys=id.split('~').map(k=>k.slice(2)).sort((a,b)=>order.indexOf(group(a))-order.indexOf(group(b)))
   const dispose=()=>files.forEach(f=>f.then(a=>a.dispose(),()=>{}))
   try{
    for(const key of keys)for(const [m,t] of catalog[key][1])
     for(const name of [m,t])if(!files.has(name))files.set(name,asset(name))
    await Promise.all(files.values())
    let low=Infinity,high=-Infinity,r2=0
    for(const key of keys){
     const [nodes,parts]=catalog[key],g=group(key)
     const offset=keys.length===1||g==='BT'?0:mounts[sockets[g]]??mounts.Ratchet_Null??0
     for(const [name,value] of Object.entries(nodes))mounts[name]=value+offset
     let slot=0;const layer={offset,points:[]};layers.push(layer)
     let seat=-Infinity
     for(const [m,t,tint,mode,opacity,cap,queue] of parts){
      const mesh=await files.get(m),{tex}=await files.get(t)
      const optionalBrave=key==='MB_Brave_real_Blue'&&t==='d4f102718d26ec048738d309.webp'
      draws.push({optionalBrave,key,slot,region:key+":"+slot++,mesh,tex,tint,mode,opacity,cap,queue,layer})
      const p=mesh.data
      layer.points.push(p)
      let radius=0
      for(let i=0;i<p.length;i+=8)radius=Math.max(radius,p[i]**2+p[i+2]**2)
      mesh.radius=Math.sqrt(radius)
      layer.radius=Math.max(layer.radius||0,mesh.radius)
      for(let i=0;i<p.length;i+=8){
       const h=p[i+1]+offset,r=p[i]**2+p[i+2]**2
       low=Math.min(low,h);high=Math.max(high,h);r2=Math.max(r2,r)
       if(g==='BT'&&r>.06**2&&r<.11**2&&h<.17)seat=Math.max(seat,h)
      }
     }
     const error=mounts.Ratchet_Null-seat
     if(error>.005&&error<.025)mounts.Ratchet_Null=seat
    }
    const center=(low+high)/2
    let size2=r2
    for(const {points,offset} of layers)for(const p of points)for(let i=0;i<p.length;i+=8)
     size2=Math.max(size2,p[i]**2+p[i+2]**2+(p[i+1]+offset-center)**2)
    return {layers,draws:draws.sort((a,b)=>a.queue-b.queue),size:Math.sqrt(size2),dispose}
   }catch(e){dispose();throw e}
  }
  function paint({layers,draws,size},x,y,z,day,light,clarity,spread=0,spin=0,colors={},pick=false,focus=null){
   const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y)
   gl.uniformMatrix3fv(u.rot,false,[c,b*d,-a*d,0,a,b,d,-b*c,a*c])
   let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity,previous
   for(const layer of layers){
    let lo=Infinity,hi=-Infinity
    for(const p of layer.points)for(let i=0;i<p.length;i+=8){
     const X=p[i],Y=p[i+1]+layer.offset,Z=p[i+2]
     const h=c*X+d*Z,v=a*Y+b*(d*X-c*Z)
     const r=spin?Math.sqrt(X*X+Z*Z):0
     left=Math.min(left,h*(1-spin)-r*spin);right=Math.max(right,h*(1-spin)+r*spin)
     const level=v*(1-spin)+a*Y*spin,delta=Math.abs(b)*r*spin
     lo=Math.min(lo,level-delta);hi=Math.max(hi,level+delta)
    }
    const shift=previous===undefined?0:previous+size*(layers.length<=3?.23:.17)-lo
    previous=hi+shift;layer.shift=shift*spread
    bottom=Math.min(bottom,lo+layer.shift);top=Math.max(top,hi+layer.shift)
   }
   gl.uniform1f(u.scale,.87*z/Math.max(size,spread?Math.max(right-left,top-bottom)/2:0))
   gl.uniform1i(u.daylight,day);gl.uniform1f(u.light,light);gl.uniform1f(u.clarity,clarity)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   for(const transparent of [false,true])for(const [index,part] of draws.entries()){
    if(part.optionalBrave&&!bravePrint)continue
    const {mesh,tex,tint,mode,cap,layer,region}=part
    const custom=colors[region]
    const opacity=custom?custom.alpha:part.opacity
    gl.uniform1f(u.pickCode,pick?index+1:0)
    gl.uniform1f(u.highlight,focus===region ? .24 : 0)
    gl.uniform1i(u.finish,custom?.finish||0)
    if(custom)gl.uniform3fv(u.pigment,custom.hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255))
    if((opacity<1)!==transparent)continue
    gl.uniform3f(u.move,-(left+right)/2,a*layer.offset+layer.shift-(top+bottom)/2,b*layer.offset)
    gl.uniform3fv(u.tint,tint);gl.uniform3fv(u.capTint,cap);gl.uniform1i(u.mode,mode);gl.uniform1f(u.opacity,opacity)
    const centerSlot=editionPrints[part.key]?.centerSlot
    const chip=centerSlot!=null?part.slot===centerSlot:(mode===1||mode>=3)&&/^(BD|LC)_/.test(part.key)
    // Project the physical print in model space, independent of the camera.
    const diameter=chip&&editionPrints[part.key]?.diameter
    const badgeRadius=editionPrints[part.key]?.radius||mesh.radius
    gl.uniform1f(u.printScale,diameter?diameter/(1024*badgeRadius):0)
    const overlay=chip?sheets.chip:/^(BD|MB|MtB|OB)_/.test(part.key)&&opacity>.32?sheets.blade:null
    gl.uniform1i(u.hasArt,overlay?.tex?1:0)
    gl.uniform1f(u.artRadius,overlay?.tex?(chip?badgeRadius:layer.radius):chip&&centerSlot!=null?badgeRadius:0)
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,overlay?.tex||tex);gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindVertexArray(mesh.vao)
    if(transparent){
     gl.colorMask(false,false,false,false);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0)
     gl.colorMask(true,true,true,true);gl.depthFunc(gl.EQUAL)
    }
    gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0);gl.depthFunc(gl.LESS)
   }
  }
  // Keep an unblended ID map for the current pose. Hover never repaints the visible canvas.
  let hitBuffer,hitPose
  const pixel=new Uint8Array(4)
  function pick(args,event){
   const bounds=canvas.getBoundingClientRect()
   // Map the pointer to the centered object-fit: contain image.
   const scale=Math.min(bounds.width/canvas.width,bounds.height/canvas.height)
   const ix=Math.floor((event.clientX-bounds.left-bounds.width/2)/scale+canvas.width/2)
   const iy=canvas.height-1-Math.floor((event.clientY-bounds.top-bounds.height/2)/scale+canvas.height/2)
   if(ix<0||iy<0||ix>=canvas.width||iy>=canvas.height)return null
   if(!hitBuffer){
    hitBuffer=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,hitBuffer)
    for(const [attachment,format] of [[gl.COLOR_ATTACHMENT0,gl.RGBA8],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT16]]){
     const buffer=gl.createRenderbuffer()
     gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
     gl.renderbufferStorage(gl.RENDERBUFFER,format,canvas.width,canvas.height)
     gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,buffer)
    }
    gl.bindRenderbuffer(gl.RENDERBUFFER,null)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,hitBuffer)
   try{
    if(!hitPose||args.some((value,i)=>value!==hitPose[i])){
     gl.disable(gl.BLEND);gl.disable(gl.DITHER)
     paint(...args,true)
     hitPose=args
    }
    gl.readPixels(ix,iy,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   }finally{gl.enable(gl.BLEND);gl.enable(gl.DITHER);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
   return args[0].draws[pixel[0]-1]
  }
  return {assemble,paint,pick,prepare,ready:()=>Promise.all(Object.values(sheets).map(v=>v.ready))}
 }
 const small=document.createElement('canvas')
 small.width=small.height=152
 let main,preview,scene,requested,frame,timer
 const previews=new Map()
 async function thumbnail(el){
  const url=el.dataset.url,params=new URL(url,location.href).searchParams,key=params.get('id')
  try{
   if(!previews.has(url)){
    preview??=device(small)
    const part=await preview.assemble(key)
    try{
     preview.prepare(JSON.parse(params.get('stickers')||'{}'))
     if(params.has('stickers'))await preview.ready()
     preview.paint(part,key.includes('~')?-.97:-.76,.28,1.06,+params.get('day'),1.15,0,0,0,JSON.parse(params.get("paint")||"{}"))
     previews.set(url,small.toDataURL('image/webp',.92))
     if(previews.size>320)previews.delete(previews.keys().next().value)
    }finally{part.dispose()}
   }
   if(el.dataset.url===url)el.src=previews.get(url)
   else if(!el.hasAttribute('src'))return thumbnail(el)
  }catch(e){console.error(e);el.dispatchEvent(new Event('error'))}
 }
 function view(){
  return [scene,x,y+spinAngle,z,document.documentElement.dataset.theme==='light',brightness.value/100,clarity.value/100,spread*spread*(3-2*spread),Math.min(1,speed*2),window.paintStudio?.colors||{}]
 }
 function schedule(){
  if(frame)return
  frame=requestAnimationFrame(async()=>{
   frame=0
   const key=window.workspace?.preview||id
   try{
    main??=device(model)
    if(requested!==key){
     requested=key
     const next=await main.assemble(key)
     if(key!==(window.workspace?.preview||id)||key!==requested){next.dispose();if(requested===key)requested=null;return}
     scene?.dispose();scene=next;shown=key
     if(!motion.matches&&!window.workspace?.preview){
      model.getAnimations().filter(a=>a.id==='modelEntry').forEach(a=>a.cancel())
      model.animate([{opacity:.85,scale:.992},{opacity:1,scale:1}],{id:'modelEntry',duration:215,easing:'ease-out'})
     }
     note.textContent='Drag to rotate   ·   Scroll to zoom'
    }
    if(!scene||shown!==key)return
    main.prepare(window.stickers?.value)
    main.paint(...view(),false,window.paintStudio?.focus)
    fitDial(model,model.dataset.combo!==key,model.dataset.combo!==key)
    if(model.dataset.combo!==key){
     model.dataset.combo=key
     model.dispatchEvent(new Event('load'))
    }
    clearTimeout(timer)
    if(!touches.size)timer=setTimeout(()=>fitDial(model),100)
   }catch(e){
    if(id!==key)return
    requested=null
    console.error(e);note.textContent=e.message.includes('Enable WebGL')?e.message:'Unable to load model. Please reload.'
    const retry=document.createElement('button')
    retry.textContent='Retry';retry.onclick=()=>{note.textContent='Loading model…';schedule()}
    note.append(' ',retry);model.dispatchEvent(new Event('error'))
   }
  })
 }
 return {device,schedule,thumbnail,manifest,pick:e=>shown===id&&scene?main.pick(view(),e):null,regions:()=>shown===id&&scene?scene.draws.filter(p=>!p.optionalBrave||window.stickers?.value.brave):[]}
})()
