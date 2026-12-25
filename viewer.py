import sys,evo
sys.path.insert(0,'lib')
import functools,json,io,math,webbrowser,traceback
from http.server import HTTPServer,BaseHTTPRequestHandler
from urllib.parse import urlsplit,parse_qs
from pathlib import Path
import UnityPy,moderngl as gl,numpy as np
from PIL import Image
from UnityPy.helpers.MeshHelper import MeshHandler
ctx=gl.create_standalone_context()
ctx.enable(gl.DEPTH_TEST)
fb=ctx.simple_framebuffer((900,900))
fast_frame=ctx.simple_framebuffer((448,448))
fb.use()
pr=ctx.program(vertex_shader="""#version 330
in vec3 pos,nor; in float layer; uniform float offsets[6]; in vec2 uv; out vec3 n; out vec2 u;
uniform mat3 rot; uniform vec3 center; uniform float scale;
void main(){vec3 p=rot*(pos-center);p.y+=offsets[int(layer)];gl_Position=vec4(-p.x,p.y,p.z*.15,1./scale);n=rot*nor;u=uv;}
""",fragment_shader="""#version 330
in vec3 n; in vec2 u; out vec4 frag; uniform vec3 tint,capTint; uniform bool isEvo,daylight; uniform sampler2D tex; uniform int mode; uniform float opacity,light,clarity;
void main(){vec3 N=normalize(n);vec4 t=texture(tex,mode==2?vec2(-N.x,N.y)*.48+.5:u);
float alpha=opacity*(mode==1?t.a:1.0); if(alpha<=0.)discard;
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
 if(mode==1)lit=t.rgb*(.88+.18*l+.08*soft);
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
if(opacity<1.) alpha=mix(alpha,1.,clarity);
frag=vec4(lit,min(alpha,1.));}
""")
parts=[]
current=None
def load(key):
 global current,center,size,vertices
 for v,t,_ in parts:v.extra.release();v.release();t[0].release()
 parts.clear()
 current=None
 keys=key.split('~')
 if not all(k.startswith('E:') and k[2:] in evo.files for k in keys):raise ValueError(key)
 if len(keys)==1: layout=[(key,0.)]
 elif all(k.startswith('E:') for k in keys):
  by={k[2:].split('_')[0]:k for k in keys}
  if len(by)!=len(keys) or len(keys)>6:raise ValueError(key)
  layout=[(by[g],0.) for g in ('BT','RA','BD','AB','MtB','OB','MB','LC') if g in by]
 else:raise ValueError(key)
 bounds=[]
 mounts={}
 for level,(code,offset) in enumerate(layout):
  assembled=code.startswith('E:') and len(keys)>1
  if assembled:
   group=code[2:].split('_')[0]
   socket={'RA':'Ratchet_Null','BD':'Blead_Null','AB':'Blead_Null','MB':'MainBlade_Null','MtB':'MainBlade_Null','OB':'OverbBlade_Null','LC':'LockChip_Null'}
   if group!='BT':
    attach=socket[group]
    if attach not in mounts and attach=='Blead_Null' and 'RA' not in by:
     attach='Ratchet_Null'
    offset=mounts[attach]
  add_piece(code,offset,level,bounds,mounts if assembled else None)
  if assembled and group=='BT' and 'Ratchet_Null' in mounts:
   # Some colors reuse a taller Bit's socket. Locate the actual shoulder
   # outside the central stem; leave recessed and integrated mounts intact.
   bit=np.vstack(bounds)
   radius=np.hypot(bit[:,0],bit[:,2])
   shoulder=bit[(radius>.060)&(radius<.110)&(bit[:,1]<.17),1]
   if shoulder.size:
    seat=float(shoulder.max())
    error=mounts['Ratchet_Null']-seat
    if .005<error<.025:
     mounts['Ratchet_Null']=seat
 parts.sort(key=lambda part:part[2])
 if not parts:raise ValueError(key)
 vertices=np.vstack(bounds);p=vertices[:,:3];center=(p.max(0)+p.min(0))/2
 size=np.linalg.norm(p-center,axis=1).max()
 current=key
 if key.startswith('E:'):
  import gc
  gc.collect(1)
