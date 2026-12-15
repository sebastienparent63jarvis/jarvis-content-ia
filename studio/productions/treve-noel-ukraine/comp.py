import json,os
from PIL import Image,ImageDraw
R='public/';E=json.load(open(R+'productions/treve-noel-ukraine/edit.json'));T=E['timeline']['tracks']
cl=[c for t in T for c in t['clips']]
vis=[c for c in cl if '/plates/' in c['asset'].get('src','')]
W,H=384,216;sh=Image.new('RGB',(5*W,8*H));
for n,c in enumerate(vis[:40]):
  t=c['start']+1.0;im=Image.open(R+c['asset']['src']).convert('RGBA')
  for tr in reversed(T):
    for o in tr['clips']:
      s=o['asset'].get('src','')
      if o['start']<=t<o['start']+o['length'] and o['asset']['type']=='image' and '/plates/' not in s and 'matte' not in s: im.alpha_composite(Image.open(R+s).convert('RGBA'))
  sh.paste(im.convert('RGB').resize((W,H)),(n%5*W,n//5*H))
sh.save(os.environ['SP']+'/comp.jpg',quality=85)
