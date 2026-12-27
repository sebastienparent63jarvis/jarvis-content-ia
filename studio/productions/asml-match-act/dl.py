import json,urllib.parse,subprocess,time,os,hashlib
from PIL import Image,ImageDraw
A=json.load(open('imgres.json'))['candidates']
IDX=[1,15,16,17,19,20,21,22,23,24,26,362,371,372,377,381,383,364,41,385,387,389,2,3,113,114,419,4,134,141,5,342,352,213,344,6,269,7,182,8,320,325,340,413,415,416,430,432,18,11,341,355,357,359,361,345,386]
SL={f"a{i}":A[i] for i in IDX}
def wm(n,by,lic):
  n=n.replace(' ','_');h=hashlib.md5(n.encode()).hexdigest();q=urllib.parse.quote(n)
  return dict(url=f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/1280px-{q}",title='File:'+n,author=by,license=lic,landing='https://commons.wikimedia.org/wiki/File:'+q)
SL['trump']=wm('Official Presidential Portrait of President Donald J. Trump (2025) (3x4).jpg','Daniel Torok','Public domain')
SL['capitol']=wm('US Capitol west side.JPG','Architect of the Capitol','Public domain')
SL['uvdl']=wm('Ursula von der Leyen 2024.jpg',"European People's Party",'CC BY 2.0')
SL['berlay']=wm('Berlaymont building 2015.jpg','Andersen Pecorone','CC BY 2.0')
meta={}
for k,c in SL.items():
  f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c['author'],lic=c['license'],landing=c['landing'],desc=(c.get('desc') or '')[:150])
  if not(os.path.exists(f) and os.path.getsize(f)>3000 and open(f,'rb').read(1)!=b'{'):
    u="https://jarviscontenuia.netlify.app/api/img?u="+urllib.parse.quote(c['url'],safe='')
    for t in range(3):
      code=subprocess.run(['curl','-s','-o',f,'-w','%{http_code}',u],capture_output=True,text=True).stdout
      if code=='200': break
      time.sleep(3)
    if code!='200': print('KO',k,code)
  try:
    im=Image.open(f).convert('RGB');meta[k].update(w=im.width,h=im.height)
    if Image.open(f).format!='JPEG': im.save(f,quality=92)
  except Exception as e: print('bad',k,e)
json.dump(meta,open('cand_meta.json','w'),ensure_ascii=False,indent=0)
ks=list(SL);N=24
for s in range(0,len(ks),N):
  sh=Image.new('RGB',(6*250,4*215),'white');d=ImageDraw.Draw(sh)
  for n,k in enumerate(ks[s:s+N]):
    try: im=Image.open(f'imgs/{k}.jpg').convert('RGB');im.thumbnail((244,190))
    except Exception: continue
    x,y=n%6*250,n//6*215;sh.paste(im,(x,y));d.text((x+3,y+194),k,fill='black')
  sh.save(f'imgsheet{s//N}.jpg',quality=80)
print(len(SL))
