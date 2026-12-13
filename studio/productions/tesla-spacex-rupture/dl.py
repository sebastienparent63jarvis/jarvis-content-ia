import json,urllib.parse,subprocess,time,os
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_b.json'))['candidates']
SL={"musk":"b0","musk2":"a563","musk3":"a567","musk4":"a570","musk5":"a858","musk6":"a677","muskgiga":"a597","muskq":"a236","muskdragon":"a367","muskheat":"a365",
"kimbal":"b32","rocketboys":"b30","eberhard":"b2","shotwell":"b3","trump":"b4","denholm":"a0","board":"a18",
"models":"a11","msfirst":"a240","msmfg":"a30","falcon1":"a328","falcon1b":"a13","dragoniss":"a370","dragondock":"a368","f9land":"a440","f9lz":"a442","f9launch":"a310",
"optimus":"a355","optimus2":"a361","starship":"a660","starbase":"a520","gigatexas":"a8","spacexhq":"a2","teslastore":"a25","compaq":"a3","ebay":"a4","sec":"a7","pretoria":"a196","model3launch":"a33","tower":"a647","producta":"b31"}
meta={}
for k,ref in SL.items():
  c=(A if ref[0]=='a' else B)[int(ref[1:])]
  f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c['author'],lic=c['license'],landing=c['landing'],date=c.get('date'),w=c['w'],h=c['h'])
  if os.path.exists(f) and os.path.getsize(f)>3000: continue
  u="https://jarviscontenuia.netlify.app/api/img?u="+urllib.parse.quote(c['url'],safe='')
  for t in range(3):
    code=subprocess.run(['curl','-s','-o',f,'-w','%{http_code}',u],capture_output=True,text=True).stdout
    if code=='200': break
    time.sleep(3)
  meta[k]['code']=code
json.dump(meta,open('cand_meta.json','w'),ensure_ascii=False,indent=0)
print({k:v.get('code') for k,v in meta.items() if v.get('code') not in (None,'200')})
