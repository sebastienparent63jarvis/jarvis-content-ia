import json,urllib.parse,subprocess,time,os
from PIL import Image,ImageDraw
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_p.json'))['candidates'];C=json.load(open('imgres_p2.json'))['candidates']
IA=[2,3,4,6,17,72,148,157,165,190,217,263,264,265,277,281,287,293,295,297,302,303,304,310,313,328,330,334,355,368,369,373,377,379,396,401,402,403,404,405,407,408,416]
SL={f"a{i}":A[i] for i in IA}
SL.update(trump=B[0],nixon=B[1],warsh=B[3],volcker=C[0],volcker2=C[32],gbmush=C[1])
meta={}
for k,c in SL.items():
  f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c.get('author') or '',lic=c.get('license') or '',landing=c.get('landing') or '')
  if not(os.path.exists(f) and os.path.getsize(f)>3000):
    u="https://jarviscontenuia.netlify.app/api/img?u="+urllib.parse.quote(c['url'],safe='')
    for t in range(3):
      code=subprocess.run(['curl','-s','-o',f,'-w','%{http_code}',u],capture_output=True,text=True).stdout
      if code=='200': break
      time.sleep(3)
    if code!='200': print('KO',k,code)
  try:
    im=Image.open(f).convert('RGB');meta[k].update(w=im.width,h=im.height)
    if Image.open(f).format!='JPEG': im.save(f,quality=92)
  except Exception as e: print('bad',k,e); meta.pop(k,None)
json.dump(meta,open('cand_meta.json','w'),ensure_ascii=False,indent=0)
ks=list(meta);N=24
for s in range(0,len(ks),N):
  sh=Image.new('RGB',(6*250,4*215),'white');d=ImageDraw.Draw(sh)
  for n,k in enumerate(ks[s:s+N]):
    im=Image.open(f'imgs/{k}.jpg').convert('RGB');im.thumbnail((244,190))
    x,y=n%6*250,n//6*215;sh.paste(im,(x,y));d.text((x+3,y+194),k,fill='black')
  sh.save(f'imgsheet{s//N}.jpg',quality=80)
print(len(ks))
