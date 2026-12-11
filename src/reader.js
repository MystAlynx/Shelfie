// ---------- ЧИТАЛКА: загрузка книг, чтение, маркер, заметки ----------
// Файлы книг лежат только на устройстве (IndexedDB). В облако уходят название, страница, цитаты и заметки.
const RD_PAGE=1800; // знаков на условную страницу (EPUB, FB2, TXT)
const RD_LIB=[
 {id:'kolobok',t:'Колобок',a:'Русская народная сказка',g:'tale'},
 {id:'repka',t:'Репка',a:'Русская народная сказка',g:'tale'},
 {id:'kurochka-ryaba',t:'Курочка Ряба',a:'Русская народная сказка',g:'tale'},
 {id:'teremok',t:'Теремок',a:'Русская народная сказка',g:'tale'},
 {id:'zayushkina-izbushka',t:'Заюшкина избушка',a:'Русская народная сказка',g:'tale'},
 {id:'gusi-lebedi',t:'Гуси-лебеди',a:'Русская народная сказка',g:'tale'},
 {id: "pushkin-kapitanskaya-dochka", t: "Капитанская дочка", a: "Александр Пушкин", g: "ru"},
 {id: "pushkin-povesti-belkina", t: "Повести Белкина", a: "Александр Пушкин", g: "ru"},
 {id: "pushkin-evgeniy-onegin", t: "Евгений Онегин", a: "Александр Пушкин", g: "ru"},
 {id: "pushkin-skazka-o-rybake-i-rybke", t: "Сказка о рыбаке и рыбке", a: "Александр Пушкин", g: "kids"},
 {id: "pushkin-skazka-o-tsare-saltane", t: "Сказка о царе Салтане", a: "Александр Пушкин", g: "kids"},
 {id: "lermontov-geroy-nashego-vremeni", t: "Герой нашего времени", a: "Михаил Лермонтов", g: "ru"},
 {id: "gogol-vechera-na-khutore-bliz-dikanki", t: "Вечера на хуторе близ Диканьки", a: "Николай Гоголь", g: "ru"},
 {id: "gogol-noch-pered-rozhdestvom", t: "Ночь перед Рождеством", a: "Николай Гоголь", g: "kids"},
 {id: "gogol-mertvye-dushi", t: "Мёртвые души", a: "Николай Гоголь", g: "ru"},
 {id: "turgenev-ottsy-i-deti", t: "Отцы и дети", a: "Иван Тургенев", g: "ru"},
 {id: "turgenev-mumu", t: "Муму", a: "Иван Тургенев", g: "kids"},
 {id: "tolstoy-detstvo", t: "Детство", a: "Лев Толстой", g: "ru"},
 {id: "dostoevsky-prestuplenie-i-nakazanie", t: "Преступление и наказание", a: "Фёдор Достоевский", g: "ru"},
 {id: "chekhov-kashtanka", t: "Каштанка", a: "Антон Чехов", g: "kids"},
 {id: "chekhov-tolstyy-i-tonkiy", t: "Толстый и тонкий", a: "Антон Чехов", g: "ru"},
 {id: "chekhov-khameleon", t: "Хамелеон", a: "Антон Чехов", g: "ru"},
 {id: "griboedov-gore-ot-uma", t: "Горе от ума", a: "Александр Грибоедов", g: "ru"},
 {id: "krylov-basni", t: "Басни", a: "Иван Крылов", g: "kids"},
 {id: "carroll-alisa-v-strane-chudes", t: "Алиса в стране чудес", a: "Льюис Кэрролл, пер. А. А. Д’Актиль", g: "kids"},
 {id: "perrault-skazki", t: "Волшебные сказки Перро", a: "Шарль Перро, пер. И. С. Тургенев", g: "kids"},
 {id: "andersen-skazki", t: "Сказки", a: "Ганс Христиан Андерсен, пер. А. В. Ганзен, П. Г. Ганзен", g: "kids"},
 {id: "stevenson-ostrov-sokrovishch", t: "Остров сокровищ", a: "Роберт Льюис Стивенсон, пер. Е. К.", g: "kids"},
 {id: "defoe-robinzon-kruzo", t: "Робинзон Крузо", a: "Даниель Дефо, пер. М. А. Шишмарёва", g: "kids"},
 {id: "swift-puteshestviya-gullivera", t: "Путешествия Гулливера", a: "Джонатан Свифт, пер. А. А. Франковский", g: "world"},
 {id: "twain-pokhozhdeniya-toma-soyera", t: "Похождения Тома Сойера", a: "Марк Твен, пер. М. А. Энгельгардт", g: "kids"},
 {id: "verne-dvadtsat-tysyach-lye-pod-vodoy", t: "Двадцать тысяч льё под водой", a: "Жюль Верн, пер. Марко Вовчок", g: "kids"},
 {id: "dumas-tri-mushketera-tom-1", t: "Три мушкетёра. Том 1", a: "Александр Дюма, перевод изд. Суворина", g: "world"},
 {id: "dumas-tri-mushketera-tom-2", t: "Три мушкетёра. Том 2", a: "Александр Дюма, перевод изд. Суворина", g: "world"}
];
const RD_GROUPS=[['tale','Сказки',1],['kids','Детям',1],['ru','Русская классика',0],['world','Зарубежная классика',0]];
const RD={open:false,id:null,doc:null,cur:0,col:+(localStorage.getItem('shelfie_rdcol')||1),sel:null,iv:0,saveT:0,io:null,set:null,lastLog:null};
const rdSet=()=>RD.set||(RD.set=Object.assign({fs:19,font:'serif',bg:'theme'},(()=>{try{return JSON.parse(localStorage.getItem('shelfie_rd')||'{}')}catch(e){return{}}})()));
const rdSaveSet=()=>{try{localStorage.setItem('shelfie_rd',JSON.stringify(RD.set))}catch(e){}};
const rdBook=()=>S&&S.books.find(x=>x.id===RD.id);
const rdHas=b=>!!(b&&(b.file||b.lib));
const rdKid=()=>kid()&&!kidFav();
// --- хранилище файлов на устройстве ---
const RDB={p:null,
 db(){return this.p||(this.p=new Promise((res,rej)=>{const r=indexedDB.open('shelfie-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
 async run(mode,fn){const db=await this.db();return new Promise((res,rej)=>{const tx=db.transaction('files',mode),st=tx.objectStore('files');let out;const r=fn(st);if(r)r.onsuccess=()=>{out=r.result};tx.oncomplete=()=>res(out);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})},
 put(k,v){return this.run('readwrite',s=>s.put(v,k))},
 get(k){return this.run('readonly',s=>s.get(k))},
 del(k){return this.run('readwrite',s=>s.delete(k))}
};
function rdForget(id){try{RDB.del(id).catch(()=>{})}catch(e){}}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
// --- библиотеки (грузятся только когда нужны) ---
const rdScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Не загрузилось: '+src));document.head.appendChild(s)});
let rdZipP=null,rdPdfP=null;
const rdZip=()=>rdZipP||(rdZipP=window.JSZip?Promise.resolve(window.JSZip):rdScript('lib/jszip.min.js').then(()=>window.JSZip));
const rdPdf=()=>rdPdfP||(rdPdfP=import('./lib/pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.mjs';return m}));
// --- разбор текста ---
const rdClean=s=>s.replace(/[ \t\r\f\v ]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{2,}/g,'\n').trim();
function rdSplitLong(x){if(x.length<=RD_PAGE*1.4)return [x];const out=[];let rest=x;
 while(rest.length>RD_PAGE*1.4){let cut=-1;const re=/[.!?…»"]\s/g;re.lastIndex=Math.floor(RD_PAGE*.6);let m;while((m=re.exec(rest))&&m.index<RD_PAGE){cut=m.index+1}
  if(cut<0)cut=rest.lastIndexOf(' ',RD_PAGE);if(cut<200)cut=RD_PAGE;out.push(rest.slice(0,cut).trim());rest=rest.slice(cut).trim()}
 if(rest)out.push(rest);return out}
function rdPush(B,t,x,extra){if(t==='img'||t==='br'){B.push({t,...extra});return}x=rdClean(x||'');if(!x)return;if(t==='h'){B.push({t,x:x.slice(0,300)});return}rdSplitLong(x).forEach((y,i)=>B.push({t:'p',x:y,c:i>0||undefined}))}
function rdFinish(B){let o=0;B.forEach(b=>{b.o=o;o+=(b.x||'').length+1});
 const P=[];let st=0,acc=0;
 B.forEach((b,i)=>{if(b.t==='br'){if(acc>0){P.push([st,i]);st=i+1;acc=0}else st=i+1;return}
  const w=b.t==='img'?400:(b.x||'').length;
  if(i>st&&(acc+w>RD_PAGE*1.15&&acc>RD_PAGE*.5||b.t==='h'&&b.lv===1&&acc>RD_PAGE*.3)){P.push([st,i]);st=i;acc=0}
  acc+=w;if(acc>=RD_PAGE){P.push([st,i+1]);st=i+1;acc=0}});
 if(st<B.length&&B.slice(st).some(b=>b.t!=='br'))P.push([st,B.length]);
 if(!P.length)P.push([0,B.length]);return P}
// HTML/XHTML (EPUB) -> блоки
const RD_BLK=new Set(['p','div','section','article','blockquote','li','ul','ol','dl','dd','dt','table','tbody','thead','tr','td','th','body','main','aside','header','footer','figure','figcaption','pre','center','hr','h1','h2','h3','h4','h5','h6','nav']);
function rdText(el){let s='';(function w(n){for(const c of n.childNodes){if(c.nodeType===3)s+=c.data.replace(/\s+/g,' ');else if(c.nodeType===1){const t=c.localName.toLowerCase();if(t==='br')s+='\n';else if(t==='script'||t==='style'||t==='rt')continue;else if(t==='sup'&&c.querySelector('a'))continue;else w(c)}}})(el);return s}
function rdHtmlBlocks(root,B,img){let pend='';
 const flush=()=>{if(pend.trim())rdPush(B,'p',pend);pend=''};
 (function walk(node){for(const c of node.childNodes){
  if(c.nodeType===3){pend+=c.data.replace(/\s+/g,' ');continue}if(c.nodeType!==1)continue;
  const t=c.localName.toLowerCase();if(t==='script'||t==='style'||t==='head')continue;
  if(t==='img'||t==='image'){flush();const src=c.getAttribute('src')||c.getAttribute('href')||c.getAttribute('xlink:href')||c.getAttributeNS('http://www.w3.org/1999/xlink','href');if(src&&img)B.push({t:'img',src:img(src)});continue}
  if(t==='svg'){const im=c.querySelector('image');if(im){flush();const src=im.getAttribute('href')||im.getAttributeNS('http://www.w3.org/1999/xlink','href');if(src&&img)B.push({t:'img',src:img(src)})}continue}
  if(t==='br'){pend+='\n';continue}
  if(/^h[1-6]$/.test(t)){flush();const x=rdText(c);if(x.trim())B.push({t:'h',x:rdClean(x).slice(0,300),lv:+t[1]<=2?1:2});continue}
  if(RD_BLK.has(t)){flush();const hasBlk=[...c.querySelectorAll('*')].some(e=>RD_BLK.has(e.localName.toLowerCase())||e.localName==='img'||e.localName==='image');
   if(hasBlk)walk(c);else rdPush(B,'p',rdText(c));flush();continue}
  pend+=rdText(c)}})(root);flush()}
async function rdParseEpub(buf){const JSZip=await rdZip(),zip=await JSZip.loadAsync(buf);
 const rd=p=>{const f=zip.file(p)||zip.file(decodeURIComponent(p));return f?f:null};
 const cont=rd('META-INF/container.xml');if(!cont)throw new Error('Это не EPUB');
 const cx=new DOMParser().parseFromString(await cont.async('text'),'application/xml'),opfPath=cx.getElementsByTagName('rootfile')[0].getAttribute('full-path');
 const base=opfPath.includes('/')?opfPath.slice(0,opfPath.lastIndexOf('/')+1):'';
 const res=(b,h)=>{h=h.split('#')[0];if(!h)return '';const parts=(b+h).split('/'),out=[];parts.forEach(p=>{if(p==='..')out.pop();else if(p!=='.')out.push(p)});return out.join('/')};
 const opf=new DOMParser().parseFromString(await rd(opfPath).async('text'),'application/xml');
 const tag=n=>[...opf.getElementsByTagName('*')].filter(e=>e.localName===n);
 const title=(tag('title')[0]||{}).textContent||'',author=tag('creator').map(e=>e.textContent.trim()).filter(Boolean).join(', ');
 const items={};tag('item').forEach(e=>{items[e.getAttribute('id')]={href:res(base,e.getAttribute('href')),type:e.getAttribute('media-type')||'',props:e.getAttribute('properties')||''}});
 let cov=Object.values(items).find(i=>/cover-image/.test(i.props));
 if(!cov){const m=tag('meta').find(e=>e.getAttribute('name')==='cover');if(m)cov=items[m.getAttribute('content')]}
 if(!cov)cov=Object.values(items).find(i=>/^image\//.test(i.type)&&/cover/i.test(i.href));
 const blobs={};const img=(docBase)=>src=>{const p=res(docBase,src);if(!blobs[p])blobs[p]={p};return p};
 const B=[];
 for(const r of tag('itemref')){const it=items[r.getAttribute('idref')];if(!it||!/html|xml/.test(it.type))continue;const f=rd(it.href);if(!f)continue;
  const tx=await f.async('text');let d=new DOMParser().parseFromString(tx,'application/xhtml+xml');if(d.getElementsByTagName('parsererror').length)d=new DOMParser().parseFromString(tx,'text/html');
  const body=d.body||d.getElementsByTagName('body')[0];if(!body)continue;const db=it.href.includes('/')?it.href.slice(0,it.href.lastIndexOf('/')+1):'';
  const n0=B.length;rdHtmlBlocks(body,B,img(db));if(B.length>n0&&n0>0)B.splice(n0,0,{t:'br'})}
 // картинки: blob-ссылки
 for(const b of B){if(b.t==='img'){const f=rd(b.src);if(f){if(!blobs[b.src].u)blobs[b.src].u=URL.createObjectURL(await f.async('blob'));b.src=blobs[b.src].u}else b.t='skip'}}
 const BB=B.filter(b=>b.t!=='skip');
 let cover=null;if(cov){const f=rd(cov.href);if(f)cover=await f.async('blob')}
 if(!cover){const fi=BB.find(b=>b.t==='img');if(fi&&BB.indexOf(fi)<4)cover=await fetch(fi.src).then(r=>r.blob()).catch(()=>null)}
 return {kind:'text',blocks:BB,title:title.trim(),author,cover}}
// FB2
function rdDecodeXml(buf){const head=new TextDecoder('ascii').decode(new Uint8Array(buf.slice?buf.slice(0,200):buf).subarray(0,200));const m=head.match(/encoding=["']([\w-]+)["']/i);
 try{return new TextDecoder(m?m[1].toLowerCase():'utf-8').decode(buf)}catch(e){return new TextDecoder('utf-8').decode(buf)}}
async function rdParseFb2(buf){const x=new DOMParser().parseFromString(rdDecodeXml(buf),'application/xml');
 const all=n=>[...x.getElementsByTagName('*')].filter(e=>e.localName===n);
 const ti=all('title-info')[0];const q=(el,n)=>el?[...el.getElementsByTagName('*')].filter(e=>e.localName===n):[];
 const title=ti&&q(ti,'book-title')[0]?q(ti,'book-title')[0].textContent.trim():'';
 const author=ti?[...ti.children].filter(e=>e.localName==='author').map(a=>['first-name','middle-name','last-name'].map(k=>(q(a,k)[0]||{}).textContent||'').filter(Boolean).join(' ').trim()).filter(Boolean).join(', '):'';
 const bin={};all('binary').forEach(b=>{bin[b.getAttribute('id')]=b});
 const imgUrl=href=>{const id=(href||'').replace(/^#/,''),b=bin[id];if(!b)return null;if(!b.u){try{const s=atob(b.textContent.replace(/\s+/g,'')),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);b.blob=new Blob([a],{type:b.getAttribute('content-type')||'image/jpeg'});b.u=URL.createObjectURL(b.blob)}catch(e){return null}}return b.u};
 const href=el=>el.getAttribute('l:href')||el.getAttribute('xlink:href')||el.getAttributeNS('http://www.w3.org/1999/xlink','href')||el.getAttribute('href');
 let cover=null;const cp=ti&&q(ti,'coverpage')[0];if(cp){const im=q(cp,'image')[0];if(im&&imgUrl(href(im))){cover=bin[href(im).replace(/^#/,'')].blob}}
 const B=[];
 const walk=(el,depth)=>{for(const c of el.children){const t=c.localName;
  if(t==='section'){if(B.length&&depth===0)B.push({t:'br'});walk(c,depth+1)}
  else if(t==='title'){const s=[...c.children].map(p=>p.textContent.trim()).filter(Boolean).join('. ');if(s)B.push({t:'h',x:rdClean(s).slice(0,300),lv:depth<=1?1:2})}
  else if(t==='subtitle')B.push({t:'h',x:rdClean(c.textContent).slice(0,300),lv:2});
  else if(t==='p')rdPush(B,'p',c.textContent);
  else if(t==='poem'){[...c.children].forEach(s=>{if(s.localName==='stanza')rdPush(B,'p',[...s.children].filter(v=>v.localName==='v').map(v=>v.textContent.trim()).join('\n'),{});else if(s.localName==='title')B.push({t:'h',x:rdClean(s.textContent),lv:2});else rdPush(B,'p',s.textContent)})}
  else if(t==='epigraph'||t==='cite'||t==='annotation')walk(c,depth);
  else if(t==='image'){const u=imgUrl(href(c));if(u)B.push({t:'img',src:u})}
  else if(t==='empty-line'){}
  else if(t==='table')rdPush(B,'p',c.textContent);
  else walk(c,depth)}};
 const bodies=all('body').filter(b=>!b.getAttribute('name'));(bodies.length?bodies:all('body').slice(0,1)).forEach(b=>walk(b,0));
 B.forEach(b=>{if(b.t==='p'&&b.x)b.x=b.x});
 return {kind:'text',blocks:B,title,author,cover}}
// TXT (и встроенные книги: «# » — заголовок, «---» — новая страница, «![](файл)» — картинка)
function rdDecodeTxt(buf){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){try{return new TextDecoder('windows-1251').decode(buf)}catch(x){return new TextDecoder('utf-8').decode(buf)}}}
function rdParseTxt(s,lib){s=s.replace(/^﻿/,'').replace(/\r\n?/g,'\n');const B=[];
 const paras=/\n[ \t]*\n/.test(s)?s.split(/\n[ \t]*\n+/):s.split('\n');
 paras.forEach(p=>{const tr=p.trim();if(!tr)return;
  if(lib&&tr==='---'){B.push({t:'br'});return}
  if(lib&&/^!\[\]\((.+)\)$/.test(tr)){B.push({t:'img',src:'books/'+tr.match(/^!\[\]\((.+)\)$/)[1]});return}
  if(lib&&tr.startsWith('# ')){B.push({t:'h',x:tr.slice(2).trim(),lv:1});return}
  if(!lib&&tr.length<70&&!tr.includes('\n')&&/^(глава|часть|chapter|part|пролог|эпилог|книга|том)\b/i.test(tr)){B.push({t:'h',x:tr,lv:1});return}
  rdPush(B,'p',lib?p.trim():p.replace(/\n/g,' '))});
 return {kind:'text',blocks:B,title:'',author:'',cover:null}}
async function rdParsePdf(buf){const pj=await rdPdf();const pdf=await pj.getDocument({data:new Uint8Array(buf.slice(0)),isEvalSupported:false}).promise;
 let title='',author='';try{const m=await pdf.getMetadata();title=(m.info&&m.info.Title||'').trim();author=(m.info&&m.info.Author||'').trim()}catch(e){}
 let cover=null;try{const pg=await pdf.getPage(1),vp0=pg.getViewport({scale:1}),sc=400/vp0.width,vp=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;cover=c}catch(e){}
 return {kind:'pdf',pdf,n:pdf.numPages,title,author,cover,ratio:null}}
function rdKind(name,buf){const u=new Uint8Array(buf.slice(0,8)),ext=(name.split('.').pop()||'').toLowerCase();
 if(u[0]===0x25&&u[1]===0x50&&u[2]===0x44&&u[3]===0x46)return 'pdf';
 if(u[0]===0x50&&u[1]===0x4b)return ext==='zip'&&/\.fb2\.zip$/i.test(name)?'fb2zip':ext==='epub'?'epub':'zip';
 if(ext==='fb2')return 'fb2';const head=new TextDecoder('utf-8').decode(new Uint8Array(buf.slice(0,600)));if(/<FictionBook/i.test(head))return 'fb2';
 if(ext==='epub')return 'epub';if(ext==='pdf')return 'pdf';if(['mobi','azw','azw3','djvu','doc','docx','rtf','cbz','jpg','jpeg','png','heic','gif','webp','mp3','m4a','m4b','mp4','mov','xls','xlsx','ppt','pptx','pages','key','numbers'].includes(ext))return 'no:'+ext;
 {const h=new Uint8Array(buf.slice(0,2000));let bad=0;for(const c of h)if(c===0||(c<9))bad++;if(bad>h.length*.02)return 'no:'+(ext||'?')}return 'txt'}
async function rdParse(kind,buf,name){
 if(kind==='pdf')return rdParsePdf(buf);
 if(kind==='epub')return rdParseEpub(buf);
 if(kind==='fb2')return rdParseFb2(buf);
 if(kind==='txt'){const d=rdParseTxt(rdDecodeTxt(buf));return d}
 if(kind==='zip'||kind==='fb2zip'){const JSZip=await rdZip(),z=await JSZip.loadAsync(buf);
  if(z.file('META-INF/container.xml'))return rdParseEpub(buf);
  const f=Object.values(z.files).find(f=>/\.fb2$/i.test(f.name));if(f)return rdParseFb2(await f.async('arraybuffer'));
  const t=Object.values(z.files).find(f=>/\.txt$/i.test(f.name));if(t)return rdParseTxt(rdDecodeTxt(await t.async('arraybuffer')));throw new Error('В архиве нет книги')}
 throw new Error('Такой формат пока не открывается')}
const rdNameMeta=name=>{let s=name.replace(/\.(fb2\.zip|epub|fb2|pdf|txt|zip)$/i,'').replace(/[_]+/g,' ').trim(),a='';const m=s.match(/^(.{3,60}?)\s+[-–—]\s+(.+)$/);if(m){a=m[1].trim();s=m[2].trim()}return {t:s,a}};
function rdCoverURL(src){return new Promise(res=>{if(!src)return res(null);
 const draw=img=>{const c=document.createElement('canvas'),w=200,h=300;c.width=w;c.height=h;const x=c.getContext('2d'),iw=img.width||img.naturalWidth,ih=img.height||img.naturalHeight,r=Math.max(w/iw,h/ih);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,(w-iw*r)/2,(h-ih*r)/2,iw*r,ih*r);try{res(c.toDataURL('image/jpeg',.72))}catch(e){res(null)}};
 if(src instanceof HTMLCanvasElement)return draw(src);
 const u=URL.createObjectURL(src),im=new Image();im.onload=()=>{draw(im);URL.revokeObjectURL(u)};im.onerror=()=>{URL.revokeObjectURL(u);res(null)};im.src=u})}
// --- загрузка файла ---
let rdImp=null;
// accept не ставим: iPhone/Android не знают тип .fb2 и делают такие файлы серыми. Формат проверяем сами.
const RD_ACCEPT='';
const rdFileBtn=(label,attach,cls='btn')=>`<label class="${cls}" style="display:inline-flex;align-items:center;justify-content:center;cursor:pointer">${label}<input type="file" data-rdfile="${attach||''}" hidden></label>`;
async function rdImport(file,attachId){
 openSheet(`<div class="rload"><div style="font-size:40px">📖</div><b>Открываю «${esc(file.name)}»…</b><span class="mut">Большая книга может читаться полминуты.</span></div>`);
 try{const buf=await file.arrayBuffer(),kind=rdKind(file.name,buf);
  if(kind.startsWith('no:'))throw new Error(`Формат .${kind.slice(3)} пока не открывается. Подойдут EPUB, FB2, PDF и TXT.`);
  const d=await rdParse(kind,buf,file.name);const nm=rdNameMeta(file.name);
  const pages=d.kind==='pdf'?d.n:rdFinish(d.blocks).length;
  if(d.kind==='text'&&!d.blocks.some(b=>b.t==='p'))throw new Error('В файле не нашлось текста.');
  const cover=await rdCoverURL(d.cover);
  const k=d.kind==='pdf'?'pdf':kind==='epub'||(kind==='zip'&&d.kind==='text'&&d.title&&false)?'epub':kind;
  rdImp={buf,name:file.name,size:file.size,kind:d.kind==='pdf'?'pdf':kind,doc:d,pages,cover,title:(d.title||nm.t).slice(0,200),author:(d.author||nm.a).slice(0,200),attachId};
  if(attachId){const b=S.books.find(x=>x.id===attachId);if(b)return rdAttach(b)}
  rdImportSheet()}catch(e){console.log(e);openSheet(`<h2 style="margin-top:8px">Не получилось открыть файл</h2><p>${esc(e&&e.message||e)}</p><p class="mut">Подходят книги в форматах EPUB, FB2 (и FB2 в архиве .zip), PDF и TXT. Книги с защитой от копирования (DRM) не открываются.</p>${rdFileBtn('📥 Выбрать другой файл',attachId)}`)}}
function rdImportSheet(){const I=rdImp,c={title:I.title,cover:I.cover};
 const dir=(()=>{try{if(I.author)return '';const L=dirSearch(I.title);if(L.length){const x=DIR.b[L[0]];if(norm(x[0])===norm(I.title))return DIR.a[x[1]]||''}}catch(e){}return ''})();if(dir)I.author=dir;
 openSheet(`<h2 style="margin-top:8px">Новая книга из файла</h2>
 <div class="impcov"><div id="impcv">${coverHTML(c,'lg')}</div><div class="grow"><p class="mut" style="margin:0 0 6px">${I.kind==='pdf'?'PDF':I.kind.toUpperCase()} · ${(I.size/1048576).toFixed(1)} МБ</p><p style="margin:0 0 8px"><b>${I.pages}</b> ${I.kind==='pdf'?'стр.':'стр. (условных, по 1800 знаков)'}</p><label class="btn ghost small" style="display:inline-flex;align-items:center;cursor:pointer">🖼 Своя обложка<input type="file" accept="image/*" id="impcov" hidden></label></div></div>
 <label for="imt">Название</label><input id="imt" value="${esc(I.title)}"><label for="ima">Автор</label><input id="ima" value="${esc(I.author)}">
 <label>Куда поставить</label><div class="seg" id="ims">${[['reading','Читаю'],['want','Хочу']].map(([k,t],i)=>`<button class="${i?'':'on'}" data-rdst="${k}">${t}</button>`).join('')}</div>
 <button class="btn full" style="margin-top:16px" data-rd="impsave">📖 Сохранить и читать</button>
 <p class="note">Файл книги хранится только на этом устройстве. Страница, время, цитаты и заметки сохраняются в облаке: на другом устройстве загрузите тот же файл, и чтение продолжится с того же места.</p>`)}
async function rdStoreFile(b,I){await RDB.put(b.id,{buf:I.buf,name:I.name,kind:I.kind,t:Date.now()});b.file={n:I.name.slice(0,120),k:I.kind,sz:I.size};RD.cache={id:b.id,doc:I.doc}}
async function rdImpSave(){const I=rdImp;if(!I)return;const st=($('#ims .on')||{}).dataset||{};
 const b=newBook({title:($('#imt').value||'').trim()||I.title||'Без названия',author:($('#ima').value||'').trim(),genre:'',pages:Math.max(1,I.pages),format:'ebook',status:st.rdst||'reading'});
 b.cover=I.cover||null;const ci=ITEMS&&Object.values(ITEMS).find(c=>c&&norm(c.t)===norm(b.title));if(ci)b.cat=ci.id;
 try{await rdStoreFile(b,I)}catch(e){openSheet(`<h2 style="margin-top:8px">Не получилось сохранить файл</h2><p>${/quota/i.test(e&&e.name||e)?'На устройстве не хватает места. Освободите место и попробуйте ещё раз.':'Попробуйте ещё раз.'}</p><p class="mut">${esc(e&&e.message||e)}</p>`);return}
 S.books.push(b);save();rdImp=null;closeSheet();render();if(b.status==='reading')rdOpen(b.id);else rdAppToast('Книга на полке «Хочу» ✓')}
async function rdAttach(b){const I=rdImp;try{await rdStoreFile(b,I)}catch(e){openSheet(`<h2 style="margin-top:8px">Не получилось сохранить файл</h2><p class="mut">${esc(e&&e.message||e)}</p>`);return}
 if(!b.cover&&I.cover)b.cover=I.cover;if(b.pages!==I.pages){const f=b.pages?b.page/b.pages:0;b.pages=Math.max(1,I.pages);b.page=Math.min(b.pages,Math.round(f*b.pages))}
 save();rdImp=null;closeSheet();render();rdOpen(b.id)}
// --- встроенная библиотека ---
async function rdLibDoc(id){const r=await fetch('books/'+id+'.txt');if(!r.ok)throw new Error('Не удалось скачать книгу. Проверьте интернет.');return rdParseTxt(await r.text(),true)}
async function rdLibOpen(id){const L=RD_LIB.find(x=>x.id===id);if(!L)return;let b=myBooks().find(x=>x.lib===id);
 if(!b){let d;try{d=await rdLibDoc(id)}catch(e){return rdAppToast(e.message)}
  b=newBook({title:L.t,author:L.a,genre:L.g==='tale'?'Сказки':L.g==='kids'?'Детская классика':L.g==='ru'?'Русская классика':'Зарубежная классика',pages:rdFinish(d.blocks).length,format:'ebook',status:'reading'});b.lib=id;b.cover='books/'+id+'.jpg';
  const ci=Object.values(ITEMS).find(c=>c&&norm(c.t)===norm(L.t)&&c.kind==='kid');if(ci)b.cat=ci.id;S.books.push(b);save();RD.cache={id:b.id,doc:d}}
 rdOpen(b.id)}
function vFree(){const isKid=kid();
 const shelf=L=>`<div class="freeshelf">${L.map(x=>{const b=myBooks().find(y=>y.lib===x.id);return `<button data-rd="lib" data-id="${x.id}">${coverHTML({title:x.t,cover:'books/'+x.id+'.jpg',status:b&&b.status,page:b?b.page:0,pages:b?b.pages:1})}<span>${esc(x.t)}</span><span class="mut">${b?(b.status==='done'?'прочитано ✓':pct(b)+'%'):esc(x.g==='tale'?'народная':x.a.split(',')[0].split(' ').slice(-1)[0])}</span></button>`}).join('')}</div>`;
 return head(isKid?'читаем сразу':'читать в shelfie')+`<p class="mut" style="margin-top:0">${isKid?'Нажми на книжку, и она откроется. Время чтения запишется само.':'Эти книги можно читать прямо в приложении: они свободны от авторских прав. Таймер и страницы записываются сами.'}</p>`
 +RD_GROUPS.filter(g=>!isKid||g[2]).map(([g,t])=>{const L=RD_LIB.filter(x=>x.g===g);return L.length?`<h3>${t}</h3>${shelf(L)}`:''}).join('')
 +(isKid?'':`<div class="card"><h3>Своя книга из файла</h3><p class="mut" style="margin-top:4px">EPUB, FB2, PDF или TXT. Название, автор, обложка и число страниц определятся сами.</p>${rdFileBtn('📥 Загрузить книгу','','btn full')}<p class="note">Новинки встроить нельзя: они защищены авторским правом. Если у вас есть купленный файл книги, загрузите его сюда.</p></div>`)}
// --- окно читалки ---
function rdShell(){let el=$('#reader');if(el)return el;el=document.createElement('div');el.id='reader';el.hidden=true;
 el.innerHTML=`<div class="rbar"><button data-rd="close" aria-label="Закрыть книгу">←</button><div class="rt" id="rtitle"></div><button data-rd="toc" aria-label="Оглавление">☰</button><button data-rd="set" aria-label="Шрифт и фон" style="font:800 17px Lora,serif">Aa</button></div>
 <div class="rscroll" id="rscroll"><div class="rtext" id="rtext"></div></div>
 <button class="rclock" id="rclock" data-rd="clock" aria-label="Таймер чтения">⏱ 0:00</button><div class="rpage" id="rpage"></div>
 <div class="rtool" id="rtool"><button data-rd="mark" id="rmark" aria-label="Маркер для цитаты">🖍<small>Цитата</small></button><button data-rd="note" aria-label="Заметка">📝<small>Заметка</small></button></div>
 <div class="rpop" id="rpop" hidden></div><div class="rtoast" id="rtoast" hidden></div>`;
 document.body.appendChild(el);
 const sc=el.querySelector('#rscroll');let tk=0;sc.addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;rdTrack()})},{passive:true});
 sc.addEventListener('click',e=>{if(e.target.closest('mark.hl,.rpin,.hlbox,button,a'))return;const s=getSelection();if(s&&!s.isCollapsed)return;if(!$('#rpop').hidden){rdPopClose();return}el.classList.toggle('clean')});
 return el}
function rdApplySet(){const s=rdSet(),el=$('#reader'),t=$('#rtext');if(!el)return;el.classList.toggle('sepia',s.bg==='sepia');el.classList.toggle('night',s.bg==='night');
 if(t){t.style.setProperty('--rfs',s.fs+'px');t.classList.toggle('sans',s.font==='sans');t.classList.toggle('fast',s.font==='fast');t.classList.toggle('kids',kid());t.classList.toggle('obon',!!s.ob)}}
async function rdOpen(id){const b=S.books.find(x=>x.id===id);if(!b)return;closeSheet();{const a=$('#apptoast');if(a)a.remove()}const el=rdShell();
 RD.id=id;RD.open=true;window.__rdOpen=true;RD.doc=null;RD.pages=null;RD.sel=null;rdPopClose();el.hidden=false;el.classList.remove('clean');document.body.style.overflow='hidden';
 $('#rtitle').textContent=b.title;$('#rtext').innerHTML=`<div class="rload"><div style="font-size:40px">📖</div>Открываю книгу…</div>`;$('#rtool').hidden=rdKid();rdApplySet();rdMarkBtn();
 let d=RD.cache&&RD.cache.id===id?RD.cache.doc:null;
 try{if(!d){if(b.lib)d=await rdLibDoc(b.lib);else{const f=await RDB.get(id);if(!f){rdMissing(b);return}d=await rdParse(f.kind,f.buf,f.name)}}}
 catch(e){console.log(e);$('#rtext').innerHTML=`<div class="rload"><b>Не получилось открыть книгу</b><span>${esc(e&&e.message||e)}</span></div>`;return}
 if(RD.id!==id)return;RD.cache={id,doc:d};RD.doc=d;
 if(d.kind==='pdf'){RD.pages=null;if(b.pages!==d.n){b.pages=d.n;save()}await rdRenderPdf(b)}
 else{RD.pages=rdFinish(d.blocks);if(b.pages!==RD.pages.length&&b.format==='ebook'){const f=b.pages?b.page/b.pages:0;b.pages=RD.pages.length;b.page=Math.min(b.pages,Math.round(f*b.pages));save()}rdRenderText(b)}
 rdRestore(b);rdTimerStart(b);rdHintPulse();setTimeout(()=>{if(RD.open&&RD.id===id&&!localStorage.getItem('shelfie_rdtips'))rdTips(0)},900);clearInterval(RD.iv);RD.iv=setInterval(rdClock,1000);rdClock()}
function rdMissing(b){$('#rtext').innerHTML=`<div class="rload"><div style="font-size:40px">📲</div><b>Файл этой книги на другом устройстве</b><span>Загрузите тот же файл здесь один раз. Страница, цитаты и заметки уже сохранены и подтянутся сами.</span>${rdFileBtn('📥 Загрузить файл книги',b.id)}</div>`}
// текст
function rdMarks(b,o,len){return (b.quotes||[]).filter(q=>q.loc&&q.loc.s!=null&&q.loc.e>o&&q.loc.s<o+len)}
// «опорные буквы»: первая половина каждого слова жирная (выделение и позиция не меняются: меняется только оформление)
function rdOBmask(x){const m=new Uint8Array(x.length),re=/[\p{L}\p{N}]+/gu;let w;while((w=re.exec(x))){const n=Math.ceil(w[0].length/2);for(let k=0;k<n;k++)m[w.index+k]=1}return m}
function rdTx(x,a,c,m){if(!m)return esc(x.slice(a,c));let h='',k=a;while(k<c){const on=m[k];let j=k;while(j<c&&m[j]===on)j++;h+=on?'<b class="ob">'+esc(x.slice(k,j))+'</b>':esc(x.slice(k,j));k=j}return h}
function rdBlockHTML(b,bl,i){if(bl.t==='img')return `<img src="${esc(bl.src)}" alt="" loading="lazy">`;if(bl.t==='br')return '';
 const tag=bl.t==='h'?'h3':'p',cls=bl.t==='h'?'rh':bl.c?'np':'',x=bl.x,o=bl.o,M=rdMarks(b,o,x.length),om=rdSet().ob&&bl.t!=='h'?rdOBmask(x):null;
 let h='';if(!M.length)h=rdTx(x,0,x.length,om);else{const pts=new Set([0,x.length]);M.forEach(q=>{pts.add(Math.max(0,q.loc.s-o));pts.add(Math.min(x.length,q.loc.e-o))});const P=[...pts].sort((a,c)=>a-c);
  for(let k=0;k<P.length-1;k++){const a=P[k],c=P[k+1];if(c<=a)continue;const seg=rdTx(x,a,c,om),q=M.filter(q=>q.loc.s-o<=a&&q.loc.e-o>=c).pop();
   h+=q?`<mark class="hl${q.fav?' liked':''}" data-q="${esc(q.id)}" style="--hc:var(--t${q.color||1})">${seg}</mark>${q.note&&q.loc.e-o===c?'<i class="rpin" data-e="💬" data-q="'+esc(q.id)+'"></i>':''}`:seg}}
 const N=(b.notes||[]).filter(n=>n.loc&&n.loc.o===o);
 return `<${tag} class="${cls}" data-o="${o}">${h}${N.map(n=>`<i class="rpin" data-e="${n.cat?NCAT_E(n.cat):'📝'}" data-n="${esc(n.id||'')}"></i>`).join('')}</${tag}>`}
function rdSecHTML(b,i){const [a,z]=RD.pages[i],B=RD.doc.blocks;let h='';for(let k=a;k<z;k++)h+=rdBlockHTML(b,B[k],k);return h}
function rdRenderText(b){const t=$('#rtext'),w=Math.min(680,innerWidth)-40,cpl=Math.max(20,w/(rdSet().fs*.52)),lh=rdSet().fs*1.62;
 t.innerHTML=RD.pages.map(([a,z],i)=>{let ch=0,im=0;for(let k=a;k<z;k++){const bl=RD.doc.blocks[k];if(bl.t==='img')im++;else ch+=Math.ceil(((bl.x||'').length+8)/cpl)+.6}
  return `<section data-i="${i}" data-n="${i+1}" style="contain-intrinsic-size:auto ${Math.round(ch*lh+im*320+40)}px">${rdSecHTML(b,i)}</section>`}).join('')+rdEndHTML();
 $('#rscroll').classList.remove('ispdf')}
function rdRefresh(pages){const b=rdBook();if(!b||!RD.doc)return;if(RD.doc.kind==='pdf'){document.querySelectorAll('#rtext .pp').forEach(pp=>rdPdfHl(b,pp));return}
 (pages||RD.pages.map((_,i)=>i)).forEach(i=>{const s=document.querySelector(`#rtext section[data-i="${i}"]`);if(s)s.innerHTML=rdSecHTML(b,i)})}
const rdPageOfOff=off=>{if(!RD.pages)return 0;const B=RD.doc.blocks;let lo=0,hi=RD.pages.length-1;while(lo<hi){const m=(lo+hi+1)>>1;const bl=B[RD.pages[m][0]];if(bl&&bl.o<=off)lo=m;else hi=m-1}return lo};
// положение
function rdCurEl(){const sc=$('#rscroll');if(!sc)return null;const r=sc.getBoundingClientRect();const x=r.left+r.width/2;for(const f of [.3,.5,.15,.7]){const e=document.elementFromPoint(x,r.top+r.height*f);const s=e&&e.closest('#rtext section,#rtext .pp');if(s)return s}return null}
function rdTrack(){const s=rdCurEl(),sc=$('#rscroll');if(!s||!sc)return;const i=+s.dataset.i;RD.cur=i;const tot=RD.doc&&RD.doc.kind==='pdf'?RD.doc.n:(RD.pages||[]).length;
 const atEnd=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-40;RD.atEnd=atEnd;
 $('#rpage').textContent=`стр. ${i+1} из ${tot}`+(tot?` · ${Math.round((atEnd?tot:i+1)/tot*100)}%`:'');
 clearTimeout(RD.saveT);RD.saveT=setTimeout(rdSavePos,2500)}
function rdSavePos(){const b=rdBook(),s=rdCurEl(),sc=$('#rscroll');if(!b||!s||!sc)return;const r=s.getBoundingClientRect(),top=sc.getBoundingClientRect().top+58;
 const f=Math.max(0,Math.min(1,(top-r.top)/Math.max(1,r.height)));const np={p:+s.dataset.i,f:Math.round(f*1000)/1000};if(!b.rpos||b.rpos.p!==np.p||Math.abs(b.rpos.f-np.f)>.05){b.rpos=np;save()}}
function rdRestore(b){const sc=$('#rscroll');let p=b.rpos?b.rpos.p:Math.max(0,(b.page||1)-1),f=b.rpos?b.rpos.f:0;if(b.status==='done'&&!b.rpos){p=0;f=0}
 const go=()=>{const s=document.querySelector(`#rtext [data-i="${p}"]`);if(!s){sc.scrollTop=0;return}sc.scrollTop=s.offsetTop-58+f*s.offsetHeight};go();requestAnimationFrame(()=>{go();setTimeout(()=>{go();rdTrack()},120)})}
function rdGoPage(i){const s=document.querySelector(`#rtext [data-i="${i}"]`),sc=$('#rscroll');if(s){sc.scrollTop=s.offsetTop-58;requestAnimationFrame(()=>{sc.scrollTop=s.offsetTop-58;rdTrack()})}}
// PDF
async function rdRenderPdf(b){const d=RD.doc,t=$('#rtext');const p1=await d.pdf.getPage(1),v=p1.getViewport({scale:1});d.ratio=v.width/v.height;
 t.innerHTML=`<div class="pdfwrap">${Array.from({length:d.n},(_,i)=>`<div class="pp" data-i="${i}" style="aspect-ratio:${d.ratio.toFixed(4)}"><span class="pn">${i+1}</span></div>`).join('')}</div>${rdEndHTML()}`;
 if(RD.io)RD.io.disconnect();RD.io=new IntersectionObserver(E=>E.forEach(e=>{const pp=e.target;if(e.isIntersecting)rdPdfPage(pp);else rdPdfDrop(pp)}),{root:$('#rscroll'),rootMargin:'120% 0px'});
 t.querySelectorAll('.pp').forEach(pp=>RD.io.observe(pp))}
async function rdPdfPage(pp){if(pp.dataset.r)return;pp.dataset.r='1';const d=RD.doc,i=+pp.dataset.i;try{const pg=await d.pdf.getPage(i+1);if(!pp.dataset.r||RD.doc!==d)return;
 const w=pp.clientWidth,v0=pg.getViewport({scale:1}),sc=w/v0.width,vp=pg.getViewport({scale:sc}),dpr=Math.min(2,devicePixelRatio||1);
 if(Math.abs(v0.width/v0.height-d.ratio)>.01)pp.style.aspectRatio=(v0.width/v0.height).toFixed(4);
 const c=document.createElement('canvas');c.width=Math.floor(vp.width*dpr);c.height=Math.floor(vp.height*dpr);pp.prepend(c);
 await pg.render({canvasContext:c.getContext('2d'),viewport:vp,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null}).promise;
 const pj=await rdPdf(),tl=document.createElement('div');tl.className='textLayer';tl.style.setProperty('--scale-factor',sc);tl.style.setProperty('--total-scale-factor',sc);pp.appendChild(tl);
 try{await new pj.TextLayer({textContentSource:pg.streamTextContent(),container:tl,viewport:vp}).render()}catch(e){console.log('tl',e)}
 rdPdfHl(rdBook(),pp)}catch(e){console.log('pdf page',e);delete pp.dataset.r}}
function rdPdfDrop(pp){if(!pp.dataset.r)return;delete pp.dataset.r;pp.querySelectorAll('canvas,.textLayer,.hlbox').forEach(x=>{if(x.tagName==='CANVAS'){x.width=0;x.height=0}x.remove()})}
function rdPdfHl(b,pp){if(!b)return;pp.querySelectorAll('.hlbox').forEach(x=>x.remove());const i=+pp.dataset.i;
 (b.quotes||[]).filter(q=>q.loc&&q.loc.pg===i).forEach(q=>q.loc.r.forEach(r=>{const d=document.createElement('div');d.className='hlbox';d.dataset.q=q.id;d.style.cssText=`--hc:var(--t${q.color||1});left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;pp.appendChild(d)}))}
// --- таймер ---
function rdTimerStart(b){let run=runT();
 if(run&&run.id!==b.id){const o=S.books.find(x=>x.id===run.id);if(o){const m=Math.round(elap(run)/60000);if(m>0){S.logs.push({profile:S.active,book:o.id,date:today(),minutes:m,pages:0});rdToast(`Таймер «${o.title}» остановлен: записано ${m} мин`)}}delete S.timers[S.active];run=null}
 if(!run){S.timers[S.active]={id:b.id,start:Date.now(),rd:1,dev:rdDev()}}
 else if(run.pausedAt){run.pausedMs=(run.pausedMs||0)+Date.now()-run.pausedAt;delete run.pausedAt;delete run.ap}
 if(b.status!=='reading'&&b.status!=='done'){b.status='reading';b.started=b.started||today();delete b.dropReason}
 save()}
function rdClock(){const el=$('#rclock'),b=rdBook();if(!el||!b)return;const run=runT();
 if(!run||run.id!==b.id){el.innerHTML=`<span>таймер</span><span class="rci">${RD_IC.play}</span>`;el.classList.add('paused');return}
 el.classList.toggle('paused',!!run.pausedAt);const pz=!!run.pausedAt;el.innerHTML=`${pz?'<span class="rcl">пауза</span>':'<span class="rcd"></span>'}<span>${tfmt(elap(run)+(run.base||0))}</span><span class="rci">${pz?RD_IC.play:RD_IC.pause}</span>`;
 if($('#rpop').dataset.k==='clock'){const c=$('#rpclk');if(c)c.textContent=tfmt(elap(run)+(run.base||0))}}
const rdNowPage=()=>{const tot=RD.doc&&RD.doc.kind==='pdf'?RD.doc.n:(RD.pages||[]).length;if(RD.atEnd)return tot;return Math.min(tot,RD.cur+1)};
function rdStop(silent){const b=rdBook(),run=runT();if(!b||!run||run.id!==b.id)return null;rdSavePos();
 const m=Math.round(elap(run)/60000),np=rdNowPage(),pg=Math.max(0,np-(b.page||0));delete S.timers[S.active];
 if(m<1&&pg<1){save();return {m:0,pg:0,np}}
 let log=run.cont&&S.logs.find(l=>l.rid===run.cont&&l.date===today()&&l.book===b.id);if(log){log.minutes+=m;log.pages+=pg}else{log={profile:S.active,book:b.id,date:today(),minutes:m,pages:pg,rid:uid()};S.logs.push(log)}const rid=log.rid;const was=b.page||0;b.page=Math.max(was,np);
 if(np>=b.pages&&RD.atEnd&&b.status!=='done'){b.status='done';b.finished=today()}
 save();RD.lastLog={rid,bid:b.id,was,m,pg,np};return RD.lastLog}
function rdFixHTML(L){return `<h3>Поправить запись</h3><label for="rfp">На какой странице остановились</label><input id="rfp" type="number" inputmode="numeric" value="${L.np}"><label for="rfm">Минут читали</label><input id="rfm" type="number" inputmode="numeric" value="${L.m}"><button class="btn full" style="margin-top:10px" data-rd="fixsave" data-rid="${L.rid||''}">Сохранить</button>`}
function rdFixSave(rid){const L=RD.lastLog;if(!L)return;const b=S.books.find(x=>x.id===L.bid);if(!b)return;const np=Math.max(0,Math.min(b.pages,+$('#rfp').value||0)),m=Math.max(0,+$('#rfm').value||0);
 let log=S.logs.find(l=>l.rid===L.rid);if(!log&&(m||np>L.was)){log={profile:S.active,book:b.id,date:today(),minutes:0,pages:0,rid:L.rid||uid()};S.logs.push(log);L.rid=log.rid}
 if(log){log.minutes=m;log.pages=Math.max(0,np-L.was)}b.page=np;if(np<b.pages&&b.status==='done'){b.status='reading';delete b.finished}else if(np>=b.pages&&b.status!=='done'){b.status='done';b.finished=today()}
 Object.assign(L,{m,np});save();return L}
// уход из приложения: сессия чтения сразу записывается; при возврате таймер начинается заново и продолжает ту же запись
function rdAway(){if(!RD.open||!S)return;const run=runT(),b=rdBook();if(!run||!b||run.id!==b.id){rdSavePos();return}
 const manual=!!(run.pausedAt&&!run.ap),ms=elap(run)+(run.base||0);const L=rdStop(true);RD.away={bid:b.id,manual,ms};if(L)RD.cont=L.rid?{rid:L.rid,date:today()}:RD.cont}
function rdBack(){if(!RD.open||!S||!RD.away)return;const b=rdBook(),A=RD.away;RD.away=null;if(!b||b.id!==A.bid)return;
 const now=Date.now();S.timers[S.active]={id:b.id,start:now,rd:1,dev:rdDev(),cont:RD.cont&&RD.cont.date===today()?RD.cont.rid:null,base:RD.cont&&RD.cont.date===today()?A.ms:0};if(A.manual)S.timers[S.active].pausedAt=now;save();rdClock()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return rdAway();rdBack();if(!RD.open&&S&&!document.querySelector('#sheet.open'))try{render()}catch(e){}});
addEventListener('pagehide',rdAway);addEventListener('pageshow',e=>{if(e.persisted)rdBack()});
const rdDev=()=>{let d=null;try{d=localStorage.getItem('shelfie_dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('shelfie_dev',d)}}catch(e){}return d||'x'};
// после перезапуска: незакрытая сессия читалки с этого устройства (или старая, поставленная на паузу при сворачивании) записывается
function rdRecover(){if(!S||!S.timers||RD.open)return;let n=0,tot=0;
 Object.entries(S.timers).forEach(([pid,run])=>{if(!run||!run.rd)return;if(!((run.dev&&run.dev===rdDev())||(run.ap&&run.pausedAt)))return;const b=S.books.find(x=>x.id===run.id);delete S.timers[pid];if(!b)return;
  const m=Math.round(elap(run)/60000);if(m<1)return;const pg=b.rpos&&b.rpos.p!=null?Math.min(b.pages||1e9,b.rpos.p+1):b.page||0,was=b.page||0;
  const ex=run.cont&&S.logs.find(l=>l.rid===run.cont&&l.date===today());if(ex){ex.minutes+=m;ex.pages+=Math.max(0,pg-was)}else S.logs.push({profile:pid,book:b.id,date:today(),minutes:m,pages:Math.max(0,pg-was),rid:uid()});
  b.page=Math.max(was,pg);n++;tot+=m});
 if(n){save();setTimeout(()=>{try{render();rdAppToast(`✓ Записано чтение: ${tot} мин`)}catch(e){}},400)}}
function rdClose(){const b=rdBook();rdSavePos();clearInterval(RD.iv);if(RD.io){RD.io.disconnect();RD.io=null}
 let L=null;if(b){const run=runT();if(run&&run.id===b.id)L=rdStop(true)}
 RD.open=false;window.__rdOpen=false;$('#reader').hidden=true;$('#rtext').innerHTML='';document.body.style.overflow='';RD.doc=null;render();
 if(L&&(L.m||L.pg))rdAppToast(`✓ Записано: ${L.m?L.m+' мин · ':''}стр. ${L.np}`,true)}
// --- всплывающие панели ---
function rdPop(k,h){const p=$('#rpop');p.dataset.k=k;p.innerHTML=`<button class="x" data-rd="popx" aria-label="Закрыть" style="position:absolute;right:8px;top:6px;border:0;background:none;font-size:22px;color:var(--mut);min-height:0">×</button>`+h;p.hidden=false}
function rdPopClose(){const p=$('#rpop');if(p){p.hidden=true;p.dataset.k=''}}
let rdTT=0;function rdToast(m){const t=$('#rtoast');if(!t)return;t.textContent=m;t.hidden=false;clearTimeout(rdTT);rdTT=setTimeout(()=>{t.hidden=true},3200)}
function rdAppToast(m,fix){let t=$('#apptoast');if(t)t.remove();t=document.createElement('div');t.id='apptoast';t.className='apptoast';t.innerHTML=`<span>${esc(m)}</span>${fix?'<button data-rd="appfix">Исправить</button>':''}`;document.body.appendChild(t);setTimeout(()=>{if(t.isConnected)t.remove()},7000)}
const rdCols=(sel,k)=>`<div class="rcols">${[1,2,3,4,5,6].map(c=>`<button class="${+sel===c?'on':''}" data-rd="${k}" data-c="${c}" style="--hc:var(--t${c})" aria-label="Цвет ${c}"></button>`).join('')}</div>`;
function rdMarkBtn(){const m=$('#rmark');if(m)m.style.setProperty('--hc',`var(--t${RD.col})`)}
function rdClockPop(){const b=rdBook(),run=runT();const mine=run&&run.id===b.id;
 if(!mine){rdPop('clock',`<h3>Таймер</h3><p class="mut">Сейчас время не идёт.</p><button class="btn full" data-rd="tstart">▶ Засечь время</button>`);return}
 rdPop('clock',`<h3>Таймер чтения</h3><div class="clock" id="rpclk" style="margin:4px 0 8px">${tfmt(elap(run)+(run.base||0))}</div><div class="row"><button class="btn ghost grow" data-rd="tpause">${run.pausedAt?'▶ Продолжить':'⏸ Пауза'}</button><button class="btn grow" data-rd="tstop">■ Закончить</button></div><p class="mut" style="margin:8px 0 0;font-size:13px">Страница определится сама (сейчас стр. ${rdNowPage()}). Если закрыть книгу, время тоже запишется. Когда телефон заблокирован, таймер на паузе.</p>`)}
function rdNotePop(){const b=rdBook();RD.ncat='';RD.nfav=false;
 rdPop('note',`<h3>Заметка · стр. ${rdNowPage()}</h3><textarea id="rnt" placeholder="Мысль, вопрос, впечатление…"></textarea><div class="rnc">${myNC().map(([k,e,l])=>`<button data-rd="ncat" data-c="${k}" title="${l}">${e}</button>`).join('')}</div><div class="row"><button class="btn ghost small" data-rd="nfav">♡</button><button class="btn grow" data-rd="nsave">Сохранить заметку</button></div>`);setTimeout(()=>{const t=$('#rnt');if(t)t.focus()},60)}
function rdSelInfo(){const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;const r=s.getRangeAt(0),t=$('#rtext');if(!t||!t.contains(r.commonAncestorContainer))return null;
 const text=s.toString().replace(/\s+\n/g,'\n').trim();if(text.length<2)return null;
 if(RD.doc.kind==='pdf'){const n=r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentNode,pp=n.closest('.pp');if(!pp)return null;const pr=pp.getBoundingClientRect();
  const R=[...r.getClientRects()].filter(x=>x.width>1&&x.height>1&&x.bottom>pr.top&&x.top<pr.bottom).map(x=>[(x.left-pr.left)/pr.width,(x.top-pr.top)/pr.height,x.width/pr.width,x.height/pr.height].map(v=>Math.round(v*10000)/10000));
  return {text,loc:{pg:+pp.dataset.i,r:R.slice(0,60)},page:+pp.dataset.i+1}}
 const off=(node,o)=>{const el=(node.nodeType===1?node:node.parentNode).closest('[data-o]');if(!el)return null;const rr=document.createRange();rr.setStart(el,0);try{rr.setEnd(node,o)}catch(e){return null}return +el.dataset.o+rr.toString().length};
 let a=off(r.startContainer,r.startOffset),z=off(r.endContainer,r.endOffset);if(a==null&&z==null)return null;if(a==null)a=z-text.length;if(z==null)z=a+text.length;if(z<=a)return null;
 return {text,loc:{s:a,e:z},page:rdPageOfOff(a)+1}}
function rdSelPop(){const I=rdSelInfo();if(!I)return;RD.sel=I;
 rdPop('sel',`<div class="rq" style="--hc:var(--t${RD.col})">${esc(I.text.slice(0,400))}</div>${rdCols(RD.col,'scol')}<div class="row"><button class="btn ghost small" data-rd="snote">＋ Заметка</button><button class="btn ghost small" data-rd="sfav" id="rsfav">♡</button><button class="btn grow" data-rd="ssave">Сохранить цитату</button></div><div id="rsnote"></div><p class="mut" style="margin:6px 0 0;font-size:12px">стр. ${I.page}</p>`)}
let rdSelT=0;document.addEventListener('selectionchange',()=>{if(!RD.open||rdKid())return;clearTimeout(rdSelT);rdSelT=setTimeout(()=>{const k=$('#rpop').dataset.k;if(k==='note'||k==='q'||k==='set'||k==='toc')return;const I=rdSelInfo();if(I)rdSelPop()},350)});
function rdSaveQuote(){const b=rdBook(),I=RD.sel;if(!b||!I)return;const nt=$('#rsnt'),fav=$('#rsfav')&&$('#rsfav').dataset.on==='1';
 const q={id:uid(),text:I.text.slice(0,2000),page:String(I.page),chapter:'',date:today(),color:RD.col,loc:I.loc};if(fav)q.fav=true;if(nt&&nt.value.trim())q.note=nt.value.trim();
 b.quotes.push(q);save();RD.sel=null;try{getSelection().removeAllRanges()}catch(e){}rdPopClose();rdRefresh(I.loc.s!=null?[rdPageOfOff(I.loc.s),rdPageOfOff(I.loc.e)]:null);rdToast('Цитата сохранена ✓ стр. '+I.page)}
function rdQuotePop(id){const b=rdBook(),q=b&&b.quotes.find(x=>x.id===id);if(!q)return;RD.qid=id;
 rdPop('q',`<div class="rq" style="--hc:var(--t${q.color||1})">${esc(q.text)}</div>${rdCols(q.color||1,'qcol')}<label for="rqn" style="margin-top:4px">Заметка к цитате</label><textarea id="rqn" placeholder="Что думаю об этом…">${esc(q.note||'')}</textarea><div class="row" style="margin-top:8px"><button class="btn ghost small" data-rd="qfav">${q.fav?'❤️':'♡'}</button><button class="btn ghost small" data-rd="qdel">🗑</button><button class="btn grow" data-rd="qsave">Сохранить</button></div><p class="mut" style="margin:6px 0 0;font-size:12px">стр. ${esc(q.page||'')} · ${q.date?dm(q.date):''}</p>`)}
function rdNoteView(id){const b=rdBook(),n=b&&b.notes.find(x=>x.id===id);if(!n)return;RD.nid=id;
 rdPop('nv',`<h3>${n.cat?NCAT_E(n.cat):'📝'} Заметка · стр. ${esc(n.page||'')}</h3><textarea id="rnv">${esc(n.text||'')}</textarea><div class="row" style="margin-top:8px"><button class="btn ghost small" data-rd="nvfav">${isFav(n)?'❤️':'♡'}</button><button class="btn ghost small" data-rd="nvdel">🗑</button><button class="btn grow" data-rd="nvsave">Сохранить</button></div>`)}
function rdSetPop(){const s=rdSet(),pdf=RD.doc&&RD.doc.kind==='pdf';
 rdPop('set',`<h3>Вид</h3>${pdf?'':`<div class="row" style="margin:6px 0"><button class="btn ghost grow" data-rd="fs" data-c="-2" style="font-size:14px">A−</button><b style="min-width:44px;text-align:center">${s.fs}</b><button class="btn ghost grow" data-rd="fs" data-c="2" style="font-size:20px">A+</button></div><div class="seg"><button class="${s.font==='serif'?'on':''}" data-rd="font" data-c="serif" style="font-family:Lora,serif">С засечками</button><button class="${s.font==='sans'?'on':''}" data-rd="font" data-c="sans">Простой</button><button class="${s.font==='fast'?'on':''}" data-rd="font" data-c="fast" style="font-family:FastSans,sans-serif">Быстрый</button></div><div class="seg" style="margin-top:8px"><button class="${s.ob?'':'on'}" data-rd="ob" data-c="0">Обычный текст</button><button class="${s.ob?'on':''}" data-rd="ob" data-c="1"><b>Опо</b>рные <b>бук</b>вы</button></div><p class="mut" style="font-size:12px;margin:4px 0 0">Опорные буквы: начало каждого слова жирное, глаз быстрее скользит по строке. В шрифте «Быстрый» это встроено в сам шрифт.</p>`}
 <div class="seg" style="margin-top:8px"><button class="${s.bg==='theme'?'on':''}" data-rd="bg" data-c="theme">Как тема</button><button class="${s.bg==='sepia'?'on':''}" data-rd="bg" data-c="sepia">Бумага</button><button class="${s.bg==='night'?'on':''}" data-rd="bg" data-c="night">Ночь</button></div>`)}
function rdTocPop(){const pdf=RD.doc.kind==='pdf',tot=pdf?RD.doc.n:RD.pages.length;let H=[];
 if(!pdf){RD.doc.blocks.forEach(bl=>{if(bl.t==='h'&&H.length<300)H.push([bl.x,rdPageOfOff(bl.o)])});H=H.filter((h,i)=>i===0||h[0]!==H[i-1][0])}
 const b=rdBook(),Q=(b.quotes||[]).filter(q=>q.loc),N=(b.notes||[]).filter(n=>n.loc);
 rdPop('toc',`<button class="linkbtn" data-rd="tips" style="border:0;background:none;color:var(--acc);font-weight:700;padding:0 0 8px;min-height:0">💡 Показать подсказки</button><h3 style="margin-top:0">Перейти</h3><div class="row"><input id="rgo" type="number" inputmode="numeric" placeholder="стр. 1–${tot}" min="1" max="${tot}"><button class="btn small" data-rd="go">Перейти</button></div>
 ${H.length?`<h3 style="margin-top:12px">Оглавление</h3>${H.map(([x,p])=>`<button class="linkbtn" style="display:flex;width:100%;justify-content:space-between;gap:10px;text-align:left;padding:7px 0;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink)" data-rd="gop" data-c="${p}"><span>${esc(x.slice(0,80))}</span><span class="mut">${p+1}</span></button>`).join('')}`:''}
 ${Q.length||N.length?`<h3 style="margin-top:12px">Мои цитаты и заметки</h3>${[...Q.map(q=>({p:q.loc.pg!=null?q.loc.pg:rdPageOfOff(q.loc.s),e:'❝',x:q.text,c:q.color})),...N.map(n=>({p:n.loc.pg!=null?n.loc.pg:rdPageOfOff(n.loc.o),e:n.cat?NCAT_E(n.cat):'📝',x:n.text||''}))].sort((a,c)=>a.p-c.p).map(x=>`<button style="display:flex;width:100%;gap:8px;text-align:left;padding:7px 0;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink)" data-rd="gop" data-c="${x.p}"><span>${x.e}</span><span class="grow" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.x.slice(0,90))}</span><span class="mut">${x.p+1}</span></button>`).join('')}`:''}`)}
// --- клики ---
document.addEventListener('click',e=>{
 // кнопки «▶ Читаю» у книги с файлом открывают читалку
 const tm=e.target.closest('[data-timer]');if(tm&&!e.target.closest('#reader')){const b=S&&S.books.find(x=>x.id===tm.dataset.timer);const run=S&&runT();if(b&&rdHas(b)&&(!run||run.id===b.id||!run.stopAt)){e.stopPropagation();e.preventDefault();closeSheet();rdOpen(b.id);return}}
 const mk=e.target.closest('#reader mark.hl,#reader .hlbox');if(mk&&!(getSelection()&&!getSelection().isCollapsed)){rdQuotePop(mk.dataset.q);return}
 const pin=e.target.closest('#reader .rpin');if(pin){if(pin.dataset.q)rdQuotePop(pin.dataset.q);else rdNoteView(pin.dataset.n);return}
 const t=e.target.closest('[data-rd],[data-rdst]');if(!t)return;
 if(t.dataset.rdst!==undefined){t.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===t));return}
 const k=t.dataset.rd,c=t.dataset.c,b=rdBook();e.stopPropagation();
 if(k==='upload'){const i=document.createElement('input');i.type='file';i.onchange=()=>{if(i.files[0])rdImport(i.files[0])};i.click();return}
 if(k==='impsave')return rdImpSave();
 if(k==='lib')return rdLibOpen(t.dataset.id);
 if(k==='read')return rdOpen(t.dataset.id);
 if(k==='appfix'){const L=RD.lastLog;const a=$('#apptoast');if(a)a.remove();if(!L)return;openSheet(rdFixHTML(L));return}
 if(k==='fixsave'){const L=rdFixSave();if(RD.open){rdPopClose();rdToast(`✓ Исправлено: ${L.m} мин · стр. ${L.np}`)}else{closeSheet();render()}return}
 if(k==='close')return rdClose();
 if(k==='popx'){rdPopClose();return}
 if(k==='clock')return rdClockPop();
 if(k==='tpause'){const r=runT();if(!r)return;if(r.pausedAt){r.pausedMs=(r.pausedMs||0)+Date.now()-r.pausedAt;delete r.pausedAt;delete r.ap}else r.pausedAt=Date.now();save();rdClock();return rdClockPop()}
 if(k==='tstop'){const L=rdStop();rdClock();if(!L||!L.m&&!L.pg){rdPopClose();rdToast('Меньше минуты — не записываю');return}
  rdPop('stop',`<h3>✓ Записано</h3><p style="margin:4px 0 10px"><b>${L.m}</b> мин · остановились на стр. <b>${L.np}</b>${L.pg?` (прочитано ${L.pg})`:''}</p><div class="row"><button class="btn ghost grow" data-rd="fixopen">Исправить</button><button class="btn grow" data-rd="tstart">▶ Читать дальше</button></div>`);return}
 if(k==='fixopen'){if(RD.lastLog)rdPop('fix',rdFixHTML(RD.lastLog));return}
 if(k==='tstart'){if(b){rdTimerStart(b);rdClock()}rdPopClose();return}
 if(k==='mark'){if(!$('#rpop').hidden&&$('#rpop').dataset.k==='mark'){rdPopClose();return}rdPop('mark',`<h3>🖍 Маркер</h3>${rdCols(RD.col,'mcol')}<p class="mut" style="margin:4px 0 0">Выделите цитату: нажмите на слово и подержите, потом потяните за края. Появится кнопка «Сохранить».</p>`);return}
 if(k==='mcol'||k==='scol'){RD.col=+c;try{localStorage.setItem('shelfie_rdcol',c)}catch(x){}rdMarkBtn();t.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===t));const q=$('#rpop .rq');if(q)q.style.setProperty('--hc',`var(--t${c})`);if(k==='mcol')setTimeout(rdPopClose,250);return}
 if(k==='ssave')return rdSaveQuote();
 if(k==='sfav'){const on=t.dataset.on!=='1';t.dataset.on=on?'1':'';t.textContent=on?'❤️':'♡';return}
 if(k==='snote'){const w=$('#rsnote');if(w&&!w.innerHTML)w.innerHTML=`<textarea id="rsnt" placeholder="Заметка к цитате…" style="margin-top:8px"></textarea>`;const x=$('#rsnt');if(x)x.focus();return}
 if(k==='note')return rdNotePop();
 if(k==='ncat'){RD.ncat=RD.ncat===c?'':c;t.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.c===RD.ncat));return}
 if(k==='nfav'){RD.nfav=!RD.nfav;t.textContent=RD.nfav?'❤️':'♡';return}
 if(k==='nsave'){if(!b)return;const tx=($('#rnt').value||'').trim();if(!tx&&!RD.ncat){$('#rnt').focus();return}const s=rdCurEl(),pdf=RD.doc.kind==='pdf';
  let loc=null;if(pdf)loc={pg:RD.cur};else if(s){const sc=$('#rscroll').getBoundingClientRect();const ps=[...s.querySelectorAll('[data-o]')];const p=ps.find(x=>x.getBoundingClientRect().bottom>sc.top+70)||ps[0];if(p)loc={o:+p.dataset.o}}
  const n={id:uid(),text:tx,page:String(rdNowPage()),date:today(),cat:RD.ncat};if(RD.nfav)n.fav=true;if(loc)n.loc=loc;b.notes.push(n);save();rdPopClose();if(!pdf&&loc)rdRefresh([rdPageOfOff(loc.o)]);rdToast('Заметка сохранена ✓');return}
 if(k==='qcol'){const q=b.quotes.find(x=>x.id===RD.qid);if(q){q.color=+c;save();rdRefresh();t.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===t));$('#rpop .rq').style.setProperty('--hc',`var(--t${c})`)}return}
 if(k==='qfav'){const q=b.quotes.find(x=>x.id===RD.qid);if(q){q.fav=!q.fav;save();t.textContent=q.fav?'❤️':'♡';rdRefresh()}return}
 if(k==='qsave'){const q=b.quotes.find(x=>x.id===RD.qid);if(q){const v=($('#rqn').value||'').trim();if(v)q.note=v;else delete q.note;save();rdRefresh()}rdPopClose();rdToast('Сохранено ✓');return}
 if(k==='qdel'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Удалить?';return}b.quotes=b.quotes.filter(x=>x.id!==RD.qid);save();rdRefresh();rdPopClose();return}
 if(k==='nvfav'){const n=b.notes.find(x=>x.id===RD.nid);if(n){n.fav=!isFav(n);if(!n.fav&&n.cat==='love')n.cat='';save();t.textContent=isFav(n)?'❤️':'♡'}return}
 if(k==='nvsave'){const n=b.notes.find(x=>x.id===RD.nid);if(n){n.text=($('#rnv').value||'').trim();save()}rdPopClose();return}
 if(k==='nvdel'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Удалить?';return}b.notes=b.notes.filter(x=>x.id!==RD.nid);save();rdRefresh();rdPopClose();return}
 if(k==='set')return rdSetPop();
 if(k==='fs'){const s=rdSet(),p=RD.cur;s.fs=Math.max(14,Math.min(34,s.fs+ +c));rdSaveSet();rdApplySet();if(RD.doc&&RD.doc.kind!=='pdf'){rdRenderText(b);rdGoPage(p)}return rdSetPop()}
 if(k==='ob'){const s=rdSet(),p=RD.cur;s.ob=c==='1';rdSaveSet();rdApplySet();if(RD.doc&&RD.doc.kind!=='pdf'){rdRenderText(b);rdGoPage(p)}return rdSetPop()}
 if(k==='font'||k==='bg'){const s=rdSet();s[k]=c;rdSaveSet();rdApplySet();return rdSetPop()}
 if(k==='toc')return rdTocPop();
 if(k==='finish')return rdFinishBook();
 if(k==='tips'){rdPopClose();return rdTips(0)}
 if(k==='tipn'){return rdTips(+t.dataset.i)}
 if(k==='tipx'){return rdTipsEnd()}
 if(k==='go'){const tot=RD.doc.kind==='pdf'?RD.doc.n:RD.pages.length,v=Math.max(1,Math.min(tot,+$('#rgo').value||1));rdPopClose();return rdGoPage(v-1)}
 if(k==='gop'){rdPopClose();return rdGoPage(+c)}
},true);
document.addEventListener('change',e=>{const el=e.target;
 if(el.dataset&&el.dataset.rdfile!==undefined&&el.files&&el.files[0]){rdImport(el.files[0],el.dataset.rdfile||null);el.value='';return}
 if(el.id==='impcov'&&el.files&&el.files[0]&&rdImp){rdCoverURL(el.files[0]).then(u=>{if(u){rdImp.cover=u;const c=$('#impcv');if(c)c.innerHTML=coverHTML({title:$('#imt').value,cover:u},'lg')}})}});
// карточка в окне книги
function rdBookCard(b){if(rdKid()&&!rdHas(b))return '';
 if(b.lib)return `<div class="rdcard"><button class="btn" data-rd="read" data-id="${b.id}">📖 Читать</button></div>`;
 if(b.file)return `<div class="rdcard"><button class="btn" data-rd="read" data-id="${b.id}">📖 Читать</button>${rdFileBtn('Другой файл',b.id,'btn ghost small')}</div><p class="mut" style="margin:6px 0 0;font-size:13px">Файл: ${esc(b.file.n)}</p>`;
 return `<div class="rdcard">${rdFileBtn('📥 Загрузить файл книги',b.id,'btn ghost small')}</div><p class="mut" style="margin:6px 0 0;font-size:13px">EPUB, FB2, PDF или TXT — и книгу можно читать прямо здесь.</p>`}
// ---------- поиск книг в Google Книгах (только описание и обложка, без текста) ----------
const GB_KEY=''; // необязательно: ключ Google Books API (ограничен доменом mystalynx.github.io)
const gbUrl=q=>'https://www.googleapis.com/books/v1/volumes?q='+encodeURIComponent(q)+'&maxResults=10&printType=books&fields=items(id,volumeInfo(title,subtitle,authors,pageCount,imageLinks,language,publishedDate))'+(GB_KEY?'&key='+GB_KEY:'');
const gbCover=v=>{const L=v.imageLinks||{},u=L.thumbnail||L.smallThumbnail;return u?u.replace(/^http:/,'https:').replace('&edge=curl',''):null};
async function gbSearch(q){const r=await fetch(gbUrl(q));if(!r.ok)throw new Error('Google Книги не ответили ('+r.status+')');const j=await r.json();
 return (j.items||[]).map(x=>({id:x.id,t:[x.volumeInfo.title,x.volumeInfo.subtitle].filter(Boolean).join('. '),a:(x.volumeInfo.authors||[]).join(', '),p:x.volumeInfo.pageCount||0,c:gbCover(x.volumeInfo),y:(x.volumeInfo.publishedDate||'').slice(0,4)})).filter(x=>x.t)}
let gbT=0,gbRes=[],gbPick=null;
function gbHTML(L,msg){if(msg)return `<p class="mut" style="margin:6px 0">${msg}</p>`;if(!L.length)return '';
 return `<div class="mut" style="margin:10px 0 4px;font-size:13px;font-weight:700">Из Google Книг</div>`+L.map((x,i)=>`<button data-rd="gbpick" data-c="${i}" style="display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);background:none;padding:6px 0;color:var(--ink)">${x.c?`<img src="${esc(x.c)}" alt="" style="width:34px;height:50px;object-fit:cover;border-radius:3px;flex:none" loading="lazy">`:`<span style="width:34px;height:50px;border-radius:3px;background:${hue(x.t)};flex:none"></span>`}<span class="grow" style="display:flex;flex-direction:column;min-width:0"><b style="font-size:14px">${esc(x.t)}</b><span class="mut" style="font-size:12.5px">${esc(x.a)}${x.y?' · '+x.y:''}${x.p?' · '+x.p+' стр.':''}</span></span></button>`).join('')}
document.addEventListener('input',e=>{if(e.target.id!=='at')return;clearTimeout(gbT);const q=e.target.value.trim();const box=$('#gbres');if(!box)return;if(q.length<3){box.innerHTML='';return}
 gbT=setTimeout(async()=>{try{const L=await gbSearch(q);if(($('#at')||{}).value!==e.target.value)return;gbRes=L;const b=$('#gbres');if(b)b.innerHTML=gbHTML(kid()?L.slice(0,5):L)}catch(x){const b=$('#gbres');if(b)b.innerHTML=gbHTML([],'Поиск в Google Книгах сейчас недоступен. Можно заполнить вручную.')}},700)});
document.addEventListener('click',e=>{const t=e.target.closest('[data-rd=gbpick]');if(t){e.stopPropagation();const x=gbRes[+t.dataset.c];if(!x)return;gbPick=x;
  $('#at').value=x.t;$('#aa').value=x.a;if(x.p)$('#ap').value=x.p;const s=$('#asug');if(s)s.innerHTML='';$('#gbres').innerHTML=`<div class="row" style="margin:8px 0;gap:10px">${x.c?`<img src="${esc(x.c)}" alt="" style="width:46px;height:68px;object-fit:cover;border-radius:4px">`:''}<span class="mut">Выбрано из Google Книг: обложка подставится сама.</span></div>`;return}
 const c=e.target.closest('[data-create],[data-addcat]');if(c){const pick=c.dataset.create!==undefined?gbPick:null,n0=S?S.books.length:0;gbPick=null;
  setTimeout(()=>{if(!S||S.books.length<=n0)return;const b=S.books[S.books.length-1];if(b.cover)return;
   if(pick&&pick.c&&norm(pick.t)===norm(b.title)){b.cover=pick.c;b.gb=pick.id;save();render();return}
   gbAutoCover(b)},0)}},true);
async function gbAutoCover(b){try{const L=await gbSearch('intitle:'+b.title+(b.author?' inauthor:'+b.author.split(' ').slice(-1)[0]:''));const x=L.find(x=>x.c&&norm(x.t).startsWith(norm(b.title).slice(0,12)));
 const bb=S.books.find(y=>y.id===b.id);if(x&&bb&&!bb.cover){bb.cover=x.c;bb.gb=x.id;save();render()}}catch(e){}}

// --- подсказки в читалке ---
const RD_IC={pause:'<svg viewBox="0 0 12 12" width="11" height="11"><rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor"/></svg>',
 play:'<svg viewBox="0 0 12 12" width="11" height="11"><path d="M3 1.6v8.8L10.4 6z" fill="currentColor"/></svg>'};
function rdHintPulse(){const el=$('#reader');if(!el)return;el.classList.add('hint');clearTimeout(RD.hintT);RD.hintT=setTimeout(()=>el.classList.remove('hint'),4200)}
function rdTipList(){const L=[['#rclock','⏱ Таймер чтения','Время идёт само. Нажмите на таймер, чтобы поставить паузу или закончить чтение.']];
 if(!rdKid())L.push(['#rmark','🖍 Цитата','Нажмите, выберите цвет маркера и выделите понравившиеся слова. Цитата сохранится с номером страницы.'],['#rtool [data-rd="note"]','📝 Заметка','Нажмите, чтобы записать мысль. Она привяжется к этой странице.']);
 L.push(['#rtitle','☰ и Aa','Сверху оглавление и переход на страницу (там же эти подсказки), а «Aa» — размер шрифта и фон.']);return L}
function rdTips(i){const L=rdTipList(),el=$('#reader');if(!el||i>=L.length)return rdTipsEnd();rdPopClose();el.classList.remove('clean');
 let o=$('#rtips');if(!o){o=document.createElement('div');o.id='rtips';el.appendChild(o)}
 const [sel,h,txt]=L[i],tg=el.querySelector(sel==='#rtitle'?'.rbar':sel);const r=tg?tg.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0,right:innerWidth/2,bottom:innerHeight/2};
 const pad=6,top=r.top+r.height/2>innerHeight/2;const last=i===L.length-1;
 o.innerHTML=`<div class="rtring" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px"></div>
 <div class="rtbub" style="${top?`bottom:${innerHeight-r.top+16}px`:`top:${r.bottom+16}px`}"><b>${h}</b><p>${txt}</p><div class="row"><span class="mut grow">${i+1} из ${L.length}</span>${last?'':'<button class="btn ghost small" data-rd="tipx">Пропустить</button>'}<button class="btn small" data-rd="${last?'tipx':'tipn'}" data-i="${i+1}">${last?'Понятно':'Дальше'}</button></div></div>`}
function rdTipsEnd(){const o=$('#rtips');if(o)o.remove();try{localStorage.setItem('shelfie_rdtips','1')}catch(e){}}

// --- конец книги ---
function rdEndHTML(){const k=rdKid()||kid();return `<div class="rend"><div style="font-size:44px">🎉</div><b>${k?'Ура, книжка прочитана!':'Конец книги'}</b><p class="mut">${k?'Нажми кнопку, чтобы записать чтение и ответить на вопросы.':'Время и страницы запишутся, книга перейдёт в «Прочитано».'}</p><button class="btn full" data-rd="finish">${k?'Прочитано! 🎉':'✓ Закончить чтение'}</button></div>`}
function rdFinishBook(){const b=rdBook();if(!b)return;RD.atEnd=true;
 const tot=RD.doc&&RD.doc.kind==='pdf'?RD.doc.n:(RD.pages||[]).length;if(tot){RD.cur=tot-1}
 rdClose();b.page=b.pages;if(b.status!=='done'){b.status='done';b.finished=today()}save();render();
 const ak=$('#apptoast');if(ak)ak.remove();
 if(kid())return quizSheet(b.id);
 bookSheet(b.id);rdAppToast('Книга прочитана ✓ Можно поставить оценку и написать отзыв')}

// --- вопросы после книги: возраст задаёт формат, уровень (Лёгкий/Средний/Сложный) — сложность ---
// p.level хранит baby/mid/big = Лёгкий/Средний/Сложный (старые значения подходят без переноса)
const QL_NAME={baby:'Лёгкий',mid:'Средний',big:'Сложный'};
const QL_AGES=['1–3','4–5','6–7','8–10','11–12','13–14'];
const qlAge=p=>QL_AGES.includes(p&&p.age)?p.age:'6–7';
const qlFam=p=>{const i=QL_AGES.indexOf(qlAge(p));return i<=1?'baby':i<=3?'mid':'big'};
// таблица: n — вопросов, o — вариантов, ord — картинок в «разложи по порядку» (0 — нет, 99 — все), free — без проверки, open — доп. вопрос своими словами, extra — вопросы на размышление
const QL_T={
 '1–3':{baby:{n:3,o:2,free:1},mid:{n:4,o:2,free:1},big:{n:6,o:2,free:1}},
 '4–5':{baby:{n:4,o:2},mid:{n:5,o:3},big:{n:6,o:3,ord:3}},
 '6–7':{baby:{n:4,o:3,ord:3},mid:{n:5,o:3,ord:4},big:{n:6,o:4,ord:5}},
 '8–10':{baby:{n:5,o:4,ord:4},mid:{n:7,o:4,ord:99},big:{n:7,o:4,ord:99,open:1}},
 '11–12':{baby:{n:3,plan:'all'},mid:{n:5},big:{n:5,extra:1,idea:1}},
 '13–14':{baby:{n:4},mid:{n:6,extra:1},big:{n:7,extra:2,idea:1,end:1}}};
const qlCfg=p=>QL_T[qlAge(p)][p.level||'mid']||QL_T[qlAge(p)].mid;
function qlDescText(p){const a=qlAge(p),c=qlCfg(p),f=qlFam(p),w=(n,x,y,z)=>n%10===1&&n%100!==11?x:[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?y:z;
 if(f==='baby'&&c.free)return `${c.n} ${w(c.n,'вопрос','вопроса','вопросов')}-картинки, на каждый 2 большие картинки. Неправильных ответов нет: ребёнок показывает, взрослый читает вопрос вслух (🔊).`;
 if(f!=='big'){let t=`${c.n} ${w(c.n,'вопрос','вопроса','вопросов')}, по ${c.o} ${f==='baby'?'картинки':'варианта (картинка и слово)'}, верный один. После второй ошибки верный ответ подсветится.`;
  if(c.ord)t+=c.ord===99?' Потом «разложи по порядку» все картинки сказки.':` Потом «разложи по порядку» из ${c.ord} картинок.`;
  if(c.open)t+=' В конце дополнительное задание: ответить своими словами «Почему так получилось?».';return t}
 let t=`Ребёнок выбирает: ответить своими словами на ${c.n} ${w(c.n,'вопрос','вопроса','вопросов')} (к каждому есть подсказка) или пересказать книгу${c.plan==='all'?' по готовому плану: все 6 пунктов видны сразу':' по плану: пункты открываются по одному, если нужна подсказка'}.`;
 if(c.extra)t+=c.extra>1?' Плюс 2 вопроса на размышление: «Что бы ты сделал(а) на месте героя?» и «Согласен(на) ли ты с концовкой?».':' Плюс вопрос на размышление: «Что бы ты сделал(а) на месте героя?».';
 if(c.idea)t+=' После пересказа: «В чём главная мысль книги?».';if(c.end)t+=' И творческое задание: придумать свою концовку.';return t+' Текстом или голосом.'}
function qlDescHTML(p){return `<p class="mut" style="margin:10px 0 4px"><b>${qlAge(p)} лет · ${QL_NAME[p.level||'mid']}.</b> ${qlDescText(p)}</p>`}
function qlScenes(k){const sc=quiz.sc;if(!sc||!k)return null;if(k!==99&&sc.length>k){const n=sc.length,keep=[...Array(k)].map((_,i)=>Math.round(i*(n-1)/(k-1))).filter((x,i,A)=>A.indexOf(x)===i);quiz.sc=keep.map(i=>sc[i])}
 return {order:true,q:'Собери историю по порядку',idx:shuffle(quiz.sc.map((_,i)=>i))}}
function quizTune(big){const p=me()||{},c=qlCfg(p);
 const pickO=(s,n)=>{if(!s.o||s.o.length<=n)return s;const ok=s.free?null:s.o.find(o=>o[1]===s.ok);let rest=s.o.filter(o=>o!==ok);rest=shuffle(rest).slice(0,ok?n-1:n);return {...s,o:shuffle(ok?[ok,...rest]:rest)}};
 const bigQ=()=>{const P=quiz.pk;return (P&&P.big&&P.big[0])||GEN_BIG[0]};
 if(big){if(quiz.mode==='qa'){let q=quiz.steps.slice(0,c.n);if(c.n>q.length)q=q.concat(GEN_BIG.filter(g=>!q.some(x=>x.q===g.q)).slice(0,c.n-q.length).map(g=>({...g,text:true})));
   if(c.extra)q.push({q:'Что бы ты сделал(а) на месте главного героя? Почему?',h:'Вспомни самый трудный момент для героя',text:true});
   if(c.extra>1)q.push({q:'Согласен(на) ли ты с концовкой? Как бы ты её изменил(а)?',h:'Что могло пойти иначе?',text:true});
   quiz.steps=q}
  else{if(c.plan==='all')quiz.hint=PLAN.length;if(c.idea)quiz.steps.push({q:'В чём главная мысль книги?',h:'Чему она учит? Что хотел сказать автор?',text:true});if(c.end)quiz.steps.push({q:'Придумай свою концовку',h:'Что было бы, если бы герой поступил иначе?',text:true})}
  return}
 if(quiz.mode==='baby'){const pool=[];quiz.steps.forEach(s=>s.o.forEach(o=>{if(!pool.some(x=>x[1]===o[1]))pool.push(o)}));
  let st=quiz.steps.slice(0,c.n);if(st.length<c.n)st=st.concat(shuffle(GEN_BABY.filter(g=>!st.some(x=>x.q===g.q))).slice(0,c.n-st.length).map(g=>({...g,free:true})));
  quiz.steps=st.map(s=>{if(c.free||!s.okp)return {...s,o:s.o.slice(0,2),free:true};let o=s.o;if(c.o>o.length)o=o.concat(shuffle(pool.filter(x=>!o.some(y=>y[1]===x[1]))).slice(0,c.o-o.length));return {...s,o:shuffle(o),free:false,ok:s.okp[1]}});
  const ord=qlScenes(c.ord);if(ord)quiz.steps.push(ord);return}
 if(quiz.mode==='mid'){const qs=quiz.steps.filter(s=>!s.order&&!s.part),parts=quiz.steps.filter(s=>s.part);
  let st=qs.slice(0,c.n).map(s=>pickO(s,c.o));const ord=quiz.sc?qlScenes(c.ord):null;
  quiz.steps=[...st,...(ord?[ord]:parts)];if(c.open){const g=bigQ();quiz.steps.push({q:g.q,h:g.h,text:true})}}}

// --- родителю: ответы ребёнка после книжек ---
function kidAnswersHTML(p){const L=[];S.books.filter(b=>b.profile===p.id).forEach(b=>(b.retells||[]).forEach((r,i)=>L.push({b,r,i})));
 if(!L.length)return `<h3 style="margin-top:14px">Ответы после книжек</h3><p class="mut">Пока нет. Когда ${esc(p.name)} дочитает книжку и ответит на вопросы, ответы появятся здесь.</p>`;
 L.sort((x,y)=>(y.r.date||'').localeCompare(x.r.date||''));
 const sum=r=>{const t=[];if(r.score)t.push(`верно с первой попытки ${r.score[0]} из ${r.score[1]}`);const w=(r.qa||[]).filter(x=>x.a).length;if(w)t.push(`ответов своими словами: ${w}`);if(r.text)t.push('пересказ');if((r.items||[]).length&&r.mode==='baby')t.push(`вопросов-картинок: ${r.items.length}`);if(r.likeE)t.push('понравилось '+r.likeE);return t.join(' · ')};
 const gq=r=>(r.gq||[]).length?`<h3>Как отвечал(а)</h3>${r.gq.map(([q,ok,f])=>`<div class="qa"><div class="mut">${esc(q)}</div>${f?'✓ ':'↻ '}${esc(ok||'')}${f?'':' <span class="mut">(не с первой попытки)</span>'}</div>`).join('')}`:'';
 return `<h3 style="margin-top:14px">Ответы после книжек</h3>${L.slice(0,30).map(({b,r})=>`<details class="kans"><summary><b>${esc(b.title)}</b> <span class="mut">· ${dm(r.date)}</span><div class="mut" style="font-size:13px">${esc(sum(r))||'ответы'}</div></summary>${gq(r)}${resultHTML(b,r,true)}</details>`).join('')}`}

// Картинки вместо смайликов в детских вопросах (листы ChatGPT, pics/q). Нет картинки — остаётся смайлик.
const QPIC={"🟡": "s1_1", "🐻": "s1_2", "🐰": "s1_3", "🐔": "s1_4", "🐺": "s1_5", "🐱": "s1_6", "🐭": "s1_7", "🦊": "s1_8", "🐸": "s1_9", "👵": "s2_1", "👴": "s2_2", "🐶": "s2_3", "👧": "s2_4", "👦": "s2_5", "🧸": "s2_6", "🐼": "s2_7", "🦢": "s2_8", "🐓": "s2_9", "🐟": "s3_1", "🐘": "s3_2", "🐜": "s3_3", "🧙": "s3_4", "🐉": "s3_5", "🧙‍♀": "s3_6", "🐂": "s3_7", "🍎": "s3_8", "♨": "s3_9", "🪟": "s4_1", "🛏": "s4_2", "🌳": "s4_3", "🧺": "s4_4", "🍽": "s4_5", "🍓": "s4_6", "🍏": "s4_7", "🌵": "s4_8", "🥇": "s4_9", "🥚": "s5_1", "🔴": "s5_2", "🟢": "s5_3", "🍞": "s5_4", "🍯": "s5_5", "🪑": "s5_6", "🚪": "s5_7", "🛁": "s5_8", "📞": "s5_9", "🧹": "s6_1", "🏡": "s6_2", "🎵": "s6_3", "〰": "s6_4", "🐾": "s6_5", "👃": "s6_6", "🦶": "s6_7", "🌲": "s6_8", "🏠": "s6_9", "🌊": "s7_1", "🏰": "s7_2", "🌧": "s7_3", "😴": "s7_4", "😢": "s7_5", "🎉": "s7_6", "😂": "s7_7", "🤗": "s7_8", "🙅": "s7_9", "✅": "s8_1", "🤷": "s8_2", "💃": "s8_3", "🏃": "s8_4", "😄": "s8_5", "😨": "s8_6", "😊": "s8_7", "👍": "s8_8", "👋": "s8_9", "🤝": "s9_1", "🔎": "s9_2", "😱": "s9_3", "😠": "s9_4", "🤔": "s9_5", "⚔": "s9_6", "🐦‍🔥": "s9_7", "🐴": "s9_8", "☀": "s9_9", "🐊": "s17_1", "🧼": "s17_2", "🎩": "s17_3", "🍄": "s17_4", "🐝": "s17_5", "🐣": "s17_6", "🐛": "s17_7", "🍕": "s17_8", "🐦": "s17_9", "🦋": "s18_1", "🪙": "s18_2", "🦟": "s18_3", "🕷": "s18_4", "👨‍⚕": "s18_5", "❄": "s18_6", "🌴": "s18_7", "🧽": "s18_8", "🥔": "s18_9", "⚽": "s19_1", "🐞": "s19_2", "🌅": "s19_3", "🌞": "s19_4", "☝": "s19_5", "🌈": "s19_6", "🦔": "s19_7", "🫖": "s19_8", "🐋": "s19_9", "🧚": "s33_1", "🏴‍☠": "s33_2", "👸": "s33_3", "👱‍♀": "s33_4", "👩": "s33_5", "👤": "s33_6", "🧢": "s33_7", "👟": "s33_8", "🎒": "s33_9", "✨": "s34_1", "🌸": "s34_2", "🪽": "s34_3", "🎈": "s34_4", "⛵": "s34_5", "🏝": "s34_6", "🌙": "s34_7", "🏜": "s34_8", "🦈": "s34_9", "🐙": "s35_1", "🐕": "s35_2", "🐈": "s35_3", "🔑": "s35_4", "🦆": "s35_5", "🍲": "s35_6", "🐿": "s35_7", "🦉": "s35_8", "🐢": "s35_9", "👹": "s51_6"};
const QPIC_SC={"колобок": 10, "репка": 11, "теремок": 12, "курочка ряба": 13, "три медведя": 14, "gusi-lebedi": 15, "zayushkina-izbushka": 16, "masha-i-medved": 20, "moydodyr": 21, "barto-igrushki": 22, "pod-gribom": 23, "kto-skazal-myau": 24, "golodnaya-gusenitsa": 25, "muha-tsokotuha": 26, "aybolit": 27, "fedorino-gore": 28, "zhivaya-shlyapa": 29, "muravishka": 30, "ezhik-v-tumane": 31, "tsvetik-semitsvetik": 32, "mishkina-kasha": 36, "taynoe-yavnym": 37, "rybak-i-rybka": 38, "lyagushka-puteshestvennitsa": 39, "zolotoy-klyuchik": 40, "malysh-i-karlson": 41, "gadkiy-utenok": 42, "kot-v-sapogah": 43, "питер пэн": 44, "volshebnik-izumrudnogo": 45, "chipollino": 46, "chernaya-kuritsa": 47, "kashtanka": 48, "vinni-puh": 49, "krokodil-gena": 50, "gruffalo": 51, "peppi": 52, "barankin": 53, "hottabych": 54, "tri-tolstyaka": 55, "syn-polka": 56, "narniya-lev": 57, "alisa": 58, "garri-potter-1": 59, "vitya-maleev": 60};
function qPicSrc(e){e=String(e||'');if(e[0]==='@')return 'pics/q/'+e.slice(1)+'.webp';const f=QPIC[e.replace(/\uFE0F/g,'')];return f?'pics/q/'+f+'.webp':''}
function qPicE(e,cls){const s=qPicSrc(e);return s?`<img class="${cls||'qpic'}" src="${s}" alt="">`:esc(e||'')}
function scPics(sc,key){if(!sc)return sc;const n=QPIC_SC[key];return sc.map((x,i)=>[x[0],x[1],x[2]||(n&&i<6?'pics/q/s'+n+'_'+(i+1)+'.webp':'')])}
function panelE(p){return p&&p.p?`<img class="qscene" src="${p.p}" alt="">`:esc(p.e)}
