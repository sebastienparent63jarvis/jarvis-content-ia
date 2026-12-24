import json,urllib.parse,subprocess,time,os,hashlib
from PIL import Image,ImageDraw
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_b.json'))['candidates']
idx=lambda r:(A if r[0]=='a' else B)[int(r[1:])]
SEL=dict(shell="a2",repsol="a3",gazprom="a1",engie="a108",rlaffan="a346",rlaffan2="a408",rlaffan3="a7",urengoy="a347",berlay="a355",berlay2="a364",berlay3="a357",storage="a58",gazvienna="a90",nsstart="a406",nspipe="a423",nsmed="a422",margerie="a398",yamal="a154",lngt="a321",lngt2="a325",lngt3="a330",gulfe="a343",arkat="a345",stena="a397",arcticp="a399",gaselys="a401",pipe="a43",pipes2="a410",novatek="a134",ufa="a65",uvdl="a0",dkterm="b13",dkres="b0",dkship="b5",montoir="b27",montoir2="b28",sabetta="b29",nsleak="b1",meter="b30",meter2="b43",radiator="b65")
SL={k:idx(v) for k,v in SEL.items()}
def wm(n,by,lic):
  n=n.replace(' ','_');h=hashlib.md5(n.encode()).hexdigest();q=urllib.parse.quote(n)
  return dict(url=f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/1280px-{q}",title='File:'+n,author=by,license=lic,landing='https://commons.wikimedia.org/wiki/File:'+q)
SL['reagan']=wm('Official Portrait of President Reagan 1981.jpg','Michael Evans (White House)','Public domain')
SL['brandt']=wm('Bundesarchiv B 145 Bild-F057884-0009, Willy Brandt.jpg','Engelbert Reineke / Bundesarchiv','CC BY-SA 3.0 de')
SL['trump']=wm('Official Presidential Portrait of President Donald J. Trump (2025) (3x4).jpg','Daniel Torok','Public domain')
meta={}
for k,c in SL.items():
  f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c['author'],lic=c['license'],landing=c['landing'])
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
