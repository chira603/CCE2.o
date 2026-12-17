(function(){
'use strict';
const D=window.CA_DATA,T=D.topics,S=D.segments,B=window.BUDGET,P=window.PEOPLE,K=window.CONST,L=window.LEARN,R=window.RELIGION,E=window.ELIG,PO=window.POLITY,QF=[...window.QFACTS,...window.QFACTS2];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const pad=n=>String(n).padStart(2,'0'),fmt=s=>pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60);
const guj=n=>String(n).replace(/\d/g,d=>'૦૧૨૩૪૫૬૭૮૯'[d]);
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const reEsc=q=>q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const hl=(t,q)=>{const e=esc(t);return q?e.replace(new RegExp(reEsc(esc(q)),'gi'),m=>`<mark>${m}</mark>`):e};

/* ---------- state ---------- */
let st={learned:[],saved:[],known:[],days:[],theme:'',fs:1};
try{Object.assign(st,JSON.parse(localStorage.getItem('ca2_state')||'{}'))}catch(e){}
st.known=st.known.map(k=>typeof k==='number'?'t'+k:k);
const save=()=>{try{localStorage.setItem('ca2_state',JSON.stringify(st))}catch(e){}};
const has=(k,i)=>st[k].includes(i),flip=(k,i)=>{const a=st[k],x=a.indexOf(i);x<0?a.push(i):a.splice(x,1);save();return x<0};
const today=()=>new Date().toISOString().slice(0,10);
const markDay=()=>{const t=today();if(!st.days.includes(t)){st.days.push(t);save()}};
function streak(){let n=0,d=new Date();for(;;){const k=d.toISOString().slice(0,10);if(st.days.includes(k)){n++;d.setDate(d.getDate()-1)}else if(n===0&&k===today())d.setDate(d.getDate()-1);else break}return n}
function applyTheme(){const t=st.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;$('#thBtn').textContent=t==='dark'?'☀️':'🌙';document.documentElement.style.setProperty('--fs',st.fs||1)}
$('#thBtn').onclick=()=>{st.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';save();applyTheme()};
$('#fsBtn').onclick=()=>{const o=[1,1.12,1.25];st.fs=o[(o.indexOf(st.fs)+1)%3]||1;save();applyTheme();toast('અક્ષર કદ બદલાયું')};
applyTheme();
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),1800)}

/* ---------- fx ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf;
function confetti(n=90){cv.width=innerWidth;cv.height=innerHeight;const cols=['#c4451a','#e58a2b','#0d7a70','#d99a00','#1c3a4a','#ec5b8a'];
 for(let i=0;i<n;i++)parts.push({x:innerWidth/2,y:innerHeight*.6,vx:(Math.random()-.5)*14,vy:-Math.random()*16-4,g:.45,s:Math.random()*8+4,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%6],l:1});
 cancelAnimationFrame(raf);(function loop(){cx.clearRect(0,0,cv.width,cv.height);parts.forEach(p=>{p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l-=.012;cx.save();cx.globalAlpha=Math.max(p.l,0);cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);cx.restore()});parts=parts.filter(p=>p.l>0);if(parts.length)raf=requestAnimationFrame(loop);else cx.clearRect(0,0,cv.width,cv.height)})()}
function countUp(el){const to=+el.dataset.n,d=+el.dataset.d||0;let s=null;(function f(t){s=s||t;const p=Math.min((t-s)/1200,1),v=to*(1-Math.pow(1-p,3));el.textContent=d?v.toFixed(d):Math.round(v).toLocaleString('en-IN');if(p<1)requestAnimationFrame(f)})(performance.now())}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;el.classList.add('in');$$('[data-n]',el).forEach(countUp);if(el.dataset.n)countUp(el);$$('[data-w]',el).forEach(b=>b.style.width=b.dataset.w+'%');io.unobserve(el)}),{threshold:.1});
const reveal=r=>$$('.reveal:not(.in)',r).forEach((el,i)=>{el.style.transitionDelay=Math.min(i%6,5)*60+'ms';io.observe(el)});
addEventListener('scroll',()=>{const h=document.documentElement;$('#sb').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+'%'},{passive:true});

/* ---------- topic helpers (class notes) ---------- */
const CATS={guj:{n:'ગુજરાત',e:'🦁',c:'#e58a2b'},pol:{n:'બંધારણ-રાજકારણ',e:'⚖️',c:'#8f2d6a'},eco:{n:'અર્થતંત્ર',e:'💹',c:'#0d7a70'},intl:{n:'આંતરરાષ્ટ્રીય',e:'🌍',c:'#2f6b87'},env:{n:'પર્યાવરણ',e:'🌿',c:'#3f8f3a'},sch:{n:'યોજનાઓ',e:'🏛️',c:'#c4451a'},inf:{n:'ઇન્ફ્રા-વિજ્ઞાન',e:'🚄',c:'#a83232'},mix:{n:'રિવિઝન પેક',e:'📚',c:'#6a4b1a'}};
const cat=t=>CATS[t.cat];
const tcard=t=>{const c=cat(t);return `<button class="tcard reveal ${has('learned',t.i)?'done':''}" data-open="${t.i}" style="--c:${c.c}"><div class="row" style="gap:8px;font-size:.74rem;color:var(--mute);font-weight:600"><span class="tag2" style="--c:${c.c}">${guj(t.i+1)}</span><span>${c.e} ${c.n}</span><span>· ⏱ ${t.time}</span><span style="margin-left:auto">${has('saved',t.i)?'⭐':''}${has('learned',t.i)?'✅':''}</span></div><h3>${esc(t.head)}</h3><div>${t.pts.slice(0,3).map(p=>`<span class="chip" style="--c:${c.c}">${esc(p)}</span>`).join('')}${t.pts.length>3?`<span class="chip">+${t.pts.length-3}</span>`:''}</div></button>`};
const pct=()=>Math.round(st.learned.length/T.length*100);

/* ---------- modules registry ---------- */
const TABS=[['home','🏠','હોમ'],['polity','🏛️','પોલિટી'],['elig','🎖️','લાયકાત'],['budget','💰','બજેટ 2026-27'],['ministers','🧑‍💼','ગુજરાત મંત્રીઓ'],['leaders','🌍','નવા નેતાઓ'],['const','📜','બંધારણ'],['schemes','🎁','યોજનાઓ'],['history','🏺','સિંધુ સંસ્કૃતિ'],['jb','☸️','જૈન-બૌદ્ધ'],['learn','📖','ક્લાસ વિષયો'],['cards','🃏','કાર્ડ'],['quiz','🎯','ક્વિઝ'],['notes','📝','નોટ્સ']];
$('#tabs').innerHTML=TABS.map(t=>`<a href="#/${t[0]}" data-v="${t[0]}"><span>${t[1]}</span>${t[2]}</a>`).join('');

