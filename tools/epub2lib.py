#!/usr/bin/env python3
import warnings
from bs4 import XMLParsedAsHTMLWarning
warnings.filterwarnings("ignore", category=XMLParsedAsHTMLWarning)
"""EPUB (экспорт Викитеки) -> компактный текст для встроенной библиотеки Shelfie (books/<id>.txt).

Формат: «# заголовок», пустая строка между абзацами, «---» — новая страница, строки стихов через перевод строки.
Запуск: python3 tools/epub2lib.py <file.epub> <out.txt> [--old]   (--old: перевод дореформенной орфографии в современную)
"""
import sys, re, zipfile, posixpath
from bs4 import BeautifulSoup, NavigableString, Tag

BLOCK = {'p','div','section','article','blockquote','li','ul','ol','dl','dd','dt','table','tbody','thead','tr','td','th',
         'body','main','aside','header','footer','figure','figcaption','pre','center','hr','h1','h2','h3','h4','h5','h6','nav','poem'}
JUNK = re.compile(r'(Викитек|Wikisource|Creative Commons|CC BY|GFDL|общественн\w+ достояни|Public domain|'
                  r'Эта книга была создана|This book was created|экспортирован|ws-export|Источник:|Примечания редакции|Внимание! Источник текста|^Книга:|^Издательство|^Серия:|^Год издания|^Автограф$|^титульная страница)', re.I)

def text_of(el):
    out = []
    def w(n):
        for c in n.children:
            if isinstance(c, NavigableString):
                if c.__class__.__name__ in ('Comment',):
                    continue
                out.append(re.sub(r'\s+', ' ', str(c)))
            elif isinstance(c, Tag):
                n2 = c.name.lower()
                if n2 == 'br':
                    out.append('\n')
                elif n2 in ('script', 'style'):
                    continue
                elif n2 == 'sup' and (c.find('a') or (c.get('class') and 'reference' in ' '.join(c.get('class')))):
                    continue  # сноски-цифры
                elif 'ws-noexport' in ' '.join(c.get('class') or []) or 'noprint' in ' '.join(c.get('class') or []):
                    continue
                else:
                    w(c)
    w(el)
    s = ''.join(out)
    s = re.sub(r'[ \t ]+', ' ', s)
    s = re.sub(r' *\n *', '\n', s)
    s = re.sub(r'\n{2,}', '\n', s)
    return s.strip()

def blocks(body):
    B = []
    pend = []
    def flush():
        t = re.sub(r'\s+', ' ', ''.join(pend)).strip()
        if t:
            B.append(('p', t))
        pend.clear()
    def walk(node):
        for c in node.children:
            if isinstance(c, NavigableString):
                pend.append(str(c))
                continue
            if not isinstance(c, Tag):
                continue
            n = c.name.lower()
            cls = ' '.join(c.get('class') or [])
            if n in ('script', 'style', 'head') or 'ws-noexport' in cls or 'noprint' in cls or 'mw-references' in cls or 'references' == cls:
                continue
            if n in ('img', 'svg', 'image'):
                continue
            if re.fullmatch(r'h[1-6]', n):
                flush()
                t = text_of(c)
                if t:
                    B.append(('h', re.sub(r'\s+', ' ', t)))
                continue
            if n in BLOCK:
                flush()
                if any(d.name and d.name.lower() in BLOCK for d in c.find_all(True)):
                    walk(c)
                else:
                    t = text_of(c)
                    if t:
                        B.append(('p', t))
                flush()
                continue
            pend.append(text_of(c) if n != 'br' else '\n')
    walk(body)
    flush()
    return B

OLD = [(r'ѣ', 'е'), (r'Ѣ', 'Е'), (r'і', 'и'), (r'І', 'И'), (r'ѳ', 'ф'), (r'Ѳ', 'Ф'), (r'ѵ', 'и'), (r'Ѵ', 'И'),
       (r'ъ\b', ''), (r'Ъ\b', ''),
       (r'\b(\w+)аго\b', r'\1ого'), (r'\b(\w+)яго\b', r'\1его'),
       (r'\b(\w+)ыя\b', r'\1ые'), (r'\b(\w+)ія\b', r'\1ие'),
       (r'\bея\b', 'её'), (r'\bЕя\b', 'Её'), (r'\bоне\b', 'они'), (r'\bОне\b', 'Они'),
       (r'\bраз(?=[кпстфхцчшщ])', 'рас'), (r'\bиз(?=[кпстфхцчшщ])', 'ис'), (r'\bвоз(?=[кпстфхцчшщ])', 'вос'),
       (r'\bбез(?=[кпстфхцчшщ])', 'бес'), (r'\bчрез(?=[кпстфхцчшщ])', 'чрес')]

