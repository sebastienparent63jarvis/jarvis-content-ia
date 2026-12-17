import json
B=json.load(open('beats.json'));S=json.load(open('subs.json'));P=json.load(open('production.json'));seg={g['id']:g for g in S['segs']}
t=2.0;st={}
for i in S['order']:
  if i in P['chapters']: t+=1.6
  st[i]=t;t+=seg[i]['duration']+.55
v=t-.55;A=[]
for k,b in enumerate(B):
  first=k==0 or B[k-1][0]!=b[0];A.append(0 if k==0 else st[b[0]]-(1.6 if b[0] in P['chapters'] else 0) if first else st[b[0]]+seg[b[0]]['lines'][b[1]]['s'])
d={};ids=[]
for k,b in enumerate(B):
  l=(A[k+1] if k+1<len(A) else v)-A[k];d[b[2]]=d.get(b[2],0)+l
  if l<1.5 or l>6.5: print(b[0],b[1],b[2],round(l,2))
  if b[2]=='P': ids.append(b[3])
assert list(dict.fromkeys(b[0] for b in B))==S['order']
print(len(B),{k:round(100*x/v) for k,x in d.items()},round(v+6,1),'doublons',[i for i in ids if ids.count(i)>1])
for i in P['chapters']: print(i,P['chapters'][i],f"{int((st[i]-1.6)//60):02d}:{int((st[i]-1.6)%60):02d}")