/* ---------- HOME ---------- */
function home(){
 const tick=['કેન્દ્રીય બજેટ: ખર્ચ ₹53.47 લાખ કરોડ, Capex ₹12.2 લાખ કરોડ','ગુજરાત બજેટ: ₹4,08,053 કરોડ — પ્રથમ વાર ₹4 લાખ કરોડ પાર','ઇઝરાયલ: ગેડી આઈઝનકોટ નવા PM (10 ડિસે.)','UK: એન્ડી બર્નહામ PM (20 જુલાઈ)','હંગેરી: પીટર માગ્યાર PM (9 મે)','ગુજરાત: Dy CM હર્ષ સંઘવી · નાણાં: કનુભાઈ દેસાઈ','ધોળાવીરા — UNESCO વિશ્વ ધરોહર (2021)','2026 = ગુજરાત ટુરિઝમ વર્ષ'];
 const tl=tick.map(x=>`<span>${x}</span>`).join('');
 const f=QF[Math.floor(Math.random()*QF.length)],FL={indus:'સિંધુ',gujb:'ગુજરાત બજેટ',kendra:'કેન્દ્રીય બજેટ',jb:'જૈન-બૌદ્ધ',pol:'પોલિટી',elig:'લાયકાત'};
 const tiles=[['polity','t3','🏛️','પોલિટી — એનિમેશન','ભારત + ગુજરાતનું માળખું','wide'],['budget','t1','💰','બજેટ 2026-27','કેન્દ્ર + ગુજરાત',''],['ministers','t2','🧑‍💼','ગુજરાત મંત્રીઓ','CM · Dy CM · 26 સભ્યો',''],['leaders','t7','🌍','નવા નેતાઓ','છેલ્લા 8 મહિના',''],['const','t4','📜','બંધારણ',guj(256)+' અનુચ્છેદ',''],['schemes','t5','🎁','યોજનાઓ',guj(L.schemes.length)+' યોજના',''],['history','t1','🏺','સિંધુ સંસ્કૃતિ','લોથલ · ધોળાવીરા',''],['elig','t2','🎖️','લાયકાત-શરતો','રાષ્ટ્રપતિથી પંચાયત',''],['jb','t4','☸️','જૈન-બૌદ્ધ ધર્મ','NCERT આધારિત',''],['learn','t6','📖','ક્લાસ વિષયો','33 વિષય + નોટ્સ','wide']];
 $('#v-home').innerHTML=`
 <div class="hero warm reveal"><span class="tag">✨ ડિસેમ્બર 2026 અપડેટેડ</span><h1>કરંટ અફેર્સ હબ</h1><p>બજેટ, મંત્રીઓ, નવા નેતાઓ, બંધારણ, યોજનાઓ અને સિંધુ ઇતિહાસ — એનિમેશન સાથે શીખો.</p>
  <div class="hero-row row" style="margin-top:16px"><div class="ring"><svg width="84" height="84" viewBox="0 0 84 84"><circle class="a" cx="42" cy="42" r="36"/><circle class="b" id="rg" cx="42" cy="42" r="36"/></svg><b>${pct()}%</b></div><div class="row"><a class="btn" href="#/budget">💰 બજેટથી શરૂ</a><a class="btn ghost" href="#/quiz">🎯 ક્વિઝ</a></div></div></div>
 <div class="ticker reveal"><div>${tl}${tl}</div></div>
 <div class="stats reveal" style="margin-top:12px"><div class="stat"><b data-n="${T.length}">0</b><span>ક્લાસ વિષયો</span></div><div class="stat"><b data-n="${st.learned.length}">0</b><span>શીખ્યા ✅</span></div><div class="stat"><b data-n="${streak()}">0</b><span>🔥 દિવસ સ્ટ્રીક</span></div><div class="stat"><b data-n="${st.known.length}">0</b><span>યાદ કાર્ડ</span></div></div>
 <h2 class="sec-title reveal">🧭 વિભાગો</h2>
 <div class="tiles">${tiles.map(t=>`<a href="#/${t[0]}" class="tile ${t[1]} ${t[5]} reveal"><i>${t[2]}</i><b>${t[3]}</b><span>${t[4]}</span></a>`).join('')}</div>
 <h2 class="sec-title reveal">💡 આજનો ઝડપી પ્રશ્ન</h2>
 <div class="card reveal" id="qf"><span class="tag2">${FL[f[0]]}</span><p style="font-weight:700;margin:8px 0">${esc(f[1])}</p><button class="pill" id="rv">જવાબ જુઓ</button></div>`;
 setTimeout(()=>{const r=$('#rg');if(r)r.style.strokeDashoffset=226*(1-pct()/100)},200);
 $('#rv').onclick=()=>{$('#qf').insertAdjacentHTML('beforeend',`<p style="margin-top:10px;color:var(--t);font-weight:800">✅ ${esc(f[2])}</p>`);$('#rv').remove()};
 reveal($('#v-home'));
}

/* ---------- BUDGET ---------- */
let bTab='india';
function budget(){
 const b=B[bTab];
 $('#v-budget').innerHTML=`<div class="hero ${bTab==='guj'?'':'warm'} reveal"><span class="tag">${bTab==='guj'?'🦁 ગુજરાત':'🇮🇳 ભારત'}</span><h1>${b.title}</h1><p>${b.sub}</p></div>
 <div class="seg" style="margin-top:12px"><button data-b="india" class="${bTab==='india'?'on':''}">🇮🇳 કેન્દ્રીય બજેટ</button><button data-b="guj" class="${bTab==='guj'?'on':''}">🦁 ગુજરાત બજેટ</button></div>
 <div class="stats">${b.stats.map(s=>`<div class="stat reveal"><b>${s.p}<span data-n="${s.n}" data-d="${s.d}">0</span><em>${s.u}</em></b><span>${s.l}</span></div>`).join('')}</div>
 <h2 class="sec-title reveal">📊 ${b.barsTitle}</h2>
 <div class="card bars reveal">${b.bars.map(x=>{const mx=Math.max(...b.bars.map(y=>y[1]));return `<div class="bar"><span>${x[0]}</span><div class="tr"><div class="fl" data-w="${(x[1]/mx*100).toFixed(1)}"></div></div><b>${x[1].toLocaleString('en-IN')}${b.barsUnit==='%'?'%':''}</b></div>`}).join('')}</div>
 <h2 class="sec-title reveal">⭐ મુખ્ય જાહેરાતો <small>${guj(b.cards.length)} મુદ્દા</small></h2>
 <div class="facts">${b.cards.map(c=>`<div class="fact reveal"><i>${c[0]}</i><div><b>${esc(c[1])}</b><p>${esc(c[2])}</p></div></div>`).join('')}</div>
 <div class="upd reveal">🆕 <b>તાજા અપડેટ:</b><br>${b.updates.map(esc).join('<br>')}</div>`;
 $$('[data-b]',$('#v-budget')).forEach(x=>x.onclick=()=>{bTab=x.dataset.b;budget()});
 reveal($('#v-budget'));
}

/* ---------- MINISTERS ---------- */
const RC={cm:['#c4451a','મુખ્યમંત્રી'],dcm:['#8f2d6a','નાયબ મુખ્યમંત્રી'],cab:['#0d7a70','કેબિનેટ મંત્રી'],moic:['#2f6b87','રાજ્યમંત્રી (સ્વતંત્ર હવાલો)'],mos:['#a8791a','રાજ્યમંત્રી']};
let mRole='all',mQ='';
function ministers(){
 $('#v-ministers').innerHTML=`<div class="hero reveal"><span class="tag">🏛️ ગુજરાત સરકાર</span><h1>ગુજરાતના મંત્રીઓ</h1><p>${esc(P.asOf)}</p></div>
 <h2 class="sec-title reveal">🏅 મુખ્ય પદાધિકારીઓ</h2><div class="dig reveal">${P.dignitaries.map(d=>`<div class="dg"><i>${d[2]}</i><small>${d[0]}</small><b>${esc(d[1])}</b></div>`).join('')}</div>
 ${P.notes.map(n=>`<div class="note-box reveal">${esc(n)}</div>`).join('')}
 <h2 class="sec-title reveal">👥 મંત્રીમંડળ <small>${guj(P.ministers.length)} સભ્યો</small></h2>
 <div class="search"><input id="mq" type="search" placeholder="નામ કે વિભાગ શોધો (દા.ત. શિક્ષણ, નાણાં)…" value="${esc(mQ)}"></div>
 <div class="chips"><button class="f ${mRole==='all'?'on':''}" data-r="all">બધા</button>${Object.entries(RC).map(([k,v])=>`<button class="f ${mRole===k?'on':''}" data-r="${k}">${v[1]}</button>`).join('')}</div><div class="grid c2" id="ml"></div>`;
 $('#mq').oninput=e=>{mQ=e.target.value;paintM()};$$('[data-r]',$('#v-ministers')).forEach(b=>b.onclick=()=>{mRole=b.dataset.r;ministers()});paintM();reveal($('#v-ministers'));
}
function paintM(){const q=mQ.trim().toLowerCase();
 const L2=P.ministers.filter(m=>(mRole==='all'||m.r===mRole)&&(!q||(m.n+' '+m.d.join(' ')).toLowerCase().includes(q)));
 $('#ml').innerHTML=L2.length?L2.map(m=>{const c=RC[m.r];return `<div class="pcard reveal" style="--c:${c[0]}"><div class="av">${esc(m.n.replace('ડૉ. ','').charAt(0))}</div><div><h3>${hl(m.n,q)}</h3><span class="tag2" style="--c:${c[0]}">${c[1]}</span><div style="margin-top:6px">${m.d.map(d=>`<span class="chip" style="--c:${c[0]}">${hl(d,q)}</span>`).join('')}</div></div></div>`}).join(''):'<div class="empty">😕 કંઈ મળ્યું નહીં</div>';reveal($('#ml'))}

