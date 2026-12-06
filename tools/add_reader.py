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

# --- облако: исправления 05.12 вечер ---
# 1) значения-массивы внутри профильных карт (наклейки) не путать с книгами/записями
rep("for(const [k,v] of Object.entries(P[id]||{})){if(Array.isArray(v))", "for(const [k,v] of Object.entries(P[id]||{})){if(PARR.includes(k)&&Array.isArray(v))")
# 2) починка уже испорченных данных + 3) склейка одинаковых взрослых профилей
rep("fixStickers();rebuildStickers();", "pmRepair();dedupeProfiles();fixStickers();rebuildStickers();rdRecover();")
rep("function mergeLocal(s,l){const has=(A,x)=>A.some(y=>y.id===x.id);(l.profiles||[]).forEach(p=>{if(!has(s.profiles,p))s.profiles.push(p)});",
 "function mergeLocal(s,l){const has=(A,x)=>A.some(y=>y.id===x.id);l=JSON.parse(JSON.stringify(l));(l.profiles||[]).forEach(p=>{const tw=s.profiles.find(q=>q.id!==p.id&&q.kind===p.kind&&pnorm(q.name)===pnorm(p.name));if(tw)profRemap(l,p.id,tw.id)});l.profiles=(l.profiles||[]).filter((p,i,A)=>A.findIndex(q=>q.id===p.id)===i);(l.profiles||[]).forEach(p=>{if(!has(s.profiles,p))s.profiles.push(p)});")
rep("function startLocal(){", r"""const pnorm=n=>String(n||'').trim().toLowerCase().replace(/ё/g,'е');
function profRemap(st,from,to){if(from===to)return;(st.books||[]).forEach(b=>{if(b.profile===from)b.profile=to});(st.logs||[]).forEach(l=>{if(l.profile===from)l.profile=to});
 PMAP.forEach(k=>{const m=st[k];if(!m||typeof m!=='object'||Array.isArray(m)||!(from in m))return;const a=m[from],b=m[to];
  if(b===undefined)m[to]=a;else if(Array.isArray(a)&&Array.isArray(b))m[to]=b.concat(a.filter(x=>!b.some(y=>JSON.stringify(y)===JSON.stringify(x))));else if(a&&b&&typeof a==='object'&&typeof b==='object')m[to]={...a,...b};delete m[from]});
 st.profiles=(st.profiles||[]).map(p=>p.id===from?{...p,id:to,_dup:1}:p);if(st.active===from)st.active=to}
function dedupeProfiles(){if(!S||!S.profiles)return;const score=p=>S.books.filter(b=>b.profile===p.id).length+S.logs.filter(l=>l.profile===p.id).length+(String(p.ava||'').length>8?1:0);
 let ch=false;S.profiles.filter(p=>p.kind!=='child').forEach(p=>{if(!S.profiles.includes(p))return;const tw=S.profiles.filter(q=>q!==p&&q.kind===p.kind&&pnorm(q.name)===pnorm(p.name));tw.forEach(q=>{if(!S.profiles.includes(q))return;const [keep,drop]=score(q)>score(p)?[q,p]:[p,q];
  profRemap(S,drop.id,keep.id);S.profiles=S.profiles.filter(x=>!x._dup);ch=true;try{if(localStorage.getItem(actK())===drop.id)localStorage.setItem(actK(),keep.id)}catch(e){}})});
 S.profiles=S.profiles.filter(x=>!x._dup);if(ch)setTimeout(()=>save(),300)}
function pmRepair(){if(!S)return;const kids=S.profiles.filter(p=>p.kind==='child');let ch=false;
 if(Array.isArray(S.stickers)){const m={};S.stickers.forEach(x=>{if(!x||typeof x!=='object')return;const b=x.book&&S.books.find(y=>y.id===x.book);const pid=b?b.profile:(kids[0]||S.profiles[0]||{}).id;if(!pid)return;(m[pid]=m[pid]||[]);if(!m[pid].some(y=>y.e===x.e&&y.d===x.d))m[pid].push(x)});S.stickers=m;ch=true}
 PMAP.forEach(k=>{if(Array.isArray(S[k])){S[k]={};ch=true}});if(ch)setTimeout(()=>save(),300)}
function startLocal(){""")
# 4) семечко вырастает в дерево (вместо звёздочки и кубка)
rep("pr.done>=pr.n?'🏆':PLANT[", "pr.done>=pr.n?'🌳':PLANT[")
rep("<span class=\"pl\">${done?'🌟':PLANT[", "<span class=\"pl\">${done?'🌳':PLANT[")
rep("sp.done>=sp.n?'🏆':'☀️'", "sp.done>=sp.n?'🌳':PLANT[Math.min(3,Math.floor((sp.n?sp.done/sp.n:0)*4))]")

