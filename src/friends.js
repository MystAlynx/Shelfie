// ---------- ДРУЗЬЯ: читательские клубы ----------
// Данные клуба — в Firestore: clubs/{c} (название, участники, книги, цели), clubs/{c}/msgs (чат),
// clubs/{c}/prog/{uid} (прогресс участника, собирается из его личных книг и записей), clubs/{c}/blobs (фото, голос, файлы кусками),
// clubs/{c}/stk (свои стикеры), invites/{код} (приглашение). Книги клуба = обычные личные книги (без дублей).
const FR={bb:{},uid:null,clubs:{},msgs:{},prog:{},stk:{},un:{},cur:null,view:'chat',tag:{},ch:{},reply:null,open:{},rec:null,blob:{},loading:{},lastPub:{},first:{},chP:7,chM:'m',panel:'',pendingJoin:null,err:null,boot:Date.now()};
let FRSEEN={};
const FR_LIMIT=5*1024*1024,FR_CHUNK=900000;
const FR_COL=['#e07a5f','#3d8b7d','#8e6bbf','#d4a017','#4a7fc1','#c2577a','#6a994e','#b5651d'];
const FR_EMO=['📚','🍵','🌙','🌸','🦉','🔥','🍷','🎄','☕','🌿','✨','🐈'];
const FR_REACT=['❤️','😂','😮','😢','👍','🔥','🤯','🙈'];
const frFS=()=>window.SFB&&window.SFB.fs?window.SFB.fs():null;
const frRef=(...p)=>frFS().doc(frFS().db,...p);
const frCol=(...p)=>frFS().collection(frFS().db,...p);
const frCode=n=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(n));return [...r].map(x=>A[x%A.length]).join('')};
const frUser=()=>{try{return CU}catch(e){return null}};
const frClub=c=>FR.clubs[c];
const frMember=(c,u)=>{const C=frClub(c);return (C&&C.mi&&C.mi[u])||{n:'Друг',a:'🙂'}};
const frName=(c,u)=>u===FR.uid?'Я':(frMember(c,u).n||'Друг');
const frCol8=(c,u)=>{const C=frClub(c);const i=C?Math.max(0,(C.members||[]).indexOf(u)):0;return FR_COL[i%FR_COL.length]};
const frAva=(c,u,cls='')=>{const m=frMember(c,u),P=(FR.prog[c]||{})[u]||{},ph=m.ph||P.ph,a=m.a||P.a||'🙂';return `<span class="frava ${cls}" style="--fc:${frCol8(c,u)}">${ph?`<img alt="" src="${esc(ph)}">`:esc(a)}</span>`};
const frTime=t=>{const d=new Date(t),td=new Date();const hm=pad(d.getHours())+':'+pad(d.getMinutes());if(d.toDateString()===td.toDateString())return hm;const y=new Date();y.setDate(y.getDate()-1);if(d.toDateString()===y.toDateString())return 'вчера '+hm;return pad(d.getDate())+'.'+pad(d.getMonth()+1)+' '+hm};
const frSize=n=>n>1048576?(n/1048576).toFixed(1).replace('.',',')+' МБ':Math.max(1,Math.round(n/1024))+' КБ';
const frPid=c=>{const C=frClub(c),m=C&&C.mi&&C.mi[FR.uid];const p=m&&S.profiles.find(x=>x.id===m.pid&&x.kind!=='child');return (p||S.profiles.find(x=>x.kind!=='child')||me()).id};
// одна и та же книга: встроенная (lib), из каталога (cat) или по названию
const frMatch=(cb,b)=>!!(cb&&b&&((cb.lib&&b.lib===cb.lib)||(cb.cat&&b.cat===cb.cat)||norm(b.title)===norm(cb.t)));
const frMyBook=(c,cb)=>cb&&S.books.find(b=>b.profile===frPid(c)&&frMatch(cb,b));
const frCB=(c,k)=>((frClub(c)||{}).books||[]).find(x=>x.k===k);
const frPctF=b=>b?(b.status==='done'?100:b.pages?Math.min(100,Math.round(b.page/b.pages*1000)/10):0):0;
const frMyPct=(c,k)=>frPctF(frMyBook(c,frCB(c,k)));
const frMi=()=>{const p=me(),ph=p.photo&&p.photo.length<60000?p.photo:'';return {n:p.name,a:ph?'':(p.ava||'🙂'),ph,pid:p.id,j:Date.now()}};
// чаты клуба: '' — общий, ключ книги — чат по этой книге (поле ch в сообщении; старые сообщения без ch — в общем)
const frChOf=(c,m)=>m&&m.ch&&frCB(c,m.ch)?m.ch:'';
const frCh=c=>{const k=FR.ch[c]||'';return k&&frCB(c,k)?k:''};
const frSeenT=(c,k)=>k?(FRSEEN[c+'/'+k]||0):(FRSEEN[c]||0);
const frUnreadCh=(c,k)=>(FR.msgs[c]||[]).filter(m=>m.u!==FR.uid&&m.ty!=='sys'&&frChOf(c,m)===k&&m.t>frSeenT(c,k)).length;
const frUnread=c=>(FR.msgs[c]||[]).filter(m=>m.u!==FR.uid&&m.ty!=='sys'&&m.t>frSeenT(c,frChOf(c,m))).length;
// личная настройка «показывать спойлеры сразу» (хранится в данных аккаунта, одна на все клубы)
const frSpAll=()=>!!(S&&S.frsp);
const frUnreadAll=()=>Object.keys(FR.clubs).reduce((s,c)=>s+frUnread(c),0);
const frBadge=()=>{const n=FR.uid?frUnreadAll():0;return n?`<i class="frbadge">${n>99?'99+':n}</i>`:''};
function frSeen(c){const k=frCh(c),L=(FR.msgs[c]||[]).filter(m=>frChOf(c,m)===k);const t=L.length?L[L.length-1].t:0;if(t>frSeenT(c,k)){FRSEEN[k?c+'/'+k:c]=t;try{localStorage.setItem('fr_seen_'+FR.uid,JSON.stringify(FRSEEN))}catch(e){}frNav()}}
function frNav(){const b=document.querySelector('#nav [data-go="friends"]');if(!b)return;const o=b.querySelector('.frbadge');if(o)o.remove();const n=frBadge();if(n)b.insertAdjacentHTML('beforeend',n)}
function frToast(html,c,ch){let t=$('#frtoast');if(t)t.remove();t=document.createElement('button');t.id='frtoast';t.className='frtoast';t.innerHTML=html;if(c)t.dataset.fr='openclub',t.dataset.c=c;if(ch!==undefined)t.dataset.ch=ch;document.body.appendChild(t);setTimeout(()=>{if(t.isConnected)t.remove()},6500)}
const frBusy=m=>frToast('<span>'+esc(m)+'</span>');

// ---------- подключение к облаку ----------
function frStop(){Object.values(FR.un).forEach(f=>{try{f()}catch(e){}});FR.un={};FR.clubs={};FR.msgs={};FR.prog={};FR.stk={};FR.uid=null;FR.cur=null}
function frStart(u){const F=frFS();if(!F)return;FR.uid=u;try{FRSEEN=JSON.parse(localStorage.getItem('fr_seen_'+u)||'{}')}catch(e){FRSEEN={}}
 FR.un.clubs=F.onSnapshot(F.query(frCol('clubs'),F.where('members','array-contains',u)),s=>{FR.err=null;const ids=new Set();
  s.docs.forEach(d=>{ids.add(d.id);FR.clubs[d.id]={id:d.id,...d.data()};if(!FR.un['m_'+d.id])frSub(d.id)});
  Object.keys(FR.clubs).forEach(c=>{if(!ids.has(c)){delete FR.clubs[c];['m_','p_','s_'].forEach(k=>{if(FR.un[k+c]){FR.un[k+c]();delete FR.un[k+c]}});if(FR.cur===c)FR.cur=null}});
  frMirror();frRefresh();if(FR.pendingJoin)frJoinAsk()},e=>{FR.err=e&&e.code;console.log('clubs',e);frRefresh()})}
function frSub(c){const F=frFS();FR.first[c]=true;
 FR.un['m_'+c]=F.onSnapshot(F.query(frCol('clubs',c,'msgs'),F.orderBy('t'),F.limitToLast(600)),s=>{
  const first=FR.first[c];FR.first[c]=false;FR.msgs[c]=s.docs.map(d=>({id:d.id,...d.data()}));
  if(!first)s.docChanges().forEach(ch=>{if(ch.type==='added'&&!ch.doc.metadata.hasPendingWrites)frIncoming(c,{id:ch.doc.id,...ch.doc.data()})});
  frRefresh(c)},e=>console.log('msgs',e));
 FR.un['p_'+c]=F.onSnapshot(frCol('clubs',c,'prog'),s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());FR.prog[c]=o;frRefresh(c,1)},e=>console.log('prog',e));
 FR.un['s_'+c]=F.onSnapshot(frCol('clubs',c,'stk'),s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());FR.stk[c]=o},e=>console.log('stk',e))}
function frIncoming(c,m){if(m.u===FR.uid||m.ty==='sys'||Date.now()-m.t>36e5)return;const C=frClub(c);if(!C)return;
 const who=frMember(c,m.u).n||'Друг',forMe=m.to===FR.uid||m.to==='all'||(m.g&&(m.g.who===FR.uid||m.g.who==='all'));
 const txt=m.ty==='nudge'?`👋 ${who} зовёт ${m.to==='all'?'всех':'тебя'} почитать!`:m.ty==='goal'?`🎯 ${who}: новая цель${forMe?' для тебя':''} — ${m.g.title}`:m.ty==='voice'?`🎤 ${who}: голосовое`:m.ty==='img'?`📷 ${who}: фото`:m.ty==='stk'?`${who}: стикер`:m.ty==='file'?`📎 ${who}: ${m.bl&&m.bl.name||'файл'}`:m.ty==='poll'?`📊 ${who}: опрос`:m.ty==='quote'?`💬 ${who}: цитата`:`${who}: ${String(m.tx||'').slice(0,80)}`;
 const ch=frChOf(c,m),chb=ch&&frCB(c,ch);const looking=tab==='friends'&&FR.cur===c&&FR.view==='chat'&&frCh(c)===ch&&!document.hidden;
 if(document.hidden&&window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification((C.emo||'📚')+' '+(C.name||'Клуб'),{body:frSpoilerSafe(c,m,txt),tag:'club-'+c,icon:'icon-192.png',badge:'icon-64.png',data:{url:location.pathname+'#club='+c,ch}})).catch(()=>{});
 else if(!looking&&!kid())frToast(`<b>${esc(C.emo||'📚')} ${esc(C.name||'')}${chb?' · 📖 '+esc(chb.t.slice(0,24)):''}</b><span>${esc(frSpoilerSafe(c,m,txt))}</span>`,c,ch);
 try{if(navigator.setAppBadge)navigator.setAppBadge(frUnreadAll()).catch(()=>{})}catch(e){}}
const frSpoilerSafe=(c,m,txt)=>!frSpAll()&&m.k&&m.at&&frMyPct(c,m.k)<m.at.p?`${frMember(c,m.u).n||'Друг'}: 🙈 сообщение со стр. ${m.at.pg||'?'} — откроется, когда дочитаешь`:txt;
function frRefresh(c,progOnly){frNav();if(tab!=='friends'||!S||kid())return;const sh=$('#sheet');
 if(FR.cur&&FR.view==='chat'&&$('#frmsgs')){if(!c||c===FR.cur){frDrawMsgs();frSeen(FR.cur)}return}
 const a=document.activeElement;if((sh&&sh.classList.contains('open'))||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))return;
 if(progOnly&&FR.view==='chat')return;const y=scrollY;render();scrollTo(0,y)}
setInterval(()=>{const u=frUser(),id=u&&u.uid||null;if(id!==FR.uid){frStop();if(id&&window.SFB&&window.SFB.fs)frStart(id);if(tab==='friends'&&S)render()}
 if(FR.pendingJoin&&!id){const a=$('#auth');if(a&&!a.hidden&&!$('#frjhint')){const bx=a.querySelector('.abox');if(bx)bx.insertAdjacentHTML('afterbegin',`<div id="frjhint" class="frjhint">🤝 Вас пригласили в читательский клуб.<br>Войдите, и вы сразу вступите.<br><span class="mut">Если Shelfie уже стоит у вас на главном экране, откройте его: «Друзья» → «Вступить по коду» → <b>${esc(FR.pendingJoin)}</b></span></div>`)}}},1500);
setInterval(()=>{if(FR.uid&&S&&!document.hidden)frPublish()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&FR.uid&&S){frPublish();try{if(navigator.setAppBadge)navigator.setAppBadge(frUnreadAll()).catch(()=>{})}catch(e){}}});
(()=>{const m=location.hash.match(/join=([A-Za-z0-9]{6,12})/);if(m){FR.pendingJoin=m[1].toUpperCase();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
 const k=location.hash.match(/club=([A-Za-z0-9]+)/);if(k){FR.openAfter=k[1];try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}})();
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.club&&FR.clubs[d.club]){FR.cur=d.club;if(d.ch!==undefined)FR.ch[d.club]=d.ch||'';FR.view='chat';tab='friends';closeSheet();render()}});

