import json,urllib.parse,subprocess,time,os
from PIL import Image,ImageDraw
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_b.json'))['candidates']
Z=[]
for f in('imgres.json','imgres_b.json'): Z+=json.load(open('../treve-noel-ukraine/'+f))['candidates']
M=json.load(open('../treve-noel-ukraine/cand_meta.json'))
def z(i): return next(c for c in Z if c['landing']==M[i]['landing'])
idx=lambda ref:(A if ref[0]=='a' else B)[int(ref[1:])]
SEL=dict(dan="a0",rutte="a2",rutte2="a39",eurojust="a5",themis="a7",themis2="a117",sulina="a244",sulina0="a252",sulinalh="a253",sulina2="a249",sulinasp="a226",sulina3="a247",plant="a216",plant2="a210",plant3="a211",salis="a11",munich="a369",munich2="a370",munich3="a371",msc="a379",f16="a388",f16b="a394",f16c="a392",navy="a342",navy2="a346",kremlin2="a419",kremlin3="a430",senate="a422",bronze="a471",bronze2="a476",delta="a494",natosum="a486",natosum2="a491",dhl="a411",dhl2="a154",dhl3="a170",constanta="a523",lej="b23",lej2="b0",czernin="b90",czernin2="b71",baric="a212")
SL={k:idx(v) for k,v in SEL.items()}
for k in ['putin','putin3','geras','geras2','macron','kremlin']:
  try: SL[k]=z(k)
  except Exception as e: print('abs',k)
meta={}
for k,c in SL.items():
  f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c['author'],lic=c['license'],landing=c['landing'],date=c.get('date'))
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
  except Exception as e: print('bad',k,e)
json.dump(meta,open('cand_meta.json','w'),ensure_ascii=False,indent=0)
ks=list(SL);N=35
for s in range(0,len(ks),N):
  sh=Image.new('RGB',(7*250,5*215),'white');d=ImageDraw.Draw(sh)
  for n,k in enumerate(ks[s:s+N]):
    try: im=Image.open(f'imgs/{k}.jpg').convert('RGB');im.thumbnail((244,190))
    except Exception: continue
    x,y=n%7*250,n//7*215;sh.paste(im,(x,y));d.text((x+3,y+194),f"{k} | {meta[k]['title'].replace('File:','')[:30].encode('ascii','ignore').decode()}",fill='black')
  sh.save(f'imgsheet{s//N}.jpg',quality=80)
print(len(SL))