# уровни вопросов: формат по уровню и возрасту, своё описание
rep("else{quiz.mode=null;quiz.p=p}\n quizRender();\n}", "else{quiz.mode=null;quiz.p=p}\n quizTune();quizRender();\n}")
rep("plan:true}];quizRender()}", "plan:true}];quizTune(true);quizRender()}")
rep('<p class="mut">Малыш — 5–6 вопросов по 2 картинки. Средний — вопросы с 4 вариантами, правильный один, потом «собери историю по порядку». Старший — сложные вопросы или пересказ своими словами, текстом или голосом.</p><label>Возраст (для библиотеки)</label>', '<label>Возраст (вопросы и библиотека)</label>')
rep('data-setage="${a}">${a}</button>`).join(\'\')}</div></div>`', 'data-setage="${a}">${a}</button>`).join(\'\')}</div>${qlDescHTML(me())}</div>`')
rep("lvl=me().level||'mid'", "lvl=qlFam(me())")
rep("quiz={id,lvl,i:0,", "quiz={id,lvl,pk:p,i:0,")
rep("{baby:'Малыш',mid:'Средний',big:'Старший'}[p.level]", "QL_NAME[p.level||'mid']")
rep("[['baby','Малыш'],['mid','Средний'],['big','Старший']].map(([k,t],i)=>`<button class=\"${i===1?'on':''}\" data-kl", "[['baby','Лёгкий'],['mid','Средний'],['big','Сложный']].map(([k,t],i)=>`<button class=\"${i===1?'on':''}\" data-kl")
rep("[['baby','Малыш'],['mid','Средний'],['big','Старший']].map(([k,t])=>`<button class=\"${me().level===k?'on':''}\" data-level", "[['baby','Лёгкий'],['mid','Средний'],['big','Сложный']].map(([k,t])=>`<button class=\"${(me().level||'mid')===k?'on':''}\" data-level")
rep("<h3>Уровень вопросов после книги</h3>", "<h3>Вопросы после книги</h3>")
rep("<label>Уровень вопросов</label><div class=\"seg\" id", "<label>Сложность вопросов</label><div class=\"seg\" id")

