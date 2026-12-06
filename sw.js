const V='shelfie-20261206161358';
const CORE=['./','./index.html','./fb.js','./manifest.webmanifest','./icon-32.png','./icon-64.png','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const fonts=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==location.origin&&!fonts)return;
 if(r.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/')){
  e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('./index.html',c));return res}).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>hit);return hit||net}));
});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data||{}).url||'./';const club=(url.match(/club=([A-Za-z0-9]+)/)||[])[1];
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L[0];if(c){if(club)c.postMessage({club});return c.focus()}return clients.openWindow(url)}))});