// ---------- мой прогресс для клубов (из личных книг и записей) ----------
function frPublish(){const F=frFS();if(!F)return;Object.keys(FR.clubs).forEach(c=>{try{
 const C=frClub(c),pid=frPid(c),p=S.profiles.find(x=>x.id===pid)||me(),L=S.logs.filter(l=>l.profile===pid),B=S.books.filter(b=>b.profile===pid);
 const days={},d0=new Date();d0.setDate(d0.getDate()-34);const from=ymd(d0);L.forEach(l=>{if(l.date>=from){const x=days[l.date]=days[l.date]||[0,0];x[0]+=l.minutes||0;x[1]+=l.pages||0}});
 const books={};(C.books||[]).forEach(cb=>{const b=B.find(x=>frMatch(cb,x));if(b){const rv=b.review||{},sc=['story','world','chars','style'].map(k=>rv[k]).filter(Boolean);books[cb.k]={pg:b.page||0,tot:b.pages||0,p:frPctF(b),st:b.status,rt:sc.length?Math.round(sc.reduce((a,v)=>a+v,0)/sc.length*10)/10:0,fin:b.finished||''}}});
 const lastLog={};L.forEach(l=>{if(!lastLog[l.book]||l.date>lastLog[l.book])lastLog[l.book]=l.date});
 const R=B.filter(b=>b.status==='reading').sort((a,b)=>String(lastLog[b.id]||b.started||'').localeCompare(String(lastLog[a.id]||a.started||'')));
 const ccb=C.cur&&(C.books||[]).find(x=>x.k===C.cur),cb0=ccb&&B.find(x=>frMatch(ccb,x)&&x.status==='reading');const cbk=cb0||R[0];
 const cur=cbk?{t:cbk.title,pg:cbk.page||0,tot:cbk.pages||0,p:frPctF(cbk),k:((C.books||[]).find(x=>frMatch(x,cbk))||{}).k||'',au:cbk.format==='audio'?1:0}:null;
 const set=new Set(L.map(l=>l.date));let st=0,d=new Date();if(!set.has(ymd(d)))d.setDate(d.getDate()-1);while(set.has(ymd(d))){st++;d.setDate(d.getDate()-1)}
 const g={},keep=S.active;try{S.active=pid;(S.cgoals&&S.cgoals[pid]||[]).filter(x=>x.club===c).forEach(x=>{const r=goalProg(x);g[x.cg]=[Math.round(r.v*10)/10,x.n]})}finally{S.active=keep}
 const yr=new Date().getFullYear()+'',done=B.filter(b=>b.status==='done'&&String(b.finished||'').startsWith(yr)).length;
 const lr=L.reduce((m,l)=>l.date>m?l.date:m,'');
 const obj={n:p.name,a:p.photo?'':(p.ava||'🙂'),ph:p.photo&&p.photo.length<60000?p.photo:'',days,books,cur,st,g,yd:done,lr,seen:Math.max(0,...Object.entries(FRSEEN).filter(([x])=>x===c||x.startsWith(c+'/')).map(([,v])=>v||0))};
 const j=JSON.stringify(obj);if(FR.lastPub[c]===j)return;FR.lastPub[c]=j;obj.upd=Date.now();
 // события в чат: начал(а), половина, дочитал(а)
 const prev=((FR.prog[c]||{})[FR.uid]||{}).books||{};if(FR.prog[c]&&(FR.prog[c][FR.uid]||Object.keys(FR.prog[c]).length))Object.entries(books).forEach(([k,v])=>{const o=prev[k],cb=frCB(c,k);if(!cb)return;
  if(v.st==='done'&&(!o||o.st!=='done'))frSys(c,`🎉 ${p.name} дочитал(а) «${cb.t}»${v.rt?' · оценка '+v.rt+' ⭐':''}`);
  else if(o&&o.p<50&&v.p>=50&&v.st!=='done')frSys(c,`🏃 ${p.name} на середине «${cb.t}»`)});
 F.setDoc(frRef('clubs',c,'prog',FR.uid),obj).catch(e=>{FR.lastPub[c]='';console.log('prog',e)})}catch(e){console.log('pub',e)}})}
function frSys(c,tx){const F=frFS();F.addDoc(frCol('clubs',c,'msgs'),{u:FR.uid,ty:'sys',tx,t:Date.now()}).catch(()=>{})}

// ---------- цели клуба в личных целях ----------
function frMirror(){if(!S)return;S.frx=S.frx||{m:[],x:[]};const X=S.frx;let ch=false;const live=new Set();
 Object.values(FR.clubs).forEach(C=>{const pid=frPid(C.id);S.cgoals=S.cgoals||{};const list=S.cgoals[pid]=S.cgoals[pid]||[];
  (C.goals||[]).forEach(g=>{if(!(g.who==='all'||g.who===FR.uid))return;const id='cg_'+g.id;live.add(id);
   const ex=list.find(x=>x.id===id);if(ex)return;if(X.m.includes(id)){if(!X.x.includes(id)){X.x.push(id);ch=true}return}if(X.x.includes(id))return;
   const by=g.by===FR.uid?'':' · 🤝 '+(frMember(C.id,g.by).n||'друг');
   list.push({id,cg:g.id,club:C.id,m:g.m,n:g.n,rep:g.rep||'',per:g.rep||'custom',how:g.rep?'rep':'now',from:g.from||today(),to:g.to||today(),bk:g.bk||null,title:(C.emo||'🤝')+' '+g.title+by});X.m.push(id);ch=true})});
 Object.keys(S.cgoals||{}).forEach(pid=>{const L=S.cgoals[pid];if(!Array.isArray(L))return;for(let i=L.length-1;i>=0;i--){const g=L[i];if(g&&g.club&&FR.clubs[g.club]&&!live.has(g.id)){L.splice(i,1);ch=true}}});
 if(ch)save()}
function frGoalInfo(g){const C=frClub(g.club);openSheet(`<h2 style="margin-top:8px">${esc(g.title)}</h2><p class="mut">Цель из клуба ${C?esc((C.emo||'')+' «'+C.name+'»'):''}. Её прогресс видят друзья в клубе.</p>
 <button class="btn full" data-fr="openclub" data-c="${esc(g.club)}" data-v="goals">Открыть цели клуба</button><button class="btn ghost full" style="margin-top:8px" data-fr="gdrop" data-id="${esc(g.id)}">Убрать из моих целей</button>`)}

// ---------- экраны ----------
function vFriends(){
 if(FR.openAfter&&FR.clubs[FR.openAfter]){FR.cur=FR.openAfter;FR.view='chat';FR.openAfter=null}
 const u=frUser();
 if(!u)return head('друзья')+`<div class="card"><h3>🤝 Читательские клубы</h3><p>Читайте вместе с сестрой, подругой, друзьями: общие книги и цели, прогресс друг друга, чат без спойлеров.</p><p class="mut">Клубы хранятся в облаке, поэтому нужен вход в аккаунт.</p><button class="btn full" data-fr="login">Войти</button></div>`;
 if(FR.cur&&FR.clubs[FR.cur])return vClub(FR.cur);
 const ids=Object.keys(FR.clubs).sort((a,b)=>frLastT(b)-frLastT(a));
 const err=FR.err==='permission-denied'?`<div class="card frwarn">⚠️ Облако пока не пускает в клубы. Нужно один раз обновить правила базы в Firebase (инструкция у Алёны).</div>`:'';
 return head('друзья')+err+(ids.length?ids.map(frClubCard).join(''):`<div class="card frintro"><h3>🤝 Читательские клубы</h3>
  <ul class="frlist"><li>📚 общие книги: кто на какой странице</li><li>🎯 цели друг другу и общие цели клуба</li><li>💬 чат без спойлеров: сообщение с дальних страниц размыто, пока не дочитаешь</li><li>🎤 голосовые, фото, стикеры, цитаты-карточки, опросы, файлы книг</li><li>📈 графики: кто сколько читал за неделю и месяц</li></ul>
  <p class="mut">Всё, что читаете в клубе, идёт в вашу статистику, цели и «Читаю» — это те же ваши книги.</p></div>`)
 +`<div class="row wrap" style="gap:8px"><button class="btn grow" data-fr="new">＋ Новый клуб</button><button class="btn ghost grow" data-fr="code">🔑 Вступить по коду</button></div>`
 +frNotifCard();
}
const frLastT=c=>{const L=FR.msgs[c]||[];return L.length?L[L.length-1].t:((frClub(c)||{}).t||0)};
function frClubCard(c){const C=frClub(c),n=frUnread(c),L=(FR.msgs[c]||[]).filter(m=>m.ty!=='sys'),last=L[L.length-1],cb=C.cur&&frCB(c,C.cur);
 return `<button class="card frclub" data-fr="openclub" data-c="${c}"><span class="fremo">${esc(C.emo||'📚')}</span><span class="grow"><b>${esc(C.name||'Клуб')}</b>
 <span class="frmembers">${(C.members||[]).map(u=>frAva(c,u,'sm')).join('')}</span>
 ${cb?`<span class="mut">📖 читаем «${esc(cb.t)}»</span>`:''}${last?`<span class="mut frlast">${esc(frName(c,last.u))}: ${esc(frShort(c,last))}</span>`:''}</span>${n?`<i class="frbadge">${n}</i>`:''}</button>`}
const frShort=(c,m)=>!frSpAll()&&m.k&&m.at&&m.u!==FR.uid&&frMyPct(c,m.k)<m.at.p?'🙈 спойлер':({stk:'стикер',img:'📷 фото',voice:'🎤 голосовое',file:'📎 '+((m.bl||{}).name||'файл'),poll:'📊 '+((m.poll||{}).q||'опрос'),quote:'💬 «'+String((m.q||{}).x||'').slice(0,40)+'»',goal:'🎯 '+((m.g||{}).title||'цель'),nudge:'👋 зовёт почитать'})[m.ty]||String(m.tx||'').slice(0,60);
function frNotifCard(){const N=window.Notification,st=N?N.permission:'none',sa=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 return `<details class="card frnote"><summary>🔔 Уведомления</summary><p>Новые сообщения, цели и «зовёт почитать» видны значком на вкладке «Друзья» и всплывают внутри приложения.</p>
 ${st==='granted'?'<p>✓ Уведомления телефона включены: придут, пока Shelfie открыт или недавно свёрнут.</p>':st==='denied'?'<p class="mut">Уведомления запрещены в настройках телефона.</p>':N?`<button class="btn ghost small" data-fr="notif">Включить уведомления телефона</button>`:`<p class="mut">${sa?'Этот телефон не даёт уведомления приложению.':'На iPhone уведомления работают, только если Shelfie добавлен на главный экран.'}</p>`}
 <p class="mut" style="font-size:13px">Когда приложение полностью закрыто, оно само не разбудит телефон: для этого нужен платный сервер. Поэтому после цели или «позвать почитать» можно одним нажатием отправить напоминание в WhatsApp или Telegram.</p></details>`}

function vClub(c){const C=frClub(c),v=FR.view,own=C.owner===FR.uid;if(v!=='chat')document.body.classList.remove('frmini');
 const tabs=[['chat','💬 Чат'],['books','📚 Книги'],['goals','🎯 Цели'],['stats','📈 Прогресс'],['club','⚙️ Клуб']];
 return `<div class="head frhead"><button class="frback" data-fr="back" aria-label="Все клубы">‹ клубы</button><h1>${esc(C.emo||'📚')} ${esc(C.name||'клуб')}</h1></div>
 <div class="frwho" id="frwho">${(C.members||[]).map(u=>{const P=(FR.prog[c]||{})[u]||{},cu=P.cur,zz=u!==FR.uid&&frNagInfo(c,u).dd>=3;return `<button class="frmem" data-fr="member" data-u="${u}" title="${esc(frName(c,u))}">${frAva(c,u)}${zz?'<i class="frzz">💤</i>':P.st?`<i class="frst">${P.st}🔥</i>`:''}<b>${esc(frName(c,u))}</b><small>${cu?(cu.au?'🎧 ':'')+(cu.au?Math.round(cu.p)+'%':'стр. '+cu.pg):'—'}</small></button>`}).join('')}</div>
 <div class="sub frsub">${tabs.map(([k,t])=>`<button class="${v===k?'on':''}" data-fr="view" data-v="${k}">${t}${k==='chat'&&frUnread(c)&&v!=='chat'?` <i class="frbadge">${frUnread(c)}</i>`:''}</button>`).join('')}</div>`
 +(v==='books'?frBooksV(c):v==='goals'?frGoalsV(c):v==='stats'?frStatsV(c):v==='club'?frClubV(c,own):frChatV(c));
}

// ---------- чат ----------
function frHintOnce(){if(FR.hintOk)return true;try{if(localStorage.getItem('fr_hint1'))return false;localStorage.setItem('fr_hint1','1')}catch(e){}FR.hintOk=true;return true}
function frChsHTML(c){const C=frClub(c),k=frCh(c);
 const chs=[['','💬 Общий'],...(C.books||[]).slice().sort((a,b)=>(b.k===C.cur)-(a.k===C.cur)).map(x=>[x.k,'📖 '+x.t])];
 return chs.map(([x,t])=>{const n=x===k?0:frUnreadCh(c,x);return `<button class="chip ${x===k?'on':''}" data-fr="chat" data-k="${x}">${esc(t.length>26?t.slice(0,25)+'…':t)}${n?` <i class="frbadge">${n}</i>`:''}</button>`}).join('')}
