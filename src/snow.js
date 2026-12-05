// ---------- зимний снежок (1 декабря — конец февраля) ----------
const SNOW={k:'shelfie_snow',busy:false,t:0};
const snowCfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(SNOW.k)||'{}')}catch(e){}return {on:c.on!==false,min:Math.max(1,Math.min(120,+c.min||30)),n:+c.n||0}};
const snowSave=c=>{try{localStorage.setItem(SNOW.k,JSON.stringify(c))}catch(e){}};
const snowSeason=()=>{const m=new Date().getMonth();return m===11||m===0||m===1};
function snowPlan(first){clearTimeout(SNOW.t);const c=snowCfg();if(!c.on||!snowSeason())return;SNOW.t=setTimeout(()=>{snowRun();snowPlan()},first?6000:c.min*60000)}
function snowRun(force){const c=snowCfg();if(SNOW.busy||(!force&&(!c.on||!snowSeason()))||window.__rdOpen||document.hidden)return;SNOW.busy=true;
 const kind=c.n%3;c.n++;snowSave(c);
 const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';document.body.appendChild(cv);
 const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
 const R=(a,b)=>a+Math.random()*(b-a),FALL=7000,MELT=2200,N=Math.round(Math.min(70,W/9));
 const F=Array.from({length:N},()=>({x:R(0,W),y:R(-H*.15,-10),r:R(1.6,4.2),vy:R(28,62),a:R(8,26),w:R(.4,1.3),p:R(0,6.3),d:R(0,4200),land:false}));
 const BIN=24,bins=new Array(Math.ceil(W/BIN)+1).fill(0);
 const sm={x:R(W*.14,W*.3),s:Math.min(1.25,W/330)},gl={x:R(W*.25,W*.75),y:R(H*.25,H*.55),r:Math.min(W,H)*R(.11,.15),rot:R(0,1)};
 const t0=performance.now();let last=t0;
 const snowColor='rgba(255,255,255,.95)',shade='rgba(90,120,160,.35)';
 function pile(alpha,k,base=0){x.save();x.globalAlpha=alpha;x.fillStyle='#fff';x.shadowColor=shade;x.shadowBlur=6;x.beginPath();x.moveTo(0,H);
  for(let i=0;i<bins.length;i++){const l=bins[Math.max(0,i-1)],m=bins[i],r=bins[Math.min(bins.length-1,i+1)];const h=((l+2*m+r)/4+base*(1+.35*Math.sin(i*.9)))*k;x.lineTo(i*BIN,H-h)}x.lineTo(W,H);x.closePath();x.fill();x.restore()}
 function snowman(alpha,g){const s=sm.s*g,bx=sm.x,by=H-4;if(s<=0)return;x.save();x.globalAlpha=alpha;x.shadowColor=shade;x.shadowBlur=5;x.fillStyle='#fff';
  [[0,26,26],[0,64,19],[0,94,13]].forEach(([dx,dy,r])=>{x.beginPath();x.arc(bx+dx*s,by-dy*s,r*s,0,7);x.fill()});x.shadowBlur=0;
  x.fillStyle='#2b2b2b';[[-4,97],[4,97],[0,70],[0,60],[0,50]].forEach(([dx,dy],i)=>{x.beginPath();x.arc(bx+dx*s,by-dy*s,(i<2?1.7:1.9)*s,0,7);x.fill()});
  x.fillStyle='#ee7b2a';x.beginPath();x.moveTo(bx,by-93*s);x.lineTo(bx+13*s,by-91*s);x.lineTo(bx,by-89*s);x.fill();
  x.strokeStyle='#6b4a2b';x.lineWidth=2*s;x.lineCap='round';x.beginPath();x.moveTo(bx-17*s,by-68*s);x.lineTo(bx-34*s,by-80*s);x.moveTo(bx+17*s,by-68*s);x.lineTo(bx+34*s,by-82*s);x.moveTo(bx-29*s,by-77*s);x.lineTo(bx-33*s,by-86*s);x.stroke();
  x.fillStyle='#c0392b';x.fillRect(bx-13*s,by-84*s,26*s,5*s);x.fillRect(bx+6*s,by-84*s,5*s,14*s);x.restore()}
 function glass(alpha,g){x.save();x.globalAlpha=alpha;x.translate(gl.x,gl.y);x.rotate(gl.rot);x.scale(g,g);x.strokeStyle='rgba(255,255,255,.95)';x.shadowColor='rgba(120,160,210,.8)';x.shadowBlur=8;x.lineCap='round';
  const r=gl.r;for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(0,-r);x.stroke();x.lineWidth=2;
   [.35,.6,.82].forEach((f,j)=>{const b=r*(.28-j*.06);x.beginPath();x.moveTo(0,-r*f);x.lineTo(-b,-r*f-b);x.moveTo(0,-r*f);x.lineTo(b,-r*f-b);x.stroke()})}
  x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(0,0,r*.08,0,7);x.fill();x.restore()}
 function frame(now){const t=now-t0,dt=Math.min(50,now-last)/1000;last=now;x.clearRect(0,0,W,H);
  if(window.__rdOpen){cv.remove();SNOW.busy=false;return}
  const melt=t>FALL?Math.min(1,(t-FALL)/MELT):0,al=1-melt;
  x.fillStyle=snowColor;x.shadowColor=shade;x.shadowBlur=3;
  F.forEach(f=>{if(f.land||t<f.d)return;f.p+=dt*f.w;f.y+=f.vy*dt;const fx=f.x+Math.sin(f.p)*f.a;const bi=Math.max(0,Math.min(bins.length-1,Math.round(fx/BIN)));
   const ground=H-(kind===0?bins[bi]:0);if(f.y>=ground-f.r){if(kind===0&&t<FALL){bins[bi]=Math.min(H*.06,bins[bi]+f.r*1.6);f.land=true}else if(t<FALL){f.y=R(-30,-10);f.d=0}else f.land=true;return}
   x.globalAlpha=al;x.beginPath();x.arc(fx,f.y,f.r,0,7);x.fill()});
  if(t>FALL*.35)F.forEach(f=>{if(f.land&&kind===0&&t<FALL&&Math.random()<.02){f.land=false;f.y=R(-30,-10);f.x=R(0,W)}});
  x.shadowBlur=0;
  if(kind===0)pile(al,1-melt*.6,16*Math.min(1,t/FALL));
  if(kind===1){const g=Math.max(0,Math.min(1,(t-FALL*.4)/900));pile(al,1);snowman(al,(1-Math.pow(1-g,3))*(1-melt*.5))}
  if(kind===2){const g=Math.max(0,Math.min(1,(t-FALL*.35)/1400));glass(al*g,.6+.4*g)}
  if(t<FALL+MELT)requestAnimationFrame(frame);else{cv.remove();SNOW.busy=false}}
 if(kind===1){bins.forEach((_,i)=>{const d=Math.abs(i*BIN-sm.x);bins[i]=Math.max(6,22-d/12)})}
 requestAnimationFrame(frame)}
