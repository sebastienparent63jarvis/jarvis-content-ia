import json
r=json.load(open('pxsearch.json'));vb=json.load(open('vbeats.json'))
PK={"quiet snowy street morning":("winter sunrise city",4),"snow falling night city":3,"empty snowy field winter fog":3,"opening door light":2,"man reading newspaper":3,"winter sunrise city":2,"calendar december":3,"fireworks new year":6,"christmas tree lights":6,"clock midnight":1,"military map planning":4,"washington capitol":3,"orthodox church candles":2,"torn calendar page":0,"signing document pen":1,"old books archive":3,"european union flags":1,"russian flag waving":("moscow red square",2),"pages turning calendar":5,"border barbed wire fence":2,"ballot box voting":3,"empty negotiation table":5,"wheat field aerial":6,"ukrainian flag waving":5,"hourglass sand":0,"easter eggs orthodox":5,"typing computer office dark":4,"magnifying glass documents":4,"looking up night sky stars":4,"calm sky clouds":1,"city night windows lights":2,"power lines electricity":3,"snow forest road":2,"military officers meeting":("military map planning",2),"destroyed building":3,"memorial candles":3,"world map screen":0,"documents signature desk":1,"moscow red square":1,"diplomats handshake":6,"clear blue sky birds":3,"writing report notes":0,"night clock tower snow":1,"people talking cafe":5,"smartphone comment typing":4}
out=[]
for k,q,l in vb:
  p=PK[q];v=r[p[0]][p[1]] if isinstance(p,tuple) else r[q][p]
  if v['dur']<l+.5: print('court',q,v['dur'],l)
  u=next((v[x] for x in('url','link','mp4','src','file') if x in v),None)
  out.append([v['id'],v['dur'],u])
assert len({o[0] for o in out})==len(out)
json.dump(out,open('pexels.json','w'));print(len(out),out[0])