/* ---------- LEADERS ---------- */
let lg='all';
function leaders(){
 const GC={w:'#0d7a70',x:'#a8791a',s:'#2f6b87',e:'#7b6650'};
 const items=P.leaders.filter(l=>lg==='all'||l.g===lg);
 $('#v-leaders').innerHTML=`<div class="hero reveal" style="background:linear-gradient(135deg,#1c3a4a,#2f6b87 60%,#4aa0c4)"><span class="tag">🌍 છેલ્લા 8 મહિના</span><h1>નવા વડાપ્રધાન / નેતાઓ</h1><p>${esc(P.leadersAsOf)}</p></div>
 <div class="note-box reveal">${esc(P.india)}</div>
 <div class="chips" style="margin-top:8px"><button class="f ${lg==='all'?'on':''}" data-g="all">બધા</button>${Object.entries(P.groups).map(([k,v])=>`<button class="f ${lg===k?'on':''}" data-g="${k}">${v.split(' ')[0]} ${k==='w'?'ચૂંટણી':k==='x'?'અન્ય':k==='s'?'યથાવત':'અગાઉના'}</button>`).join('')}</div>
 ${Object.keys(P.groups).filter(k=>lg==='all'||lg===k).map(k=>`<h2 class="sec-title reveal" style="font-size:1.05rem">${P.groups[k]}</h2><div class="tl">${items.filter(l=>l.g===k).map(l=>`<div class="lc reveal" style="--c:${GC[k]}"><div class="row" style="gap:10px"><span class="fl">${l.f}</span><div><h3>${l.c} · ${l.role}</h3><span class="tag2" style="--c:${GC[k]}">${esc(l.how)}</span></div></div><div class="swap"><span class="n">${esc(l.to)}</span>${l.from!=='—'?`<em>←</em><span class="o">${esc(l.from)}</span>`:''}</div><div class="sub">📅 ${l.date}</div><p style="font-size:.86rem;margin-top:4px">${esc(l.note)}</p></div>`).join('')}</div>`).join('')}`;
 $$('[data-g]',$('#v-leaders')).forEach(b=>b.onclick=()=>{lg=b.dataset.g;leaders()});reveal($('#v-leaders'));
}

/* ---------- CONSTITUTION ---------- */
let cTab='art',cq='';
function constitution(){
 const tabs=[['art','📑 અનુચ્છેદ'],['sch','📚 અનુસૂચિ'],['am','✏️ સુધારા'],['pre','🖋️ પ્રસ્તાવના']];
 let body='';
 if(cTab==='art'){const q=cq.trim().toLowerCase();let tot=0;
  const parts=K.parts.map(p=>({p,a:p.a.filter(a=>!q||(String(a[0])+' '+a[1]+' '+p.t+' '+p.p).toLowerCase().includes(q))})).filter(x=>x.a.length);
  parts.forEach(x=>tot+=x.a.length);
  body=`<div class="search"><input id="cqi" type="search" placeholder="અનુચ્છેદ નંબર કે શબ્દ (દા.ત. 21, કટોકટી)…" value="${esc(cq)}"></div><p class="sub" style="margin:8px 2px">${guj(tot)} અનુચ્છેદ · ${guj(parts.length)} ભાગ</p>`+parts.map(x=>`<details class="part reveal" ${q?'open':''}><summary><span class="pn">${x.p.p}</span><span class="pt">${hl(x.p.t,q)}</span><span class="ct">${x.a.length}</span></summary><div class="arts">${x.a.map(a=>`<div class="art"><b>${hl(a[0],q)}</b><span>${hl(a[1],q)}</span></div>`).join('')}</div></details>`).join('');
 }else if(cTab==='sch')body=`<div class="list2">${K.schedules.map(s=>`<div class="li reveal"><b>${s[0]}મી અનુસૂચિ</b><span>${esc(s[1])}</span></div>`).join('')}</div>`;
 else if(cTab==='am')body=`<div class="list2">${K.amends.map(s=>`<div class="li reveal"><b>${s[0]}</b><span>${esc(s[1])}</span></div>`).join('')}</div>`;
 else body=`<div class="facts">${K.preamble.map(x=>`<div class="fact reveal"><i>🖋️</i><div><p style="color:var(--ink)">${esc(x)}</p></div></div>`).join('')}</div>`;
 $('#v-const').innerHTML=`<div class="hero reveal" style="background:linear-gradient(135deg,#6a2a4a,#8f2d6a 55%,#c4538f)"><span class="tag">📜 ભારતનું બંધારણ</span><h1>ભાગ, અનુચ્છેદ, અનુસૂચિ</h1><p>22 ભાગ · 12 અનુસૂચિ · મુખ્ય ${guj(K.parts.reduce((s,p)=>s+p.a.length,0))} અનુચ્છેદ/જોગવાઈ — પરીક્ષાલક્ષી સંકલન.</p></div>
 <div class="seg" style="margin-top:12px">${tabs.map(t=>`<button data-c="${t[0]}" class="${cTab===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>${body}`;
 $$('[data-c]',$('#v-const')).forEach(b=>b.onclick=()=>{cTab=b.dataset.c;constitution()});
 const i=$('#cqi');if(i){i.oninput=e=>{cq=e.target.value;const p=i.selectionStart;constitution();const n=$('#cqi');n.focus();n.setSelectionRange(p,p)}}
 reveal($('#v-const'));
}

/* ---------- SCHEMES ---------- */
let sc='all',sq='';
const SCC={agri:'#3f8f3a',soc:'#c4451a',fin:'#0d7a70',edu:'#2f6b87',inf:'#a8791a',guj:'#e58a2b'};
function schemes(){
 $('#v-schemes').innerHTML=`<div class="hero reveal" style="background:linear-gradient(135deg,#6a4b1a,#a8791a 55%,#e0b24a)"><span class="tag">🎁 સરકારી યોજનાઓ</span><h1>કેન્દ્ર + ગુજરાત યોજનાઓ</h1><p>${guj(L.schemes.length)} યોજના — વર્ષ, મંત્રાલય અને મુખ્ય મુદ્દા સાથે.</p></div>
 <div class="search" style="margin-top:12px"><input id="sqi" type="search" placeholder="યોજના શોધો…" value="${esc(sq)}"></div>
 <div class="chips"><button class="f ${sc==='all'?'on':''}" data-s="all">બધી</button>${Object.entries(L.schemeCats).map(([k,v])=>`<button class="f ${sc===k?'on':''}" data-s="${k}">${v[0]} ${v[1]}</button>`).join('')}</div><div class="grid c2" id="sl"></div>`;
 $('#sqi').oninput=e=>{sq=e.target.value;paintS()};$$('[data-s]',$('#v-schemes')).forEach(b=>b.onclick=()=>{sc=b.dataset.s;schemes()});paintS();reveal($('#v-schemes'));
}
function paintS(){const q=sq.trim().toLowerCase();const a=L.schemes.filter(s=>(sc==='all'||s.c===sc)&&(!q||(s.n+s.k+s.m+s.y).toLowerCase().includes(q)));
 $('#sl').innerHTML=a.length?a.map(s=>`<div class="sc reveal" style="--c:${SCC[s.c]}"><span class="tag2" style="--c:${SCC[s.c]}">${L.schemeCats[s.c][0]} ${s.y}</span><h3>${hl(s.n,q)}</h3><p>${hl(s.k,q)}</p><small>🏢 ${esc(s.m)}</small></div>`).join(''):'<div class="empty">😕 કંઈ મળ્યું નહીં</div>';reveal($('#sl'))}

