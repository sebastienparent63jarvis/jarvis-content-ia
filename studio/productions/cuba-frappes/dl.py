import json,urllib.parse,subprocess,time,os,hashlib
from PIL import Image,ImageDraw
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_p.json'))['candidates']
IA=[0,55,96,101,133,169,170,172,182,206,211,222,224,226,227,228,230,232,237,245,246,247,252,260,293,299,302,324,335,373,413,418,430,432,435,445]
NB={0:'diazcanel',1:'trump',2:'rubio',3:'hegseth',4:'brodriguez',5:'fidel',6:'raul',7:'jfk',8:'obama',9:'chavez',10:'maduro',11:'macron',12:'guterres',13:'schumer',14:'milei',25:'brodriguez2',93:'fidel2'}
SL={f"a{i}":A[i] for i in IA}
for i,k in NB.items(): SL[k]=B[i]
def wm(n,by,lic):
  n=n.replace(' ','_');h=hashlib.md5(n.encode()).hexdigest();q=urllib.parse.quote(n)
  return dict(url=f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/1280px-{q}",title='File:'+n,author=by,license=lic,landing='https://commons.wikimedia.org/wiki/File:'+q)
SL['capitol']=wm('US Capitol west side.JPG','Architect of the Capitol','Public domain')
SL['pentagon']=wm('The Pentagon January 2008.jpg','David B. Gleason','CC BY-SA 2.0')
SL['whitehouse']=wm('White House north and south sides.jpg','Cezary p','CC BY-SA 3.0')
SL['unsc']=wm('UN-Sicherheitsrat - UN Security Council - New York City - 2014 01 06.jpg','Neptuul','CC BY-SA 3.0')
meta={}
for k,c in SL.items():
  f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c.get('author',''),lic=c.get('license',''),landing=c.get('landing',''))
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
  except Exception as e: print('bad',k,e); meta.pop(k,None)
json.dump(meta,open('cand_meta.json','w'),ensure_ascii=False,indent=0)
ks=[k for k in SL if k in meta];N=24
for s in range(0,len(ks),N):
  sh=Image.new('RGB',(6*250,4*215),'white');d=ImageDraw.Draw(sh)
  for n,k in enumerate(ks[s:s+N]):
    im=Image.open(f'imgs/{k}.jpg').convert('RGB');im.thumbnail((244,190))
    x,y=n%6*250,n//6*215;sh.paste(im,(x,y));d.text((x+3,y+194),k,fill='black')
  sh.save(f'imgsheet{s//N}.jpg',quality=80)
print(len(ks))
