import json,urllib.parse,subprocess,time,os
from PIL import Image,ImageDraw
res=json.load(open('pxsearch.json'));vb=json.load(open('vbeats.json'))
for k,q,l in vb:
  for j,v in enumerate(res[q][:7]):
    f=f"pxthumbs/{v['id']}.jpg"
    if os.path.exists(f) and os.path.getsize(f)>2000: continue
    u="https://jarviscontenuia.netlify.app/api/img?u="+urllib.parse.quote(v['thumb'],safe='')
    for t in range(4):
      c=subprocess.run(['curl','-s','-o',f,'-w','%{http_code}',u],capture_output=True,text=True).stdout
      if c=='200': break
      time.sleep(5)
    time.sleep(0.8)
# planches de 8 temps
TW,TH=220,124
for s in range(0,len(vb),8):
  part=vb[s:s+8]
  sh=Image.new('RGB',(7*TW+170,len(part)*(TH+16)),'white');d=ImageDraw.Draw(sh)
  for r,(k,q,l) in enumerate(part):
    y=r*(TH+16);d.text((2,y+2),f"#{s+r} k{k}",fill='black');d.text((2,y+18),q[:26],fill='black');d.text((2,y+34),q[26:52],fill='black');d.text((2,y+50),f"len {l}",fill='red')
    for j,v in enumerate(res[q][:7]):
      try: im=Image.open(f"pxthumbs/{v['id']}.jpg").convert('RGB');im.thumbnail((TW-4,TH))
      except Exception: continue
      x=170+j*TW;sh.paste(im,(x,y));d.text((x+2,y+TH+1),f"{j} {v['dur']}s",fill='red' if v['dur']<l+0.5 else 'black')
  sh.save(f"pxsheet{s//8}.jpg",quality=78)
print('ok')
