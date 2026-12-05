# Обложки встроенной классики: python3 tools/covers_classic.py /tmp/cls/manifest.json
# Строит books/<id>.jpg и печатает строки для RD_LIB.
import json, sys, os, hashlib
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
F = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; F2 = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
PAL = [('#1f3b57', '#e8c77a'), ('#5a1f2b', '#e9cf8e'), ('#24452f', '#e3cf95'), ('#3a2c6b', '#e6d29a'),
       ('#6b3a1f', '#f0d9a0'), ('#2c4a4f', '#e8d4a2'), ('#4a2c16', '#e9c98a'), ('#1d2f4a', '#d9c3f0')]
KIDS = [('#f1d9a6', '#7a4a1d'), ('#b7d3e8', '#1f3b57'), ('#cfe3b5', '#2f4a1d'), ('#f3c6b8', '#6b2a1f'), ('#d9cdf1', '#3a2c6b'), ('#f6e3a1', '#6b4a12')]
ILLS = [1, 3, 4, 5, 9, 12, 13, 26, 31, 49, 51]
W, H = 400, 600
def wrap(d, t, f, maxw):
    out, cur = [], ''
    for w in t.split():
        x = (cur + ' ' + w).strip()
        if d.textlength(x, font=f) <= maxw or not cur: cur = x
        else: out.append(cur); cur = w
    out.append(cur); return out
def cover(id, title, author, kids):
    h = int(hashlib.md5(id.encode()).hexdigest(), 16)
    bg, ink = (KIDS if kids else PAL)[h % len(KIDS if kids else PAL)]
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    c = im.getpixel((0, 0))
    for y in range(H):
        k = y / H; d.line([(0, y), (W, y)], fill=tuple(int(v * (1 - .2 * k)) for v in c))
    n = ILLS[h // 7 % len(ILLS)]
    il = Image.open(f'{R}/ill/{n}.webp').convert('RGBA'); il.thumbnail((230, 230))
    if not kids:
        a = il.split()[3].point(lambda v: v * .35); il.putalpha(a)
    im.paste(il, ((W - il.width) // 2, H - il.height - 40), il)
    d = ImageDraw.Draw(im)
    d.rectangle([14, 14, W - 15, H - 15], outline=ink, width=3); d.rectangle([22, 22, W - 23, H - 23], outline=ink, width=1)
    fa = ImageFont.truetype(F2, 24); aw = d.textlength(author, font=fa)
    if aw > W - 80: fa = ImageFont.truetype(F2, 20); aw = d.textlength(author, font=fa)
    d.text(((W - aw) / 2, 62), author, font=fa, fill=ink)
    d.line([(W / 2 - 40, 104), (W / 2 + 40, 104)], fill=ink, width=2)
    sz = 50
    while True:
        f = ImageFont.truetype(F, sz); L = wrap(d, title, f, W - 90)
        if (len(L) <= 3 and max(d.textlength(l, font=f) for l in L) <= W - 90) or sz < 26: break
        sz -= 2
    y = 140
    for l in L:
        w = d.textlength(l, font=f); d.text(((W - w) / 2, y), l, font=f, fill=ink); y += sz + 10
    im.resize((200, 300), Image.LANCZOS).save(f'{R}/books/{id}.jpg', quality=84)
m = json.load(open(sys.argv[1], encoding='utf-8'))
for x in m:
    id = x['file'][:-5]
    if not os.path.exists(f'{R}/books/{id}.txt'): continue
    cover(id, x['title'], x['author'], x['kids'])
    a = x['author'] + (', пер. ' + x['translator'] if x['translator'] else '')
    g = 'kids' if x['kids'] else ('world' if x['translator'] else 'ru')
    print(' ' + json.dumps({'id': id, 't': x['title'], 'a': a, 'g': g}, ensure_ascii=False).replace('"id"', 'id').replace('"t"', 't').replace('"a"', 'a').replace('"g"', 'g') + ',')