const frSptHTML=()=>`<button class="chip frspt ${frSpAll()?'on':''}" data-fr="spall" aria-label="Спойлеры"><span>${frSpAll()?'👀 видны':'🙈 скрыты'}</span><small>спойлеры</small></button>`;
function frChatV(c){const C=frClub(c),k=frCh(c),cb=k&&frCB(c,k),my=cb&&frMyBook(c,cb);
 setTimeout(()=>{frDrawMsgs(true);frSeen(c);const a=$('.frchs .on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'center'})},0);
 return `<div class="frchat"><div class="frchrow"><div class="frchs">${frChsHTML(c)}</div><span id="frspt">${frSptHTML()}</span></div>
 <div id="frpinbox">${frPinHTML(C)}</div><div id="selbar"></div><div id="frmsgs" class="frmsgs"></div>
 <div class="frcomp">${FR.reply&&FR.reply.c===c?`<div class="frreply">↩︎ ${esc(FR.reply.n)}: ${esc(FR.reply.tx)}<button data-fr="noreply" aria-label="Не отвечать">×</button></div>`:''}
 ${cb&&!my?`<div class="frnob"><span class="mut">Этой книги нет у тебя в «Читаю», поэтому твои сообщения уйдут без пометки страницы.</span><button class="chip" data-fr="join" data-k="${k}">＋ Читаю тоже</button></div>`:''}
 <div id="frrec" class="frrec" hidden></div>
 <div class="frbar" id="frbar"><button data-fr="attach" aria-label="Прикрепить">＋</button><button data-fr="panel" data-p="emo" aria-label="Смайлики">😊</button><textarea id="frtx" rows="1" placeholder="${cb?'Про «'+esc(cb.t.slice(0,24))+'»…':'Сообщение'}" maxlength="4000"></textarea><button data-fr="mic" id="frmic" aria-label="Голосовое">🎤</button><button data-fr="send" class="frsend" aria-label="Отправить">➤</button></div>
 <div id="frpanel" class="frpanel" ${FR.panel?'':'hidden'}>${FR.panel?frPanelHTML(c):''}</div>
 ${my&&frHintOnce()?`<p class="frhint">🙈 Сообщения в чате книги помечаются твоей страницей. Кто ещё не дошёл, увидит их размытыми.</p>`:''}</div></div>`}
function frDrawMsgs(force){const el=$('#frmsgs'),c=FR.cur;if(!el||!c)return;const near=force||el.scrollHeight-el.scrollTop-el.clientHeight<120;
 const k=frCh(c),cb=k&&frCB(c,k),L=(FR.msgs[c]||[]).filter(m=>frChOf(c,m)===k);let h='',prev=null;
 if(!L.length)h=cb?`<div class="frempty">Здесь обсуждаем «${esc(cb.t)}» 📖<br>Пишите смело: если кто-то ещё не дочитал до вашей страницы, он увидит сообщение размытым.</div>`:`<div class="frempty">Здесь пока тихо. Напишите первое сообщение, отправьте стикер или голосовое 🎤</div>`;
 L.forEach(m=>{h+=frMsgHTML(c,m,prev);prev=m});el.innerHTML=h;
 el.querySelectorAll('[data-frauto]').forEach(x=>frLoadInto(c,x));
 {const cs=$('.frchs');if(cs){const h=frChsHTML(c);if(cs.innerHTML!==h)cs.innerHTML=h}}{const pb=$('#frpinbox');if(pb){const h=frPinHTML(frClub(c));if(pb.innerHTML!==h)pb.innerHTML=h}}frFit();if(near)el.scrollTop=el.scrollHeight}
// высота чата: ровно до низа экрана, поле ввода целиком видно (с учётом полоски iPhone)
function frKbOn(){const a=document.activeElement;return !!a&&a.id==='frtx'&&!!$('#frmsgs')&&(matchMedia('(pointer:coarse)').matches||(window.visualViewport&&visualViewport.height<innerHeight-120))}
function frFit(){const el=$('#frmsgs'),cp=$('.frcomp'),ch=$('.frchat');if(!el||!cp||!ch)return;const V=window.visualViewport,vh=V?V.height:innerHeight;
 const kb=frKbOn();document.body.classList.toggle('frkb',kb);
 if(kb){ch.style.top=Math.round(V?V.offsetTop:0)+'px';ch.style.height=Math.round(vh)+'px';el.style.height='';return}
 ch.style.top='';ch.style.height='';
 const top=el.getBoundingClientRect().top+scrollY;el.style.height=Math.max(220,Math.round(vh-top-cp.offsetHeight-14))+'px'}
function frKbFit(){const el=$('#frmsgs');if(!el)return;const near=el.scrollHeight-el.scrollTop-el.clientHeight<160;frFit();if(near)el.scrollTop=el.scrollHeight}
document.addEventListener('focusin',e=>{if(e.target&&e.target.id==='frtx'){const el=$('#frmsgs');const near=el&&el.scrollHeight-el.scrollTop-el.clientHeight<160;frFit();if(near)el.scrollTop=el.scrollHeight;[60,250,500,800].forEach(t=>setTimeout(frKbFit,t))}});
document.addEventListener('focusout',e=>{if(e.target&&e.target.id==='frtx')setTimeout(()=>{if(frKbOn())return;const el=$('#frmsgs');const near=el&&el.scrollHeight-el.scrollTop-el.clientHeight<160;document.body.classList.remove('frkb');frFit();if(near&&el)el.scrollTop=el.scrollHeight},150)});
document.addEventListener('scroll',e=>{const el=e.target;if(!el||el.id!=='frmsgs')return;const st=el.scrollTop,last=FR.lastST||0;FR.lastST=st;const app=document.body;
 const bottom=el.scrollHeight-st-el.clientHeight<40;let col=app.classList.contains('frmini');
 if(st<last-6&&!bottom)col=true;else if(bottom)col=false;
 if(col!==app.classList.contains('frmini')){app.classList.toggle('frmini',col);const keep=el.scrollHeight-el.scrollTop;frFit();el.scrollTop=el.scrollHeight-keep;setTimeout(()=>{const k=el.scrollHeight-el.scrollTop;frFit();el.scrollTop=el.scrollHeight-k},260)}},true);
if(window.visualViewport)visualViewport.addEventListener('scroll',()=>{if(document.body.classList.contains('frkb'))frFit()});
// смахнуть клавиатуру: протянуть ленту сообщений вниз
{let y0=null;document.addEventListener('touchstart',e=>{y0=document.body.classList.contains('frkb')&&e.target.closest&&e.target.closest('.frchat')&&!e.target.closest('textarea')?e.touches[0].clientY:null},{passive:true});
 document.addEventListener('touchmove',e=>{if(y0===null)return;if(e.touches[0].clientY-y0>40){y0=null;const x=$('#frtx');if(x)x.blur()}},{passive:true})}
addEventListener('resize',()=>{const el=$('#frmsgs');const near=el&&el.scrollHeight-el.scrollTop-el.clientHeight<120;frFit();if(near&&el)el.scrollTop=el.scrollHeight});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if($('#frmsgs'))frKbFit()});
// свайп влево по сообщению = ответить
(()=>{let S0=null;
 document.addEventListener('touchstart',e=>{const b=e.target.closest&&e.target.closest('#frmsgs .frbub');if(!b||e.touches.length>1){S0=null;return}S0={b,m:b.closest('.frm'),x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,on:false}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!S0)return;const t=e.touches[0],dx=t.clientX-S0.x,dy=t.clientY-S0.y;
  if(!S0.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){S0=null;return}if(dx<-10&&Math.abs(dx)>Math.abs(dy)*1.3)S0.on=true;else return}
  S0.dx=Math.max(-90,Math.min(0,dx));S0.m.style.transform=`translateX(${S0.dx}px)`;S0.m.classList.toggle('frswipe',S0.dx<-55)},{passive:true});
 document.addEventListener('touchend',()=>{if(!S0)return;const s=S0;S0=null;if(!s.on)return;s.m.style.transition='transform .2s';s.m.style.transform='';setTimeout(()=>{s.m.style.transition='';s.m.classList.remove('frswipe')},220);
  if(s.dx<-55){FR.noClick=Date.now();const id=s.b.dataset.id,m=frMsg(id);if(!m||!FR.cur)return;FR.reply={c:FR.cur,id:m.id,n:frName(FR.cur,m.u),tx:frShort(FR.cur,m)};frReplyUI();try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}},{passive:true});
 document.addEventListener('touchcancel',()=>{if(S0&&S0.m)S0.m.style.transform='';S0=null},{passive:true})})();
function frReplyUI(){const cp=$('.frcomp');if(!cp)return;let r=cp.querySelector('.frreply');if(r)r.remove();if(FR.reply&&FR.reply.c===FR.cur)cp.insertAdjacentHTML('afterbegin',`<div class="frreply">↩︎ ${esc(FR.reply.n)}: ${esc(FR.reply.tx)}<button data-fr="noreply" aria-label="Не отвечать">×</button></div>`);frFit();const x=$('#frtx');if(x)x.focus()}
function frMsgHTML(c,m,prev){
 if(m.ty==='sys')return `<div class="frsys">${esc(m.tx)}</div>`;
 const mine=m.u===FR.uid,P=(FR.prog[c]||{})[m.u]||{},grp=!prev||prev.u!==m.u||prev.ty==='sys'||m.t-prev.t>6e5;
 let hd='';if(grp){const cu=P.cur,cb=m.k&&P.books&&P.books[m.k];const now=cb?(cb.st==='done'?'дочитал(а)':`сейчас на ${cb.pg} стр.`):cu?(cu.au?'слушает':'сейчас на '+cu.pg+' стр.')+(cu.t?' «'+cu.t.slice(0,24)+'»':''):'';
  hd=`<div class="frmh ${mine?'me':''}">${mine?'':frAva(c,m.u,'sm')}<b style="color:${frCol8(c,m.u)}">${esc(mine?'Я':frName(c,m.u))}</b>${now?`<span class="frnow">· ${esc(now)}</span>`:''}<span class="frt">${frTime(m.t)}</span></div>`}
 let body='';
 if(m.ty==='stk')body=`<img class="frstk" alt="стикер" src="${esc(frStkSrc(c,m.s))}">`;
 else if(m.ty==='img')body=`<button class="frimg" data-fr="viewimg" data-id="${m.id}"><img alt="фото" data-frauto="${esc(m.bl.id)}" data-n="${m.bl.n}" data-mime="${esc(m.bl.mime)}" style="aspect-ratio:${m.bl.w||4}/${m.bl.h||3}"></button>${m.tx?`<div class="frtx">${frLink(m.tx)}</div>`:''}`;
 else if(m.ty==='voice')body=`<button class="frvoice" data-fr="play" data-id="${m.id}"><span class="frpl" data-frauto="${esc(m.bl.id)}" data-n="${m.bl.n}" data-mime="${esc(m.bl.mime)}" data-audio="1">▶</span><span class="frwave">${'<i></i>'.repeat(18)}</span><span>${frDur(m.dur)}</span></button>`;
 else if(m.ty==='file'){const isB=/\.(epub|fb2|fb2\.zip|pdf|txt|zip)$/i.test(m.bl.name||'');body=`<div class="frfile"><span class="frfi">${isB?'📚':'📎'}</span><span class="grow"><b>${esc(m.bl.name)}</b><small>${frSize(m.bl.size)}</small></span></div><div class="row" style="gap:6px;margin-top:6px">${isB&&!kid()?`<button class="btn small" data-fr="bookin" data-id="${m.id}">📚 В мою читалку</button>`:''}<button class="btn ghost small" data-fr="dl" data-id="${m.id}">Открыть</button></div>${m.tx?`<div class="frtx">${frLink(m.tx)}</div>`:''}`}
 else if(m.ty==='quote'){const q=m.q||{};body=`<div class="frquote" style="--qc:${esc(q.col||'#f4e7c9')}"><p>${esc(q.x)}</p><footer>${esc(q.b||'')}${q.a?' · '+esc(q.a):''}${q.pg?' · стр. '+esc(q.pg):''}</footer></div><button class="linkbtn" data-fr="qimg" data-id="${m.id}">🖼 картинкой</button>${q.save!==false&&!mine?` <button class="linkbtn" data-fr="qsave" data-id="${m.id}">♡ себе в цитаты</button>`:''}`}
 else if(m.ty==='poll'){const p=m.poll||{},V=m.votes||{},tot=Object.keys(V).length,my=V[FR.uid]||[];body=`<div class="frpoll"><b>📊 ${esc(p.q)}</b>${(p.o||[]).map((o,i)=>{const n=Object.values(V).filter(a=>a.includes(i)).length,f=tot?Math.round(n/tot*100):0;return `<button class="${my.includes(i)?'on':''}" data-fr="vote" data-id="${m.id}" data-i="${i}" style="--f:${f}%"><span>${my.includes(i)?'✓ ':''}${esc(o)}</span><small>${n?Object.entries(V).filter(([u,a])=>a.includes(i)).map(([u])=>esc(frName(c,u))).join(', '):''}</small><em>${f}%</em></button>`}).join('')}<small class="mut">${p.multi?'можно несколько · ':''}${tot} ${tot===1?'голос':tot>1&&tot<5?'голоса':'голосов'}</small></div>`}
 else if(m.ty==='goal'){const g=m.g||{},to=g.who==='all'?'всем':g.who===FR.uid?'тебе':frName(c,g.who);body=`<div class="frgoal">🎯 <b>${esc(g.title)}</b><small>${esc(frName(c,m.u))} → ${esc(to)}${g.to&&!g.rep?' · до '+dm(g.to):''}</small>${g.who===FR.uid||g.who==='all'?'<small>✓ Добавлено в «Цели → Мои цели»</small>':''}</div>${m.tx?`<div class="frtx">${frLink(m.tx)}</div>`:''}`}
 else if(m.ty==='nudge')body=`<div class="frnudge">👋 <b>${esc(mine?'Ты зовёшь':frName(c,m.u)+' зовёт')} ${m.to==='all'?'всех':m.to===FR.uid?'тебя':esc(frName(c,m.to))} почитать!</b>${m.tx?`<span>${esc(m.tx)}</span>`:''}</div>`;
 else body=`<div class="frtx ${/^\p{Extended_Pictographic}{1,3}$/u.test(String(m.tx||'').replace(/️/g,'').trim())?'big':''}">${frLink(m.tx)}</div>`;
 const cb=m.k&&frCB(c,m.k);const tag=cb?`<div class="frbook">📖 «${esc(cb.t)}»${m.at?' · стр. '+m.at.pg+(m.at.p!=null?' ('+Math.round(m.at.p)+'%)':''):''}</div>`:'';
 const sp=!frSpAll()&&!mine&&m.k&&m.at&&!FR.open[m.id]&&frMyPct(c,m.k)<m.at.p;
 const re=m.re?`<div class="frre">↩︎ <b>${esc(m.re.n)}</b> ${esc(m.re.tx)}</div>`:'';
 const R=m.r||{},cnt={};Object.entries(R).forEach(([u,e])=>{(cnt[e]=cnt[e]||[]).push(u)});
 const rx=Object.keys(cnt).length?`<div class="frrx ${mine?'me':''}">${Object.entries(cnt).map(([e,us])=>`<button class="${us.includes(FR.uid)?'on':''}" data-fr="react" data-id="${m.id}" data-e="${e}" title="${esc(us.map(u=>frName(c,u)).join(', '))}">${e}${us.length>1?' '+us.length:''}</button>`).join('')}</div>`:'';
 const plain=['stk'].includes(m.ty);
 const selc=FR.sel?`<span class="frchk ${FR.sel.has(m.id)?'on':''}">${FR.sel.has(m.id)?'✓':''}</span>`:'';
 return `${hd}<div class="frm ${mine?'me':''} ${plain?'plain':''} ${FR.sel?'selm':''}" id="m_${m.id}">${selc}<div class="frbub" data-fr="msg" data-id="${m.id}" role="button">${re}${sp?`<div class="frsp"><div class="frspin">${body}</div><span class="frspl">🙈 Спойлер со стр. ${m.at.pg} (${Math.round(m.at.p)}%)<br><small>У тебя ${Math.round(frMyPct(c,m.k))}%. Нажми, чтобы открыть</small></span></div>`:body}${tag}${m.ed?'<div class="frbook">изменено</div>':''}</div>${rx}</div>`}
