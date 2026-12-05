// ---------- зимний снежок (1 декабря — конец февраля) ----------
const SNOW={k:'shelfie_snow',busy:false,t:0};
const snowCfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(SNOW.k)||'{}')}catch(e){}return {on:c.on!==false,min:Math.max(1,Math.min(120,+c.min||5)),n:+c.n||0}};
const snowSave=c=>{try{localStorage.setItem(SNOW.k,JSON.stringify(c))}catch(e){}};
const snowSeason=()=>{const m=new Date().getMonth();return m===11||m===0||m===1};
function snowPlan(first){clearTimeout(SNOW.t);const c=snowCfg();if(!c.on||!snowSeason())return;SNOW.t=setTimeout(()=>{snowRun();snowPlan()},first?2500:c.min*60000)}
const SNOW_SETS={classic:['drift1','snowman1','flake1'],space:['drift3','snowman2','flake3'],garden:['drift2','snowman3','flake2'],cafe:['drift1','snowman1','flake2'],mint:['drift3','snowman2','flake3'],lavender:['drift2','snowman3','flake1']};
const snowImg={};const snowLoad=n=>snowImg[n]||(snowImg[n]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src='snow/'+n+'.webp'}));
async function snowRun(force){const c=snowCfg();if(SNOW.busy||(!force&&(!c.on||!snowSeason()))||window.__rdOpen||document.hidden)return;SNOW.busy=true;
 const kind=c.n%3;c.n++;snowSave(c);
 const skin=document.documentElement.dataset.skin||'classic',set=SNOW_SETS[skin]||SNOW_SETS.classic;
 const img=await snowLoad(set[kind]);
 const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';document.body.appendChild(cv);
 const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
 const oc=document.createElement('canvas'),ox=oc.getContext('2d');
 const R=(a,b)=>a+Math.random()*(b-a),FALL=7000,MELT=2200,N=Math.round(Math.min(160,W/3.2));
 const F=Array.from({length:N},()=>({x:R(0,W),y:R(-H*.25,-6),r:R(1.6,4.6),vy:R(30,70),a:R(8,30),w:R(.4,1.4),p:R(0,6.3),d:R(0,3800),o:R(.75,1)}));
 // размеры и место картинки
 let iw=0,ih=0,ix=0,iy=0;
 if(img){if(kind===0){iw=Math.min(W*.95,560);ih=iw*img.height/img.width;ix=R(-iw*.08,W-iw*.92);iy=H-ih+ih*.04}
  else if(kind===1){ih=Math.min(H*.3,240);iw=ih*img.width/img.height;ix=R(W*.06,W*.94-iw);iy=H-ih-4}
  else{iw=Math.min(W,H)*R(.32,.42);ih=iw*img.height/img.width}}
 const fx0=R(.1,.9)*W,fy0=R(.1,.5)*H,fx1=R(.2,.8)*W,fy1=R(.25,.6)*H,cx1=R(0,W),cy1=R(0,H),rot0=R(-3,3),rot1=R(-.4,.4);
 const ARR=FALL-2200,HOLD=1000; // снежинка: прилетает к ARR, держится секунду, потом тает
 function grow(g){ // показать картинку снизу на долю g с мягким верхним краем
  if(g<=0)return;const ww=Math.ceil(iw*dpr),hh=Math.ceil(ih*dpr);if(oc.width!==ww||oc.height!==hh){oc.width=ww;oc.height=hh}
  ox.globalCompositeOperation='source-over';ox.clearRect(0,0,ww,hh);ox.drawImage(img,0,0,ww,hh);
  const top=hh*(1-g),band=hh*.14,gr=ox.createLinearGradient(0,top-band,0,top+band);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');
  ox.globalCompositeOperation='destination-in';ox.fillStyle=gr;ox.fillRect(0,0,ww,hh);x.drawImage(oc,ix,iy,iw,ih)}
 const t0=performance.now();let last=t0;
 function frame(now){const t=now-t0,dt=Math.min(50,now-last)/1000;last=now;x.clearRect(0,0,W,H);
  if(window.__rdOpen){cv.remove();SNOW.busy=false;return}
  const melt=t>FALL?Math.min(1,(t-FALL)/MELT):0,al=1-melt;
  x.save();x.fillStyle='#fff';x.shadowColor='rgba(80,110,160,.45)';x.shadowBlur=3;
  F.forEach(f=>{if(t<f.d)return;f.p+=dt*f.w;f.y+=f.vy*dt;if(f.y>H+6){if(t<FALL-1500){f.y=R(-30,-6);f.x=R(0,W)}else return}
   x.globalAlpha=al*f.o;x.beginPath();x.arc(f.x+Math.sin(f.p)*f.a,f.y,f.r,0,7);x.fill()});x.restore();
  if(img&&kind<2){const g=t<FALL?.1+.9*Math.min(1,t/(FALL*.85)):1-melt;x.save();x.globalAlpha=t<FALL?1:Math.max(0,1-melt*.8);grow(g);x.restore()}
  if(img&&kind===2&&t>2000){const s=Math.min(1,(t-2000)/(ARR-2000));if(t<ARR+HOLD+1600){
   const e=1-Math.pow(1-s,3),u=e,px=(1-u)*(1-u)*fx0+2*(1-u)*u*cx1+u*u*fx1,py=(1-u)*(1-u)*fy0+2*(1-u)*u*cy1+u*u*fy1,sc=.06+.94*s*s,ro=rot0*(1-e)+rot1;
   const m=t>ARR+HOLD?Math.min(1,(t-ARR-HOLD)/1600):0; // тает от краёв к центру
   const ww=Math.ceil(iw*dpr),hh=Math.ceil(ih*dpr);if(oc.width!==ww||oc.height!==hh){oc.width=ww;oc.height=hh}
   ox.globalCompositeOperation='source-over';ox.clearRect(0,0,ww,hh);ox.drawImage(img,0,0,ww,hh);
   if(m>0){const r=Math.max(ww,hh)*.55*(1-m);const gr=ox.createRadialGradient(ww/2,hh/2,Math.max(0,r*.55),ww/2,hh/2,Math.max(1,r));gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');ox.globalCompositeOperation='destination-in';ox.fillStyle=gr;ox.fillRect(0,0,ww,hh)}
   x.save();x.globalAlpha=Math.min(1,.25+e)*(m>0?1-m*.3:1);x.translate(px,py);x.rotate(ro);x.drawImage(oc,-iw*sc/2,-ih*sc/2,iw*sc,ih*sc);x.restore()}}
  if(t<FALL+MELT)requestAnimationFrame(frame);else{cv.remove();SNOW.busy=false}}
 requestAnimationFrame(frame)}
function snowCard(){if(!snowSeason())return '';const c=snowCfg(),h=c.min>=60?Math.floor(c.min/60)+' ч'+(c.min%60?' '+c.min%60+' мин':''):c.min+' мин';
 return `<div class="card"><div class="row"><h3 class="grow">❄️ Зимний снежок</h3><button class="btn ${c.on?'':'ghost '}small" data-snow="tog">${c.on?'Включён':'Выключен'}</button></div><p class="mut" style="margin:6px 0">С 1 декабря до конца февраля иногда идёт снег: несколько секунд, а сугроб, снеговик или снежинка на стекле появляются по очереди.</p>${c.on?`<label for="snowiv">Как часто: <b id="snowv">раз в ${h}</b></label><input id="snowiv" type="range" min="1" max="120" step="1" value="${c.min}" style="width:100%;accent-color:var(--btn)"><div class="row mut" style="justify-content:space-between;font-size:12px"><span>1 мин</span><span>2 ч</span></div><button class="btn ghost small" style="margin-top:8px" data-snow="now">Показать сейчас</button>`:''}</div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-snow]');if(!t)return;e.stopPropagation();const c=snowCfg();
 if(t.dataset.snow==='tog'){c.on=!c.on;snowSave(c);snowPlan();render();return}
 if(t.dataset.snow==='now'){snowRun(true);return}},true);
document.addEventListener('input',e=>{if(e.target.id!=='snowiv')return;const c=snowCfg();c.min=+e.target.value;snowSave(c);const m=c.min,v=$('#snowv');if(v)v.textContent='раз в '+(m>=60?Math.floor(m/60)+' ч'+(m%60?' '+m%60+' мин':''):m+' мин')});
document.addEventListener('change',e=>{if(e.target.id==='snowiv')snowPlan()});
snowPlan(true);
