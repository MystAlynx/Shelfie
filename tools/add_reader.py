#!/usr/bin/env python3
"""Встраивает читалку (src/reader.js, src/reader.css) в собранный index.html Shelfie.

Запуск: python3 tools/add_reader.py <base_index.html> <out_index.html>
base — версия 6.1 без читалки (копия: /mnt/project-files/zakladka/backup-6.1/index.html).
Скрипт также обновляет номер версии в sw.js рядом с out.
"""
import sys, os, re, time

base, out = sys.argv[1], sys.argv[2]
root = os.path.dirname(os.path.abspath(__file__)) + '/..'
h = open(base, encoding='utf-8').read()
assert 'rdOpen' not in h, 'в base уже есть читалка — нужен index.html версии 6.1'
css = open(root + '/src/reader.css', encoding='utf-8').read()
js = open(root + '/src/reader.js', encoding='utf-8').read() + '\n' + open(root + '/src/snow.js', encoding='utf-8').read() + '\n' + open(root + '/src/emojifix.js', encoding='utf-8').read()

def rep(a, b, count=1):
    global h
    n = h.count(a)
    assert n >= 1, 'не найдено: ' + a[:80]
    if count == 1:
        assert n == 1, f'найдено {n} раз: ' + a[:80]
    h = h.replace(a, b)

rep('</style>\n</head>', css + '</style>\n</head>')
rep('// ---------- PWA: вход, облако, офлайн ----------', js + '\n// ---------- PWA: вход, облако, офлайн ----------')
# вкладка «Читать» в каталоге / библиотеке
rep("['cat','Каталог',[['search','Поиск']", "['cat','Каталог',[['free','📖 Читать'],['search','Поиск']")
rep("['cat','Библиотека',[['age','По возрасту']", "['cat','Библиотека',[['free','📖 Читать'],['age','По возрасту']")
rep("const s=curSub(),isKid=kid();\n", "const s=curSub(),isKid=kid();if(s==='free')return vFree();\n")
# окно книги
rep('<div class="seg" style="margin:16px 0">${st.map', '${rdBookCard(b)}<div class="seg" style="margin:16px 0">${st.map')
# кнопки «Читаю»
rep('data-timer="${b.id}">▶ Читаю</button>', 'data-timer="${b.id}">${rdHas(b)?\'📖 Читать\':\'▶ Читаю\'}</button>')
rep('data-timer="${b.id}">▶ Читать</button>', 'data-timer="${b.id}">${rdHas(b)?\'📖 Читать\':\'▶ Читать\'}</button>', count=2)
rep('<button class="btn small" data-go="shelf">Выбрать на полке</button>', '<button class="btn small" data-go="shelf">Выбрать на полке</button> <button class="btn ghost small" data-gosub="cat:free">📖 Читать в Shelfie</button>')
rep('Выбери книжку в «Моих книжках» или в «Библиотеке» и нажми «▶ Читать».</div>', 'Выбери книжку в «Моих книжках» или в «Библиотеке» и нажми «▶ Читать».<br><button class="btn small" style="margin-top:10px" data-gosub="cat:free">📖 Сказки</button></div>')
# загрузка файла с полки и из «Новой книги»
rep('<button class="btn small" data-add>+ Книга</button>', '<span class="row" style="gap:6px"><button class="btn ghost small" data-rd="upload">📥 Файл</button><button class="btn small" data-add>+ Книга</button></span>', count=3)
rep('<h2 style="margin-top:8px">Новая книга</h2>', '<h2 style="margin-top:8px">Новая книга</h2>${kid()?\'\':\'<button class="btn ghost full" data-rd="upload" style="margin:6px 0 4px">📥 Из файла: EPUB, FB2, PDF, TXT</button>\'}')
# Google Книги: место для результатов в «Новой книге»
rep('<input id="at" placeholder="${kid()?\'Репка\':\'Название или автор\'}" autocomplete="off"><div id="asug" class="sug"></div>', '<input id="at" placeholder="${kid()?\'Репка\':\'Название или автор\'}" autocomplete="off"><div id="asug" class="sug"></div><div id="gbres"></div>')
# заметка под цитатой
rep('<p>${esc(q.text)}</p><footer>', '<p>${esc(q.text)}</p>${q.note?`<p class="qnote">💬 ${esc(q.note)}</p>`:\'\'}<footer>')
rep('<textarea id="et" style="min-height:110px">${esc(x.text||\'\')}</textarea>', '<textarea id="et" style="min-height:110px">${esc(x.text||\'\')}</textarea>${tp===\'q\'?`<label for="enote">Заметка к цитате</label><textarea id="enote">${esc(x.note||\'\')}</textarea>`:\'\'}')
rep("x.chapter=$('#ec').value;", "x.chapter=$('#ec').value;{const v=(($('#enote')||{}).value||'').trim();if(v)x.note=v;else delete x.note}")
# пока открыта книга: не всплывать «Вы ещё читаете?» и не перезагружаться при обновлении
rep("'auth/popup-closed-by-user':'Окно входа закрыто.'", "'auth/popup-closed-by-user':'Окно входа закрыто. Если вход через Google не получается, войдите по почте.','auth/cancelled-popup-request':'Окно входа закрыто.','auth/popup-blocked':'Телефон не открыл окно входа. Попробуйте ещё раз или войдите по почте.','auth/web-storage-unsupported':'Этот браузер не даёт войти через Google. Войдите по почте.'")
rep("head('привет, '+esc(p.name)+'! '+esc(p.ava))", "head('<span style=\"text-transform:none\">Привет, '+esc(p.name)+'!</span> '+esc(p.ava))")
rep('function hourCheck(){if(!S)return;', 'function hourCheck(){if(!S||window.__rdOpen)return;')
rep("if($('#sheet')&&$('#sheet').classList.contains('open'))return;location.reload()", "if(($('#sheet')&&$('#sheet').classList.contains('open'))||window.__rdOpen)return;location.reload()")
# удаление книги — удалить и файл
rep('if(t.dataset.sure){S.books=S.books.filter(x=>x!==b);', 'if(t.dataset.sure){rdForget(b.id);S.books=S.books.filter(x=>x!==b);')
# снежок: настройка в профиле
rep("return head('профиль')+", "return head('профиль')+snowCard()+")
# версия
ver = time.strftime('%Y%m%d%H%M%S')
h, n = re.subn(r'window\.SHELFIE_VER="[^"]*"', 'window.SHELFIE_VER="6.2 · ' + time.strftime('%d.%m %H:%M') + '"', h)
assert n == 1
h, n = re.subn(r'fb\.js\?v=\d+', 'fb.js?v=' + ver, h)
open(out, 'w', encoding='utf-8').write(h)
sw = os.path.join(os.path.dirname(os.path.abspath(out)), 'sw.js')
s = open(sw, encoding='utf-8').read()
s = re.sub(r"const V='shelfie-\d+'", "const V='shelfie-" + ver + "'", s)
open(sw, 'w', encoding='utf-8').write(s)
print('ok', ver, len(h))