const frLink=t=>esc(t||'').replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u}</a>`).replace(/\n/g,'<br>');
const frDur=s=>Math.floor((s||0)/60)+':'+pad(Math.round(s||0)%60);
const FR_STK=Object.values(EMO).filter((v,i,A)=>A.indexOf(v)===i&&!/^3[2-5]-|^1f1/.test(v));
const FR_EMOJI=(()=>{const seen=new Set();return Object.keys(EMO).filter(k=>{const v=EMO[k];if(seen.has(v)||/^3[2-5]-/.test(v))return false;seen.add(v);return true})})();
const frStkSrc=(c,s)=>{s=String(s||'');if(s.startsWith('e:'))return 'emo/'+s.slice(2)+'.webp';if(s.startsWith('c:')){const x=(FR.stk[c]||{})[s.slice(2)];return x?x.d:''}return ''};
function frPanelHTML(c){const p=FR.panel,my=Object.entries(FR.stk[c]||{}).sort((a,b)=>(b[1].t||0)-(a[1].t||0));
 return `<div class="seg mini" style="margin-bottom:8px">${[['emo','😊 Смайлики'],['stk','🎁 Стикеры'],['own','✂️ Наши']].map(([k,t])=>`<button class="${p===k?'on':''}" data-fr="panel" data-p="${k}">${t}</button>`).join('')}</div>`
 +(p==='emo'?`<div class="fremo-grid">${FR_EMOJI.map(e=>`<button data-fr="emoji" data-e="${e}">${e}</button>`).join('')}</div>`
 :p==='stk'?`<div class="frstk-grid">${FR_STK.map(v=>`<button data-fr="stk" data-s="e:${v}"><img alt="" loading="lazy" src="emo/${v}.webp"></button>`).join('')}</div>`
 :`<div class="frstk-grid"><label class="frstkadd">＋<small>свой</small><input type="file" accept="image/*" data-frfile="stk" hidden></label>${my.map(([id,x])=>`<button data-fr="stk" data-s="c:${id}"><img alt="" src="${esc(x.d)}"></button>`).join('')}</div><p class="mut" style="font-size:13px">Свой стикер: любая картинка или фото. Он появится у всех в клубе. Удалить свой — нажать на стикер в чате.</p>`)}
async function frSend(c,o){const F=frFS(),C=frClub(c);if(!F||!C)return;const m={u:FR.uid,t:Date.now(),ty:'text',...o};
 const ch=o.ch!==undefined?o.ch:frCh(c);if(ch)m.ch=ch;else delete m.ch;const k=o.k!==undefined&&o.k!==''?o.k:ch;if(k&&!['nudge','goal','sys'].includes(m.ty)){const b=frMyBook(c,frCB(c,k));if(b){m.k=k;m.at={pg:b.page||0,p:frPctF(b)}}}else delete m.k;
 if(FR.reply&&FR.reply.c===c&&!o.noReply){m.re={id:FR.reply.id,n:FR.reply.n,tx:FR.reply.tx.slice(0,80)};FR.reply=null;const r=$('.frreply');if(r)r.remove()}delete m.noReply;
 try{await F.addDoc(frCol('clubs',c,'msgs'),m)}catch(e){frBusy('Не отправилось: '+(e.code||e.message||e))}}
async function frUpload(c,blob,meta){const F=frFS(),id=frCode(14),u8=new Uint8Array(await blob.arrayBuffer()),n=Math.max(1,Math.ceil(u8.length/FR_CHUNK));
 for(let i=0;i<n;i++){if(n>1)frBusy(`Отправляю… ${Math.round(i/n*100)}%`);await F.setDoc(frRef('clubs',c,'blobs',id+'_'+i),{d:F.Bytes.fromUint8Array(u8.subarray(i*FR_CHUNK,(i+1)*FR_CHUNK)),i,n,by:FR.uid,t:Date.now()})}
 const t=$('#frtoast');if(t)t.remove();const url=URL.createObjectURL(blob);FR.blob[id]=url;FR.bb[id]=blob;return {id,n,mime:blob.type||meta.mime||'application/octet-stream',size:u8.length,...meta}}
async function frBlob(c,bl){if(FR.blob[bl.id])return FR.blob[bl.id];if(FR.loading[bl.id])return FR.loading[bl.id];
 return FR.loading[bl.id]=(async()=>{const F=frFS(),parts=[];for(let i=0;i<bl.n;i++){const s=await F.getDoc(frRef('clubs',c,'blobs',bl.id+'_'+i));if(!s.exists())throw new Error('файл не найден');parts.push(s.data().d.toUint8Array())}
  const url=URL.createObjectURL(new Blob(parts,{type:bl.mime||''}));FR.blob[bl.id]=url;FR.bb[bl.id]=new Blob(parts,{type:bl.mime||''});return url})().finally(()=>{delete FR.loading[bl.id]})}
function frLoadInto(c,x,k=0){const bl={id:x.dataset.frauto,n:+x.dataset.n||1,mime:x.dataset.mime},w=x.tagName==='IMG'&&x.closest('.frimg');if(w){w.classList.add('ld');w.classList.remove('err')}
 frBlob(c,bl).then(u=>{if(x.tagName==='IMG'){x.onload=()=>{if(w)w.classList.remove('ld')};x.onerror=()=>{delete FR.blob[bl.id];if(w){w.classList.remove('ld');w.classList.add('err')}};x.src=u}else x.classList.add('ok')})
 .catch(()=>{if(k<3&&x.isConnected)return setTimeout(()=>frLoadInto(c,x,k+1),1500*(k+1));if(w){w.classList.remove('ld');w.classList.add('err')}})}
const frMsg=id=>(FR.msgs[FR.cur]||[]).find(m=>m.id===id);

// голосовые: запись (iPhone — AAC/mp4, Android — mp4 или webm/opus), до 2 минут
async function frRecStart(){if(FR.rec)return;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)return frBusy('Этот браузер не умеет записывать голос. Обновите телефон или напишите текстом.');
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){return frBusy('Нет доступа к микрофону. Разрешите его в настройках браузера.')}
 const mt=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/aac','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
 let r;try{r=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:32000}:{audioBitsPerSecond:32000})}catch(e){r=new MediaRecorder(st)}
 const R=FR.rec={r,st,ch:[],t0:Date.now(),send:false,c:FR.cur,mt};r.ondataavailable=e=>{if(e.data&&e.data.size)R.ch.push(e.data)};
 r.onstop=async()=>{st.getTracks().forEach(t=>t.stop());clearInterval(R.iv);FR.rec=null;frRecUI();if(!R.send)return;const dur=(Date.now()-R.t0)/1000;if(dur<0.8)return;
  const blob=new Blob(R.ch,{type:(r.mimeType||mt||'audio/mp4').split(';')[0]});if(blob.size>FR_LIMIT)return frBusy('Слишком длинное голосовое');
  try{const bl=await frUpload(R.c,blob,{name:'voice'});await frSend(R.c,{ty:'voice',bl,dur:Math.round(dur)})}catch(e){frBusy('Не отправилось: '+(e.code||e.message||e))}};
 r.start(1000);R.iv=setInterval(()=>{const s=(Date.now()-R.t0)/1000;const el=$('#frrect');if(el)el.textContent=frDur(s);if(s>=120)frRecStop(true)},250);frRecUI()}
function frRecStop(send){const R=FR.rec;if(!R)return;R.send=send;try{R.r.requestData&&R.r.requestData()}catch(e){}try{R.r.stop()}catch(e){}}
function frRecUI(){const bar=$('#frbar'),rc=$('#frrec');if(!bar||!rc)return;if(FR.rec){bar.hidden=true;rc.hidden=false;rc.innerHTML=`<span class="frdot"></span><b id="frrect">0:00</b><span class="mut grow">запись… до 2 минут</span><button class="btn ghost small" data-fr="recx">Отмена</button><button class="btn small" data-fr="recok">Отправить ➤</button>`}else{bar.hidden=false;rc.hidden=true;rc.innerHTML=''}}
function frPlay(id){const m=frMsg(id);if(!m)return;const url=FR.blob[m.bl.id];const a=FR.audio=FR.audio||new Audio();
 if(FR.playing===id&&!a.paused){a.pause();return frPlayUI(null)}
 if(!url){frBlob(FR.cur,m.bl).then(()=>frBusy('Голосовое загружено — нажмите ещё раз'));return}
 a.src=url;a.onended=()=>frPlayUI(null);a.play().then(()=>frPlayUI(id)).catch(e=>frBusy('Не получилось включить звук: '+(e.message||e)))}
function frPlayUI(id){FR.playing=id;document.querySelectorAll('.frvoice').forEach(b=>{b.classList.toggle('on',b.dataset.id===id);const s=b.querySelector('.frpl');if(s)s.textContent=b.dataset.id===id?'⏸':'▶'})}

// фото: сжать до 1280 px
function frImgBlob(file,max=1280,q=.78,type='image/jpeg'){return new Promise((ok,no)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const r=Math.min(1,max/Math.max(img.width,img.height)),w=Math.round(img.width*r),h=Math.round(img.height*r),cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');if(type!=='image/jpeg')x.clearRect(0,0,w,h);else{x.fillStyle='#fff';x.fillRect(0,0,w,h)}x.drawImage(img,0,0,w,h);URL.revokeObjectURL(url);cv.toBlob(b=>b?ok({b,w,h,cv}):no(new Error('картинка')),type,q)};img.onerror=()=>no(new Error('Не получилось открыть картинку'));img.src=url})}
async function frFile(kind,file){const c=FR.cur;if(!c||!file)return;closeSheet();
 try{if(kind==='img'){const {b,w,h}=await frImgBlob(file);const bl=await frUpload(c,b,{name:'photo.jpg',w,h});await frSend(c,{ty:'img',bl})}
  else if(kind==='stk'){const {cv}=await frImgBlob(file,240,.85,'image/png');let d=cv.toDataURL('image/webp',.8);if(!d.startsWith('data:image/webp'))d=cv.toDataURL('image/png');if(d.length>300000)return frBusy('Картинка слишком большая');
   const F=frFS(),id=frCode(10);await F.setDoc(frRef('clubs',c,'stk',id),{d,by:FR.uid,t:Date.now()});FR.panel='own';await frSend(c,{ty:'stk',s:'c:'+id});const p=$('#frpanel');if(p)p.innerHTML=frPanelHTML(c)}
  else{if(file.size>FR_LIMIT)return openSheet(`<h2 style="margin-top:8px">Файл слишком большой</h2><p>${esc(file.name)} — ${frSize(file.size)}. В чат можно отправить файл до 5 МБ.</p><p class="mut">Книги FB2 и EPUB обычно меньше. Большие файлы (PDF со сканами) отправьте в мессенджере.</p>`);
   const bl=await frUpload(c,file,{name:file.name.slice(0,140),mime:file.type});await frSend(c,{ty:'file',bl})}}catch(e){frBusy('Не отправилось: '+(e.code||e.message||e))}}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.frfile)return;const f=t.files&&t.files[0];t.value='';if(f)frFile(t.dataset.frfile,f)});

// цитата картинкой
function frQuoteCanvas(q){const W=1080,H=1080,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 x.fillStyle=q.col||'#f4e7c9';x.fillRect(0,0,W,H);x.fillStyle='rgba(0,0,0,.06)';x.font='700 420px Lora,Georgia,serif';x.fillText('“',40,380);
 x.fillStyle='#2b2b2b';let fs=58;const wrap=s=>{const out=[];String(s).split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(x.measureText(t).width>W-200&&line){out.push(line);line=w}else line=t});out.push(line)});return out};
 let L;do{x.font=`italic 500 ${fs}px Lora,Georgia,serif`;L=wrap(q.x);fs-=4}while(L.length*fs*1.35>H-380&&fs>26);fs+=4;
 const top=(H-L.length*fs*1.35)/2-40;L.forEach((l,i)=>x.fillText(l,100,top+i*fs*1.35+fs));
 x.font='700 36px Nunito,Arial,sans-serif';x.fillStyle='#3e5940';x.fillText(String(q.b||'').slice(0,40),100,H-170);x.font='400 32px Nunito,Arial,sans-serif';x.fillStyle='#555';x.fillText([q.a,q.pg?'стр. '+q.pg:''].filter(Boolean).join(' · ').slice(0,50),100,H-120);
 x.font='800 30px Nunito,Arial,sans-serif';x.fillStyle='rgba(0,0,0,.35)';x.fillText('shelfie',W-220,H-60);return cv}
function frQuoteImg(q){const cv=frQuoteCanvas(q),url=cv.toDataURL('image/png');FR.qfile=null;cv.toBlob(b=>{if(b)FR.qfile=new File([b],'shelfie-quote.png',{type:'image/png'})},'image/png');
 openSheet(`<h2 style="margin-top:8px">Цитата картинкой</h2><img src="${url}" alt="цитата" style="width:100%;border-radius:14px"><p class="mut">Можно нажать на картинку и подержать, чтобы сохранить в фото.</p><button class="btn full" data-fr="qshare">📤 Поделиться</button>`)}

// ---------- книги клуба ----------
function frBooksV(c){const C=frClub(c),B=C.books||[];
 return (B.length?B.map(cb=>{const mine=frMyBook(c,cb),isCur=C.cur===cb.k;
  const rows=(C.members||[]).map(u=>{const P=(FR.prog[c]||{})[u]||{},x=(P.books||{})[cb.k];const f=x?x.p:0;return `<div class="frrace"><span class="frrn">${frAva(c,u,'sm')}${esc(frName(c,u))}</span><span class="frbar2"><i style="width:${f}%;background:${frCol8(c,u)}"></i></span><small>${x?(x.st==='done'?'✓'+(x.rt?' '+x.rt+'⭐':''):x.st==='want'?'хочет':x.st==='dropped'?'бросил(а)':x.pg+' стр.'):'—'}</small></div>`}).join('');
  return `<div class="card frbookc ${isCur?'cur':''}"><div class="row" style="align-items:flex-start">${coverHTML({title:cb.t,cover:cb.cv||null,status:mine&&mine.status,page:mine?mine.page:0,pages:mine?mine.pages:1})}<div class="grow"><b>${esc(cb.t)}</b><div class="mut">${esc(cb.a||'')}</div>${isCur?'<div class="frcur">⭐ читаем сейчас</div>':''}
  <div class="row wrap" style="gap:6px;margin-top:8px">${mine?(mine.status==='reading'?`<button class="btn small" data-timer="${mine.id}">${rdHas(mine)?'📖 Читать':'▶ Читаю'}</button>`:mine.status==='done'?'<span class="mut">✓ прочитано</span>':`<button class="btn small" data-fr="join" data-k="${cb.k}">▶ Начать</button>`)+`<button class="btn ghost small" data-open="${mine.id}">Моя книга</button>`:`<button class="btn small" data-fr="join" data-k="${cb.k}">＋ Читаю вместе</button>`}
  <button class="btn ghost small" data-fr="talk" data-k="${cb.k}">💬 Обсудить</button></div></div></div>
  <div class="frraces">${rows}</div><div class="row" style="gap:12px;margin-top:6px">${isCur?'':`<button class="linkbtn" data-fr="setcur" data-k="${cb.k}">⭐ Сделать текущей</button>`}<button class="linkbtn" data-fr="delbook" data-k="${cb.k}">Убрать из клуба</button></div></div>`}).join(''):`<div class="card"><p>Добавьте книгу, которую читаете вместе. Она появится у вас в «Читаю», а друзья увидят, кто на какой странице.</p></div>`)
 +`<div class="row wrap" style="gap:8px"><button class="btn grow" data-fr="addbook">＋ Книга в клуб</button>${B.length>1?`<button class="btn ghost grow" data-fr="votebook">🗳 Что читаем дальше?</button>`:''}</div>`}
function frAddBookSheet(c){const C=frClub(c),has=x=>(C.books||[]).some(cb=>frMatch(cb,x)),pid=frPid(c);
 const mine=S.books.filter(b=>b.profile===pid&&b.status!=='dropped'&&!has(b)).sort((a,b)=>({reading:0,want:1,done:2}[a.status]-({reading:0,want:1,done:2}[b.status])));
 const lib=RD_LIB.filter(x=>x.g!=='tale'&&!has({title:x.t,lib:x.id}));
 openSheet(`<h2 style="margin-top:8px">Книга в клуб</h2>
 ${mine.length?`<h3>Мои книги</h3><div class="frpick">${mine.slice(0,40).map(b=>`<button data-fr="addmine" data-id="${b.id}">${coverHTML(b)}<span>${esc(b.title)}</span><small class="mut">${{reading:'читаю',want:'хочу',done:'прочитано'}[b.status]||''}</small></button>`).join('')}</div>`:''}
 <h3>Можно читать прямо в Shelfie</h3><div class="frpick">${lib.map(x=>`<button data-fr="addlib" data-id="${x.id}">${coverHTML({title:x.t,cover:'books/'+x.id+'.jpg'})}<span>${esc(x.t)}</span><small class="mut">${esc(x.a.split(' ').slice(-1)[0])}</small></button>`).join('')}</div>
 <h3>Другая книга</h3><input id="frbt" placeholder="Название"><input id="frba" placeholder="Автор" style="margin-top:8px"><input id="frbp" type="number" inputmode="numeric" placeholder="Страниц (можно не писать)" style="margin-top:8px"><button class="btn full" style="margin-top:10px" data-fr="addnew">Добавить</button>
 <p class="mut" style="font-size:13px">Свой файл книги (EPUB, FB2) можно отправить в чат — друзья одним нажатием добавят его в свою читалку.</p>`)}
async function frAddBook(c,cb){const C=frClub(c);if(!C)return;cb.k=frCode(8);cb.by=FR.uid;cb.ts=Date.now();if(cb.cv&&String(cb.cv).startsWith('data:')&&cb.cv.length>40000)cb.cv='';
 const books=[...(C.books||[]),cb];try{await frFS().updateDoc(frRef('clubs',c),{books,...(C.cur?{}:{cur:cb.k})});frSys(c,`📚 ${me().name} добавил(а) книгу «${cb.t}»`);closeSheet();FR.view='books';render()}catch(e){frBusy('Не получилось: '+(e.code||e.message))}}
function frJoinBook(c,k){const cb=frCB(c,k);if(!cb)return;let b=frMyBook(c,cb);const pid=frPid(c);
 if(!b){if(cb.lib){FR.tag[c]=k;rdLibOpen(cb.lib);return}
  b=newBook({title:cb.t,author:cb.a||'',genre:cb.g||'',pages:+cb.pg||300,format:'paper',status:'reading'});b.profile=pid;if(cb.cv)b.cover=cb.cv;if(cb.cat)b.cat=cb.cat;S.books.push(b)}
 else if(b.status!=='reading'){b.status='reading';b.started=b.started||today()}
 FR.tag[c]=k;save();render();rdAppToast('Книга в «Читаю» ✓ Отмечайте чтение как обычно — друзья увидят прогресс')}

// ---------- цели клуба ----------
const FR_GM=[['minutes','⏱','Минуты','мин'],['pages','📄','Страницы','стр.'],['books','📚','Книги','кн.'],['days','🗓','Дни с чтением','дн.'],['cbook','📖','Дочитать книгу','%']];
function frGoalsV(c){const C=frClub(c),G=(C.goals||[]).slice().sort((a,b)=>(b.t||0)-(a.t||0));
 return (G.length?G.map(g=>{const who=g.who==='all'?(C.members||[]):[g.who];const met=FR_GM.find(x=>x[0]===g.m)||FR_GM[0];
  const rows=who.map(u=>{const P=(FR.prog[c]||{})[u]||{},r=(P.g||{})[g.id],v=r?r[0]:0,f=Math.min(100,g.n?v/g.n*100:0);return `<div class="frrace"><span class="frrn">${frAva(c,u,'sm')}${esc(frName(c,u))}</span><span class="frbar2"><i style="width:${f}%;background:${frCol8(c,u)}"></i></span><small>${f>=100?'🏆':g.m==='minutes'?fmtMin(v):Math.round(v)+' '+met[3]}</small></div>`}).join('');
  return `<div class="card"><div class="row"><b class="grow">${met[1]} ${esc(g.title)}</b>${g.by===FR.uid||C.owner===FR.uid?`<button class="linkbtn" data-fr="delgoal" data-id="${g.id}">убрать</button>`:''}</div>
  <div class="mut" style="font-size:13px">${esc(frName(c,g.by))} → ${g.who==='all'?'всем':esc(frName(c,g.who))} · ${g.rep?{day:'каждый день',week:'каждую неделю',month:'каждый месяц',year:'каждый год'}[g.rep]:'до '+dm(g.to)}</div><div class="frraces">${rows}</div>
  ${g.who!==FR.uid?`<button class="linkbtn" data-fr="nudge" data-to="${g.who}">👋 подбодрить</button>`:''}</div>`}).join(''):`<div class="card"><p>Ставьте цели всему клубу или другу: «дочитать к 31 декабря», «20 минут каждый день». Цель сразу появится у человека в «Цели → Мои цели», а здесь будет видно, кто как идёт.</p></div>`)
 +`<button class="btn full" data-fr="addgoal">＋ Цель</button>`}
function frGoalSheet(c){const C=frClub(c),D=FR.gd=FR.gd||{who:'all',m:'minutes',n:20,rep:'day',to:addDays(today(),13),k:(C.cur||'')};
 const B=C.books||[];if(D.m==='cbook'&&!D.k&&B[0])D.k=B[0].k;
 openSheet(`<h2 style="margin-top:8px">Новая цель в клубе</h2><label>Для кого</label><div class="chips">${[['all','👥 Всем'],...(C.members||[]).map(u=>[u,u===FR.uid?'🙋 Себе':frName(c,u)])].map(([k,t])=>`<button class="chip ${D.who===k?'on':''}" data-fr="gd" data-f="who" data-v="${k}">${esc(t)}</button>`).join('')}</div>
 <label>Что</label><div class="chips">${FR_GM.filter(x=>x[0]!=='cbook'||B.length).map(([k,e,t])=>`<button class="chip ${D.m===k?'on':''}" data-fr="gd" data-f="m" data-v="${k}">${e} ${t}</button>`).join('')}</div>
 ${D.m==='cbook'?`<label>Какую книгу</label><div class="chips">${B.map(cb=>`<button class="chip ${D.k===cb.k?'on':''}" data-fr="gd" data-f="k" data-v="${cb.k}">${esc(cb.t)}</button>`).join('')}</div><label for="frgto">К какому дню</label><input id="frgto" type="date" value="${D.to}">`
 :`<label for="frgn">Сколько</label><input id="frgn" type="number" inputmode="numeric" value="${D.n}"><label>За какой срок</label><div class="chips">${[['day','в день'],['week','в неделю'],['month','в месяц'],['year','в год'],['','до даты']].map(([k,t])=>`<button class="chip ${D.rep===k?'on':''}" data-fr="gd" data-f="rep" data-v="${k}">${t}</button>`).join('')}</div>${D.rep===''?`<input id="frgto" type="date" value="${D.to}">`:''}`}
 <label for="frgt">Своими словами (можно не писать)</label><input id="frgt" maxlength="80" placeholder="Например: дочитать до Нового года!" value="${esc(D.title||'')}">
 <button class="btn full" style="margin-top:14px" data-fr="savegoal">Поставить цель</button><p class="mut" style="font-size:13px">Цель появится в «Цели → Мои цели» у ${D.who==='all'?'всех участников':D.who===FR.uid?'вас':'друга'}, её прогресс считается сам по чтению.</p>`)}
async function frSaveGoal(c){const C=frClub(c),D=FR.gd;const gt=$('#frgt'),gn=$('#frgn'),gto=$('#frgto');D.title=(gt&&gt.value||'').trim();if(gn)D.n=Math.max(1,+gn.value||1);if(gto&&gto.value)D.to=gto.value;
 const met=FR_GM.find(x=>x[0]===D.m);const g={id:frCode(8),m:D.m,who:D.who,by:FR.uid,t:Date.now()};
 if(D.m==='cbook'){const cb=frCB(c,D.k);if(!cb)return;g.n=100;g.from=today();g.to=D.to;g.bk={t:cb.t,a:cb.a||'',lib:cb.lib||'',cat:cb.cat||''};g.title=D.title||`Дочитать «${cb.t}» до ${dm(D.to)}`}
 else{g.n=D.n;g.rep=D.rep;if(!D.rep){g.from=today();g.to=D.to}g.title=D.title||`${met[2]}: ${D.m==='minutes'?fmtMin(D.n):D.n+' '+met[3]} ${D.rep?{day:'в день',week:'в неделю',month:'в месяц',year:'в год'}[D.rep]:'до '+dm(D.to)}`}
 try{await frFS().updateDoc(frRef('clubs',c),{goals:frFS().arrayUnion(g)});await frSend(c,{ty:'goal',g,noReply:1,k:'',ch:''})}catch(e){return frBusy('Не получилось: '+(e.code||e.message))}
 FR.gd=null;FR.view='goals';const to=g.who==='all'?'всем':g.who===FR.uid?'':frName(c,g.who);
 if(g.who!==FR.uid)frShareSheet(`Цель поставлена ✓`,`🎯 ${to==='всем'?'Новая цель в клубе':'Я поставила тебе цель'} «${C.name}» в Shelfie: ${g.title}. Открой Shelfie → Друзья 📚`);else{closeSheet();render()}}

// ---------- прогресс и графики ----------
function frStatsV(c){const C=frClub(c),M=C.members||[],n=FR.chP,met=FR.chM,days=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(ymd(d))}
 const val=(u,d)=>{const P=(FR.prog[c]||{})[u]||{},x=(P.days||{})[d];return x?(met==='m'?x[0]:x[1]):0};
 const tot=M.map(u=>({u,v:days.reduce((s,d)=>s+val(u,d),0),dd:days.filter(d=>val(u,d)>0).length})).sort((a,b)=>b.v-a.v),max=Math.max(1,...tot.map(x=>x.v)),sum=tot.reduce((s,x)=>s+x.v,0);
 const fv=v=>met==='m'?fmtMin(v):Math.round(v)+' стр.';
 const dayMax=Math.max(1,...days.map(d=>M.reduce((s,u)=>s+val(u,d),0)));const W=320,H=150,bw=W/n;
 const bars=days.map((d,i)=>{let y=H;return M.map(u=>{const v=val(u,d);if(!v)return '';const h=v/dayMax*(H-14);y-=h;return `<rect x="${i*bw+bw*.15}" y="${y}" width="${bw*.7}" height="${h}" rx="2" fill="${frCol8(c,u)}"><title>${esc(frName(c,u))}: ${fv(v)}, ${dm(d)}</title></rect>`}).join('')}).join('');
 const lbl=days.map((d,i)=>(n<=7||i%5===0||i===n-1)?`<text x="${i*bw+bw/2}" y="${H+14}" text-anchor="middle">${n<=7?['вс','пн','вт','ср','чт','пт','сб'][new Date(d+'T12:00').getDay()]:dm(d)}</text>`:'').join('');
 const yd=M.map(u=>((FR.prog[c]||{})[u]||{}).yd||0),fin=(C.books||[]).reduce((s,cb)=>s+M.filter(u=>((((FR.prog[c]||{})[u]||{}).books||{})[cb.k]||{}).st==='done').length,0);
 const cb=C.cur&&frCB(c,C.cur);
 return `<div class="seg mini" style="margin-bottom:8px">${[[7,'7 дней'],[30,'30 дней']].map(([k,t])=>`<button class="${n===k?'on':''}" data-fr="chp" data-v="${k}">${t}</button>`).join('')}${[['m','Минуты'],['p','Страницы']].map(([k,t])=>`<button class="${met===k?'on':''}" data-fr="chm" data-v="${k}">${t}</button>`).join('')}</div>
 <div class="stats"><div class="stat"><b>${met==='m'?fmtMin(sum):sum}</b>${met==='m'?'вместе':'страниц вместе'}</div><div class="stat"><b>${fin}</b>дочитано книг клуба</div><div class="stat"><b>${Math.max(0,...M.map(u=>((FR.prog[c]||{})[u]||{}).st||0))} 🔥</b>лучшая серия</div></div>
 <div class="card"><h3>🏅 Кто больше читал</h3>${tot.map((x,i)=>`<div class="frrace"><span class="frrn">${i===0&&x.v?'🥇':i===1&&x.v?'🥈':i===2&&x.v?'🥉':''}${frAva(c,x.u,'sm')}${esc(frName(c,x.u))}</span><span class="frbar2"><i style="width:${x.v/max*100}%;background:${frCol8(c,x.u)}"></i></span><small>${fv(x.v)}<br><span class="mut">${x.dd} дн.</span></small></div>`).join('')}</div>
 <div class="card"><h3>📊 По дням</h3><svg class="frchart" viewBox="0 0 ${W} ${H+18}" role="img" aria-label="Чтение по дням">${bars}${lbl}</svg><div class="frleg">${M.map(u=>`<span><i style="background:${frCol8(c,u)}"></i>${esc(frName(c,u))}</span>`).join('')}</div></div>
 ${cb?`<div class="card"><h3>🏁 Гонка: «${esc(cb.t)}»</h3><div class="frtrack">${M.map(u=>{const x=((((FR.prog[c]||{})[u]||{}).books)||{})[cb.k];const f=x?x.p:0;return `<div class="frlane"><span class="frrun" style="left:calc(${f}% - ${f/100*34}px)">${frAva(c,u,'sm')}</span></div>`}).join('')}<div class="frfin">🏁</div></div>
 <p class="mut" style="font-size:13px">${M.map(u=>{const x=((((FR.prog[c]||{})[u]||{}).books)||{})[cb.k];return esc(frName(c,u))+': '+(x?x.st==='done'?'дочитал(а)':Math.round(x.p)+'%':'не начал(а)')}).join(' · ')}</p></div>`:''}
 <div class="card"><h3>📅 В этом году прочитано</h3>${M.map((u,i)=>`<div class="frrace"><span class="frrn">${frAva(c,u,'sm')}${esc(frName(c,u))}</span><span class="frbar2"><i style="width:${yd[i]/Math.max(1,...yd)*100}%;background:${frCol8(c,u)}"></i></span><small>${yd[i]} кн.</small></div>`).join('')}</div>`}

// ---------- настройки клуба ----------
function frClubV(c,own){const C=frClub(c);
 return `<div class="card"><h3>Участники</h3>${(C.members||[]).map(u=>`<div class="row" style="margin:8px 0">${frAva(c,u)}<b class="grow">${esc(frName(c,u))}${u===C.owner?' <small class="mut">создатель</small>':''}</b>${own&&u!==FR.uid?`<button class="linkbtn" data-fr="kick" data-u="${u}">убрать</button>`:''}</div>`).join('')}
 <button class="btn full" data-fr="invite">📤 Пригласить друга</button><div class="frpush" style="margin-top:10px"><span>📣 Позвать друзей в чат:</span>${frMsgrBtns('push')}</div></div>
 <div class="card"><h3>Название</h3><input id="frcn" maxlength="40" value="${esc(C.name||'')}"><div class="chips" style="margin-top:8px">${FR_EMO.map(e=>`<button class="chip ${C.emo===e?'on':''}" data-fr="cemo" data-e="${e}">${e}</button>`).join('')}</div><button class="btn ghost full" data-fr="cname">Сохранить</button></div>
 <div class="card"><h3>🙈 Спойлеры</h3><label class="row" style="gap:10px;align-items:center"><input type="checkbox" data-fr="spall" ${frSpAll()?'checked':''} style="width:auto"><span>Показывать спойлеры сразу</span></label><p class="mut" style="font-size:13px;margin-bottom:0">Сообщения друзей со страниц, до которых вы ещё не дочитали, будут видны без размытия. Настройка ваша личная, действует во всех клубах. Остальным участникам ничего не меняется.</p></div>
 ${frNotifCard()}
 <button class="btn ghost full" data-fr="${own?'delclub':'leave'}" style="margin-bottom:20px">${own?'Удалить клуб':'Выйти из клуба'}</button>`}

// ---------- создать, пригласить, вступить ----------
function frNewSheet(){FR.ne=FR.ne||'📚';openSheet(`<h2 style="margin-top:8px">Новый читательский клуб</h2><label for="frnn">Название</label><input id="frnn" maxlength="40" placeholder="Например: Сёстры и книги">
 <label>Значок</label><div class="chips">${FR_EMO.map(e=>`<button class="chip ${FR.ne===e?'on':''}" data-fr="ne" data-e="${e}">${e}</button>`).join('')}</div><button class="btn full" style="margin-top:14px" data-fr="create">Создать</button>`)}
async function frCreate(){const n=($('#frnn').value||'').trim();if(!n)return $('#frnn').focus();const F=frFS();
 try{const r=await F.addDoc(frCol('clubs'),{name:n,emo:FR.ne||'📚',owner:FR.uid,members:[FR.uid],mi:{[FR.uid]:frMi()},books:[],goals:[],cur:'',t:Date.now()});FR.cur=r.id;FR.view='club';frSys(r.id,`✨ ${me().name} создал(а) клуб`);await frInviteSheet(r.id)}catch(e){frBusy(e.code==='permission-denied'?'Облако не пускает: нужно обновить правила базы в Firebase.':'Не получилось: '+(e.code||e.message))}}
async function frInviteSheet(c){const C=frClub(c)||{name:($('#frnn')||{}).value||'',emo:FR.ne};const code=frCode(8);
 try{await frFS().setDoc(frRef('invites',code),{club:c,name:C.name||'',emo:C.emo||'📚',by:me().name,t:Date.now()})}catch(e){return frBusy('Не получилось создать приглашение: '+(e.code||e.message))}
 const url=location.origin+location.pathname+'#join='+code;FR.inv={c,name:C.name||'',code,url,text:`Привет! Приглашаю в мой читательский клуб ${C.emo||'📚'} «${C.name}» в Shelfie. Будем читать вместе 📖\n\nОткрой ссылку: ${url}\n\nЕсли Shelfie уже на главном экране: «Друзья» → «Вступить по коду» → ${code}`};
 openSheet(`<h2 style="margin-top:8px">Пригласить в «${esc(C.name)}»</h2><p>Отправьте приглашение в WhatsApp, Telegram или СМС.</p><div class="frmsgrrow">${frMsgrBtns('invm')}<button class="btn ghost small" data-fr="share">📤 Другое</button></div><button class="btn ghost full" style="margin-top:8px" data-fr="copy">Скопировать текст</button>
 <div class="frcode">${code}</div><p class="mut" style="font-size:13px">Код для входа в клуб: друг вводит его в «Друзья» → «Вступить по коду». Нужен вход в Shelfie (почта или Google).</p>`);render()}
function frCodeSheet(){openSheet(`<h2 style="margin-top:8px">Вступить по коду</h2><p class="mut">Код из приглашения друга, 8 букв и цифр.</p><input id="frjc" maxlength="12" autocapitalize="characters" autocomplete="off" placeholder="Например: K7M2QXPA" style="text-transform:uppercase;letter-spacing:2px;font-weight:800"><button class="btn full" style="margin-top:12px" data-fr="joincode">Вступить</button>`)}
async function frJoinAsk(code){code=code||FR.pendingJoin;if(!code||!FR.uid||!S)return;if(kid()){return}FR.pendingJoin=null;
 let inv;try{const s=await frFS().getDoc(frRef('invites',code.toUpperCase()));if(!s.exists())return openSheet(`<h2 style="margin-top:8px">Приглашение не найдено</h2><p>Проверьте код: <b>${esc(code)}</b>. Попросите друга прислать новое приглашение.</p>`);inv=s.data()}catch(e){return openSheet(`<h2 style="margin-top:8px">Не получилось</h2><p class="mut">${esc(e.code||e.message)}</p>`)}
 if(FR.clubs[inv.club]){FR.cur=inv.club;FR.view='chat';tab='friends';closeSheet();return render()}
 FR.ji={code:code.toUpperCase(),...inv};tab='friends';render();openSheet(`<div style="text-align:center;margin-top:8px"><div style="font-size:54px">${esc(inv.emo||'📚')}</div><h2>«${esc(inv.name)}»</h2><p>${esc(inv.by||'Друг')} приглашает вас в читательский клуб.</p><p class="mut">Друзья увидят ваше имя, на какой странице вы в книгах клуба и сколько читаете. Остальные ваши записи остаются личными.</p></div><button class="btn full" data-fr="joinok">Вступить</button>`)}
async function frJoinOk(){const J=FR.ji;if(!J)return;const F=frFS();
 try{await F.updateDoc(frRef('clubs',J.club),{members:F.arrayUnion(FR.uid),['mi.'+FR.uid]:frMi(),inv:J.code});FR.cur=J.club;FR.view='chat';tab='friends';closeSheet();frSys(J.club,`👋 ${me().name} в клубе!`);render()}
 catch(e){openSheet(`<h2 style="margin-top:8px">Не получилось вступить</h2><p class="mut">${esc(e.code||e.message)}</p>`)}}
const FR_TG='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#2AABEE"/><path fill="#fff" d="M5.4 11.8l11.6-4.5c.54-.2 1 .13.83.94l-1.98 9.32c-.15.66-.54.82-1.1.51l-3.03-2.23-1.46 1.4c-.16.16-.3.3-.6.3l.21-3.07 5.6-5.06c.24-.21-.05-.33-.38-.12l-6.92 4.36-2.98-.93c-.65-.2-.66-.65.14-.96z"/></svg>';
const FR_WA='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#25D366"/><path fill="#fff" d="M12 5.2a6.7 6.7 0 00-5.8 10.1l-.9 3.4 3.5-.9A6.7 6.7 0 1012 5.2zm0 12.2c-1 0-2-.3-2.9-.8l-.2-.1-2 .5.5-2-.1-.2A5.5 5.5 0 1112 17.4zm3-4.1c-.2-.1-1-.5-1.1-.5-.2-.1-.3-.1-.4.1l-.5.6c-.1.1-.2.1-.4 0a4.5 4.5 0 01-2.2-1.9c-.2-.3.2-.3.5-1 .1-.1 0-.2 0-.3l-.5-1.2c-.1-.3-.3-.3-.4-.3h-.3a.7.7 0 00-.5.2 2 2 0 00-.6 1.5c0 .9.6 1.7.7 1.8.1.1 1.3 2 3.1 2.7 1.2.5 1.6.5 2.2.4.4-.1 1-.4 1.2-.8.1-.4.1-.7.1-.8l-.4-.3z"/></svg>';
function frMsgr(w,text,url){url=url||location.origin+location.pathname;const has=text.includes(url),tt=has?text.replace(url,'').replace(/\s+$/,''):text,full=has?text:text+'\n'+url;
 const web=w==='tg'?'https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(tt):'https://wa.me/?text='+encodeURIComponent(full);
 const app=w==='tg'?'tg://msg_url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(tt):'whatsapp://send?text='+encodeURIComponent(full);
 if(!matchMedia('(pointer:coarse)').matches){const o=window.open(web,'_blank','noopener');if(!o)location.href=web;return}
 // телефон: открываем приложение напрямую, без пустого окна браузера; если приложения нет — веб-ссылка
 let gone=false;const on=()=>{if(document.hidden)gone=true};document.addEventListener('visibilitychange',on);addEventListener('pagehide',on);
 location.href=app;setTimeout(()=>{document.removeEventListener('visibilitychange',on);removeEventListener('pagehide',on);if(!gone&&!document.hidden)location.href=web},1600)}
const frMsgrBtns=(a,x='')=>`<button class="frmsgr" data-fr="${a}" data-w="tg" ${x} aria-label="Отправить в Telegram">${FR_TG}</button><button class="frmsgr" data-fr="${a}" data-w="wa" ${x} aria-label="Отправить в WhatsApp">${FR_WA}</button>`;
function frMeName(c){return frMember(c,FR.uid).n||'Я'}
function frPushText(c){const C=frClub(c)||{};return `👀 В клубе «${C.name||''}» кипит обсуждение, а тебя всё нет! Без тебя тут скучно, даже печеньки 🍪 не радуют. Загляни в чат 💬`}
function frMsgPushText(c,m){const C=frClub(c)||{},who=m.u===FR.uid?frMeName(c):frMember(c,m.u).n||'Друг';
 const body=m.at&&m.k?`🙈 (тут спойлер со стр. ${m.at.pg}, так что только в приложении!)`:(m.ty==='text'||!m.ty)?'«'+String(m.tx||'').slice(0,200)+'»':frShort(c,m);
 return `📨 ${who} из клуба «${C.name||''}» передаёт: ${body} Остальное — в чате, без спойлеров 🤫 Залетай 👉`}
function frNagInfo(c,u){const P=(FR.prog[c]||{})[u]||{};const dd=P.lr?Math.round((new Date(today())-new Date(P.lr))/864e5):null;
 const un=P.seen!==undefined?(FR.msgs[c]||[]).filter(m=>m.u!==u&&m.ty!=='sys'&&m.t>(P.seen||0)).length:0;return {P,dd,un}}
function frNagText(c,u){const C=frClub(c)||{},{P,dd,un}=frNagInfo(c,u),n=frMember(c,u).n||'Друг',cu=P.cur||null;
 if(dd!==null&&dd>=3)return cu&&cu.t?`🐢 Эй, ${n}! Твоя закладка в «${cu.t}» уже покрылась пылью и пишет мне жалобы 😅 Книга скучает, страница ${cu.pg||1} ждёт. Вернёшься? 📖✨`:`🐢 Эй, ${n}! Твоя закладка уже покрылась пылью и пишет мне жалобы 😅 Книги скучают. Вернёшься? 📖✨`;
 if(un>0)return `👀 ${n}, в клубе «${C.name||''}» тебе написали, а ты молчишь как партизан 🫡 Загляни в чат, там без тебя скучно! 💬`;
 return cu&&cu.t?`⏰ ${n}, минутка чтения! Книга сама себя не прочитает, а «${cu.t}» уже машет тебе страницей ${cu.pg||1} 👋📖`:`⏰ ${n}, минутка чтения! Книга сама себя не прочитает 😉 Открывай Shelfie 👋📖`}
function frShareSheet(title,text){FR.sh={text,url:location.origin+location.pathname};openSheet(`<h2 style="margin-top:8px">${esc(title)}</h2><p>Отправить напоминание в WhatsApp или Telegram? Так друг точно увидит, даже если Shelfie закрыт.</p><div class="card" style="white-space:pre-wrap">${esc(text)}</div><div class="frmsgrrow">${frMsgrBtns('share3')}<button class="btn ghost small" data-fr="share2">📤 Другое</button></div><button class="btn ghost full" style="margin-top:8px" data-close>Не нужно</button>`);render()}
function frDoShare(o){if(navigator.share){navigator.share(o).catch(()=>{})}else frCopy(o.text+(o.url&&!o.text.includes(o.url)?'\n'+o.url:''))}
function frCopy(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>frBusy('Скопировано ✓')).catch(()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');frBusy('Скопировано ✓')}catch(e){}a.remove()})}

// личная карточка книги: кто из друзей её читает
function frBookCard(b){if(!FR.uid||kid())return '';const out=[];Object.values(FR.clubs).forEach(C=>{const cb=(C.books||[]).find(x=>frMatch(x,b));if(!cb)return;
 out.push(`<div class="frbk"><b>${esc(C.emo||'🤝')} ${esc(C.name)}</b>${(C.members||[]).filter(u=>u!==FR.uid).map(u=>{const x=((((FR.prog[C.id]||{})[u]||{}).books)||{})[cb.k];return `<span>${frAva(C.id,u,'sm')}${esc(frName(C.id,u))}: ${x?x.st==='done'?'✓':x.pg+' стр.':'—'}</span>`}).join('')}<button class="btn ghost small" data-fr="talk" data-c="${C.id}" data-k="${cb.k}">💬 Обсудить</button></div>`)});
 return out.length?`<div class="frbks">${out.join('')}</div>`:''}

// ---------- нажатия ----------
window.addEventListener('click',e=>{const t=e.target.closest('[data-fr]');if(!t)return;
 if(e.target.closest('a'))return;e.stopPropagation();e.preventDefault();if(FR.noClick&&Date.now()-FR.noClick<450&&t.dataset.fr==='msg')return;if(FR.menuT&&Date.now()-FR.menuT<550)return;const d=t.dataset,c=d.c||FR.cur,a=d.fr,F=frFS();
 const C=c&&frClub(c);
 if(a==='login')return authScreen();
 if(a==='openclub'){FR.cur=d.c;if(d.ch!==undefined)FR.ch[d.c]=d.ch;FR.view=d.v||'chat';tab='friends';closeSheet();const x=$('#frtoast');if(x&&x.contains(t))x.remove();render();scrollTo(0,0);return}
 if(a==='back'){FR.cur=null;FR.panel='';return render()}
 if(a==='view'){FR.view=d.v;FR.panel='';render();scrollTo(0,0);return}
 if(a==='new')return frNewSheet();
 if(a==='ne'){FR.ne=d.e;document.querySelectorAll('[data-fr="ne"]').forEach(b=>b.classList.toggle('on',b===t));return}
 if(a==='create')return frCreate();
 if(a==='code')return frCodeSheet();
 if(a==='joincode'){const v=($('#frjc').value||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(v.length<6)return $('#frjc').focus();return frJoinAsk(v)}
 if(a==='joinok')return frJoinOk();
 if(a==='invite')return frInviteSheet(c);
 if(a==='share'&&FR.inv)return frDoShare({title:'Shelfie',text:FR.inv.text});
 if(a==='copy'&&FR.inv)return frCopy(FR.inv.text);
 if(a==='share3'&&FR.sh){frMsgr(d.w,FR.sh.text);return}
 if(a==='invm'&&FR.inv){const C=frClub(FR.inv.c)||{};const mine=!C.owner||C.owner===FR.uid;frMsgr(d.w,`📚 Привет! ${mine?'Я тут завела читательский клуб':'Мы тут читаем в читательском клубе'} «${C.name||FR.inv.name||''}» в Shelfie. Печеньки 🍪 виртуальные, зато книги настоящие. Залетай 👉 ${FR.inv.url}\nКод клуба: ${FR.inv.code}`,FR.inv.url);return}
 if(a==='nag'){frMsgr(d.w,frNagText(c,d.u));return}
 if(a==='push'){frMsgr(d.w,frPushText(c));return}
 if(a==='pushm'){const m=frMsg(d.id);if(!m)return;frMenuClose();frMsgr(d.w,frMsgPushText(c,m));return}
 if(a==='share2'&&FR.sh){frDoShare({title:'Shelfie',text:FR.sh.text+'\n'+FR.sh.url});return}
 if(a==='notif'){if(window.Notification)Notification.requestPermission().then(()=>render());return}
 if(!C)return;
 // чат
 if(a==='send'){const tx=($('#frtx').value||'').trim();if(!tx)return;$('#frtx').value='';$('#frtx').style.height='';frSend(c,{tx});return}
 if(a==='tag'){FR.tag[c]=d.k;return render()}
 if(a==='chat'){FR.ch[c]=d.k||'';FR.panel='';FR.sel=null;if(FR.reply&&FR.reply.c===c)FR.reply=null;return render()}
 if(a==='spall'){S.frsp=frSpAll()?0:1;save();FR.open={};frBusy(S.frsp?'👀 Спойлеры видны сразу во всех клубах':'🙈 Спойлеры снова скрыты, пока не дочитаешь');if(FR.view==='chat'&&$('#frmsgs')){$('#frspt').innerHTML=frSptHTML();frDrawMsgs()}else render();return}
 if(a==='panel'){FR.panel=FR.panel===d.p&&t.closest('.frbar')?'':d.p;const p=$('#frpanel');if(p){p.hidden=!FR.panel;p.innerHTML=FR.panel?frPanelHTML(c):''}frFit();return}
 if(a==='emoji'){const x=$('#frtx');if(x){const s=x.selectionStart??x.value.length;x.value=x.value.slice(0,s)+d.e+x.value.slice(x.selectionEnd??s)}return}
 if(a==='stk'){frSend(c,{ty:'stk',s:d.s,k:''});return}
 if(a==='mic')return frRecStart();
 if(a==='recx')return frRecStop(false);
 if(a==='recok')return frRecStop(true);
 if(a==='play')return frPlay(d.id);
 if(a==='noreply'){FR.reply=null;const r=$('.frreply');if(r)r.remove();frFit();return}
 if(a==='attach')return openSheet(`<h2 style="margin-top:8px">Отправить</h2><div class="frattach">
  <label>📷<span>Фото</span><input type="file" accept="image/*" data-frfile="img" hidden></label>
  <label>📎<span>Файл или книга</span><input type="file" data-frfile="file" hidden></label>
  <button data-fr="quote">💬<span>Цитата</span></button><button data-fr="poll">📊<span>Опрос</span></button>
  <button data-fr="addgoal">🎯<span>Цель</span></button><button data-fr="nudge">👋<span>Позвать почитать</span></button></div>
  <p class="mut" style="font-size:13px">Файлы до 5 МБ: книги EPUB/FB2/PDF, опросники, документы. Книгу друзья одним нажатием добавят в свою читалку.</p>`);
 if(a==='msg'){const m=frMsg(d.id);if(!m)return;if(FR.sel){FR.sel.has(m.id)?FR.sel.delete(m.id):FR.sel.add(m.id);frDrawMsgs();return frSelUI()}const sp=t.querySelector('.frsp');if(sp&&!FR.open[m.id]){FR.open[m.id]=1;return frDrawMsgs()}
  if(m.ty==='img'&&e.target.closest('.frimg'))return frViewImg(m);if(m.ty==='voice'&&e.target.closest('.frvoice'))return frPlay(m.id);if(e.target.closest('.frpoll,.linkbtn,.btn'))return;
  return frMenu(m)}
 if(a==='react'){const m=frMsg(d.id);if(!m)return;const cur=(m.r||{})[FR.uid];F.updateDoc(frRef('clubs',c,'msgs',m.id),{['r.'+FR.uid]:cur===d.e?F.deleteField():d.e}).catch(er=>frBusy('Не получилось: '+er.code));frMenuClose();if($('#sheet').classList.contains('open'))closeSheet();return}
 if(a==='reply'){const m=frMsg(d.id);if(!m)return;frMenuClose();FR.reply={c,id:m.id,n:frName(c,m.u),tx:frShort(c,m)};closeSheet();if(FR.view==='chat'&&$('.frcomp'))return frReplyUI();FR.view='chat';render();setTimeout(()=>{const x=$('#frtx');if(x)x.focus()},50);return}
 if(a==='copytx'){const m=frMsg(d.id);closeSheet();frMenuClose();return frCopy(m.tx||(m.q&&m.q.x)||'')}
 if(a==='delmsg'){const m=frMsg(d.id);if(!m)return;if(!t.dataset.sure){t.dataset.sure=1;(t.querySelector('span')||t).textContent='Точно удалить? Нажмите ещё раз';return}closeSheet();frMenuClose();F.deleteDoc(frRef('clubs',c,'msgs',m.id)).catch(()=>{});if(m.bl)for(let i=0;i<m.bl.n;i++)F.deleteDoc(frRef('clubs',c,'blobs',m.bl.id+'_'+i)).catch(()=>{});return}
 if(a==='delstk'){closeSheet();frMenuClose();F.deleteDoc(frRef('clubs',c,'stk',String(d.s).slice(2))).catch(()=>{});return}
 if(a==='viewimg'){const m=frMsg(d.id);if(m)frViewImg(m);return}
 if(a==='dl'||a==='bookin'){const m=frMsg(d.id);if(!m)return;frBusy('Загружаю файл…');frBlob(c,m.bl).then(async url=>{const x=$('#frtoast');if(x)x.remove();
   if(a==='bookin'){const r=await fetch(url),b=await r.blob();rdImport(new File([b],m.bl.name,{type:m.bl.mime||''}));return}
   const l=document.createElement('a');l.href=url;l.download=m.bl.name||'file';l.target='_blank';document.body.appendChild(l);l.click();l.remove()}).catch(er=>frBusy('Не загрузилось: '+(er.message||er)));return}
 if(a==='vote'){const m=frMsg(d.id);if(!m)return;const i=+d.i,cur=((m.votes||{})[FR.uid]||[]).slice();let nv;if((m.poll||{}).multi)nv=cur.includes(i)?cur.filter(x=>x!==i):[...cur,i];else nv=cur.includes(i)?[]:[i];
  F.updateDoc(frRef('clubs',c,'msgs',m.id),{['votes.'+FR.uid]:nv.length?nv:F.deleteField()}).catch(er=>frBusy('Не получилось: '+er.code));return}
 if(a==='qimg'){frMenuClose();const m=frMsg(d.id);if(m)frQuoteImg(m.q||{});return}
 if(a==='qshare'){if(FR.qfile&&navigator.canShare&&navigator.canShare({files:[FR.qfile]}))navigator.share({files:[FR.qfile]}).catch(()=>{});else frBusy('Нажмите на картинку и подержите, чтобы сохранить');return}
 if(a==='qsave'){const m=frMsg(d.id);if(!m)return;const q=m.q||{};const b=S.books.find(x=>x.profile===S.active&&norm(x.title)===norm(q.b||''));if(!b)return frBusy('Сначала добавьте эту книгу себе — тогда цитата сохранится к ней');
  (b.quotes=b.quotes||[]).push({id:uid(),text:q.x,page:q.pg||'',date:today(),fav:true,note:'от '+frName(c,m.u)});save();return frBusy('Цитата сохранена в «Любимое» ♡')}
 if(a==='quote')return frQuoteSheet(c);
 if(a==='qb'){FR.qb=d.id;return frQuoteSheet(c,true)}
 if(a==='qcol'){FR.qcol=d.col;document.querySelectorAll('[data-fr="qcol"]').forEach(b=>b.classList.toggle('on',b===t));return}
 if(a==='qmy'){const b=S.books.find(x=>x.id===FR.qb),q=b&&(b.quotes||[]).find(x=>x.id===d.id);if(!q)return;closeSheet();frSend(c,{ty:'quote',q:{x:q.text,b:b.title,a:b.author||'',pg:q.page||'',col:FR.qcol||'#f4e7c9'},k:frKeyOf(c,b)});return}
 if(a==='qsend'){const x=($('#frqx').value||'').trim();if(!x)return $('#frqx').focus();const b=S.books.find(y=>y.id===FR.qb);closeSheet();frSend(c,{ty:'quote',q:{x,b:b?b.title:($('#frqb')||{}).value||'',a:b?b.author||'':'',pg:($('#frqp').value||'').trim(),col:FR.qcol||'#f4e7c9'},k:b?frKeyOf(c,b):''});return}
 if(a==='poll')return frPollSheet(c);
 if(a==='popt'){const w=$('#frpo');if(w&&w.children.length<8)w.insertAdjacentHTML('beforeend',`<input placeholder="Вариант ${w.children.length+1}" maxlength="80">`);return}
 if(a==='psend'){const q=($('#frpq').value||'').trim(),o=[...document.querySelectorAll('#frpo input')].map(x=>x.value.trim()).filter(Boolean);if(!q||o.length<2)return frBusy('Нужен вопрос и хотя бы 2 варианта');closeSheet();frSend(c,{ty:'poll',poll:{q,o,multi:$('#frpm').checked},votes:{},k:''});return}
 if(a==='votebook'){const B=(C.books||[]);FR.view='chat';closeSheet();frSend(c,{ty:'poll',poll:{q:'Что читаем дальше?',o:B.map(x=>x.t).slice(0,8),multi:true},votes:{},k:'',ch:''}).then(()=>{FR.ch[c]='';render()});return}
 if(a==='nudge')return openSheet(`<h2 style="margin-top:8px">👋 Позвать почитать</h2><div class="chips">${[['all','👥 Всех'],...(C.members||[]).filter(u=>u!==FR.uid).map(u=>[u,frName(c,u)])].map(([k,n])=>`<button class="chip ${(d.to||'all')===k?'on':''}" data-fr="nto" data-v="${k}">${esc(n)}</button>`).join('')}</div><input id="frnt" maxlength="120" placeholder="Пара слов (можно не писать)" style="margin-top:8px"><button class="btn full" style="margin-top:12px" data-fr="nsend" data-to="${d.to||'all'}">Позвать</button>`);
 if(a==='nto'){document.querySelectorAll('[data-fr="nto"]').forEach(b=>b.classList.toggle('on',b===t));$('[data-fr="nsend"]').dataset.to=d.v;return}
 if(a==='nsend'){const to=d.to||'all',tx=($('#frnt').value||'').trim();frSend(c,{ty:'nudge',to,tx,k:'',ch:'',noReply:1});frShareSheet('Позвали ✓',`👋 ${to==='all'?'Друзья':frName(c,to)}, пора почитать! ${tx?tx+' ':''}Жду в клубе ${C.emo||''} «${C.name}» в Shelfie 📚`);return}
 if(a==='mclose')return frMenuClose();
 if(a==='rmore'){const g=$('#frmall');if(g){g.hidden=!g.hidden;t.classList.toggle('on',!g.hidden)}return}
 if(a==='edit'){const m=frMsg(d.id);frMenuClose();if(!m)return;return openSheet(`<h2 style="margin-top:8px">Изменить сообщение</h2><textarea id="fredx" style="min-height:120px">${esc(m.tx||'')}</textarea><button class="btn full" style="margin-top:12px" data-fr="editok" data-id="${m.id}">Сохранить</button>`)}
 if(a==='editok'){const v=($('#fredx').value||'').trim();if(!v)return;closeSheet();F.updateDoc(frRef('clubs',c,'msgs',d.id),{tx:v,ed:Date.now()}).catch(er=>frBusy('Не получилось: '+er.code));return}
 if(a==='pin'){const m=frMsg(d.id);frMenuClose();if(!m)return;const on=C.pin&&C.pin.id===m.id;F.updateDoc(frRef('clubs',c),{pin:on?F.deleteField():{id:m.id,n:frMember(c,m.u).n||'',tx:frShort(c,m).slice(0,120),by:FR.uid}}).then(()=>{if(!on)frSys(c,`📌 ${me().name} закрепил(а) сообщение`)}).catch(er=>frBusy('Не получилось: '+er.code));return}
 if(a==='gopin'){const pm=frMsg((C.pin||{}).id);if(pm&&frChOf(c,pm)!==frCh(c)){FR.ch[c]=frChOf(c,pm);render();setTimeout(()=>{const x=$('[data-fr="gopin"]');if(x)x.click()},60);return}const el=document.getElementById('m_'+(C.pin||{}).id);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('frflash');setTimeout(()=>el.classList.remove('frflash'),1600)}else frBusy('Это сообщение уже далеко в истории');return}
 if(a==='unpin'){F.updateDoc(frRef('clubs',c),{pin:F.deleteField()}).catch(()=>{});return}
 if(a==='save'){const m=frMsg(d.id);if(!m||!m.bl)return;const b=FR.bb[m.bl.id];
  if(!b){frBusy('Загружаю…');frBlob(c,m.bl).then(()=>frBusy('Готово — нажмите «Сохранить» ещё раз')).catch(er=>frBusy('Не загрузилось: '+(er.message||er)));return}
  const nm=m.ty==='img'?'shelfie-photo.jpg':m.ty==='voice'?'shelfie-voice.'+(/webm/.test(m.bl.mime)?'webm':'m4a'):(m.bl.name||'file'),f=new File([b],nm,{type:m.bl.mime||b.type||''});frMenuClose();
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
  const l=document.createElement('a');l.href=FR.blob[m.bl.id];l.download=nm;document.body.appendChild(l);l.click();l.remove();return}
 if(a==='select'){frMenuClose();FR.sel=new Set(d.id?[d.id]:[]);frDrawMsgs();return frSelUI()}
 if(a==='selx'){FR.sel=null;frDrawMsgs();return frSelUI()}
 if(a==='selcopy'){const L=(FR.msgs[c]||[]).filter(m=>FR.sel&&FR.sel.has(m.id));frCopy(L.map(m=>`${frName(c,m.u)}: ${m.tx||(m.q&&m.q.x)||frShort(c,m)}`).join('\n'));FR.sel=null;frDrawMsgs();return frSelUI()}
 if(a==='seldel'){const L=(FR.msgs[c]||[]).filter(m=>FR.sel&&FR.sel.has(m.id)&&m.u===FR.uid);if(!L.length)return frBusy('Удалить можно только свои сообщения');if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Удалить '+L.length+'?';return}
  L.forEach(m=>{F.deleteDoc(frRef('clubs',c,'msgs',m.id)).catch(()=>{});if(m.bl)for(let i=0;i<m.bl.n;i++)F.deleteDoc(frRef('clubs',c,'blobs',m.bl.id+'_'+i)).catch(()=>{})});FR.sel=null;frDrawMsgs();return frSelUI()}
 // книги
 if(a==='addbook')return frAddBookSheet(c);
 if(a==='addmine'){const b=S.books.find(x=>x.id===d.id);if(b)frAddBook(c,{t:b.title,a:b.author||'',pg:b.pages||0,cv:b.cover||'',lib:b.lib||'',cat:b.cat||'',g:b.genre||''});return}
 if(a==='addlib'){const x=RD_LIB.find(y=>y.id===d.id);if(x)frAddBook(c,{t:x.t,a:x.a,pg:0,cv:'books/'+x.id+'.jpg',lib:x.id,cat:'',g:''});return}
 if(a==='addnew'){const tt=($('#frbt').value||'').trim();if(!tt)return $('#frbt').focus();frAddBook(c,{t:tt,a:($('#frba').value||'').trim(),pg:+$('#frbp').value||0,cv:'',lib:'',cat:'',g:''});return}
 if(a==='join')return frJoinBook(c,d.k);
 if(a==='talk'){FR.cur=c;FR.view='chat';FR.ch[c]=d.k;FR.panel='';tab='friends';closeSheet();render();return}
 if(a==='setcur'){F.updateDoc(frRef('clubs',c),{cur:d.k}).catch(()=>{});return}
 if(a==='delbook'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Точно убрать? Нажмите ещё раз';return}const books=(C.books||[]).filter(x=>x.k!==d.k);F.updateDoc(frRef('clubs',c),{books,...(C.cur===d.k?{cur:(books[0]||{}).k||''}:{})}).catch(()=>{});return}
 // цели
 if(a==='addgoal'){FR.gd=null;return frGoalSheet(c)}
 if(a==='gd'){const D=FR.gd;const gn=$('#frgn'),gto=$('#frgto'),gt=$('#frgt');if(gn)D.n=+gn.value||D.n;if(gto&&gto.value)D.to=gto.value;if(gt)D.title=gt.value;D[d.f]=d.v;return frGoalSheet(c)}
 if(a==='savegoal')return frSaveGoal(c);
 if(a==='delgoal'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='точно убрать?';return}F.updateDoc(frRef('clubs',c),{goals:(C.goals||[]).filter(g=>g.id!==d.id)}).catch(()=>{});return}
 if(a==='gdrop'){Object.values(S.cgoals||{}).forEach(L=>{if(Array.isArray(L)){const i=L.findIndex(x=>x.id===d.id);if(i>=0)L.splice(i,1)}});S.frx=S.frx||{m:[],x:[]};if(!S.frx.x.includes(d.id))S.frx.x.push(d.id);save();closeSheet();render();return}
 // графики
 if(a==='chp'){FR.chP=+d.v;return render()}
 if(a==='chm'){FR.chM=d.v;return render()}
 if(a==='member'){const P=(FR.prog[c]||{})[d.u]||{},cu=P.cur;const wk=Object.entries(P.days||{}).filter(([k])=>k>=addDays(today(),-6)).reduce((s,[,v])=>[s[0]+v[0],s[1]+v[1]],[0,0]);
  return openSheet(`<div style="text-align:center;margin-top:8px">${frAva(c,d.u,'lg')}<h2>${esc(frName(c,d.u))}</h2></div><div class="stats"><div class="stat"><b>${P.st||0} 🔥</b>дней подряд</div><div class="stat"><b>${fmtMin(wk[0])}</b>за 7 дней</div><div class="stat"><b>${P.yd||0}</b>книг в этом году</div></div>
  ${cu?`<div class="card">📖 Сейчас: <b>«${esc(cu.t)}»</b> — ${cu.au?'':'стр. '+cu.pg+(cu.tot?' из '+cu.tot:'')+' · '}${Math.round(cu.p)}%</div>`:''}${d.u!==FR.uid?(()=>{const I=frNagInfo(c,d.u);return `<div class="card frnag">${I.dd!==null?`<div>📖 Последний раз читал(а): <b>${I.dd<=0?'сегодня':I.dd===1?'вчера':I.dd+' дн. назад'}</b>${I.dd>=3?' 💤':''}</div>`:''}${P.seen!==undefined?`<div>💬 Не прочитано в чате: <b>${I.un}</b></div>`:''}<div class="frmsgrrow"><span>Пнуть в мессенджере:</span>${frMsgrBtns('nag','data-u="'+d.u+'"')}</div></div>`})():''}${d.u!==FR.uid?`<div class="row" style="gap:8px"><button class="btn grow" data-fr="nudge" data-to="${d.u}">👋 Позвать почитать</button><button class="btn ghost grow" data-fr="addgoal">🎯 Цель</button></div>`:''}${P.upd?`<p class="mut" style="font-size:13px;text-align:center">обновлено ${frTime(P.upd)}</p>`:''}`)}
 // клуб
 if(a==='cemo'){F.updateDoc(frRef('clubs',c),{emo:d.e}).catch(()=>{});return}
 if(a==='cname'){const v=($('#frcn').value||'').trim();if(v)F.updateDoc(frRef('clubs',c),{name:v}).then(()=>frBusy('Сохранено ✓')).catch(()=>{});return}
 if(a==='kick'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='точно?';return}F.updateDoc(frRef('clubs',c),{members:F.arrayRemove(d.u)}).catch(er=>frBusy(er.code));return}
 if(a==='leave'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Точно выйти? Нажмите ещё раз';return}frSys(c,`🚪 ${me().name} вышел(ла) из клуба`);F.deleteDoc(frRef('clubs',c,'prog',FR.uid)).catch(()=>{}).then(()=>F.updateDoc(frRef('clubs',c),{members:F.arrayRemove(FR.uid)})).then(()=>{FR.cur=null;render()}).catch(er=>frBusy(er.code));return}
 if(a==='delclub'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Удалить клуб для всех? Нажмите ещё раз';return}F.deleteDoc(frRef('clubs',c)).then(()=>{FR.cur=null;render()}).catch(er=>frBusy(er.code));return}
},true);
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='frtx'&&e.key==='Enter'&&!e.shiftKey&&!/iPhone|iPad|Android/.test(navigator.userAgent)){e.preventDefault();const b=$('[data-fr="send"]');if(b)b.click()}});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='frtx'){const x=e.target;x.style.height='';x.style.height=Math.min(140,x.scrollHeight)+'px'}});
const frKeyOf=(c,b)=>((frClub(c).books||[]).find(x=>frMatch(x,b))||{}).k||'';
function frViewImg(m){const w=$('#m_'+m.id+' .frimg');if(w&&w.classList.contains('err')){const x=w.querySelector('img');if(x)frLoadInto(FR.cur,x);return}frBlob(FR.cur,m.bl).then(u=>openSheet(`<img src="${u}" alt="фото" style="width:100%;border-radius:12px;margin-top:30px">${m.tx?`<p>${frLink(m.tx)}</p>`:''}`)).catch(()=>{})}
function frQuoteSheet(c,keep){const pid=frPid(c),B=S.books.filter(b=>b.profile===pid&&(b.status==='reading'||(b.quotes||[]).length));if(!keep)FR.qb=(B.find(b=>frKeyOf(c,b)===FR.tag[c])||B[0]||{}).id;const b=B.find(x=>x.id===FR.qb);
 const cols=['#f4e7c9','#dbe8d4','#d6e4f0','#ecd9ec','#f6d5cf','#fdf3b5'];FR.qcol=FR.qcol||cols[0];
 openSheet(`<h2 style="margin-top:8px">💬 Цитата</h2><label>Из какой книги</label><div class="chips">${B.slice(0,12).map(x=>`<button class="chip ${x.id===FR.qb?'on':''}" data-fr="qb" data-id="${x.id}">${esc(x.title.slice(0,26))}</button>`).join('')}</div>
 <label>Цвет карточки</label><div class="chips">${cols.map(x=>`<button class="chip frcol ${FR.qcol===x?'on':''}" data-fr="qcol" data-col="${x}" style="background:${x}" aria-label="цвет"></button>`).join('')}</div>
 ${b&&(b.quotes||[]).length?`<label>Мои цитаты — нажмите, чтобы отправить</label><div class="frmyq">${b.quotes.slice().reverse().slice(0,20).map(q=>`<button data-fr="qmy" data-id="${q.id}">«${esc(String(q.text).slice(0,140))}»${q.page?` <small>стр. ${esc(q.page)}</small>`:''}</button>`).join('')}</div>`:''}
 <label for="frqx">Или новая</label><textarea id="frqx" placeholder="Текст цитаты"></textarea>${b?'':'<input id="frqb" placeholder="Книга" style="margin-top:8px">'}<input id="frqp" placeholder="Страница" inputmode="numeric" style="margin-top:8px" value="${b?b.page||'':''}"><button class="btn full" style="margin-top:12px" data-fr="qsend">Отправить</button>`)}
function frPollSheet(c){openSheet(`<h2 style="margin-top:8px">📊 Опрос</h2><label for="frpq">Вопрос</label><input id="frpq" maxlength="140" placeholder="Например: Кто любимый герой?"><label>Варианты</label><div id="frpo" class="frpo"><input placeholder="Вариант 1" maxlength="80"><input placeholder="Вариант 2" maxlength="80"><input placeholder="Вариант 3" maxlength="80"></div><button class="linkbtn" data-fr="popt">＋ ещё вариант</button>
 <label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" id="frpm" style="width:auto"> можно выбрать несколько</label><button class="btn full" style="margin-top:12px" data-fr="psend">Отправить опрос</button>`)}