# ответы ребёнка после книги видны родителю («Цели → Дети»)
rep('${T.length?`<p style="margin-top:12px">Техника чтения', '${kidAnswersHTML(p)}${T.length?`<p style="margin-top:12px">Техника чтения')
rep('if(!s.free){quiz.gated++;if(!quiz.miss)quiz.first++}', 'if(!s.free){quiz.gated++;if(!quiz.miss)quiz.first++;(quiz.a.gq=quiz.a.gq||[]).push([s.q,s.ok,quiz.miss?0:1])}')
# картинки вместо смайликов в детских вопросах и сценах (pics/q)
rep("sc=(k?SCENES[k]:null)||catScenes(kc);", "sc=scPics((k?SCENES[k]:null)||catScenes(kc),k||(kc&&kc.id));")
rep("if(sc)quiz.a.panels=sc.map(([e,c])=>({e,c}))", "if(sc)quiz.a.panels=sc.map(([e,c,p])=>p?{e,c,p}:{e,c})")
rep("quiz.a.panels=quiz.sc.map(([e,c])=>({e,c}))", "quiz.a.panels=quiz.sc.map(([e,c,p])=>p?{e,c,p}:{e,c})")
rep('<em style="font-size:40px;letter-spacing:2px">${quiz.sc[j][0]}</em>', '${quiz.sc[j][2]?`<img class="qscene" src="${quiz.sc[j][2]}" alt="">`:`<em style="font-size:40px;letter-spacing:2px">${quiz.sc[j][0]}</em>`}')
rep('<em>${o[0]}</em>${esc(o[1])}', '<em>${qPicE(o[0])}</em>${esc(o[1])}')
rep('<div class="e">${esc(p.e)}</div>', '<div class="e">${panelE(p)}</div>')
rep('<span style="font-size:26px">${esc(i[0])}</span>', '<span style="font-size:26px">${qPicE(i[0],"qpic sm")}</span>')
rep('<div class="panelc"><div class="e">${esc(i[0])}</div></div>', '<div class="panelc"><div class="e">${qPicE(i[0])}</div></div>')
rep('function hourCheck(){if(!S)return;', 'function hourCheck(){if(!S||window.__rdOpen)return;')
rep("if($('#sheet')&&$('#sheet').classList.contains('open'))return;location.reload()", "if(($('#sheet')&&$('#sheet').classList.contains('open'))||window.__rdOpen)return;location.reload()")
# удаление книги — удалить и файл
rep('if(t.dataset.sure){S.books=S.books.filter(x=>x!==b);', 'if(t.dataset.sure){rdForget(b.id);S.books=S.books.filter(x=>x!==b);')
# снежок: настройка в профиле
rep("return head('профиль')+", "return head('профиль')+snowCard()+")

# ---------- вкладка «Друзья»: читательские клубы (src/friends.js, src/friends.css) ----------
fjs = open(root + '/src/friends.js', encoding='utf-8').read()
fcss = open(root + '/src/friends.css', encoding='utf-8').read()
rep('</style>\n</head>', fcss + '</style>\n</head>')
rep('// ---------- PWA: вход, облако, офлайн ----------', fjs + '\n// ---------- PWA: вход, облако, офлайн ----------')
rep("['foryou','Для вас']]],['me','Профиль',[]]]", "['foryou','Для вас']]],['friends','Друзья',[]],['me','Профиль',[]]]")
rep("{read:vRead,shelf:vShelf,goals:vGoals,quotes:vFav,cat:vCat,me:vProfile}", "{read:vRead,shelf:vShelf,goals:vGoals,quotes:vFav,cat:vCat,friends:vFriends,me:vProfile}")
rep('data-go="${k}">${t}</button>', 'data-go="${k}">${t}${k===\'friends\'?frBadge():\'\'}</button>')
rep('${rdBookCard(b)}<div class="seg" style="margin:16px 0">', '${rdBookCard(b)}${frBookCard(b)}<div class="seg" style="margin:16px 0">')
# цели из клуба: «дочитать книгу», не редактируются как личные
rep("if(g.m==='books')v=D.length;", "if(g.m==='cbook'){const x=myBooks().find(y=>frMatch(g.bk,y));v=x?frPctF(x):0}else if(g.m==='books')v=D.length;")
rep("met=GMET.find(x=>x[0]===g.m)||GMET[0]", "met=GMET.find(x=>x[0]===g.m)||(g.m==='cbook'?['cbook','📖','Книга','%']:GMET[0])")
rep("if(d.gedit)return goalSheet(d.gedit);", "if(d.gedit){const gg=myGoals().find(x=>x.id===d.gedit);if(gg&&gg.club)return frGoalInfo(gg);return goalSheet(d.gedit)}")

