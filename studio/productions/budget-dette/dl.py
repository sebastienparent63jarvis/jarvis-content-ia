import json,urllib.parse,subprocess,time,os
from PIL import Image,ImageDraw
R={'a':json.load(open('imgres.json'))['candidates'],'b':json.load(open('imgres_b.json'))['candidates']}
SL=dict(lecornu='a0',manif26='a16',manif26b='a17',macron='a1',macron25='a31',lagarde='a2',lagarde26='a35',barnier='a3',barnier2='a46',barnier3='a44',chirac='a5',chirac96='a70',snp='a7',snp2='a338',moodys='a8',bdf='a9',lehman='a10',cdc='a11',an='a12',hemi='a264',pbourbon='a268',pbourbon2='a270',elysee='a13',elysee2='a173',bercy='a286',bercy2='a287',bercy3='a289',bercy4='a297',bercy5='a400',bercy6='a401',rafale='a305',rafale2='a309',rafale3='a315',rafale4='a422',matignon='a323',matignon2='a424',matignon3='a425',matignon4='a324',brong='a242',brong2='a342',brong3='a244',cc='a248',cc2='a249',cc3='a375',ecb='a130',ecb2='a126',ecb3='a122',ecbforum='a129',francs='a379',francs2='a381',classe='a428',manifret='a346',manifret2='a343',manifret3='a353',retr10='a426',barre='a4',vgechirac='a84',
senat='b136',senat2='b128',senatp='b15',senatp2='b36',senatp3='b137',senatp4='b1',lescure='b118',lescure2='b265',lescure3='b268',lescure4='b104',bayrou='b157',bayrou2='b153',bayrou3='b154',bayrou4='b156',vge='b209',vge2='b210',vge3='b211',vge4='b213',vge5='b282',lehuk='b214',covid1='b119',covid2='b123',covid3='b125',covid4='b216',covid5='b219',lecgen='b188',fitch='b254',fitch2='b255',fitch3='b283',maas='b233',classe2='b261',gold='b187',bdf2='b167',bdf3='b168',galerie='b164',euro20='b291',euro5='b288',euro10='b163',bourse26='b100')
meta={}
for k,ref in SL.items():
  c=R[ref[0]][int(ref[1:])];f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c['author'],lic=c['license'],landing=c['landing'],date=c.get('date'))
  if not(os.path.exists(f) and os.path.getsize(f)>3000):
    u="https://jarviscontenuia.netlify.app/api/img?u="+urllib.parse.quote(c['url'],safe='')
    for t in range(3):
      code=subprocess.run(['curl','-s','-o',f,'-w','%{http_code}',u],capture_output=True,text=True).stdout
      if code=='200': break
      time.sleep(3)
    if code!='200': print('KO',k,code)
  try:
    im0=Image.open(f);fm=im0.format;im=im0.convert('RGB');meta[k].update(w=im.width,h=im.height)
    if fm!='JPEG': im.save(f,quality=92)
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