window.__shelfie=()=>({S,save,render,today,ymd,myGoals,goalProg,FR}); // для проверки и отладки

// ---------- меню сообщения (как в мессенджерах): реакции + действия ----------
const FR_QUICK=['❤️','😂','🔥','👍','😮','😢','🙈'];
const FR_RALL=(()=>{const rank=e=>{const c=e.codePointAt(0);if(c>=0x1F600&&c<=0x1F64F)return 0;if((c>=0x1F910&&c<=0x1F92F)||(c>=0x1F970&&c<=0x1F97F)||(c>=0x1F9D0&&c<=0x1F9DF))return 1;if(c===0x2764||(c>=0x1F493&&c<=0x1F49F)||c===0x1F525||c===0x2728||c===0x1F389)return 2;if((c>=0x1F440&&c<=0x1F450)||c===0x1F64C||c===0x1F64F||c===0x270C||c===0x1F91D)return 3;if(c>=0x1F300&&c<=0x1F5FF)return 4;if(c>=0x1F680)return 5;return 9};
 return FR_EMOJI.filter(e=>{const c=e.codePointAt(0);return !(c>=0x1F1E6&&c<=0x1F1FF)&&![0x23F8,0x23F9,0x2B1C,0x26AA,0x3030,0x2754].includes(c)}).map((e,i)=>[rank(e),i,e]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).map(x=>x[2])})();
