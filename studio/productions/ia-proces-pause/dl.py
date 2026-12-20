import json,urllib.parse,subprocess,time,os,sys
A=json.load(open('imgres.json'))['candidates'];B=json.load(open('imgres_b.json'))['candidates']
SL={"amodei":"a0","amodei2":"a21","amodei3":"a30","amodei4":"a22","openaihq":"a1","googleplex":"a2","metahq":"a3","spacexhq":"a4","microsoft":"a5","alibaba":"a6","nasdaq":"a7","providence":"a8",
"flag_ri":"a36","flag_nm":"a37","flag_ky":"a38","flag_nh":"a39","bletchley":"a10","bletchley2":"a210","turing":"a212","capitol":"a11","pmmeets":"a12","pmmeets2":"a14","anthropicoffice":"a41","claude":"a43","chatgpt":"a368","openaiphone":"a105","gpt2":"a116","gptkeys":"a99","gpt4chip":"a123","hfgraph":"a112","googleai":"a89",
"altman":"b0","altman2":"b69","altman3":"b71","altman2009":"b67","musk":"b1","hassabis":"b2","hassabis2":"b37","torrez":"b3","trump":"b4","biden":"b5","newsom":"b6"}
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