/* ---------- HISTORY ---------- */
let hs='lothal';
function history(){
 const h=L.hist,s=h.sites.find(x=>x.id===hs);
 const city=`<svg class="city" viewBox="0 0 320 170" role="img" aria-label="હડપ્પીય નગર આયોજન"><rect class="cit" x="14" y="12" width="120" height="62"/><text x="52" y="46">ગઢ (Citadel)</text>${[0,1,2,3,4].map(i=>`<path d="M${14+i*58} 90 V158"/>`).join('')}${[0,1,2].map(i=>`<path d="M14 ${90+i*34} H304"/>`).join('')}<path class="wat" d="M150 40 H300 M150 58 H300"/><text x="168" y="34">ગટર/જળ-વ્યવસ્થા</text><text x="120" y="124">નીચલું શહેર — ગ્રીડ રસ્તા</text></svg>`;
 $('#v-history').innerHTML=`<div class="hero warm reveal"><span class="tag">🏺 પ્રાચીન ભારત</span><h1>સિંધુ-હડપ્પા સંસ્કૃતિ</h1><p>હડપ્પા · મોહેં-જો-દડો · લોથલ · ધોળાવીરા — શોધથી પતન સુધી.</p></div>
 <h2 class="sec-title reveal">🧱 નગર આયોજન (એનિમેશન)</h2><div class="reveal">${city}</div>
 <h2 class="sec-title reveal">⏳ કાળક્રમ</h2><div class="steps">${h.phases.map((p,i)=>`<div class="stp ${i===1?'mid':''} reveal"><b class="y">${p[0]}</b><div><b>${p[1]}</b><div class="sub">${p[2]}</div></div></div>`).join('')}</div>
 <h2 class="sec-title reveal">🔎 શોધની સફર</h2><div class="dtl reveal">${h.discover.map(d=>`<div><b>${d[0]}</b>${esc(d[1])}</div>`).join('')}</div>
 <h2 class="sec-title reveal">📍 સ્થળ એક્સપ્લોરર</h2>
 <div class="chips">${h.sites.map(x=>`<button class="f ${hs===x.id?'on':''}" data-h="${x.id}">${x.e} ${x.n}</button>`).join('')}</div>
 <div class="site"><h3>${s.e} ${s.n}</h3><div class="sub">📍 ${esc(s.loc)}</div>${s.by!=='—'?`<div class="sub">🔍 શોધ/ઉત્ખનન: <b>${esc(s.by)}</b></div>`:''}<ul>${s.pts.map((p,i)=>`<li style="animation-delay:${i*90+100}ms">${esc(p)}</li>`).join('')}</ul></div>
 <h2 class="sec-title reveal">🧩 મુખ્ય લક્ષણો</h2><div class="feat">${h.features.map(f=>`<div class="ft reveal"><i>${f[0]}</i><b>${f[1]}</b>${esc(f[2])}</div>`).join('')}</div>
 <div class="row reveal" style="margin-top:16px"><a class="pill" href="#/quiz" data-quiz="indus">🎯 સિંધુ ક્વિઝ</a><a class="pill soft" href="#/cards" data-deck="indus">🃏 ફ્લેશકાર્ડ</a></div>`;
 $$('[data-h]',$('#v-history')).forEach(b=>b.onclick=()=>{hs=b.dataset.h;const y=scrollY;history();scrollTo(0,y)});reveal($('#v-history'));
}

/* ---------- CLASS TOPICS ---------- */
let fcat='all',fq='';
function learn(){
 $('#v-learn').innerHTML=`<h2 class="sec-title" style="margin-top:6px">📖 ક્લાસ વિષયો</h2><div class="search"><input id="q" type="search" placeholder="શબ્દ, યોજના, સ્થળ શોધો…" value="${esc(fq)}"></div>
 <div class="chips"><button class="f ${fcat==='all'?'on':''}" data-f="all">બધા</button><button class="f ${fcat==='saved'?'on':''}" data-f="saved">⭐ સાચવેલા</button>${Object.entries(CATS).map(([k,v])=>`<button class="f ${fcat===k?'on':''}" data-f="${k}">${v.e} ${v.n}</button>`).join('')}</div><div class="grid c2" id="tl"></div>`;
 $('#q').oninput=e=>{fq=e.target.value;paintT()};$$('[data-f]',$('#v-learn')).forEach(b=>b.onclick=()=>{fcat=b.dataset.f;learn()});paintT();
}
function paintT(){const q=fq.trim().toLowerCase();const a=T.filter(t=>(fcat==='all'||(fcat==='saved'?has('saved',t.i):t.cat===fcat))&&(!q||(t.head+' '+t.pts.join(' ')).toLowerCase().includes(q)));
 $('#tl').innerHTML=a.length?a.map(tcard).join(''):'<div class="empty">😕 કંઈ મળ્યું નહીં</div>';reveal($('#tl'))}
function openTopic(i){
 const t=T[i],c=cat(t),notes=S.filter(s=>s[0]>=t.s&&s[0]<t.e);
 $('#sheet').style.setProperty('--c',c.c);
 $('#sheet').innerHTML=`<div class="grab"></div><div class="row" style="gap:8px"><span class="tag2" style="--c:${c.c}">વિષય ${guj(i+1)}</span><span class="sub">${c.e} ${c.n} · ⏱ ${t.time}</span></div><h2>${esc(t.head)}</h2>
 <ul class="pts">${t.pts.map((p,k)=>`<li style="animation-delay:${k*70+120}ms">${esc(p)}</li>`).join('')}</ul>
 <div class="acts"><button class="pill ${has('learned',i)?'done':''}" id="bL">${has('learned',i)?'✅ શીખી લીધું':'✔️ શીખી લીધું'}</button><button class="pill soft" id="bS">${has('saved',i)?'⭐ સાચવ્યું':'☆ સાચવો'}</button></div>
 ${notes.length?`<details class="more" id="nd"><summary>🎧 વિગતવાર નોટ્સ (${guj(notes.length)})</summary><div id="nb"></div></details>`:''}
 <div class="acts"><button class="pill soft" id="bP" ${i===0?'disabled style="opacity:.4"':''}>← પાછળ</button><button class="pill soft" data-close>બંધ</button><button class="pill soft" id="bN" ${i===T.length-1?'disabled style="opacity:.4"':''}>આગળ →</button></div>`;
 const nd=$('#nd');if(nd)nd.ontoggle=()=>{if(nd.open&&!$('#nb').innerHTML)$('#nb').innerHTML=notes.map(n=>`<div class="note"><time>${fmt(n[0])}</time><p>${esc(n[1])}</p></div>`).join('')};
 $('#bL').onclick=()=>{const on=flip('learned',i);if(on){markDay();confetti();toast('શાબાશ! 🎉 '+guj(st.learned.length)+'/'+guj(T.length))}openTopic(i);refresh()};
 $('#bS').onclick=()=>{toast(flip('saved',i)?'સાચવ્યું ⭐':'દૂર કર્યું');openTopic(i);refresh()};
 $('#bP').onclick=()=>i>0&&openTopic(i-1);$('#bN').onclick=()=>i<T.length-1&&openTopic(i+1);
 $('#sw').classList.add('open');$('#sheet').scrollTop=0;document.body.style.overflow='hidden';
}
const closeSheet=()=>{$('#sw').classList.remove('open');document.body.style.overflow=''};
const refresh=()=>{const v=route();if(v==='learn')paintT();if(v==='home')home()};

