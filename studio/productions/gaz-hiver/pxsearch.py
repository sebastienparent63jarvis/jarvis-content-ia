import json,urllib.parse,subprocess,time,os
B=json.load(open('beats.json'));S=json.load(open('subs.json'));P=json.load(open('production.json'))
seg={g['id']:g for g in S['segs']};PRE,GAP,HOLD=2.0,0.55,1.6
t=PRE;st={}
for i in S['order']:
  if i in P['chapters']: t+=HOLD
  st[i]=t;t+=seg[i]['duration']+GAP
vend=t-GAP;ws=lambda i: st[i]-(HOLD if i in P['chapters'] else 0)
A=[]
for k,b in enumerate(B):
  first=k==0 or B[k-1][0]!=b[0]
  A.append(0 if k==0 else ws(b[0]) if first else st[b[0]]+seg[b[0]]['lines'][b[1]]['s'])
L=[(A[k+1] if k+1<len(A) else vend)-A[k] for k in range(len(A))]
res=json.load(open('pxsearch.json')) if os.path.exists('pxsearch.json') else {}
vb=[(k,b,L[k]) for k,b in enumerate(B) if b[2]=='V']
for n,(k,b,l) in enumerate(vb):
  q=b[3]
  if q in res: continue
  u="https://jarviscontenuia.netlify.app/api/stock-search?q="+urllib.parse.quote(q)+"&orientation=landscape&n=7"
  r=json.loads(subprocess.run(['curl','-s',u],capture_output=True,text=True).stdout)
  res[q]=r['videos'];time.sleep(0.5)
json.dump(res,open('pxsearch.json','w'))
json.dump([[k,b[3],round(l,2)] for k,b,l in vb],open('vbeats.json','w'))
print(len(vb),'temps V')
