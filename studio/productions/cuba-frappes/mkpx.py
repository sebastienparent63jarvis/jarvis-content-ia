import json
PK=[1,0,1,1,0,1,1,3,3,0,1,0,2,0,3,2,0,0,1,3,0,1,2,0,2,1,4,5,2,6,0,2,1,1,0,4,0,3,1,3,3]
res=json.load(open('pxsearch.json'));vb=json.load(open('vbeats.json'))
assert len(PK)==len(vb)
out=[]
for (k,q,l),j in zip(vb,PK):
  v=res[q][j];out.append([v['id'],v['dur'],v['src'] if 'src' in v else v.get('url')])
  if v['dur']<l+0.5: print('court',k,q,v['dur'],l)
ids=[o[0] for o in out];print('dups',[i for i in ids if ids.count(i)>1])
json.dump(out,open('pexels.json','w'))
print(len(out),out[0])
