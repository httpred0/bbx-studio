from pathlib import Path
import re,json,collections
import os

game_dir = Path(os.environ.get('BBX_GAME_DIR', 'D:/STEAM/STEAM/steamapps/common/BEYBLADE X EVOBATTLE'))
aa = next(game_dir.glob('Rom/*Data/StreamingAssets/aa'), None)
if aa is None or not (aa / 'catalog.bin').is_file():
 raise FileNotFoundError('Set BBX_GAME_DIR to your BEYBLADE X EVOBATTLE installation folder.')
cat=(aa/'catalog.bin').read_bytes()
paths=list(aa.rglob('*.bundle'))
if __name__=='__main__':
 print(len(paths),paths[0],len(cat),paths[0].read_bytes()[:75])
 for t in [b'BD_01_0',b'bd_01_0',b'BladeParamList',b'Bey/B',b'.bundle']:
  i=cat.find(t);print(i,cat[i-50:i+85])
import struct
def u(i):return struct.unpack_from('<I',cat,i)[0]
def string(i):return cat[i:i+u(i-4)].decode()
def deps(i):
 for n in range(1,40):
  j=i-4-4*n
  if u(j-4)==4*n and all(u(h)<len(cat)-20 and u(u(h)+8)==0x4005e2b9 for h in range(j,i-4,4)):
   return [string(u(u(h))) for h in range(j,i-4,4)]
 return []
matches=list(re.finditer(rb'(?<![A-Za-z_])(?:MtB|OB|BD|BT|RA|AB|MB|LC)_[A-Za-z0-9_]+\.prefab',cat))
files={m.group().decode()[:-7]:deps(m.start()-len(m.group())+3) for m in matches}
folder=paths[0].parent