def add_piece(key,offset,level,bounds,mounts=None):
 if key.startswith('E:'):
  # Unity shaders are replaced by our own GL shader. Avoid loading their binaries per component.
  names=[f for f in evo.files[key[2:]] if f not in {'dc3b33c6db3a60f1cbbf5617c17f3565.bundle','57b0222a813b09f5f665ba29c6edf0b2.bundle'}]
  e=UnityPy.load(*[str(evo.folder/p) for p in names])
  objects=[o for f in next(iter(e.files.values())).files.values() if hasattr(f,'objects') for o in f.objects.values()]
 filters={o.read().m_GameObject.path_id:o.read() for o in objects if o.type.name=='MeshFilter'}
 transforms={o.read().m_GameObject.path_id:o.read() for o in objects if o.type.name=='Transform'}

 turn=None
 if mounts is not None:
  for node in transforms.values():
   name=node.m_GameObject.read().m_Name
   if name.endswith('_Null'):
    mounts[name]=offset+node.m_LocalPosition.y
  angle={'BD_26':-120,'BD_05':-90,'BD_18':-60}.get(key[2:].rsplit('_',2)[0],0)
  if angle:
   a=math.radians(angle)
   turn=np.array([[math.cos(a),0,-math.sin(a)],[0,1,0],[math.sin(a),0,math.cos(a)]])
 for o in objects:
  if o.type.name!='MeshRenderer':continue
  r=o.read(); k=r.m_GameObject.path_id
  h=MeshHandler(filters[k].m_Mesh.read());h.process()
  p=np.array(h.m_Vertices);n=np.array(h.m_Normals)[:,:3]
  tr=transforms[k]
  while tr:
   q=tr.m_LocalRotation;x,y,z,w=q.x,q.y,q.z,q.w
   a=np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
   R=(np.eye(3)+2*w*a+2*a@a).T
   s=tr.m_LocalScale;b=tr.m_LocalPosition
   p=(p*[s.x,s.y,s.z])@R+[b.x,b.y,b.z];n=n@R
   tr=tr.m_Father.read() if tr.m_Father.path_id else None
  if turn is not None:p=p@turn;n=n@turn
  p[:,1]+=offset
  points=np.column_stack((p,np.full(len(p),level))).astype("f")
  bounds.append(points)
  data=np.column_stack((points,n,h.m_UV0 or np.zeros((len(p),2)))).astype('f')
  for j,tri in enumerate(h.get_triangles()):
   if not len(tri):continue
   material=r.m_Materials[j].read()
   m=material.m_SavedProperties
   c=dict(m.m_Colors).get('_BaseColor')
   tint=(c.r,c.g,c.b) if c else (1,1,1)
   opacity=float(c.a) if c else 1.0
   cap=dict(m.m_Colors).get('_MatCapColor')
   capTint=(cap.r,cap.g,cap.b) if cap else (1.,1.,1.)
   if key.startswith('E:') and 'bey_clr' in material.m_Name.lower() and opacity>=1:
    opacity=.82
   img=Image.new('RGBA',(1,1),'white');mode=0
   # Some metal Lock Chips put their decal in the highlight slot.
   for name in ['_BaseMap','_MainTex','_HighColor_Tex','_MatCap_Sampler']:
    a=dict(m.m_TexEnvs).get(name)
    if a and a.m_Texture.path_id:
     source=a.m_Texture.read()
     if name=='_HighColor_Tex' and 'sticker' not in source.m_Name.lower():continue
     img=source.image.convert('RGBA').transpose(Image.Transpose.FLIP_TOP_BOTTOM)
     mode=2 if 'Cap' in name else 1
     break
   tex=ctx.texture(img.size,4,img.tobytes())
   buf=ctx.buffer(data[np.asarray(tri).flatten()].tobytes())
   vao=ctx.simple_vertex_array(pr,buf,'pos','layer','nor','uv')
   vao.extra=buf
   parts.append((vao,(tex,tint,mode,opacity,capTint),material.m_CustomRenderQueue))