def modern(s):
    for a, b in OLD:
        s = re.sub(a, b, s)
    return s

TOCW = re.compile(r'^(оглавление|содержание)\.?$', re.I)
CHAP = re.compile(r'^(глава|часть|книга|том)\s+\S+\.?$|^[IVXLC]+\.?$', re.I)
DOTS = re.compile(r'(\.\s?){5,}')
def is_long(t):
    return len(t) >= 150 or t.count('\n') >= 3
def clean_toc(B):
    # оглавление в начале раздела: много коротких строк до первого настоящего абзаца
    first = next((i for i, (k, t) in enumerate(B) if k == 'p' and is_long(t)), len(B))
    short = [i for i in range(first) if B[i][0] == 'p']
    if len(short) >= 6 or sum(1 for i in range(first)) >= 9:
        B = [b for i, b in enumerate(B) if i >= first or (b[0] == 'h' and i >= first - 3)]
    out = []; i = 0
    while i < len(B):
        k, t = B[i]
        if DOTS.search(t) and len(t) < 200:
            i += 1; continue
        if TOCW.match(t.strip()):
            i += 1
            while i < len(B) and B[i][0] == 'p' and len(B[i][1]) < 90 and '\n' not in B[i][1]:
                i += 1
            continue
        j = i
        while j < len(B) and len(B[j][1]) < 40 and CHAP.match(B[j][1].strip()):
            j += 1
        if j - i >= 4:
            i = j; continue
        out.append(B[i]); i += 1
    return out

def convert(path, old=False):
    z = zipfile.ZipFile(path)
    cont = BeautifulSoup(z.read('META-INF/container.xml'), 'xml')
    opf_path = cont.find('rootfile')['full-path']
    base = posixpath.dirname(opf_path)
    opf = BeautifulSoup(z.read(opf_path), 'xml')
    items = {i['id']: posixpath.normpath(posixpath.join(base, i['href'])) for i in opf.find_all('item')}
    out = []
    first = True
    for ref in opf.find('spine').find_all('itemref'):
        href = items.get(ref['idref'])
        if not href or not href.endswith(('html', 'htm', 'xhtml')):
            continue
        try:
            raw = z.read(href)
        except KeyError:
            continue
        soup = BeautifulSoup(raw, 'lxml')
        body = soup.body
        if not body:
            continue
        B = blocks(body)
        txt = ' '.join(t for _, t in B)
        if len(txt) < 400 and JUNK.search(txt):  # титул / лицензия / о книге
            continue
        B = [(k, t) for k, t in B if not (len(t) < 400 and JUNK.search(t))]
        if not B:
            continue
        B = clean_toc(B)
        if not B:
            continue
        if not first:
            out.append('---')
        first = False
        for k, t in B:
            if old:
                t = modern(t)
            if k == 'h':
                out.append('# ' + t[:200])
            else:
                out.append(t)
    s = '\n\n'.join(out)
    s = re.sub(r'(---\n\n)+---', '---', s)
    return s

if __name__ == '__main__':
    s = convert(sys.argv[1], '--old' in sys.argv)
    open(sys.argv[2], 'w', encoding='utf-8').write(s)
    print(len(s))


def trim_front(s):
    """Отрезает остатки оглавления до первого настоящего абзаца."""
    b = s.split('\n\n')
    i = next((k for k, x in enumerate(b) if len(x) > 150), 0)
    if i == 0 or i > 150:
        return s
    cut = -1
    for k in range(i):
        x = b[k].strip()
        if x == '---' or re.fullmatch(r'[\d\s—–-]+', x):
            cut = k
    if cut < 0:
        return s
    return '\n\n'.join(b[cut + 1:]).lstrip()
