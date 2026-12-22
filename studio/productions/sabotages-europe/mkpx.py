import json
r=json.load(open('pxsearch.json'));vb=json.load(open('vbeats.json'))
PK={"smoke rising factory":4,"cargo ship at sea":3,"firefighters industrial fire":3,"calendar pages turning":4,"old ammunition shells":0,"night fire glow sky":2,"rescue workers rubble":1,"firefighters extinguishing fire":1,"confidential documents folder":0,"ammunition factory production":6,"newspaper printing press":3,"belgrade city":1,"european union flags":6,"drone flying sky":1,"ship fire smoke sea":0,"rescue boat sea":0,"old film projector":0,"soviet flag":2,"nato flag":0,"reading magazine article":0,"fog border fence":0,"explosion fire smoke":1,"london westminster":3,"parcels conveyor belt":0,"nato flags row":5,"warehouse fire night":1,"data analysis screen charts":5,"tv news studio":1,"military base fence":3,"military drone flying":3,"trucks convoy highway":2,"investigator documents desk":2,"fog over city":1,"european commission building":0,"oil tanker at sea":5,"soldiers patrol snow forest":3,"smartphone typing comment":4,"hacker computer screen":5,"magnifying glass documents":2}
out=[]
for k,q,l in vb:
  v=r[q][PK[q]]
  if v['dur']<l+.5: print('court',q,v['dur'],l)
  u=next((v[x] for x in('url','link','mp4','src','file') if x in v),None)
  out.append([v['id'],v['dur'],u])
ids=[o[0] for o in out];print('dups',[i for i in ids if ids.count(i)>1])
json.dump(out,open('pexels.json','w'));print(len(out),out[0])