/* ---------- NOTES ---------- */
let nq='';
function notes(){$('#v-notes').innerHTML=`<h2 class="sec-title" style="margin-top:6px">📝 સમયક્રમ નોટ્સ <small>${guj(S.length)} ભાગ</small></h2><div class="search"><input id="nq" type="search" placeholder="નોટ્સમાં શોધો…" value="${esc(nq)}"></div><div id="nl"></div>`;$('#nq').oninput=e=>{nq=e.target.value;paintN()};paintN()}
function paintN(){const q=nq.trim().toLowerCase(),bl={};S.forEach(s=>{if(q&&!s[1].toLowerCase().includes(q))return;(bl[Math.floor(s[0]/600)]??=[]).push(s)});
 const ks=Object.keys(bl).map(Number).sort((a,b)=>a-b);
 $('#nl').innerHTML=ks.length?ks.map(k=>{const a=k*600,b=a+600,tp=T.filter(t=>t.s<b&&t.e>a&&t.cat!=='mix').slice(0,4);return `<details class="block reveal" ${q?'open':''}><summary><span class="dot">${pad(Math.floor(a/3600))}:${pad(a%3600/60)}</span><span><div class="bt">${fmt(a).slice(0,5)} – ${fmt(b).slice(0,5)}</div><div class="bs">${tp.length?tp.map(t=>CATS[t.cat].e+' '+t.head.split(/[:,]/)[0]).join(' · ').slice(0,90):guj(bl[k].length)+' નોટ્સ'}</div></span></summary><div class="body">${bl[k].map(s=>`<div class="note"><time>${fmt(s[0])}</time><p>${hl(s[1],q)}</p></div>`).join('')}</div></details>`}).join(''):'<div class="empty">😕 કંઈ મળ્યું નહીં</div>';reveal($('#nl'))}

