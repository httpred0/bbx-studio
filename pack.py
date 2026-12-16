"""Pack the installed EvoBattle catalog for the static WebGL viewer."""
import sys, json, hashlib, gzip, io, gc
from pathlib import Path
import viewer as v
import numpy as np
from PIL import Image

root=Path('assets')
root.mkdir(exist_ok=True)
manifest={}
def put(raw,ext):
 name=hashlib.sha256(raw).hexdigest()[:24]+ext
 path=root/name
 if not path.exists():path.write_bytes(raw)
 return name

def extract(k):
 bounds=[]; mounts={}
 v.add_piece('E:'+k,0,0,bounds,mounts)
 draws=[]
 for vao,(texture,tint,mode,opacity,cap),order in v.parts:
  data=np.frombuffer(vao.extra.read(),dtype='<f4').reshape(-1,9)
  data=np.ascontiguousarray(data[:,[0,1,2,4,5,6,7,8]])
  unique,indices=np.unique(data.view('V32').ravel(),return_inverse=True)
  raw=len(unique).to_bytes(4,'little')+unique.tobytes()+indices.astype('<u4').tobytes()
  mesh=put(gzip.compress(raw,compresslevel=4,mtime=0),'.bin')
  tex=None
  if mode:
   img=Image.frombytes('RGBA',texture.size,texture.read())
   out=io.BytesIO()
   img.save(out,'WEBP',quality=96,method=2)
   tex=put(out.getvalue(),'.webp')
  draws.append([mesh,tex,tint,mode,opacity,cap,order])
 return [mounts,draws]

if __name__=='__main__':
 for i,k in enumerate(sorted(v.evo.files)):
  try:manifest[k]=extract(k)
  finally:
   for vao,t,_ in v.parts:
    vao.extra.release();vao.release();t[0].release()
   v.parts.clear()
  if i%50==0:
   print(i,k,len(list(root.iterdir())),flush=True)
   gc.collect()
 (root/'parts.json').write_text(json.dumps(manifest,separators=(',',':')))
 print('Done',len(manifest))