document.addEventListener('click',e=>{const mn=document.getElementById('frmenu');if(!mn||!mn.contains(e.target))return;if(FR.menuT&&Date.now()-FR.menuT<550)return;
 if(e.target.closest('button,a,input,textarea,.frmreact,.frmall,.frmlist,.frmprev'))return;frMenuClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('frmenu'))frMenuClose()});
function frMenu(m){const c=FR.cur;frMenuClose();const mine=m.u===FR.uid,txt=m.tx||(m.q&&m.q.x)||'',C=frClub(c),my=(m.r||{})[FR.uid],d=new Date(m.t);
 const when=pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+String(d.getFullYear()).slice(2)+' в '+pad(d.getHours())+':'+pad(d.getMinutes());
 const it=(a,ic,t,x='')=>`<button data-fr="${a}" data-id="${m.id}" ${x}><i>${ic}</i><span>${t}</span></button>`;
 if(m.bl&&!FR.bb[m.bl.id])frBlob(c,m.bl).catch(()=>{});
 const el=document.createElement('div');el.id='frmenu';el.className='frmenu';
 el.innerHTML=`<div class="frmbg" data-fr="mclose"></div><div class="frmbox ${mine?'me':''}">
 <div class="frmreact">${FR_QUICK.map(x=>`<button data-fr="react" data-id="${m.id}" data-e="${x}" class="${my===x?'on':''}">${x}</button>`).join('')}<button class="frmore" data-fr="rmore" aria-label="Все эмодзи">⌄</button></div>
 <div id="frmall" class="frmall" hidden>${FR_RALL.map(x=>`<button data-fr="react" data-id="${m.id}" data-e="${x}" class="${my===x?'on':''}">${x}</button>`).join('')}</div>
 <div class="frmprev">${frMsgHTML(c,m,null).replace(/data-fr="[^"]*"/g,'').replace(/id="m_/g,'data-x="').replace(/data-frauto="[^"]*"/g,m.bl&&FR.blob[m.bl.id]&&m.ty==='img'?'src="'+FR.blob[m.bl.id]+'"':'')}</div>
 <div class="frmlist"><div class="frmdate"><i>🕓</i><span>${when}${m.ed?' · изменено':''}</span></div>
 ${it('reply','↩︎','Ответить')}${txt?it('copytx','📋','Скопировать'):''}${m.bl?it('save','💾',m.ty==='img'?'Сохранить фото':m.ty==='voice'?'Сохранить голосовое':'Сохранить файл'):''}${mine&&(m.ty==='text'||!m.ty)?it('edit','✏️','Изменить'):''}${it('pin','📌',C&&C.pin&&C.pin.id===m.id?'Открепить':'Закрепить')}
 ${m.ty==='quote'?it('qimg','🖼','Цитата картинкой'):''}${m.ty==='stk'&&String(m.s).startsWith('c:')&&((FR.stk[c]||{})[String(m.s).slice(2)]||{}).by===FR.uid?`<button data-fr="delstk" data-s="${esc(m.s)}"><i>🗑</i><span>Убрать мой стикер из набора</span></button>`:''}
 <div class="frmsgrline"><i>📣</i><span>Отправить в</span>${frMsgrBtns('pushm','data-id="'+m.id+'"')}</div>${mine?it('delmsg','🗑','Удалить','class="red"'):''}<div class="frmsep"></div>${it('select','☑️','Выбрать')}</div></div>`;
 document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('open'));try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}}