/* ---------- FLASHCARDS ---------- */
const DECKS=[['topics','📖','ક્લાસ વિષયો'],['kendra','💰','કેન્દ્ર બજેટ'],['gujb','🦁','ગુજરાત બજેટ'],['indus','🏺','સિંધુ'],['const','📜','બંધારણ'],['sch','🎁','યોજનાઓ'],['min','🧑‍💼','મંત્રીઓ'],['jb','☸️','જૈન-બૌદ્ધ'],['pol','🏛️','પોલિટી'],['elig','🎖️','લાયકાત']];
function buildDeck(k){
 if(k==='topics')return T.map(t=>({k:'t'+t.i,f:t.head,b:t.pts,e:cat(t).e,c:cat(t).c,l:cat(t).n}));
 if(['kendra','gujb','indus','jb','pol'].includes(k)){const e={kendra:['💰','#c4451a'],gujb:['🦁','#e58a2b'],indus:['🏺','#a8791a'],jb:['☸️','#8f2d6a'],pol:['🏛️','#2f6b87']}[k];return QF.map((q,i)=>({q,i})).filter(x=>x.q[0]===k).map(x=>({k:k+x.i,f:x.q[1],b:[x.q[2]],e:e[0],c:e[1],l:DECKS.find(d=>d[0]===k)[2]}))}
 if(k==='elig')return [...E.pos.flatMap((p,pi)=>p.r.map((r,ri)=>({k:'e'+pi+'_'+ri,f:p.t+' — '+r[0]+'?',b:[r[1]],e:p.e,c:'#0d7a70',l:E.cats[p.c][1]+' · '+p.art}))),...QF.map((q,i)=>({q,i})).filter(x=>x.q[0]==='elig').map(x=>({k:'elig'+x.i,f:x.q[1],b:[x.q[2]],e:'🎖️',c:'#0d7a70',l:'લાયકાત'}))];
 if(k==='const')return K.parts.flatMap((p,pi)=>p.a.map((a,ai)=>({k:'c'+pi+'_'+ai,f:'અનુચ્છેદ '+a[0],b:[a[1]],e:'📜',c:'#8f2d6a',l:p.p+' · '+p.t})));
 if(k==='sch')return L.schemes.map((s,i)=>({k:'s'+i,f:s.n,b:[s.k,'📅 '+s.y,'🏢 '+s.m],e:L.schemeCats[s.c][0],c:SCC[s.c],l:L.schemeCats[s.c][1]}));
 if(k==='min')return P.ministers.map((m,i)=>({k:'m'+i,f:m.q+' — કોણ?',b:[m.n,'('+RC[m.r][1]+')'],e:'🧑‍💼',c:RC[m.r][0],l:'ગુજરાત મંત્રીમંડળ'}));
 return[];
}
let dk='topics',deck=[],di=0;
function cards(keep){
 if(!keep){deck=shuf(buildDeck(dk));di=0}
 const el=$('#v-cards'),fl=`<div class="chips">${DECKS.map(d=>`<button class="f ${dk===d[0]?'on':''}" data-d="${d[0]}">${d[1]} ${d[2]}</button>`).join('')}</div>`;
 const hd=`<h2 class="sec-title" style="margin-top:6px">🃏 ફ્લેશકાર્ડ</h2>${fl}`;
 if(di>=deck.length){confetti(100);el.innerHTML=`${hd}<div class="qcard score"><div class="big">🏆</div><h3>ડેક પૂરો!</h3><p class="hint">યાદ કાર્ડ કુલ: ${guj(st.known.length)}</p><div class="row" style="justify-content:center;margin-top:14px"><button class="pill" id="again" style="flex:none">ફરી શરૂ</button></div></div>`;bindD();$('#again').onclick=()=>cards();return}
 const c=deck[di];
 el.innerHTML=`${hd}<div class="deck-info"><span>${guj(di+1)} / ${guj(deck.length)}</span><span>✅ યાદ: ${guj(st.known.length)}</span></div><div class="pb"><span style="width:${di/deck.length*100}%"></span></div>
 <div class="stage"><div class="fc" id="fc" style="--c:${c.c}"><div class="face front"><div class="em">${c.e}</div><h2>${esc(c.f)}</h2><small>${esc(c.l)} · ટૅપ કરી જવાબ જુઓ</small></div><div class="face back"><h3>${c.e} જવાબ</h3><ul>${c.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></div>
 <div class="dbtns"><button class="dbtn no" id="dn">🔁 ફરી જોઈશ</button><button class="dbtn yes" id="dy">✅ યાદ છે</button></div><p class="hint" style="margin-top:10px">ટૅપ કરી ફેરવો · જમણે/ડાબે સ્વાઇપ</p>`;
 bindD();const fc=$('#fc');let x0=null,dx=0,mv=false;
 fc.onclick=()=>{if(!mv)fc.classList.toggle('flip')};fc.onpointerdown=e=>{x0=e.clientX;dx=0;mv=false;fc.classList.add('drag')};
 fc.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;if(Math.abs(dx)>8)mv=true;fc.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)${fc.classList.contains('flip')?' rotateY(180deg)':''}`};
 const end=()=>{if(x0===null)return;x0=null;fc.classList.remove('drag');if(Math.abs(dx)>100)ans(dx>0);else fc.style.transform='';setTimeout(()=>mv=false,50)};fc.onpointerup=end;fc.onpointercancel=end;
 $('#dy').onclick=()=>ans(true);$('#dn').onclick=()=>ans(false);
}
const bindD=()=>$$('[data-d]',$('#v-cards')).forEach(b=>b.onclick=()=>{dk=b.dataset.d;cards()});
function ans(ok){const k=deck[di].k;if(ok){if(!has('known',k))st.known.push(k)}else st.known=st.known.filter(x=>x!==k);markDay();save();const fc=$('#fc');fc.classList.add('drag');fc.style.transition='transform .35s,opacity .35s';fc.style.transform=`translateX(${ok?'':'-'}130%) rotate(${ok?18:-18}deg)`;fc.style.opacity=0;setTimeout(()=>{di++;cards(true)},300)}

/* ---------- QUIZ ---------- */
const QS=[['kendra','💰','કેન્દ્રીય બજેટ'],['gujb','🦁','ગુજરાત બજેટ'],['min','🧑‍💼','મંત્રીઓ'],['lead','🌍','નવા નેતાઓ'],['const','📜','બંધારણ'],['sch','🎁','યોજનાઓ'],['indus','🏺','સિંધુ'],['jb','☸️','જૈન-બૌદ્ધ'],['pol','🏛️','પોલિટી-ગુજરાત'],['elig','🎖️','લાયકાત'],['topics','📖','ક્લાસ વિષયો'],['all','🎲','મિક્સ']];
let qk='all',qz=null;
function pool(k){
 const mk=(q,a,ds)=>({q,a,o:shuf([a,...shuf(ds.filter(x=>x!==a)).slice(0,3)])});
 const F=k=>QF.filter(x=>x[0]===k).map(x=>({q:x[1],a:x[2],o:shuf([x[2],x[3],x[4],x[5]])}));
 if(['kendra','gujb','indus','jb','pol'].includes(k))return F(k);
 if(k==='elig'){const lab=['ઉંમર','કાર્યકાળ','શપથ કોણ અપાવે'];const extra=lab.flatMap(l=>{const rows=E.pos.filter(p=>p.r.some(r=>r[0]===l)).map(p=>[p.t,p.r.find(r=>r[0]===l)[1]]);return rows.filter(r=>r[1].length<40).map(r=>mk(r[0]+' — '+l+'?',r[1],rows.map(x=>x[1])))});return [...F('elig'),...extra]}
 if(k==='min'){const n=P.ministers.map(m=>m.n);return P.ministers.map(m=>mk('ગુજરાતમાં ‘'+m.q+'’ — મંત્રી કોણ?',m.n,n))}
 if(k==='lead'){const to=x=>x.to.replace(/\s*\(.*\)/,'');const all=P.leaders.map(to);return P.leaders.filter(l=>l.g!=='s').map(l=>mk(l.c+'ના નવા '+l.role+' કોણ? ('+l.date+')',to(l),all))}
 if(k==='const'){const all=K.parts.flatMap(p=>p.a);const d=all.map(a=>a[1]);return all.filter(a=>a[1].length<70).map(a=>mk('અનુચ્છેદ '+a[0]+' શાને લગતો છે?',a[1],d.filter(x=>x.length<70)))}
 if(k==='sch'){const n=L.schemes.map(s=>s.n);return L.schemes.map(s=>mk('આ કઈ યોજના? «'+s.k+'»',s.n,n))}
 if(k==='topics'){const h=T.map(t=>t.head);return T.filter(t=>t.pts.length).map(t=>mk('આ મુદ્દો ક્યા વિષયનો? «'+t.pts[0]+'»',t.head,h))}
 return QS.filter(x=>x[0]!=='all').flatMap(x=>shuf(pool(x[0])).slice(0,4));
}
function quiz(){
 const el=$('#v-quiz');
 if(!qz){el.innerHTML=`<h2 class="sec-title" style="margin-top:6px">🎯 ક્વિઝ</h2><div class="chips" style="flex-wrap:wrap;overflow:visible">${QS.map(x=>`<button class="f ${qk===x[0]?'on':''}" data-q="${x[0]}">${x[1]} ${x[2]}</button>`).join('')}</div>
  <div class="hero" style="background:linear-gradient(135deg,#0d7a70,#1c3a4a);margin-top:8px"><span class="tag">🧠 યાદશક્તિ ચકાસો</span><h1 style="font-size:1.5rem">10 પ્રશ્નો · 4 વિકલ્પ</h1><p>વિભાગ પસંદ કરો અને શરૂ કરો. સાચા જવાબ પર તરત ફીડબેક.</p><div class="row" style="margin-top:14px"><button class="btn" id="qs">▶️ શરૂ કરો</button></div></div>`;
  $$('[data-q]',el).forEach(b=>b.onclick=()=>{qk=b.dataset.q;quiz()});$('#qs').onclick=start;return}
 if(qz.i>=qz.q.length){const p=qz.s/qz.q.length;if(p>=.7)confetti(140);el.innerHTML=`<div class="qcard score"><div class="big">${guj(qz.s)}/${guj(qz.q.length)}</div><h2>${p>=.8?'🌟 શાનદાર!':p>=.5?'👍 સારું!':'💪 ફરી પ્રયત્ન'}</h2><div class="row" style="justify-content:center;margin-top:16px"><button class="pill" id="qa" style="flex:none">🔁 ફરી</button><button class="pill soft" id="qb" style="flex:none">વિભાગ બદલો</button></div></div>`;$('#qa').onclick=start;$('#qb').onclick=()=>{qz=null;quiz()};return}
 const q=qz.q[qz.i];
 el.innerHTML=`<div class="deck-info"><span>પ્રશ્ન ${guj(qz.i+1)} / ${guj(qz.q.length)}</span><span>⭐ ${guj(qz.s)}</span></div><div class="pb"><span style="width:${qz.i/qz.q.length*100}%"></span></div><div class="qcard" style="margin-top:12px"><div class="q">${esc(q.q)}</div><div class="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`;
 $$('.opt',el).forEach(b=>b.onclick=()=>{if(qz.lock)return;qz.lock=1;const ok=q.o[+b.dataset.i]===q.a;if(ok){qz.s++;markDay()}b.classList.add(ok?'ok':'bad');if(!ok)$$('.opt',el).find(x=>q.o[+x.dataset.i]===q.a).classList.add('ok');setTimeout(()=>{qz.i++;qz.lock=0;quiz()},ok?850:1800)});
}
function start(){const p=shuf(pool(qk));qz={q:p.slice(0,10),i:0,s:0,lock:0};if(!qz.q.length){qz=null;toast('આ વિભાગમાં પ્રશ્નો નથી');return}quiz()}