function snowCard(){if(!snowSeason())return '';const c=snowCfg(),h=c.min>=60?Math.floor(c.min/60)+' ч'+(c.min%60?' '+c.min%60+' мин':''):c.min+' мин';
 return `<div class="card"><div class="row"><h3 class="grow">❄️ Зимний снежок</h3><button class="btn ${c.on?'':'ghost '}small" data-snow="tog">${c.on?'Включён':'Выключен'}</button></div><p class="mut" style="margin:6px 0">С 1 декабря до конца февраля иногда идёт снег: несколько секунд, потом сугроб, снеговик или снежинка на стекле.</p>${c.on?`<label for="snowiv">Как часто: <b id="snowv">раз в ${h}</b></label><input id="snowiv" type="range" min="1" max="120" step="1" value="${c.min}" style="width:100%;accent-color:var(--btn)"><div class="row mut" style="justify-content:space-between;font-size:12px"><span>1 мин</span><span>2 ч</span></div><button class="btn ghost small" style="margin-top:8px" data-snow="now">Показать сейчас</button>`:''}</div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-snow]');if(!t)return;e.stopPropagation();const c=snowCfg();
 if(t.dataset.snow==='tog'){c.on=!c.on;snowSave(c);snowPlan();render();return}
 if(t.dataset.snow==='now'){snowRun(true);return}},true);
document.addEventListener('input',e=>{if(e.target.id!=='snowiv')return;const c=snowCfg();c.min=+e.target.value;snowSave(c);const m=c.min,v=$('#snowv');if(v)v.textContent='раз в '+(m>=60?Math.floor(m/60)+' ч'+(m%60?' '+m%60+' мин':''):m+' мин')});
document.addEventListener('change',e=>{if(e.target.id==='snowiv')snowPlan()});
snowPlan(true);
