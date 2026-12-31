import json
# (numero de requete dans vbeats, index du resultat) pour chaque temps V, dans l'ordre
PK=[(1,6),(1,0),(2,5),(3,1),(4,2),(5,0),(6,0),(7,5),(8,5),(9,0),(10,3),(11,1),(12,3),(13,0),(34,1),(15,0),(16,1),(17,0),(18,5),(19,6),(5,1),(21,0),(22,3),(23,0),(24,1),(25,4),(26,4),(27,1),(28,3),(29,3),(30,4),(2,6),(34,4),(6,2),(34,0),(35,3),(36,4),(37,1),(38,2),(3,0),(40,0)]
res=json.load(open('pxsearch.json'));vb=json.load(open('vbeats.json'))
assert len(PK)==len(vb),(len(PK),len(vb))
out=[]
for (k,q,l),(n,j) in zip(vb,PK):
  v=res[vb[n][1]][j];out.append([v['id'],v['dur'],v['src'] if 'src' in v else v.get('url')])
  if v['dur']<l+0.5: print('court',k,q,v['dur'],l)
ids=[o[0] for o in out];print('dups',[i for i in ids if ids.count(i)>1])
json.dump(out,open('pexels.json','w'))
print(len(out),out[0])
