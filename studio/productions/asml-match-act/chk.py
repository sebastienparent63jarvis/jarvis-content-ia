import json,collections
B=json.load(open('beats.json'));S=json.load(open('subs.json'))
ch={'03','07','11','17','21'}
seg={g['id']:g for g in S['segs']};PRE,GAP,HOLD=2.0,0.55,1.6
t=PRE;st={}
for i in S['order']:
  if i in ch: t+=HOLD
  st[i]=t;t+=seg[i]['duration']+GAP
vend=t-GAP;ws=lambda i: st[i]-(HOLD if i in ch else 0)
for k,b in enumerate(B):
  if (k==0 or B[k-1][0]!=b[0]) and b[1]!=0: print('FIRST not 0',b[0],b[1])
A=[0 if k==0 else ws(b[0]) if B[k-1][0]!=b[0] else st[b[0]]+seg[b[0]]['lines'][b[1]]['s'] for k,b in enumerate(B)]
L=[(A[k+1] if k+1<len(A) else vend)-A[k] for k in range(len(A))]
d=collections.Counter()
for k,b in enumerate(B):
  d[b[2]]+=L[k]
  if L[k]<1.5 or L[k]>8: print('LEN',k,b[0],b[1],b[2],round(L[k],2))
tot=sum(d.values());print(len(B),{k:round(100*v/tot) for k,v in d.items()},round(vend,1))
for k in range(2,len(B)):
  if B[k][2]==B[k-1][2]==B[k-2][2]: print('3x',k,B[k][0],B[k][1],B[k][2])
for k,b in enumerate(B):
  if L[k]>5.3: print('long',k,b[0],b[1],b[2],round(L[k],1),str(b[3])[:40])
