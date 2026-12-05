# Обложки встроенных сказок: python3 tools/covers.py
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
R=os.path.dirname(os.path.abspath(__file__))+'/..'
F='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; F2='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
B=[('kolobok','Колобок','#e9b949','#7a4b12',[5,13]),('repka','Репка','#9fc27a','#2f4a1d',[12,3]),('kurochka-ryaba','Курочка Ряба','#f1d9a6','#7a4a1d',[31,9]),
   ('teremok','Теремок','#c7a27c','#4a2c16',[5,1]),('zayushkina-izbushka','Заюшкина избушка','#b7d3e8','#1f3b57',[49,4]),('gusi-lebedi','Гуси-лебеди','#cfc4ec','#3a2c6b',[51,26])]
W,H=400,600
for id,t,bg,ink,ills in B:
  im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im)
  for y in range(H):
    k=y/H;c=Image.new('RGB',(1,1),bg).getpixel((0,0));d.line([(0,y),(W,y)],fill=tuple(int(v*(1-.18*k)) for v in c))
  for n,(x,y,s) in zip(ills,[(-20,330,300),(170,-10,260)]):
    il=Image.open(f'{R}/ill/{n}.webp').convert('RGBA');il.thumbnail((s,s));im.paste(il,(x,y),il)
  d=ImageDraw.Draw(im);d.rectangle([14,14,W-15,H-15],outline=ink,width=3);d.rectangle([22,22,W-23,H-23],outline=ink,width=1)
  words=t.split(' ');lines=[t] if len(t)<12 else [' '.join(words[:len(words)//2+len(words)%2]),' '.join(words[len(words)//2+len(words)%2:])] if len(words)>1 else [t]
  sz=58
  while max(ImageDraw.Draw(im).textlength(l,font=ImageFont.truetype(F,sz)) for l in lines)>W-110: sz-=2
  f=ImageFont.truetype(F,sz);y0=210-len(lines)*sz//2
  pan=Image.new('RGBA',(W,H),(0,0,0,0));pd=ImageDraw.Draw(pan);pd.rounded_rectangle([40,y0-24,W-40,y0+len(lines)*(sz+10)+18],radius=18,fill=(255,250,240,210));im.paste(pan,(0,0),pan);d=ImageDraw.Draw(im)
  for i,l in enumerate(lines):
    w=d.textlength(l,font=f);d.text(((W-w)/2,y0+i*(sz+10)),l,font=f,fill=ink)
  f2=ImageFont.truetype(F2,20);s='русская народная сказка';w=d.textlength(s,font=f2);d.text(((W-w)/2,y0+len(lines)*(sz+10)-4),s,font=f2,fill=ink)
  im.resize((200,300),Image.LANCZOS).save(f'{R}/books/{id}.jpg',quality=82)
print('ok')
