import json,urllib.parse,subprocess,time,os
from PIL import Image,ImageDraw
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_b.json'))['candidates']
Z=[]
for f in('imgres.json','imgres_b.json'): Z+=json.load(open('../shenzhen-yalta/'+f))['candidates']
M={m['id']:m for m in json.load(open('../shenzhen-yalta/cand_meta.json'))}
def z(i): return next(c for c in Z if c['landing']==M[i]['landing'])
idx=lambda ref:(A if ref[0]=='a' else B)[int(ref[1:])]
SL={k:idx(v) for k,v in dict(putin="a0",putin2="b186",putin3="b188",putinv="b159",putinv2="b164",zel="a1",zel2="b180",zel3="b178",zelbud="a17",yanuk="a2",yanuk2="a31",porosh="a3",geras="a4",geras2="a72",unog="b174",unog2="b175",cia="a7",kremlin="a8",debstation="a9",doral="a11",doral2="a272",debcity="a368",deb372="a372",deb373="a373",deb374="a374",shell="a382",osce="a383",pow1="a408",pow2="a431",pow3="a478",pow4="a482",trench="a435",trench2="a437",trench3="a438",donairport="a465",donairport2="a467",donairport3="a200",maidan="a333",maidan2="a357",maidan3="a338",normandy="a358",normandy2="a359",normandy3="a365",mod="a501",mod2="a507",sophia="a517",merkel="b0",merkel2="b35",hollande="b1",ratcliffe="b2",merz="b3",macron="b4",trump="b5",crimea="b78",alaska="b96",alaska2="b99",alaska3="b79",oval="b102",oval2="b104",euwh="b105",blackout="b138",blackout2="b137",xmaskyiv="b141",xmaskyiv2="b145",xmaskyiv3="b150",kharkiv="b198",kharkiv2="b200",kharkiv3="b204",bakhmut="a504",unhchr="a5").items()}
for k,i in dict(kushner='c1202',zel4='c1134',zel5='c1388',peskov='c863',lavrov='c1180',merz2='c765',trump2='c762',putin4='c1091',c1212='c1212').items():
  try: SL[k]=z(i)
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