def render(key,x,y,z,light=1.,clarity=0.,spread=0.,fast=False,png=False,spin=0.,daylight=False):
 target=fast_frame if fast else fb
 target.use()
 pr['daylight'].value=daylight
 pr['light'].value=light
 pr['clarity'].value=clarity
 if key!=current:load(key)
 a,b=math.cos(x),math.sin(x);c,d=math.cos(y),math.sin(y)
 rotation=np.array([[c,0,d],[b*d,a,-b*c],[-a*d,b,a*c]],dtype='f')
 pr['rot'].write(rotation.T.tobytes())
 # Center the projected silhouette without changing the zoom or depth pivot.
 xy=vertices[:,:3] @ rotation[:2].T
 offsets=np.zeros(6,dtype='f')
 if spin:
  radii=np.hypot(vertices[:,0],vertices[:,2])
  levels=vertices[:,1]*a
  bottom=levels-abs(b)*radii
  top=levels+abs(b)*radii
 if spread:
  # Keep the assembly order. Fit each projected part independently so
  # interlocking stems clear their sockets even at an oblique angle.
  layer=vertices[:,3].astype(np.intp)
  count=int(layer.max())+1
  clearance=size*(.23 if count<=3 else .17)
  previous=None
  for i in range(count):
   mask=layer==i
   if not mask.any():continue
   vertical=xy[mask,1]
   lo,hi=vertical.min(),vertical.max()
   if spin:
    lo=lo*(1-spin)+bottom[mask].min()*spin
    hi=hi*(1-spin)+top[mask].max()*spin
   shift=0 if previous is None else previous+clearance-lo
   previous=hi+shift
   offsets[i]=shift*spread
  displacement=offsets[layer]
  xy[:,1]+=displacement
  if spin:
   bottom+=displacement
   top+=displacement
 pr['offsets'].write(offsets.tobytes())
 lo,hi=xy.min(axis=0),xy.max(axis=0)
 midpoint=(hi+lo)*.5
 extent=float((hi-lo).max())*.5 if spread else 0.
 if spin:
  low,high=bottom.min(),top.max()
  midpoint=midpoint*(1-spin)+np.array([0,(high+low)*.5])*spin
  if spread:extent=extent*(1-spin)+max(radii.max(),(high-low)*.5)*spin
 pivot=center+rotation[:2].T @ (midpoint-rotation[:2] @ center)
 pr['center'].value=tuple(pivot);pr['scale'].value=float(.87*z/max(size,extent))
 target.clear(0,0,0,0)
 def draw(part):
  v,(t,color,mode,opacity,capTint),_=part
  pr['isEvo'].value=key.startswith('E:')
  pr['capTint'].value=capTint
  t.use();pr['tint'].value=color;pr['mode'].value=mode
  pr['opacity'].value=opacity
  v.render()
 ctx.enable(gl.BLEND)
 ctx.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA
 for part in parts:
  if part[1][3]>=1:draw(part)
 # Resolve nearest surface of each clear shell before blending it once.
 for part in parts:
  if part[1][3]>=1:continue
  try:
   ctx.blend_func=gl.ZERO,gl.ONE
   draw(part)
   ctx.depth_func='=='
   ctx.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA
   draw(part)
  finally:
   ctx.depth_func='<'
   ctx.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA
 out=io.BytesIO()
 frame=Image.frombytes('RGBa',target.size,target.read(components=4)).convert('RGBA').transpose(Image.Transpose.FLIP_TOP_BOTTOM)
 if png:frame.save(out,'PNG')
 else:frame.save(out,'WEBP',quality=81 if fast else 92,method=0 if fast else 1)
 return out.getvalue()
