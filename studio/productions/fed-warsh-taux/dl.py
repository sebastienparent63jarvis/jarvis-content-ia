import json,urllib.parse,subprocess,time,os
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_b.json'))['candidates']
SL={"warsh":"b118","warsh2":"b116","warsh3":"b103","warsh4":"b104","warsh5":"b105","warsh6":"b114","warsh7":"b100",
"trump":"b0","powell":"b1","powell2":"b137","powell3":"b133","nixon":"b2","nixon2":"b177","nixon3":"b179","nixon4":"a461",
"burns":"b3","burns2":"b152","volcker":"b140","volcker2":"b146","volcker3":"b142","carter":"b5","carter2":"b162","carter3":"b165",
"bessent":"b196","bessent2":"b204","pezeshkian":"b7","pezeshkian2":"b213","lagarde":"b8","lagarde2":"b240","lagarde3":"b234","wilson":"b9",
"eccles":"a5","fed2":"a61","fedeagle":"a90","eccles3":"a91","fedflag":"a447","fedboard":"a81","fedjpg":"b223",
"ecb":"a2","eurotower":"a7","ecbsky":"a442","capitol":"a8","gasline":"b349","gasline2":"b346","petroministers":"b247",
"carfree73":"b252","gasstation":"b264","hormuz":"a313","hormuz2":"a314","hormuz3":"a321","tehran":"a10","tehranflag":"a11",
"euros":"a400","truth":"a425","opec":"a4","dollar5":"a386","fedseal":"a413"}
meta={}
for k,ref in SL.items():
  c=(A if ref[0]=='a' else B)[int(ref[1:])]
  f=f"imgs/{k}.jpg";meta[k]=dict(title=c['title'],by=c['author'],lic=c['license'],landing=c['landing'],date=c['date'],w=c['w'],h=c['h'])
  if os.path.exists(f) and os.path.getsize(f)>3000: continue
  u="https://jarviscontenuia.netlify.app/api/img?u="+urllib.parse.quote(c['url'],safe='')
  for t in range(3):
    code=subprocess.run(['curl','-s','-o',f,'-w','%{http_code}',u],capture_output=True,text=True).stdout
    if code=='200': break
    time.sleep(3)
  meta[k]['code']=code
json.dump(meta,open('cand_meta.json','w'),ensure_ascii=False,indent=0)
print({k:v.get('code') for k,v in meta.items() if v.get('code')!='200'})