/* ---------- JAIN-BUDDHA ---------- */
let jt='jain';
const secH=(t,h,sm)=>`<h2 class="sec-title reveal">${t}${sm?`<small>${sm}</small>`:''}</h2>${h}`;
const tlHTML=a=>`<div class="tl">${a.map(x=>`<div class="lc reveal" style="--c:var(--p)"><span class="tag2">${esc(x[0])}</span><p style="font-size:.9rem;margin-top:4px">${esc(x[1])}</p></div>`).join('')}</div>`;
const factsHTML=a=>`<div class="facts">${a.map(x=>`<div class="fact reveal"><i>${x[0]}</i><div><b>${esc(x[1])}</b><p>${esc(x[2])}</p></div></div>`).join('')}</div>`;
const listHTML=a=>`<div class="list2">${a.map(x=>`<div class="li reveal"><b style="min-width:110px">${esc(x[0])}</b><span>${esc(x[1])}${x[2]?'<br><span class="sub">'+esc(x[2])+'</span>':''}</span></div>`).join('')}</div>`;
const bulletHTML=a=>`<div class="list2">${a.map(x=>`<div class="li reveal"><span>◈ ${esc(x)}</span></div>`).join('')}</div>`;
function wheel(){
 const g={1:'#8f2d6a',2:'#8f2d6a',3:'#0d7a70',4:'#0d7a70',5:'#0d7a70',6:'#c4451a',7:'#c4451a',8:'#c4451a'};
 const pts=R.buddha.path.map((p,i)=>{const a=(i*45-90)*Math.PI/180;return {x:130+100*Math.cos(a),y:130+100*Math.sin(a),n:p[0],nm:p[1],gp:p[2]}});
 return `<div class="wheelwrap"><svg viewBox="0 0 260 260" class="wheel"><g class="spin"><circle cx="130" cy="130" r="100" fill="none" stroke="var(--gold)" stroke-width="5"/><circle cx="130" cy="130" r="22" fill="var(--gold)"/>${pts.map(p=>`<line x1="130" y1="130" x2="${p.x}" y2="${p.y}" stroke="var(--gold)" stroke-width="3"/>`).join('')}</g>${pts.map(p=>`<g class="wn" data-w="${p.n}" style="cursor:pointer"><circle cx="${p.x}" cy="${p.y}" r="15" fill="${g[p.n]}"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${p.n}</text></g>`).join('')}<text id="wt" x="130" y="127" text-anchor="middle" font-size="11" fill="var(--bg)" font-weight="700">અષ્ટાંગિક</text><text id="wt2" x="130" y="141" text-anchor="middle" font-size="11" fill="var(--bg)" font-weight="700">માર્ગ</text></svg>
 <div class="row" style="justify-content:center"><span class="tag2" style="--c:#8f2d6a">પ્રજ્ઞા: 1-2</span><span class="tag2" style="--c:#0d7a70">શીલ: 3-5</span><span class="tag2" style="--c:#c4451a">સમાધિ: 6-8</span></div></div>`}
