import subprocess,glob,os
from PIL import Image,ImageDraw
A=sorted(glob.glob('public/productions/treve-noel-ukraine/v1/anim/*.mp4'));T=os.environ['SP']
for s in range(0,len(A),28):
  sh=Image.new('RGB',(4*480,7*285),'white');d=ImageDraw.Draw(sh)
  for n,f in enumerate(A[s:s+28]):
    o=f'{T}/l.jpg';subprocess.run(['ffmpeg','-y','-loglevel','error','-sseof','-0.25','-i',f,'-frames:v','1',o]);im=Image.open(o).resize((476,268));x,y=n%4*480,n//4*285;sh.paste(im,(x,y));d.text((x,y+270),os.path.basename(f),fill='black')
  sh.save(f'{T}/an{s//28}.jpg',quality=85)
