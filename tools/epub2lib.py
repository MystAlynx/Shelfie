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
                  r'Эта книга была создана|This book was created|экспортирован|ws-export|Источник:|Примечания редакции)', re.I)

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