# ---------- 06.12: боковые вкладки помещаются в высоту экрана; аватарка в профиле нажимается ----------
rep('</style>\n</head>', '.tabs{height:calc(100vh - env(safe-area-inset-top));height:calc(100dvh - env(safe-area-inset-top));padding:58px 0 calc(env(safe-area-inset-bottom) + 10px);gap:4px}.tab{min-height:0;max-height:98px;overflow:hidden}@media(max-height:700px){.tabs{padding-top:48px;gap:3px}.tab{font-size:12px}}\n.avabtn{position:relative;border:0;background:none;padding:0;border-radius:50%;flex:none}.avabtn::after{content:"✎";position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;background:var(--btn);color:var(--btnink);font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px var(--card)}\n</style>\n</head>')
rep('${S.profiles.map(p=>`<div class="row" style="margin-top:10px">${avaHTML(p)}', '${S.profiles.map(p=>`<div class="row" style="margin-top:10px">${p.id===S.active?`<button class="avabtn" data-avaedit aria-label="Сменить картинку">${avaHTML(p)}</button>`:avaHTML(p)}')
rep("if(d.rename){", "if('avaedit' in d){openSheet(avaCard().replace('<div class=\"card\">','<div class=\"avasheet\" style=\"margin-top:8px\">'));return}\n if(d.setava&&t.closest('#panel')){setTimeout(closeSheet,0)}\n if(d.rename){")
rep("if(el.dataset.photo&&el.files&&el.files[0]){", "if(el.dataset.photo&&el.files&&el.files[0]){if(el.closest('#panel'))closeSheet();")

# ---------- 06.12: «Стереть всё» с подтверждением ----------
rep('<button class="btn ghost full" data-reset>Очистить примеры и начать с нуля</button>', '<button class="btn ghost full danger" data-reset>Стереть всё и начать с нуля</button>')
rep("if('reset' in d){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Точно? Все записи удалятся. Нажмите ещё раз';return}", """if('reset' in d){const kids=S.profiles.filter(p=>p.kind==='child').length;return openSheet(`<div style="text-align:center;margin-top:8px"><div style="font-size:46px">⚠️</div><h2>Вы уверены?</h2></div><p>Весь ваш прогресс и все данные сотрутся: книги, записи чтения, цели, цитаты, заметки, наклейки${kids?' и детские профили':''}.</p><p>${frUser()?'Записи удалятся и из облака, то есть на всех телефонах и планшетах, где вы вошли в этот аккаунт.':'Записи удалятся с этого устройства.'} Вернуть их будет нельзя.</p><p class="mut">Читательские клубы и переписка в них останутся. Если сомневаетесь, сначала скачайте резервную копию ниже в «Профиле».</p><button class="btn full" data-close>Отмена</button><button class="btn ghost full danger" style="margin-top:10px" data-resetok>Да, стереть всё</button>`)}
 if('resetok' in d){closeSheet();""")
rep('</style>\n</head>', '.btn.danger{color:#c0392b;border-color:color-mix(in srgb,#c0392b 45%,transparent)}\n</style>\n</head>')
# версия
ver = time.strftime('%Y%m%d%H%M%S')
h, n = re.subn(r'window\.SHELFIE_VER="[^"]*"', 'window.SHELFIE_VER="6.3 · ' + time.strftime('%d.%m %H:%M') + '"', h)
assert n == 1
h, n = re.subn(r'fb\.js\?v=\d+', 'fb.js?v=' + ver, h)
open(out, 'w', encoding='utf-8').write(h)
sw = os.path.join(os.path.dirname(os.path.abspath(out)), 'sw.js')
s = open(sw, encoding='utf-8').read()
s = re.sub(r"const V='shelfie-\d+'", "const V='shelfie-" + ver + "'", s)
open(sw, 'w', encoding='utf-8').write(s)
print('ok', ver, len(h))