@functools.lru_cache(maxsize=480)
def preview(key,daylight=False):
 global current,parts,center,size,vertices
 saved=(current,parts,globals().get('center'),globals().get('size'),globals().get('vertices'))
 current=None
 parts=[]
 try:
  raw=render(key,-.97 if '~' in key else -.76,.28,1.06,1.15,daylight=daylight)
  im=Image.open(io.BytesIO(raw)).resize((152,152),Image.Resampling.LANCZOS)
  out=io.BytesIO()
  im.save(out,'WEBP',quality=90)
  return out.getvalue()
 finally:
  for v,t,_ in parts:v.extra.release();v.release();t[0].release()
  current,parts,center,size,vertices=saved

class Handler(BaseHTTPRequestHandler):
 timeout=1.0
 def log_message(self,*args):pass
 def do_GET(self):
  u=urlsplit(self.path);q=parse_qs(u.query)
  try:
   archived=u.path=='/original' or u.path.startswith('/original/')
   if archived:u=u._replace(path=u.path[len('/original'):] or '/')
   web=Path('dist-original' if archived else 'dist').resolve()
   if archived and not (web/'index.html').is_file():return self.send_error(404)
   home=u.path in ('/','/evo','/index.html')
   if (web/'index.html').is_file() and (home or u.path.startswith(('/ui/','/assets/','/x-tower.png'))):
    import mimetypes
    target=(web/('index.html' if home else u.path[1:])).resolve()
    if not target.is_relative_to(web) or not target.is_file():return self.send_error(404)
    data=target.read_bytes()
    if archived and home:data=data.replace(b'"/ui/',b'"/original/ui/')
    mime=mimetypes.guess_type(target.name)[0] or 'application/octet-stream'
   elif home:data=Path('index.html').read_bytes();mime='text/html; charset=utf-8'
   elif u.path=='/xone':
    self.send_response(302);self.send_header('Location','/');self.end_headers();return
   elif u.path=='/preview':data=preview(q['id'][0],q.get('day')==['1']);mime='image/webp'
   elif u.path=='/ui/studio.css':data=Path('looks/stadium/studio.css').read_bytes();mime='text/css'
   elif u.path in ('/ui/studio.js','/ui/catalog.js','/ui/controls.js'):
    data=Path(u.path[1:]).read_bytes();mime='text/css' if u.path.endswith('css') else 'text/javascript; charset=utf-8'
   elif evo.re.fullmatch(r'/ui/bladers/charaNav[0-9]{2}[BC]?\.png',u.path):
    data=Path(u.path[1:]).read_bytes();mime='image/png'
   elif u.path=='/ids':data=json.dumps(list(evo.files)).encode();mime='application/json'
   elif u.path=='/view':data=render(q['id'][0],*[float(q[i][0]) for i in 'xyz'],float(q.get('light',[1])[0]),float(q.get('clarity',[0])[0]),max(0,min(1,float(q.get('spread',[0])[0]))),'fast' in q,'png' in q,max(0,min(1,float(q.get('spin',[0])[0]))),q.get('day')==['1']);mime='image/png' if 'png' in q else 'image/webp'
   else:return self.send_error(404)
  except Exception:traceback.print_exc();return self.send_error(500)
  self.send_response(200);self.send_header('Content-Type',mime);self.send_header('Cache-Control','private, max-age=86400' if u.path=='/preview' else 'no-store');self.end_headers();self.wfile.write(data)
if __name__=='__main__':
 HTTPServer.allow_reuse_address=False
 try:
  server=HTTPServer(('127.0.0.1',58179),Handler)
 except OSError:
  import urllib.request
  url='http://127.0.0.1:58179'
  with urllib.request.urlopen(url+'/ids',timeout=5) as res:
   if json.load(res)!=list(evo.files):raise RuntimeError('Porta ocupada')
  if '--silent' not in sys.argv:webbrowser.open(url)
  sys.exit()
 url='http://127.0.0.1:'+str(server.server_port)
 print(url,flush=True)
 if '--silent' not in sys.argv:webbrowser.open(url)
 server.serve_forever()