function frMenuClose(){const el=$('#frmenu');if(el)el.remove()}
function frSelUI(){const b=$('#selbar');if(!b)return;if(!FR.sel){b.innerHTML='';b.className='';frFit();return}const n=FR.sel.size;
 b.className='frselbar';b.innerHTML=`<b class="grow" style="white-space:nowrap">✓ ${n}</b><button class="btn ghost small" data-fr="selcopy" ${n?'':'disabled'}>📋 Копировать</button><button class="btn ghost small" data-fr="seldel" ${n?'':'disabled'}>🗑</button><button class="btn small" data-fr="selx">Готово</button>`;frFit()}
// долгое нажатие на сообщение = меню
(()=>{let T=null,X=0,Y=0;document.addEventListener('touchstart',e=>{const b=e.target.closest&&e.target.closest('#frmsgs .frbub');clearTimeout(T);if(!b||FR.sel)return;X=e.touches[0].clientX;Y=e.touches[0].clientY;
  T=setTimeout(()=>{const m=frMsg(b.dataset.id);if(m){FR.noClick=Date.now()+300;frMenu(m);FR.menuT=Date.now()}},430)},{passive:true});
 document.addEventListener('touchmove',e=>{if(T&&(Math.abs(e.touches[0].clientX-X)>8||Math.abs(e.touches[0].clientY-Y)>8)){clearTimeout(T);T=null}},{passive:true});
 document.addEventListener('touchend',()=>{clearTimeout(T);T=null},{passive:true});document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#frmsgs .frbub'))e.preventDefault()})})();

const frPinHTML=C=>C&&C.pin?`<div class="frpin"><button class="grow" data-fr="gopin">📌 <b>${esc(C.pin.n)}:</b> ${esc(C.pin.tx)}</button><button data-fr="unpin" aria-label="Открепить">×</button></div>`:'';
