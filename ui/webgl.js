// Optional CoroCoro overlays are separate meshes. Keep the base print underneath.
const bladeOverlays={
 MB_Brave:'d4f102718d26ec048738d309.webp',
 MB_Arc:'3d4e85c5c8e24964128b2ea5.webp',
 MB_Reaper:'3713b4410544202d056458ac.webp'
}
function stripeZone(key){
 // Drake Brave uses its own mold, without the optional layer.
 if(key==='MB_Brave_real_Navy')return null
 const part=key?.split('_real_')[0]
 return Object.hasOwn(bladeOverlays,part)?part.slice(3).toLowerCase():null
}
const webRenderer=(()=>{
 const manifest=fetch('/assets/parts.json').then(r=>r.json()).then(retail.attach)
 const sockets={RA:'Ratchet_Null',BD:'Blead_Null',AB:'Blead_Null',MB:'MainBlade_Null',MtB:'MainBlade_Null',OB:'OverbBlade_Null',LC:'LockChip_Null'}
 const order=['BT','RA','BD','AB','MtB','OB','MB','LC']
 const group=k=>k.split('_')[0]
 const vertex=`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 nor;
 layout(location=2) in vec2 uv;
 uniform mat3 rot;uniform vec3 move;uniform float scale,unit;
 out vec3 n;out vec2 u;out vec3 surface;out vec4 place;
 void main(){vec3 p=rot*pos+move;gl_Position=vec4(-p.x,p.y,p.z*.15,1./scale);n=rot*nor;u=uv;surface=vec3(-pos.x,pos.z,nor.y);place=vec4(p*unit,pos.y);}`
 const fragment=`#version 300 es
 precision highp float;
 precision highp int;
in vec3 surface;uniform sampler2D art;uniform bool hasArt;uniform float artRadius,printScale;in vec3 n; in vec2 u; out vec4 frag; uniform vec3 tint,capTint; uniform bool isEvo,daylight; uniform sampler2D tex; uniform vec3 pigment; uniform int finish; uniform float pickCode,highlight; uniform int mode; uniform float opacity,light,clarity;
// The studio is fixed to the camera, which looks along +z: y is up and +x is the left of the picture.
// place.xyz is where the fragment stands in it (the Bey spans about one unit either way), place.w its height on its own part.
// nook: the level of the part's top, the scale of its recesses, its radius and how much they darken.
// cover: the radius and the underside of the part standing over this one, and how closely it still sits.
in vec4 place;uniform float sweep,paintIn,reach,artIn;uniform int paintWay;uniform bool hadPaint;uniform vec3 pigmentWas;uniform vec4 nook;uniform vec3 cover;uniform float pane;
// The lamps, as a mirror turned to show E would see them; e is how far the surface blurs their edges.
// x: the bank overhead. Its bright half hangs behind the Bey, and its edge is what crosses a flat top turned to the camera.
// y: the key box beside the camera, up and to the left. z: a strip at either side. w: a rim strip behind either shoulder.
vec4 lamps(vec3 E,float e){
 float bank=smoothstep(.28-e,.52+e,E.y)*(.30+.70*smoothstep(.44-e,.50+e,E.z+.35*E.x));
 float z=dot(E,vec3(.300,.550,-.780));
 vec2 q=abs(vec2(dot(E,vec3(-.933,0.,-.359)),dot(E,vec3(-.197,.835,.513))))/max(z,.05);
 vec2 m=1.-smoothstep(vec2(.50,.34)-e,vec2(.50,.34)+e,q);
 float key=z>.05?m.x*m.y:0.;
 float tall=1.-smoothstep(.50-e,.60+e,abs(E.y+.12));
 float side=((1.-smoothstep(.05,.07+2.*e,abs(E.x-.86)))+.6*(1.-smoothstep(.035,.055+2.*e,abs(E.x+.86))))*tall*step(-.25,E.z);
 float rim=((1.-smoothstep(.12,.14+2.*e,abs(E.x-.52)))+(1.-smoothstep(.11,.13+2.*e,abs(E.x+.58))))*tall*smoothstep(.45,.60,E.z);
 return vec4(bank,key,side,rim);
}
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
// gleam: what the surface mirrors. shade: how much light reaches it. The rest is kept for a painted finish.
vec3 gleam=vec3(0.);float shade=1.,seen=0.,graze=0.,glint=0.,wall=0.,turn=0.;
if(isEvo){
 float fres=pow(1.-abs(N.z),2.1);
 vec3 paint=pow(max(tint,vec3(0.)),vec3(.72));
 vec3 reflection=t.rgb*capTint;
 float spec=pow(l,32.)+.38*pow(soft,36.);
 float lum=.66+.49*l+.28*soft;
 float spread=max(tint.r,max(tint.g,tint.b))-min(tint.r,min(tint.g,tint.b));
 // Dark bronze or navy alloys have a small spread but a clear hue.
 float hue=spread/max(max(tint.r,max(tint.g,tint.b)),.001);
 if(mode==1||mode>=3)lit=t.rgb*(.88+.18*l+.08*soft);
 else if(mode==2 && opacity>=1. && spread<.065 && hue<.42)
  lit=reflection*(.88+.19*l)+paint*.68+.092*soft+.15*spec+.034;
 else if(opacity>.32){
  lit=paint*lum;
  if(mode==2)lit=lit*.83+reflection*(.26+paint*.64);
  lit+=.19*spec+(daylight?.085:.12)*fres+.027*soft;
 }
 float gray=dot(lit,vec3(.2126,.7152,.0722));
 lit=mix(vec3(gray),lit,1.18);
 bool ink=mode==1||mode>=3;
 bool alloy=mode==2&&opacity>=1.;
 bool steel=alloy&&spread<.065&&hue<.42;
 bool glossy=mode==2||opacity<1.;
 // Coloured alloys reflect their own colour; only neutral metal reflects white.
 float top=max(paint.r,max(paint.g,paint.b));
 float chroma=top>.001?(top-min(paint.r,min(paint.g,paint.b)))/top:0.;
 vec3 sheen=mix(vec3(1.),paint/max(top,.001),mode==2?.85*smoothstep(.17,.50,chroma):.35*chroma);
 // Studio light, matched to the part photos: keep the shadows, lift the midtones
 // and add broad reflections. Printed ink stays flat.
 if(mode==0||mode==2){
  float facing=.5*l+.5*soft;
  float studio=smoothstep(.30,.80,facing);
  float glow=smoothstep(.68,.90,facing);
  lit*=glossy?mix(.98,1.42,studio):mix(.96,1.02,studio);
  lit+=sheen*((glossy?.25:.15)*glow+(glossy?.015:0.)*studio);
 }
 // ---- Form and depth ----
 // The key comes from the upper left: what is turned to it gains a little, what is turned away falls into shadow.
 vec3 F=N.z>0.?-N:N;
 float face=-F.z;
 float filled=smoothstep(0.,.9,dot(F,normalize(vec3(-.65,.25,-.72))));
 float form=mix((daylight?.72:.69)+.20*filled,1.13,smoothstep(-.1,.95,dot(F,normalize(vec3(.4,.7,-.55)))));
 // Recesses: below the level of the part's own top, and away from its rim, less light gets in.
 float axis=length(surface.xy);
 float pit=smoothstep(0.,1.,(nook.x-place.w)*nook.y)*(1.-smoothstep(.55,1.,axis/max(nook.z,.0001)));
 // The part above stands in the light: darkest right under its edge, clearing further down.
 float below=max(cover.y-place.w,0.),inside=cover.x-axis;
 float lid=inside>0.?mix(1.,below/(below+inside+.0001),cover.z):1.;
 shade=(1.-nook.w*pit)*mix(1.,lid,.55);
 graze=pow(1.-face,5.);
 // The outline turns away from every lamp; on white paper it is what draws the shape.
 float outline=1.-(daylight?.40:.22)*pow(1.-face,4.);
 if(ink)lit*=mix(1.,form*shade,.6);
 else if(opacity>.32)lit*=(steel?.92*mix(1.,form,.55):form)*shade*outline;
 // Roll off by the brightest channel so highlights keep their hue.
 if(mode==0||mode==2){
  float top2=max(lit.r,max(lit.g,lit.b)),over=max(top2-.80,0.);
  if(over>0.)lit*=(.80+over/(1.+3.2*over))/top2;
 }
 // ---- See-through plastic ----
 // Clear plastic shows by its edges: where a wall is seen through its length, or the surface turns away from
 // the camera, less of what lies behind comes through. Its flat faces keep only a faint tint.
 wall=smoothstep(.30,.92,1.-abs(surface.z));
 turn=pow(1.-face,3.);
 if(opacity<1.&&!ink){
  float dense=opacity;
  if(opacity>.32){
   // A light, nearly neutral tint is clear plastic, not coloured: milky, and half of what lies behind shows.
   float clear=(1.-smoothstep(.16,.30,hue))*smoothstep(.30,.42,max(tint.r,max(tint.g,tint.b)));
   lit=lit*1.06+.018;
   lit=mix(lit,min(lit,vec3(.70,.74,.78)),clear);
   dense=mix(opacity,.50,clear);
  }
  if(opacity<=.32){
   dense=opacity*mix(.9,1.15,pane)+.03;
   lit=mix(vec3(.50,.58,.66),vec3(.80,.87,.93),turn)*mix(1.,form,.5)*(1.-.18*wall)*shade;
  }
  dense+=(1.-dense)*.42*wall;
  alpha=dense+(1.-dense)*(opacity<=.32?mix(.60,.88,pane):.88)*turn;
 }
 // ---- What the surface mirrors ----
 // The lamps hang about two and a half Bey-widths away, so what a flat face mirrors slides across it.
 vec3 E=normalize(reflect(vec3(0.,0.,1.),F)+.38*place.xyz);
 vec4 lamp=lamps(E,ink?.10:steel?.07:alloy?.05:glossy?.03:.10);
 // The sheet the Bey stands on and the room around it: white paper sends light back up, a dark room does not.
 float up=smoothstep(-.4,.35,E.y);
 seen=(daylight?mix(.46,.15,up):mix(.015,.07,up))+(3.*lamp.x+(steel?2.2:4.2)*lamp.y)*lid+4.*lamp.z+(daylight?1.2:2.8)*lamp.w;
 // The key itself, where the surface throws it straight at the camera.
 glint=pow(max(dot(F,vec3(.232,.406,-.884)),0.),alloy?45.:90.);
 if(ink)gleam=vec3(min((.02+.98*graze)*seen*.35,.10)+.08*glint)*t.a;
 else if(steel)gleam=mix(max(capTint*.46+.06,vec3(.20)),vec3(1.),graze)*seen*.165+max(capTint*.5+.2,vec3(.34))*.5*glint;
 else if(alloy)gleam=sheen*mix(.42,1.,smoothstep(.06,.40,top))*(min(mix(.30,1.,graze)*seen*.28,.50)+.45*glint);
 else if(opacity>.32)gleam=mix(vec3(1.),sheen,.5)*(min((.045+.5*graze)*seen*(glossy?1.15:.9),glossy?.30:.20)+(glossy?.34:.20)*glint);
 else gleam=vec3(min((mix(.015,.06,pane)+.94*graze)*seen*1.1,mix(.30,.45,pane))+.55*glint);
 // Bright metal already carries its surroundings in its body; where that is near white the lamps add less.
 if(steel)gleam*=1.-.55*smoothstep(.50,.85,max(lit.r,max(lit.g,lit.b)));
 // A studio light passing over the Bey (a save, a new Bey): one soft band crosses the metal from left to right.
 if(sweep<8.&&(steel||alloy)){float band=exp(-pow((-place.x+place.y*.4-sweep)/.24,2.));gleam+=(steel?vec3(1.):mix(vec3(1.),sheen,.6))*band*.46;}
 gleam*=shade;
}
lit*=light;
if(daylight){
 // On white paper light comes back up from the sheet, so what faces it opens up; and a light part must still
 // stand off the paper, so its body rolls off below the sheet's white. Only what it mirrors goes higher.
 float bounce=max(dot(N,normalize(vec3(-.22,-.82,-.68))),0.);
 vec3 base=max(lit,vec3(0.));
 float peak=max(base.r,max(base.g,base.b));
 float shadow=1.-smoothstep(.08,.62,peak);
 float diffuse=.90+.07*l+.035*soft;
 base*=diffuse+shadow*(.08+.17*bounce);
 base+=vec3(.012+.018*bounce)*shadow;
 vec3 excess=max(base-.76,vec3(0.));
 lit=min(base,vec3(.76))+excess/(1.+2.6*excess);
}
// Clear chip windows must keep the printed emblem visible even at 100%.
if(opacity<1.){
 float target=opacity<=.32?min(.38,alpha+.16):1.;
 alpha=mix(alpha,max(alpha,target),clarity);
}
if(pickCode>0.){frag=vec4(pickCode/255.,0.,0.,1.);return;}
if(finish>0){
 // A coat that has just changed comes in over a moment: spreading out from the middle of the part, or as a plain fade.
 vec3 lit0=lit,gleam0=gleam;float alpha0=alpha,shown=1.;
 if(paintIn<1.){float far=clamp(length(surface.xy)/max(reach,.0001),0.,1.);shown=paintWay==1?smoothstep(far-.24,far,paintIn*1.24):paintIn;}
 vec3 pig=hadPaint?mix(pigmentWas,pigment,shown):pigment;
 float rim=pow(1.-abs(N.z),3.);
 float diffuse=.55+.41*l+.17*soft;
 float gloss=pow(l,32.)+.45*pow(soft,25.);
 vec3 coat=pig*diffuse;
 if(finish==1)coat+=.28*gloss+.06*rim;
 if(finish==2){
  vec3 r=reflect(vec3(0.,0.,1.),N);
  float stripe=smoothstep(.54,.96,abs(dot(r,normalize(vec3(.2,.93,.3)))));
  coat=pig*(.52+.49*l+.52*stripe)+.24*pow(stripe,5.)+.22*rim+.22*gloss;
 }
 if(finish==4)coat+=.34*gloss+.14*rim;
 if(mode==1||mode>=3)coat*=.12+.88*dot(t.rgb,vec3(.3,.59,.11));
 lit=coat*light*shade;
 float coatF=.045+.5*graze;
 gleam=shade*(finish==3?vec3(coatF*seen*.25):finish==2?pig*(min(mix(.30,1.,graze)*seen*.28,.50)+.45*glint):vec3(min(coatF*seen*(finish==4?1.15:1.),.30)+.30*glint));
 float inked=(mode==1||mode>=3)?t.a:1.;
 gleam*=inked;
 alpha=opacity*inked;
 if(opacity<1.&&inked>=1.){
  float dense=opacity+(1.-opacity)*.42*wall;
  alpha=dense+(1.-dense)*.88*turn;
 }
 // The studio light that crosses the Bey shows on paint too, by its finish.
 if(sweep<8.){float pass=exp(-pow((-place.x+place.y*.4-sweep)/.24,2.));gleam+=vec3(finish==3?.07:finish==2?.42:.26)*pass*inked;}
 if(shown<1.){
  if(!hadPaint){lit=mix(lit0,lit,shown);gleam=mix(gleam0,gleam,shown);alpha=mix(alpha0,alpha,shown);}
  if(paintWay==1)gleam+=vec3(.2)*4.*shown*(1.-shown);
 }
}
// Dark studio: soft floor bounce on the underside and a cool grazing light.
if(!daylight && mode!=1 && mode<3){
 float peak=max(lit.r,max(lit.g,lit.b));
 float fill=(1.-smoothstep(.12,.65,peak))*(.55+.45*max(-N.y,0.));
 lit*=.94+.29*fill;
 lit+=vec3(.024,.029,.038)*fill*light;
 float edge=pow(1.-abs(N.z),3.)*smoothstep(-.55,.8,N.y);
 gleam=gleam*.76+vec3(.10,.115,.14)*edge*(finish==3?.35:1.);
}
// Raised emblems share a mesh with the shell. Limit ink to the badge.
if(printScale>0. && mode==0 && length(surface.xy)<artRadius){
 lit=t.rgb*(.88+.18*l+.08*soft);
 gleam*=.6;
 alpha=1.;
}
if(hasArt && artRadius>0. && surface.z>.12){
 vec2 coord=surface.xy/(2.*artRadius)+.5;
 vec4 ink=texture(art,coord);
 if(all(greaterThanEqual(coord,vec2(0.)))&&all(lessThanEqual(coord,vec2(1.))))
  {float laid=1.;
   // A sticker just applied is laid down from one edge to the other, a line of light where it meets the part.
   if(artIn<1.){float edge=coord.x*.82+coord.y*.18;laid=smoothstep(edge-.14,edge,artIn*1.14);}
   lit=mix(lit,ink.rgb*(.84+.25*l),ink.a*laid);gleam*=1.-.4*ink.a*laid;
   if(artIn<1.)gleam+=vec3(.3)*ink.a*4.*laid*(1.-laid);}
}
// What a surface mirrors lies over it and over whatever shows through it, so a highlight on clear plastic
// keeps its full strength however little of the plastic itself is seen.
alpha=min(alpha,1.);
vec3 sum=lit*alpha+gleam*light;
float top3=max(sum.r,max(sum.g,sum.b));
if(top3>.86)sum*=(.86+.14*(1.-exp(-(top3-.86)/.14)))/top3;
alpha=max(min(1.,alpha+max(gleam.r,max(gleam.g,gleam.b))*light),max(sum.r,max(sum.g,sum.b)));
lit=sum/max(alpha,.0001);
lit=mix(lit,vec3(.62,.88,1.),highlight);
frag=vec4(lit,alpha);}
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
  for(const key of 'art hasArt artRadius printScale rot move scale unit nook cover pane isEvo daylight light clarity mode opacity tint capTint pigment finish pickCode highlight sweep paintIn reach artIn paintWay hadPaint pigmentWas'.split(' '))u[key]=gl.getUniformLocation(program,key)
  gl.uniform1i(u.isEvo,1)
  gl.uniform1i(u.art,1)
  const sheets={}
  let stripeKeys={}
  function prepare(value={}){
   stripeKeys=value||{}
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
    // Source meshes are left-handed. Convert X on load, or shells and lettering
    // appear mirrored compared with the physical parts.
    for(let j=0;j<data.length;j+=8){data[j]=-data[j];data[j+3]=-data[j+3]}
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
   const sheet=variant?.startsWith('finish:')?finishProfiles[variant.slice(7)]:editionPrints[variant]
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
     let slot=0;const layer={offset,points:[],faces:0,sum:0,squares:0};layers.push(layer)
     let seat=-Infinity
     for(const [m,t,tint,mode,opacity,cap,queue] of parts){
      const mesh=await files.get(m),{tex}=await files.get(t)
      const zone=stripeZone(key)
      const optionalStripe=zone&&t?.split('#')[0]===bladeOverlays[key.split('_real_')[0]]?zone:null
      draws.push({optionalStripe,key,slot,region:key+":"+slot++,mesh,tex,tint,mode,opacity,cap,queue,layer})
      const p=mesh.data
      layer.points.push(p)
      let radius=0
      for(let i=0;i<p.length;i+=8){
       radius=Math.max(radius,p[i]**2+p[i+2]**2)
       // The heights of what faces up tell the level of the part's top from its recesses.
       if(p[i+4]>.7){layer.faces++;layer.sum+=p[i+1];layer.squares+=p[i+1]**2}
      }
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
     // For the light: the level of this part's top, how deep its recesses run, and the underside of its outer half.
     const level=layer.faces?layer.sum/layer.faces:0,rough=layer.faces?Math.sqrt(Math.max(0,layer.squares/layer.faces-level*level)):0
     layer.nook=[level-.6*rough,1/Math.max(1.6*rough,.08*layer.radius),layer.radius,g==='BT'?.12:g==='RA'?.2:.28]
     layer.under=Infinity
     for(const p of layer.points)for(let i=0;i<p.length;i+=8)if(p[i]**2+p[i+2]**2>(.6*layer.radius)**2)layer.under=Math.min(layer.under,p[i+1])
    }
    const center=(low+high)/2
    let size2=r2
    for(const {points,offset} of layers)for(const p of points)for(let i=0;i<p.length;i+=8)
     size2=Math.max(size2,p[i]**2+p[i+2]**2+(p[i+1]+offset-center)**2)
    return {layers,draws:draws.sort((a,b)=>a.queue-b.queue),size:Math.sqrt(size2),dispose}
   }catch(e){dispose();throw e}
  }
  // ---- Paint and stickers that have just changed ----
  // Only the Bey on the stage animates them: thumbnails and deck models always show the finished state.
  const live=canvas.id==='model',coats=new Map(),laying={}
  const still=()=>typeof motion!=='undefined'&&motion.matches
  let again=false
  const more=()=>{if(!again){again=true;requestAnimationFrame(()=>{again=false;schedule()})}}
  const steady={show:null,amount:1,way:0,was:null}
  // A coat of paint is remembered per surface, so a new one can be brought in over the old: spread from the middle of the
  // part when it is applied, faded when it is taken back. A colour being dragged follows the hand at once.
  function coatOf(region,custom){
   if(!live)return {show:custom,amount:1,way:0,was:null}
   const sig=custom?custom.hex+custom.finish+custom.alpha:'',now=performance.now()
   let c=coats.get(region)
   if(!c){if(coats.size>600)coats.clear();c={sig,held:custom,at:0,changed:-1e9};coats.set(region,c)}
   else if(c.sig!==sig){
    const calm=now-c.changed>380&&!c.at
    c.from=c.held;c.sig=sig;c.held=custom;c.changed=now
    c.at=calm&&!still()?now:0
    c.way=custom&&globalThis.paintEase!=='fade'?1:0
   }
   if(c.at){
    const t=(now-c.at)/(c.way?340:260)
    if(t<1){
     more()
     if(!custom)return {show:c.from,amount:(1-t)**3,way:0,was:null}
     return {show:custom,amount:c.way?t*t*(3-2*t):1-(1-t)**3,way:c.way,was:c.from||null}
    }
    c.at=0;c.from=null
   }
   steady.show=custom
   return steady
  }
  // A sticker the user has just applied (stickers.js marks the moment) is laid down once its artwork is ready.
  function layingOf(slot,tex){
   if(!live||!tex)return 1
   const now=performance.now()
   let l=laying[slot]
   if(!l||l.tex!==tex)l=laying[slot]={tex,at:now-(globalThis.stickerLaid??-1e9)<4000&&!still()?now:0}
   if(!l.at)return 1
   const t=(now-l.at)/460
   if(t>=1){l.at=0;return 1}
   more()
   return 1-(1-t)**2
  }
  function paint({layers,draws,size},x,y,z,day,light,clarity,spread=0,spin=0,colors={},pick=false,focus=null,fitMotion=null){
   const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y)
   gl.uniformMatrix3fv(u.rot,false,[c,b*d,-a*d,0,a,b,d,-b*c,a*c])
   let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity,previous,before=0,opened=0,twisting=false
   // Taken apart, the parts leave one after another from the top down, each with a short twist as its latch gives. Put
   // together it is the same in reverse: the lowest seats first, and each turns home as it lands.
   const count=layers.length,stagger=count>2?.42:0
   for(const [index,layer] of layers.entries()){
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
    previous=hi+shift
    const wait=index?stagger*(count-1-index)/(count-2||1):0,t=index?Math.min(1,Math.max(0,(spread-wait)/(1-stagger))):0,gone=t*t*(3-2*t)
    opened+=(shift-before)*gone;before=shift
    layer.shift=opened;layer.open=gone
    layer.twist=gone>0&&gone<.5?.2*Math.sin(Math.PI*gone/.5):0
    if(layer.twist)twisting=true
    bottom=Math.min(bottom,lo+layer.shift);top=Math.max(top,hi+layer.shift)
   }
   const fit=Math.max(size,spread?Math.max(right-left,top-bottom)/2:0)
   gl.uniform1f(u.scale,.87*z/fit);gl.uniform1f(u.unit,1/fit)
   // The widest part above each one shades it, less as the Bey is taken apart.
   for(const [i,layer] of layers.entries()){
    let over
    for(const next of layers.slice(i+1))if(!over||next.radius>over.radius)over=next
    layer.cover=over?[over.radius*.97,over.under+over.offset-layer.offset,Math.max(0,1-(over.shift-layer.shift)/(.3*size))]:[0,0,0]
   }
   gl.uniform1f(u.sweep,globalThis.beySweep??9);gl.uniform1i(u.daylight,day);gl.uniform1f(u.light,light);gl.uniform1f(u.clarity,clarity)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   for(const transparent of [false,true])for(const [index,part] of draws.entries()){
    if(part.optionalStripe&&stripeKeys[part.optionalStripe]?.key!==part.key)continue
    const {mesh,tex,tint,mode,cap,layer,region}=part
    const coat=coatOf(region,colors[region]),custom=coat.show
    const opacity=custom?custom.alpha:part.opacity
    gl.uniform1f(u.paintIn,coat.amount);gl.uniform1i(u.paintWay,coat.way);gl.uniform1f(u.reach,layer.radius||mesh.radius||1)
    gl.uniform1i(u.hadPaint,coat.was?1:0)
    if(coat.was)gl.uniform3fv(u.pigmentWas,coat.was.hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255))
    gl.uniform1f(u.pickCode,pick?index+1:0)
    gl.uniform1f(u.highlight,(focus===region ? .24 : focus===part.key ? .18 : 0)*(window.paintStudio?.glow??1))
    gl.uniform1i(u.finish,custom?.finish||0)
    if(custom)gl.uniform3fv(u.pigment,custom.hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255))
    if((opacity<1)!==transparent)continue
    let offset=layer.offset
    if(fitMotion||twisting){
     const active=fitMotion&&part.key===fitMotion.key
     const angle=y+(active?fitMotion.turn:0)+layer.twist,co=Math.cos(angle),si=Math.sin(angle)
     gl.uniformMatrix3fv(u.rot,false,[co,b*si,-a*si,0,a,b,si,-b*co,a*co])
     if(active)offset+=fitMotion.lift*size
    }
    gl.uniform3f(u.move,-(left+right)/2,a*offset+layer.shift-(top+bottom)/2-(fitMotion?.dip||0)*size,b*offset)
    gl.uniform3fv(u.tint,tint);gl.uniform3fv(u.capTint,cap);gl.uniform1i(u.mode,mode);gl.uniform1f(u.opacity,opacity)
    gl.uniform4fv(u.nook,layer.nook);gl.uniform3fv(u.cover,layer.cover)
    // Clear plastic wider than a chip's window (.153) is a piece of its own: it may show more of itself than a window may.
    gl.uniform1f(u.pane,opacity<=.32&&mesh.radius>.184?1:0)
    const centerSlot=editionPrints[part.key]?.centerSlot
    const chip=centerSlot!=null?part.slot===centerSlot:(mode===1||mode>=3)&&/^(BD|LC)_/.test(part.key)
    // Project the physical print in model space, independent of the camera.
    const diameter=chip&&editionPrints[part.key]?.diameter
    const badgeRadius=editionPrints[part.key]?.radius||mesh.radius
    gl.uniform1f(u.printScale,diameter?diameter/(1024*badgeRadius):0)
    const overlay=chip?sheets.chip:/^(BD|MB|MtB|OB)_/.test(part.key)&&opacity>.32?sheets.blade:null
    gl.uniform1i(u.hasArt,overlay?.tex?1:0)
    gl.uniform1f(u.artIn,layingOf(chip?'chip':'blade',overlay?.tex))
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
 // Only an explicit part choice arms a snap. Thumbnails and hover previews never do.
 let pendingFit
 function fitPart(old,key){
  document.dispatchEvent(new Event('bbx:fit'))
  pendingFit={old,key,deck:!!window.deckView?.active}
  if(motion.matches){window.bbxSound?.('part');document.dispatchEvent(new Event('bbx:seat'));pendingFit=null}
 }
 function takeFit(key,deck){
  if(!pendingFit||pendingFit.deck!==deck)return
  const change=pendingFit
  pendingFit=null
  if(key.split('~').includes('E:'+change.key))return change
 }
 // A part leaves fast; the one that takes its place arrives with weight. From above it falls into place and lands, the
 // whole Bey giving a little under it. A Bit comes up from below still turned a quarter, turns home and locks.
 function travel(change,incoming,paint,valid){
  const kind=group(change.key),dir=['BT','RA','AB'].includes(kind)?-1:1,bit=kind==='BT'
  const length=incoming?(bit?420:300):130,stop=bit?.84:.7
  return new Promise(resolve=>{
   const start=performance.now()
   let locked=false
   function step(now){
    if(!valid())return resolve()
    const t=Math.min(1,Math.max(0,(now-start)/length))
    let gap,turn,dip=0
    if(!incoming){gap=t*t;turn=.28*gap}
    else if(t>=stop){
     const s=(t-stop)/(1-stop),give=Math.sin(Math.PI*s)*(1-.6*s)
     gap=-(bit?.03:.05)*give;turn=0;dip=dir*(bit?.012:.022)*give
    }
    else if(bit){
     const rise=Math.min(1,t/.5),s=Math.min(1,Math.max(0,(t-.4)/(stop-.4))),home=s*s*(3-2*s)
     gap=.88*(1-rise)**2+.12*(1-home);turn=-Math.PI/2*(1-home)
    }
    else{gap=1-(t/stop)**2;turn=-.72*gap}
    if(incoming&&t>=stop&&!locked){locked=true;window.bbxSound?.('part');document.dispatchEvent(new Event('bbx:seat'))}
    paint({key:incoming?change.key:change.old,lift:dir*(incoming?.34:.42)*gap,turn,dip})
    if(t===1)resolve()
    else requestAnimationFrame(step)
   }
   step(start)
  })
 }
 // Tells the page when a part lets go of the stack or seats on it again, so that the sound lands with the movement.
 function latches(scene){
  const open=scene.layers.slice(1).map(layer=>layer.open>0),was=scene.wasOpen
  scene.wasOpen=open
  if(!was)return
  const before=was.filter(Boolean).length,now=open.filter(Boolean).length
  if(now!==before)document.dispatchEvent(new CustomEvent('bbx:latch',{detail:{opening:now>before,first:!before,last:!now}}))
 }
 let main,preview,scene,requested,frame,timer,entering,exiting=false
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
     preview.paint(part,key.includes('~')?-.97:-.76,.28,1.06,+params.get('day'),+params.get('day')?1.03:1.11,0,0,0,JSON.parse(params.get("paint")||"{}"))
     previews.set(url,small.toDataURL('image/webp',.92))
     if(previews.size>320)previews.delete(previews.keys().next().value)
    }finally{part.dispose()}
   }
   if(el.dataset.url===url)el.src=previews.get(url)
   else if(!el.hasAttribute('src'))return thumbnail(el)
  }catch(e){console.error(e);el.dispatchEvent(new Event('error'))}
 }
 function view(){
  return [scene,x,y+spinAngle+viewTurn,z,document.documentElement.dataset.theme==='light',brightness.value/100,clarity.value/100,spread,Math.min(1,speed*2),window.paintStudio?.colors||{}]
 }
 function schedule(){
  if(frame)return
  frame=requestAnimationFrame(async()=>{
   frame=0
   const key=window.workspace?.preview||id
   try{
    main??=device(model)
    // While the Bey on show is leaving it is still drawn, turning, until the next one is ready to take its place.
    if(exiting){if(scene)main.paint(...view(),false,null);return}
    if(requested!==key){
     requested=key
     const change=takeFit(key,false)
     entering=null
     // A whole new Bey (not a part fitted to this one): a look may send the old one off first and bring the new one in.
     // Only a Bey chosen whole, from the Library or the Collection: in the part editor the Bey stays where it is, whatever
     // was changed on it.
     const whole=!(typeof isPart==='function'&&isPart())
     const swap=whole&&!change&&scene&&model.offsetWidth&&!motion.matches&&!window.workspace?.preview&&!window.deckView?.active
     const leaving=swap?window.beyLeave?.():null
     exiting=!!leaving
     let next
     try{next=await main.assemble(key);if(leaving)await leaving}finally{exiting=false}
     const valid=()=>requested===key&&id===key&&!window.deckView?.active
     if(change?.old&&scene&&valid()&&scene.draws.some(p=>p.key===change.old)){
      await travel(change,false,m=>main.paint(...view(),false,null,m),valid)
     }
     if(key!==(window.workspace?.preview||id)||key!==requested){next.dispose();if(requested===key)requested=null;if(leaving)schedule();return}
     scene?.dispose();scene=next;shown=key
     if(change&&valid())entering=change
     if(swap&&window.beyEnter)window.beyEnter()
     else if(!change&&!motion.matches&&!window.workspace?.preview){
      model.getAnimations().filter(a=>a.id==='modelEntry').forEach(a=>a.cancel())
      model.animate([{opacity:.52,scale:.963},{opacity:1,scale:1}],{id:'modelEntry',duration:325,easing:'cubic-bezier(.2,.75,.25,1)'})
     }
     note.textContent='Drag to rotate   ·   Scroll to zoom'
    }
    if(!scene||shown!==key)return
    main.prepare(window.stickers?.value)
    // A hovered variant may already be assembled before pointerup commits it.
    if(!entering&&key===id){
     entering=takeFit(key,false)
     if(entering){
      const change=entering
      entering=null
      const valid=()=>shown===key&&requested===key&&id===key&&!window.deckView?.active
      await travel({...change,old:change.key},false,m=>main.paint(...view(),false,null,{...m,turn:-2.57*m.turn}),valid)
      if(!valid())return
      entering=change
     }
    }
    if(entering){
     const active=entering
     entering=null
     await travel(active,true,m=>main.paint(...view(),false,null,m),()=>scene&&shown===key&&requested===key&&id===key&&!window.deckView?.active)
     if(shown!==key||requested!==key)return
    }
    main.paint(...view(),false,window.paintStudio?.active?paintStudio.focus:window.workspace?.previewPart||model.dataset.hoverPart)
    latches(scene)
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
 return {device,schedule,thumbnail,manifest,fitPart,takeFit,travel,pick:e=>shown===id&&scene?main.pick(view(),e):null,regions:()=>shown===id&&scene?scene.draws.filter(p=>!p.optionalStripe||window.stickers?.value[p.optionalStripe]?.key===p.key):[]}
})()