function jb(){
 const tabs=[['jain','🕉️ જૈન'],['buddha','☸️ બૌદ્ધ'],['cmp','⚖️ તુલના'],['oth','🧭 અન્ય પંથો']];
 let body='';
 if(jt==='jain'){const j=R.jain;
  body=secH('🌅 પૃષ્ઠભૂમિ (NCERT)',bulletHTML(R.context))+secH('🛕 મહાવીર સ્વામીનું જીવન',tlHTML(j.life))
  +secH('🪷 પંચ મહાવ્રત',`<div class="feat">${j.vows.map((v,i)=>`<div class="ft reveal"><i>${['🕊️','🗣️','🚫','🎒','🧘'][i]}</i><b>${i+1}. ${v[0]}</b>${esc(v[1])}</div>`).join('')}</div>`)
  +secH('📚 મુખ્ય શિક્ષણ',factsHTML(j.teach))
  +secH('🔱 24 તીર્થંકર',`<div class="tgrid">${j.tirth.map(t=>`<div class="tg reveal"><b>${t[0]}</b><span>${esc(t[1])}</span><em>${esc(t[2])}</em></div>`).join('')}</div>`,'નામ + લાંછન')
  +secH('🏛️ સભાઓ',listHTML(j.councils.map(c=>[c[0]+' · '+c[1],c[2],c[3]])))
  +secH('✂️ સંપ્રદાયો',listHTML(j.sects))+secH('📖 સાહિત્ય',bulletHTML(j.lit))+secH('👑 આશ્રયદાતાઓ',listHTML(j.patrons))
  +secH('🏯 કલા-તીર્થો',listHTML(j.art))+secH('🦁 ગુજરાત સાથે સંબંધ',bulletHTML(j.guj));
 }else if(jt==='buddha'){const b=R.buddha;
  body=secH('🌳 ગૌતમ બુદ્ધનું જીવન',tlHTML(b.life))
  +secH('🔶 ચાર આર્ય સત્ય',`<div class="feat">${b.truths.map(t=>`<div class="ft reveal"><i>${t[0]}</i><b>${t[1]}</b>${esc(t[2])}</div>`).join('')}</div>`)
  +secH('☸️ અષ્ટાંગિક માર્ગ — ચક્ર',wheel()+`<div class="list2" style="margin-top:10px">${b.path.map(p=>`<div class="li reveal"><b style="min-width:30px">${p[0]}</b><span>${p[1]} <span class="tag2">${p[2]}</span></span></div>`).join('')}</div>`)
  +secH('🕊️ પંચશીલ અને મુખ્ય વિચારો',bulletHTML(b.panch)+factsHTML(b.teach))
  +secH('🏛️ ચાર બૌદ્ધ સભાઓ',`<div class="steps">${b.councils.map((c,i)=>`<div class="stp reveal"><b class="y">${c[0]} · ${c[1].split(' · ')[0]}</b><div><b>${esc(c[1].split(' · ')[1]||'')}</b><div class="sub">👤 ${esc(c[2])}</div><div style="font-size:.88rem">${esc(c[3])}</div></div></div>`).join('')}</div>`)
  +secH('📜 ત્રિપિટક (પાલી)',listHTML(b.pitaka))+secH('✂️ સંપ્રદાયો',listHTML(b.sects))
  +secH('👑 આશ્રયદાતાઓ',listHTML(b.patrons))+secH('🎓 વિદ્યાપીઠો',listHTML(b.uni))+secH('🏯 સ્થાપત્ય-કલા',listHTML(b.art))
  +secH('🤲 મુદ્રાઓ અને પવિત્ર સ્થળો',listHTML(b.mudra)+listHTML(b.places))
  +secH('🚀 ફેલાવાનાં કારણો',bulletHTML(b.why))+secH('📉 પતનનાં કારણો',bulletHTML(b.decline))+secH('🦁 ગુજરાતમાં બૌદ્ધ ધર્મ',bulletHTML(b.guj));
 }else if(jt==='cmp')body=`<div class="cmp"><div class="ch"><b>મુદ્દો</b><b>જૈન</b><b>બૌદ્ધ</b></div>${R.compare.map(r=>`<div class="cr reveal"><b>${esc(r[0])}</b><span>${esc(r[1])}</span><span>${esc(r[2])}</span></div>`).join('')}</div>`;
 else body=secH('🧭 સમકાલીન પંથો',`<div class="list2">${R.other.map(o=>`<div class="li reveal"><b style="min-width:110px">${esc(o[0])}</b><span>${esc(o[2])}${o[1]!=='—'?'<br><span class="sub">'+esc(o[1])+'</span>':''}</span></div>`).join('')}</div>`);
 $('#v-jb').innerHTML=`<div class="hero warm reveal" style="background:linear-gradient(135deg,#6a2a4a,#c4451a 60%,#e58a2b)"><span class="tag">☸️ NCERT આધારિત</span><h1>જૈન અને બૌદ્ધ ધર્મ</h1><p>મહાવીર સ્વામી અને ગૌતમ બુદ્ધ — જીવન, સિદ્ધાંતો, સભાઓ, કલા અને ગુજરાત સાથે સંબંધ.</p></div>
 <div class="seg" style="margin-top:12px">${tabs.map(t=>`<button data-j="${t[0]}" class="${jt===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>${body}
 <div class="row reveal" style="margin-top:16px"><a class="pill" href="#/quiz" data-quiz="jb">🎯 ક્વિઝ</a><a class="pill soft" href="#/cards" data-deck="jb">🃏 ફ્લેશકાર્ડ</a></div>`;
 $$('[data-j]',$('#v-jb')).forEach(b=>b.onclick=()=>{jt=b.dataset.j;jb();scrollTo(0,0)});
 $$('.wn',$('#v-jb')).forEach(g=>g.onclick=()=>{const p=R.buddha.path[+g.dataset.w-1];$('#wt').textContent=p[1].replace('સમ્યક્ ','');$('#wt2').textContent=p[2];});
 $$('.feat .ft',$('#v-jb')).forEach(f=>f.onclick=()=>f.classList.toggle('pop2'));
 reveal($('#v-jb'));
}

/* ---------- ELIGIBILITY ---------- */
let ec='all',eq='';
function elig(){
 $('#v-elig').innerHTML=`<div class="hero reveal" style="background:linear-gradient(135deg,#0d5a52,#0d7a70 55%,#2bb5a0)"><span class="tag">🎖️ લાયકાત · શરતો · હટાવવાની રીત</span><h1>રાજકારણ અને સરકારી પદોની લાયકાત</h1><p>${esc(E.note)}</p></div>
 <div class="search" style="margin-top:12px"><input id="eqi" type="search" placeholder="પદ કે શબ્દ શોધો (દા.ત. 35 વર્ષ, CM, શપથ)…" value="${esc(eq)}"></div>
 <div class="chips"><button class="f ${ec==='all'?'on':''}" data-e="all">બધા</button>${Object.entries(E.cats).map(([k,v])=>`<button class="f ${ec===k?'on':''}" data-e="${k}">${v[0]} ${v[1]}</button>`).join('')}</div><div id="el"></div>
 <div class="row" style="margin-top:14px"><a class="pill" href="#/quiz" data-quiz="elig">🎯 ક્વિઝ</a><a class="pill soft" href="#/cards" data-deck="elig">🃏 ફ્લેશકાર્ડ</a></div>`;
 $('#eqi').oninput=e=>{eq=e.target.value;paintE()};$$('[data-e]',$('#v-elig')).forEach(b=>b.onclick=()=>{ec=b.dataset.e;elig()});paintE();
}
function paintE(){const q=eq.trim().toLowerCase();
 const a=E.pos.filter(p=>(ec==='all'||p.c===ec)&&(!q||(p.t+p.art+p.r.map(r=>r.join(' ')).join(' ')).toLowerCase().includes(q)));
 $('#el').innerHTML=a.length?a.map(p=>`<details class="part reveal" ${q||a.length===1?'open':''}><summary><span class="pn">${p.e}</span><span class="pt">${hl(p.t,q)}<br><span class="sub">${p.art}</span></span><span class="ct">${p.r.length}</span></summary><div class="arts">${p.r.map(r=>`<div class="art"><b style="min-width:92px;font-family:inherit;font-size:.74rem">${esc(r[0])}</b><span>${hl(r[1],q)}</span></div>`).join('')}</div></details>`).join(''):'<div class="empty">😕 કંઈ મળ્યું નહીં</div>';reveal($('#el'))}

/* ---------- POLITY ---------- */
let pt='india';
function flowCard(f){return `<div class="card flow reveal" data-flow="${f.k}"><div class="row" style="justify-content:space-between"><h3 class="serif">${f.e} ${f.t}</h3><button class="pill" data-play="${f.k}" style="flex:none;padding:7px 14px">▶ ચલાવો</button></div><div class="steps2">${f.s.map((x,i)=>`<div class="step"><i>${i+1}</i><span>${esc(x)}</span></div>`).join('')}</div><div class="note-box">${esc(f.n)}</div></div>`}
function polity(){
 const I=PO.india,G=PO.guj;let body='';
 if(pt==='india'){
  body=`<div class="cons reveal">📖 ભારતનું બંધારણ</div><div class="stem"></div>
  <div class="pillars">${I.pillars.map(p=>`<div class="pillar reveal" style="--c:${p[2]}"><div class="ph"><i>${p[0]}</i><b>${p[1]}</b></div><ul>${p[3].map((x,i)=>`<li style="animation-delay:${i*90}ms">${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
  ${secH('🧩 સંઘીય માળખું',`<div class="feat">${I.fed.map(x=>`<div class="ft reveal"><i>${x[0]}</i><b>${x[1]}</b>${esc(x[2])}</div>`).join('')}</div>`)}
  ${secH('🎬 પ્રક્રિયાઓ — એનિમેશન',I.flows.map(flowCard).join(''),'▶ દબાવો')}`;
 }else{
  body=`<div class="stats">${G.stats.map(s=>`<div class="stat reveal"><b style="font-size:1.25rem">${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>
  ${secH('🪜 ગુજરાત સરકારનું માળખું',`<div class="ladder">${G.structure.map((s,i)=>`<div class="rung reveal"><i>${s[0]}</i><div><b>${s[1]}</b><span>${esc(s[2])}</span></div></div>${i<G.structure.length-1?'<div class="arrow">▼</div>':''}`).join('')}</div>`)}
  ${secH('📌 ઝડપી તથ્યો',bulletHTML(G.facts))}
  ${secH('⭐ ગુજરાતના મુખ્યમંત્રીઓ',`<div class="tl">${G.cms.map((c,i)=>`<div class="lc reveal" style="--c:${i===G.cms.length-1?'var(--t)':'var(--p)'}"><b>${esc(c[0])}</b> <span class="tag2">${c[1]}</span></div>`).join('')}</div>`,'1960 → આજ')}`;
 }
 $('#v-polity').innerHTML=`<div class="hero reveal" style="background:linear-gradient(135deg,#1c3a4a,#2f6b87 55%,#0d7a70)"><span class="tag">🏛️ પોલિટી</span><h1>ભારત અને ગુજરાતની રાજ્યવ્યવસ્થા</h1><p>ત્રણ અંગો, સંઘવાદ, પ્રક્રિયાઓ અને ગુજરાતનું માળખું — એનિમેશન સાથે.</p></div>
 <div class="seg" style="margin-top:12px"><button data-p="india" class="${pt==='india'?'on':''}">🇮🇳 ભારત</button><button data-p="guj" class="${pt==='guj'?'on':''}">🦁 ગુજરાત</button></div>${body}
 <div class="row reveal" style="margin-top:16px"><a class="pill" href="#/quiz" data-quiz="pol">🎯 ક્વિઝ</a><a class="pill soft" href="#/elig">🎖️ લાયકાત</a></div>`;
 $$('[data-p]',$('#v-polity')).forEach(b=>b.onclick=()=>{pt=b.dataset.p;polity();scrollTo(0,0)});
 $$('[data-play]',$('#v-polity')).forEach(b=>b.onclick=()=>playFlow(b.closest('.flow')));
 reveal($('#v-polity'));
}
function playFlow(card){const st2=$$('.step',card);st2.forEach(s=>s.classList.remove('lit'));let i=0;clearInterval(card._t);card._t=setInterval(()=>{if(i>=st2.length){clearInterval(card._t);return}st2[i].classList.add('lit');i++},600)}

/* ---------- router ---------- */
const views={polity,elig,jb,home,budget,ministers,leaders,const:constitution,schemes,history,learn,cards:()=>cards(),quiz,notes};
const route=()=>(location.hash.replace('#/','')||'home').split('?')[0];
function go(){const v=views[route()]?route():'home';$$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));$$('#tabs a').forEach(a=>{const on=a.dataset.v===v;a.classList.toggle('on',on);if(on)a.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})});closeSheet();if(v==='quiz')qz=null;views[v]();scrollTo({top:0})}
addEventListener('hashchange',go);
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-open]');if(o){openTopic(+o.dataset.open);return}
 const q=e.target.closest('[data-quiz]');if(q)qk=q.dataset.quiz;qz=q?null:qz;
 const d=e.target.closest('[data-deck]');if(d)dk=d.dataset.deck;
 if(e.target.closest('[data-close]'))closeSheet();
});
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
go();
})();
