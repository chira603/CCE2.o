/* CCE 2.0 Mock Test engine · Made by Chirag Patel */
(()=>{
const B=window.CCE_BANK,TP=B.topics,BK=B.bank;
const q$=(s,r=document)=>r.querySelector(s);
const SEC=[
 {k:'English',n:'English',w:15,c:'#0f9d8a'},
 {k:'Gujarati',n:'ગુજરાતી',w:15,c:'#7c3aed'},
 {k:'Quant',n:'Quantitative Aptitude',w:30,c:'#0b6fcf'},
 {k:'Reasoning',n:'Reasoning',w:60,c:'#d6336c'}];
const SEC_T=50,MAXQ=120,NEGV=0.25,L='ABCD';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const fmt=s=>{s=Math.max(0,Math.round(s));return pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60)};
const fm=s=>{s=Math.round(s);return Math.floor(s/60)+'મિ '+pad(s%60)+'સે'};
const r2=x=>Math.round(x*100)/100;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lsG=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const lsS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ---------- blueprint allocation (largest remainder) ---------- */
function alloc(total){
 const W=SEC.map(s=>s.w),sum=W.reduce((a,b)=>a+b,0),raw=W.map(w=>total*w/sum),fl=raw.map(Math.floor);
 let rem=total-fl.reduce((a,b)=>a+b,0);
 raw.map((r,i)=>[r-fl[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,rem).forEach(([,i])=>fl[i]++);
 return fl}
/* ---------- random paper builder ---------- */
function build(n){
 const seen=new Set(lsG('cce2-mock-seen',[])),cnt=alloc(n),qs=[];
 SEC.forEach((s,si)=>{
  const k=cnt[si];if(!k)return;
  const byT={};BK.forEach(q=>{if(TP[q.t].s===s.k)(byT[q.t]=byT[q.t]||[]).push(q)});
  const ts=shuf(Object.keys(byT)),take={};ts.forEach(t=>take[t]=0);
  let left=k;
  while(left>0){let mv=false;for(const t of ts){if(left<=0)break;if(take[t]<byT[t].length){take[t]++;left--;mv=true}}if(!mv)break}
  let pick=[];
  ts.forEach(t=>{if(!take[t])return;const pool=shuf(byT[t]).sort((a,b)=>(seen.has(a.i)?1:0)-(seen.has(b.i)?1:0));pick.push(...pool.slice(0,take[t]))});
  shuf(pick).forEach(q=>{
   let idx=[0,1,2,3];if(!q.f)idx=shuf(idx);
   qs.push({id:q.i,t:q.t,si,q:q.q,o:idx.map(i=>q.o[i]),a:idx.indexOf(q.a)});
  });
 });
 return qs}

/* ---------- screens ---------- */
const scr=['scrSetup','scrInstr','scrExam','scrRes'];
function show(id){scr.forEach(s=>q$('#'+s).hidden=s!==id);document.body.classList.toggle('inexam',id==='scrExam');scrollTo(0,0)}

/* ---------- setup ---------- */
const inName=q$('#inName'),inN=q$('#inN'),chips=q$('#chips'),calc=q$('#calc'),bp=q$('#bp'),err=q$('#err');
inName.value=lsG('cce2-mock-name','');
[10,20,30,50,100,120].forEach(v=>{const b=document.createElement('button');b.type='button';b.textContent=v+' પ્રશ્નો';b.onclick=()=>{inN.value=v;upd()};chips.append(b)});
function nVal(){const v=parseInt(inN.value,10);return Number.isFinite(v)?v:0}
function upd(){
 const n=nVal(),ok=n>=1&&n<=MAXQ;
 [...chips.children].forEach((b,i)=>b.classList.toggle('on',n===[10,20,30,50,100,120][i]));
 if(!ok){calc.innerHTML='કૃપા કરી 1 થી '+MAXQ+' વચ્ચેની સંખ્યા લખો.';bp.innerHTML='';return}
 const t=n*SEC_T;
 calc.innerHTML=`${n} પ્રશ્નો × ${SEC_T} સેકન્ડ = <b>${t} સેકન્ડ</b><br>કુલ સમય: <b>${fmt(t)}</b> (${Math.floor(t/60)} મિનિટ ${t%60?t%60+' સેકન્ડ':''})`;
 const c=alloc(n);
 bp.innerHTML=SEC.map((s,i)=>`<div style="--c:${s.c}"><b>${c[i]}</b>${s.n}<br><small>બ્લૂપ્રિન્ટ ગુણભાર: ${s.w}/120</small></div>`).join('')}
inN.oninput=upd;upd();
function hist(){
 const h=lsG('cce2-mock-hist',[]);q$('#histBox').hidden=!h.length;if(!h.length)return;
 q$('#hist').innerHTML='<div class="hrow"><b>તારીખ · નામ</b><b>પ્રશ્ન</b><b>સ્કોર</b><b>ચોકસાઈ</b></div>'+h.slice(0,8).map(x=>`<div class="hrow"><span>${new Date(x.d).toLocaleDateString('en-IN')} · ${esc(x.name)}</span><span>${x.n}</span><span>${x.score}/${x.max}</span><span>${x.acc}%</span></div>`).join('')}
hist();

let S=null;
q$('#btnStart').onclick=()=>{
 const name=inName.value.trim(),n=nVal();err.hidden=true;
 if(!name){err.textContent='કૃપા કરી તમારું નામ લખો.';err.hidden=false;inName.focus();return}
 if(n<1||n>MAXQ){err.textContent='પ્રશ્નોની સંખ્યા 1 થી '+MAXQ+' વચ્ચે હોવી જોઈએ.';err.hidden=false;inN.focus();return}
 lsS('cce2-mock-name',name);
 const neg=q$('#inNeg').checked,c=alloc(n),t=n*SEC_T;
 S={name,n,neg,total:t};
 q$('#instrBody').innerHTML=`<p><b>Candidate:</b> ${esc(name)} &nbsp;|&nbsp; <b>Total Questions:</b> ${n} &nbsp;|&nbsp; <b>Duration:</b> ${fmt(t)} (${n} × ${SEC_T} sec)</p><ol>
 <li>પરીક્ષામાં ${SEC.map((s,i)=>c[i]?`${s.n} (${c[i]})`:'').filter(Boolean).join(' · ')} વિભાગો છે. પ્રશ્નો રૅન્ડમ છે પણ બ્લૂપ્રિન્ટ મુજબ.</li>
 <li>સ્ક્રીનની ઉપર જમણી બાજુ <b>Time Left</b> ઘડિયાળ બાકી સમય બતાવે છે. સમય પૂરો થતાં પરીક્ષા <b>આપમેળે Submit</b> થઈ જશે.</li>
 <li>દરેક પ્રશ્નના 4 વિકલ્પ છે, એક જ સાચો. વિકલ્પ પર ક્લિક કરી જવાબ પસંદ કરો અને <b>Save &amp; Next</b> દબાવો.</li>
 <li>ખોટો વિકલ્પ બદલવા બીજો વિકલ્પ પસંદ કરો; જવાબ હટાવવા <b>Clear Response</b>.</li>
 <li><b>Marking:</b> સાચા જવાબ દીઠ +1 ગુણ. ${neg?`ખોટા જવાબ દીઠ −${NEGV} ગુણ કપાશે.`:'નેગેટિવ માર્કિંગ નથી.'} જવાબ ન આપેલા પ્રશ્નના ગુણ નથી.</li>
 <li>તમે ગમે ત્યારે વિભાગ ટૅબ અથવા Question Palette દ્વારા કોઈ પણ પ્રશ્ન પર જઈ શકો છો.</li>
 <li><b>Answered &amp; Marked for Review</b> પ્રશ્નનો જવાબ મૂલ્યાંકનમાં ગણાશે.</li>
 <li>પરીક્ષા દરમિયાન પેજ Refresh/Close કરશો નહીં, નહિતર પ્રગતિ ગુમાવશો.</li>
 <li>કી-બોર્ડ: <b>1–4</b> / <b>A–D</b> = વિકલ્પ, <b>→</b> = Save &amp; Next, <b>←</b> = Previous.</li></ol>`;
 q$('#agree').checked=false;q$('#btnBegin').disabled=true;show('scrInstr')};
q$('#agree').onchange=e=>q$('#btnBegin').disabled=!e.target.checked;
q$('#btnBack').onclick=()=>show('scrSetup');

/* ---------- exam ---------- */
q$('#btnBegin').onclick=()=>{
 const qs=build(S.n);
 Object.assign(S,{qs,resp:qs.map(()=>-1),st:qs.map(()=>0),spent:qs.map(()=>0),cur:0,start:Date.now(),deadline:Date.now()+S.total*1000,lastT:Date.now(),done:false,sec:0});
 const seen=lsG('cce2-mock-seen',[]);lsS('cce2-mock-seen',[...new Set([...qs.map(q=>q.id),...seen])].slice(0,700));
 q$('#xName').textContent=S.name;q$('#xAv').textContent=S.name[0].toUpperCase();
 const secs=SEC.map((s,i)=>({i,n:s.n,idx:qs.map((q,j)=>q.si===i?j:-1).filter(j=>j>=0)})).filter(s=>s.idx.length);S.secs=secs;
 q$('#xTabs').innerHTML='';secs.forEach(s=>{const b=document.createElement('button');b.textContent=`${s.n} (${s.idx.length})`;b.onclick=()=>go(s.idx[0]);b.dataset.si=s.i;q$('#xTabs').append(b)});
 window.onbeforeunload=e=>{e.preventDefault();e.returnValue=''};
 show('scrExam');go(0);S.timer=setInterval(tick,200);tick()};
function flush(){if(!S||S.done)return;const now=Date.now();S.spent[S.cur]+=(now-S.lastT)/1000;S.lastT=now}
function go(i){
 flush();S.cur=i;if(S.st[i]===0)S.st[i]=1;S.lastT=Date.now();
 q$('#xPal').classList.remove('open');render()}
function render(){
 const i=S.cur,q=S.qs[i],s=SEC[q.si];
 q$('#qNo').textContent='Question No. '+(i+1);
 q$('#qMeta').innerHTML=`Section: <b>${s.n}</b> &nbsp;|&nbsp; Marks: <b style="color:#2f9e44">+1</b> &nbsp;|&nbsp; Negative: <b style="color:#e03131">${S.neg?'−'+NEGV:'0'}</b>`;
 q$('#qTxt').textContent=q.q;
 const o=q$('#qOpts');o.innerHTML='';
 q.o.forEach((t,j)=>{const b=document.createElement('button');b.type='button';b.className='opt'+(S.resp[i]===j?' sel':'');b.setAttribute('role','radio');b.setAttribute('aria-checked',S.resp[i]===j);b.innerHTML=`<i>${L[j]}</i><span>${esc(t)}</span>`;b.onclick=()=>{S.resp[i]=j;S.st[i]=(S.st[i]===3||S.st[i]===4)?4:2;render()};o.append(b)});
 q$('#xTabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.si===q.si));
 const sc=S.secs.find(x=>x.i===q.si);q$('#pSec').textContent='Section: '+s.n;
 const g=q$('#pGrid');g.innerHTML='';
 sc.idx.forEach(j=>{const b=document.createElement('button');b.className='pl s'+S.st[j]+(j===i?' cur':'');b.textContent=j+1;b.onclick=()=>go(j);g.append(b)});
 const c=[0,0,0,0,0];S.st.forEach(x=>c[x]++);
 q$('#cA').textContent=c[2];q$('#cN').textContent=c[1];q$('#cV').textContent=c[0];q$('#cM').textContent=c[3];q$('#cAM').textContent=c[4];
 q$('#bPrv').disabled=i===0;
 q$('#bSav').textContent=i===S.n-1?'Save':'Save & Next ›';q$('#bRev').textContent=i===S.n-1?'Mark for Review':'Mark for Review & Next'}
const nxt=()=>{if(S.cur<S.n-1)go(S.cur+1);else render()};
q$('#bSav').onclick=()=>{S.st[S.cur]=S.resp[S.cur]>=0?2:1;nxt()};
q$('#bRev').onclick=()=>{S.st[S.cur]=S.resp[S.cur]>=0?4:3;nxt()};
q$('#bClr').onclick=()=>{S.resp[S.cur]=-1;S.st[S.cur]=(S.st[S.cur]===4||S.st[S.cur]===3)?3:1;render()};
q$('#bPrv').onclick=()=>{if(S.cur>0)go(S.cur-1)};
q$('#btnPal').onclick=()=>q$('#xPal').classList.toggle('open');
function tick(){
 if(!S||S.done)return;const now=Date.now(),left=Math.max(0,(S.deadline-now)/1000);
 q$('#xTime').textContent=fmt(left);
 const bx=q$('.xtm');bx.classList.toggle('crit',left<=Math.max(30,S.total*.08));bx.classList.toggle('warn',left>Math.max(30,S.total*.08)&&left<=S.total*.2);
 const e=S.spent[S.cur]+(now-S.lastT)/1000;q$('#qTm').textContent='⏱ આ પ્રશ્ન પર: '+fm(e);q$('#qTm').style.color=e>SEC_T?'#e03131':'#52606d';
 if(left<=0)finish(true)}
document.addEventListener('keydown',e=>{
 if(!S||S.done||q$('#scrExam').hidden||!q$('#modal').hidden)return;
 const k=e.key.toLowerCase(),j='1234'.indexOf(k)>=0?'1234'.indexOf(k):'abcd'.indexOf(k);
 if(k.length===1&&j>=0){S.resp[S.cur]=j;S.st[S.cur]=(S.st[S.cur]===3||S.st[S.cur]===4)?4:2;render()}
 else if(k==='arrowright')q$('#bSav').click();else if(k==='arrowleft')q$('#bPrv').click()});
const modal=q$('#modal'),mB=q$('#mBody');
q$('#btnSubmit').onclick=()=>{
 flush();
 const rows=S.secs.map(s=>{const c={t:s.idx.length,a:0,na:0,m:0,nv:0};s.idx.forEach(j=>{const x=S.st[j];if(S.resp[j]>=0)c.a++;else if(x===0)c.nv++;else c.na++;if(x>=3)c.m++});return `<tr><td>${SEC[s.i].n}</td><td>${c.t}</td><td>${c.a}</td><td>${c.na}</td><td>${c.m}</td><td>${c.nv}</td></tr>`}).join('');
 const left=Math.max(0,(S.deadline-Date.now())/1000);
 mB.innerHTML=`<h3>Submit Test?</h3><p>બાકી સમય: <b>${fmt(left)}</b></p><table><tr><th>Section</th><th>Total</th><th>Answered</th><th>Not Answered</th><th>Marked</th><th>Not Visited</th></tr>${rows}</table><p>શું તમે ખરેખર ટેસ્ટ Submit કરવા માંગો છો? Submit કર્યા પછી જવાબ બદલી શકાશે નહીં.</p><div class="acts"><button id="mNo">No, Go Back</button><button class="y" id="mYes">Yes, Submit</button></div>`;
 modal.hidden=false;q$('#mNo').onclick=()=>modal.hidden=true;q$('#mYes').onclick=()=>{modal.hidden=true;finish(false)}};

/* ---------- finish & analysis ---------- */
function finish(auto){
 if(S.done)return;flush();S.done=true;clearInterval(S.timer);window.onbeforeunload=null;
 S.used=Math.min(Date.now(),S.deadline)-S.start;S.used/=1000;
 if(auto){mB.innerHTML='<h3>⏰ Time Over</h3><p>તમારો સમય પૂરો થયો. ટેસ્ટ આપમેળે Submit કરવામાં આવી છે.</p><div class="acts"><button class="y" id="mOk">View Result</button></div>';modal.hidden=false;q$('#mOk').onclick=()=>{modal.hidden=true;result()}}
 else result()}
const pct=(a,b)=>b?Math.round(a/b*100):0;
function result(){
 const qs=S.qs,neg=S.neg?NEGV:0;
 const R=qs.map((q,i)=>{const r=S.resp[i],att=r>=0,ok=att&&r===q.a;return {i,q,r,att,ok,t:S.spent[i],mk:S.st[i]>=3}});
 const tot=S.n,cor=R.filter(x=>x.ok).length,att=R.filter(x=>x.att).length,wr=att-cor,sk=tot-att;
 const negm=r2(wr*neg),score=r2(cor-negm),acc=pct(cor,att),sp=pct(Math.max(score,0),tot),attp=pct(att,tot);
 const usedAtt=R.filter(x=>x.att).reduce((a,x)=>a+x.t,0);
 /* sections */
 const sec=SEC.map((s,si)=>{const xs=R.filter(x=>x.q.si===si);if(!xs.length)return null;const c=xs.filter(x=>x.ok).length,a=xs.filter(x=>x.att).length,w=a-c,tm=xs.reduce((p,x)=>p+x.t,0);
  return {s,si,tot:xs.length,att:a,cor:c,wr:w,sk:xs.length-a,sc:r2(c-w*neg),acc:pct(c,a),per:pct(Math.max(c-w*neg,0),xs.length),tm,avg:xs.length?tm/xs.length:0,allow:xs.length*SEC_T}}).filter(Boolean);
 /* topics */
 const tm={};R.forEach(x=>{const t=x.q.t,o=tm[t]=tm[t]||{t,tot:0,att:0,cor:0,wr:0,tm:0};o.tot++;o.tm+=x.t;if(x.att){o.att++;x.ok?o.cor++:o.wr++}});
 const tops=Object.values(tm).map(o=>({...o,sk:o.tot-o.att,acc:pct(o.cor,o.att),per:pct(o.cor,o.tot),name:TP[o.t].n,sec:SEC.find(s=>s.k===TP[o.t].s)})).sort((a,b)=>a.per-b.per||a.t-b.t);
 const stat=o=>!o.att?['Not attempted','n']:o.per>=75?['Strong','g']:o.per>=50?['Average','a']:['Weak','r'];
 /* verdict */
 const V=sp>=85?['ઉત્કૃષ્ટ · Excellent','#2f9e44','શાનદાર પ્રદર્શન! આ સ્તર જાળવી રાખો અને ઝડપ પર ધ્યાન આપો.']:sp>=70?['ખૂબ સારું · Very Good','#37b24d','સારી તૈયારી છે. થોડા નબળા વિષયો સુધારશો તો ટોપ સ્કોર શક્ય છે.']:sp>=55?['સારું · Good','#f08c00','પાયો મજબૂત છે, પણ ચોકસાઈ અને નબળા વિષયો પર કામ કરવું પડશે.']:sp>=40?['સુધારાની જરૂર · Needs Improvement','#e8590c','નિયમિત પ્રૅક્ટિસ અને નોટ્સનું પુનરાવર્તન જરૂરી છે.']:['નબળું · Weak','#e03131','ચિંતા ન કરો — નીચે આપેલા નબળા વિષયોથી શરૂઆત કરી ફરી પ્રયત્ન કરો.'];
 /* time stats */
 const over=R.filter(x=>x.t>SEC_T),over2=R.filter(x=>x.t>2*SEC_T),overT=over2.reduce((a,x)=>a+x.t,0);
 const fastWrong=R.filter(x=>x.att&&!x.ok&&x.t<15),slowOk=R.filter(x=>x.ok&&x.t>75),wrongT=R.filter(x=>x.att&&!x.ok).reduce((a,x)=>a+x.t,0);
 const unseen=S.st.filter(x=>x===0).length,avgAll=S.used/tot;
 const sortedSec=sec.slice().sort((a,b)=>b.per-a.per),best=sortedSec[0],worst=sortedSec[sortedSec.length-1];
 const weak=tops.filter(o=>o.att&&o.per<50).slice(0,5),skipT=tops.filter(o=>!o.att).slice(0,4),strong=tops.filter(o=>o.per>=75).slice(-3).reverse();
 const tl=o=>`<a href="topics/t${pad(o.t)}.html">${esc(o.name)}</a>`;
 const I=[];
 I.push([sp>=55?'good':'bad',`<b>કુલ દેખાવ:</b> ${tot} માંથી ${cor} સાચા, ${wr} ખોટા, ${sk} અનઉત્તરિત. ચોખ્ખો સ્કોર <b>${score}/${tot}</b> (${sp}%). ${V[2]}`]);
 if(best&&worst&&sec.length>1)I.push(['',`<b>વિભાગવાર:</b> સૌથી મજબૂત વિભાગ <b>${best.s.n}</b> (${best.per}%), સૌથી નબળો <b>${worst.s.n}</b> (${worst.per}%). ${worst.per<50?'આગામી પ્રૅક્ટિસમાં '+worst.s.n+' ને પ્રાથમિકતા આપો.':''}`]);
 if(attp<70)I.push(['bad',`<b>પ્રયત્ન દર ઓછો (${attp}%):</b> ${sk} પ્રશ્નો છોડ્યા. જે પ્રશ્નનો ઉકેલ 1 મિનિટમાં ન દેખાય તેને Mark કરી આગળ વધો, અંતે પાછા આવો.`]);
 if(att>3&&acc<60)I.push(['bad',`<b>ચોકસાઈ ઓછી (${acc}%):</b> ${wr} ખોટા જવાબથી ${negm} ગુણ ગયા${S.neg?'':' (નેગેટિવ માર્કિંગ બંધ હતું, અસલ પરીક્ષામાં વધુ નુકસાન થાત)'}. ખાતરી ન હોય તેવા વિકલ્પ ટાળો.`]);
 else if(att>3&&acc>=80)I.push(['good',`<b>ઉત્તમ ચોકસાઈ (${acc}%):</b> પ્રયત્ન કરેલા પ્રશ્નોમાં મોટાભાગના સાચા. ${attp<85?'થોડા વધુ પ્રશ્નો પ્રયત્ન કરવાની હિંમત કરી શકો.':''}`]);
 I.push([avgAll>SEC_T?'bad':'good',`<b>ઝડપ:</b> સરેરાશ ${Math.round(avgAll)} સેકન્ડ/પ્રશ્ન (લક્ષ્ય ${SEC_T}સે). ${avgAll>SEC_T?'થોડા વધુ સમય લાગ્યો — સરળ પ્રશ્નો ઝડપથી પતાવો.':'ગતિ લક્ષ્ય અંદર છે.'} ${over.length} પ્રશ્નોમાં 50 સેકન્ડથી વધુ સમય ગયો.`]);
 if(over2.length)I.push(['bad',`<b>સમય ખાઉ પ્રશ્નો:</b> ${over2.length} પ્રશ્નોમાં 100 સેકન્ડથી વધુ સમય (કુલ ${fm(overT)}) ગયો${over2.length&&overT/S.used>.25?' — કુલ સમયનો '+pct(overT,S.used)+'%':''}. આવા પ્રશ્નો પહેલા પ્રયત્નમાં છોડવાનું શીખો.`]);
 if(fastWrong.length>=2)I.push(['bad',`<b>બેદરકારી/અંદાજ:</b> ${fastWrong.length} ખોટા જવાબ 15 સેકન્ડથી ઓછા સમયમાં આપ્યા — પ્રશ્ન પૂરો વાંચી વિકલ્પ ચકાસો.`]);
 if(wr>0)I.push(['',`<b>ખોટા જવાબ પર સમય:</b> ખોટા જવાબ પાછળ ${fm(wrongT)} ગયો (કુલ સમયના ${pct(wrongT,S.used)}%).`]);
 if(slowOk.length>=2)I.push(['',`<b>ધીમા પણ સાચા:</b> ${slowOk.length} સાચા જવાબ 75 સેકન્ડથી વધુ સમયે મળ્યા — આ વિષયોમાં શૉર્ટકટ/સૂત્રો પાકા કરો.`]);
 if(unseen)I.push(['bad',`<b>ન જોયેલા પ્રશ્નો:</b> ${unseen} પ્રશ્નો તમે ખોલ્યા જ નહિ. સમય વ્યવસ્થાપન સુધારો — દરેક વિભાગને ફાળવેલો સમય નક્કી કરો.`]);
 if(weak.length)I.push(['bad',`<b>પહેલા આ નબળા વિષયો ભણો:</b> ${weak.map(tl).join(' · ')}`]);
 if(skipT.length&&skipT.length<=4)I.push(['',`<b>જેના પ્રશ્ન છોડ્યા:</b> ${skipT.map(tl).join(' · ')}`]);
 if(strong.length)I.push(['good',`<b>તમારા મજબૂત વિષયો:</b> ${strong.map(tl).join(' · ')}`]);
 /* save history */
 const h=lsG('cce2-mock-hist',[]);h.unshift({d:Date.now(),name:S.name,n:tot,score,max:tot,pct:sp,acc});lsS('cce2-mock-hist',h.slice(0,30));hist();
 /* ---- render ---- */
 q$('#rTitle').textContent=S.name+' — પરિણામ';
 q$('#rMeta').innerHTML=`<span>${new Date().toLocaleString('en-IN')}</span><span>${tot} પ્રશ્નો</span><span>સમય ફાળવ્યો: ${fmt(S.total)}</span>`;
 const C=2*Math.PI*52,seg=(v,off,col)=>`<circle cx="70" cy="70" r="52" fill="none" stroke="${col}" stroke-width="22" stroke-dasharray="${v/tot*C} ${C}" stroke-dashoffset="${-off/tot*C}" transform="rotate(-90 70 70)"/>`;
 const donut=`<svg viewBox="0 0 140 140" width="200" style="color:var(--ink);flex:none" role="img" aria-label="Correct ${cor}, Wrong ${wr}, Skipped ${sk}">${seg(cor,0,'#2f9e44')}${seg(wr,cor,'#e03131')}${seg(sk,cor+wr,'#adb5bd')}<text x="70" y="68" text-anchor="middle" font-size="26" font-weight="800" fill="currentColor">${sp}%</text><text x="70" y="88" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">Score</text></svg>`;
 const barRow=(l,v,col,t)=>`<div class="br"><span>${l}</span><div class="tr"><i style="width:${v}%;background:${col}"></i></div><b>${t??v+'%'}</b></div>`;
 const mx=Math.max(100,...R.map(x=>x.t)),H=150;
 const tlc=R.map(x=>`<div class="col" title="Q${x.i+1} · ${fm(x.t)} · ${x.att?(x.ok?'સાચો':'ખોટો'):'અનઉત્તરિત'}" style="height:${Math.max(3,x.t/mx*H)}px;background:${x.att?(x.ok?'#2f9e44':'#e03131'):'#adb5bd'}"></div>`).join('');
 const th=sec=>sec.map(r=>`<tr><td>${r.s.n}</td><td>${r.tot}</td><td>${r.att}</td><td>${r.cor}</td><td>${r.wr}</td><td>${r.sk}</td><td><b>${r.sc}</b></td><td>${r.acc}%</td><td>${fm(r.tm)}</td><td>${Math.round(r.avg)}સે</td></tr>`).join('');
 q$('#rBody').innerHTML=`
 <div class="panel"><div class="score"><div class="big">${score}<small> / ${tot}</small></div><div class="verdict"><span class="vb" style="background:${V[1]}">${V[0]}</span><br>${V[2]}</div>${donut}</div>
  <div class="lg"><span><i style="background:#2f9e44"></i>સાચા ${cor}</span><span><i style="background:#e03131"></i>ખોટા ${wr}</span><span><i style="background:#adb5bd"></i>અનઉત્તરિત ${sk}</span></div></div>
 <div class="panel"><h2>📊 એક નજરે</h2><div class="kpis">
  <div class="kpi" style="--c:#2f9e44"><b>${cor}</b><small>સાચા જવાબ (+${cor})</small></div>
  <div class="kpi" style="--c:#e03131"><b>${wr}</b><small>ખોટા જવાબ (−${negm})</small></div>
  <div class="kpi" style="--c:#868e96"><b>${sk}</b><small>અનઉત્તરિત</small></div>
  <div class="kpi" style="--c:#0b6fcf"><b>${attp}%</b><small>પ્રયત્ન દર (${att}/${tot})</small></div>
  <div class="kpi" style="--c:#7c3aed"><b>${acc}%</b><small>ચોકસાઈ (સાચા/પ્રયત્ન)</small></div>
  <div class="kpi" style="--c:#e8590c"><b>${fmt(S.used)}</b><small>વપરાયેલ સમય / ${fmt(S.total)}</small></div>
  <div class="kpi" style="--c:#f08c00"><b>${Math.round(avgAll)}સે</b><small>સરેરાશ સમય/પ્રશ્ન (લક્ષ્ય ${SEC_T}સે)</small></div>
  <div class="kpi" style="--c:#0f9d8a"><b>${att?Math.round(usedAtt/att):0}સે</b><small>પ્રયત્ન કરેલા પ્રશ્ન દીઠ</small></div></div></div>
 <div class="panel"><h2>🧩 વિભાગવાર વિશ્લેષણ</h2><div class="two"><div class="bars">${sec.map(r=>barRow(r.s.n.replace('Quantitative Aptitude','Quant'),r.per,r.s.c)).join('')}<p class="small">બાર = વિભાગના કુલ ગુણમાંથી મેળવેલા ગુણ (%).</p></div><div class="bars">${sec.map(r=>barRow('સમય '+r.s.n.replace('Quantitative Aptitude','Quant'),Math.min(100,pct(r.tm,r.allow)),r.tm>r.allow?'#e03131':r.s.c,pct(r.tm,r.allow)+'%')).join('')}<p class="small">સમય બાર = ફાળવેલા સમયમાંથી વપરાયેલ (100%+ = વધુ સમય).</p></div></div>
  <div class="tbl"><table><tr><th>Section</th><th>કુલ</th><th>પ્રયત્ન</th><th>સાચા</th><th>ખોટા</th><th>છોડ્યા</th><th>ગુણ</th><th>ચોકસાઈ</th><th>સમય</th><th>સરેરાશ</th></tr>${th(sec)}</table></div></div>
 <div class="panel"><h2>📚 વિષયવાર વિશ્લેષણ</h2><p class="small" style="margin:0 0 8px">નબળા વિષયો ઉપર દેખાશે. Strong ≥ 75% · Average 50–74% · Weak &lt; 50% (વિષયના કુલ પ્રશ્નોમાંથી સાચા).</p><div class="tbl"><table><tr><th>વિષય</th><th>વિભાગ</th><th>કુલ</th><th>સાચા</th><th>ખોટા</th><th>છોડ્યા</th><th>સ્કોર</th><th>સરેરાશ સમય</th><th>સ્થિતિ</th><th>નોટ્સ</th></tr>${tops.map(o=>{const [l,c]=stat(o);return `<tr><td>${esc(o.name)}</td><td>${o.sec.n.replace('Quantitative Aptitude','Quant')}</td><td>${o.tot}</td><td>${o.cor}</td><td>${o.wr}</td><td>${o.sk}</td><td>${o.per}%</td><td>${Math.round(o.tm/o.tot)}સે</td><td><span class="tg2 ${c}">${l}</span></td><td><a href="topics/t${pad(o.t)}.html">📖</a></td></tr>`}).join('')}</table></div></div>
 <div class="panel"><h2>⏱ સમય વિશ્લેષણ (પ્રશ્ન દીઠ)</h2><div class="tl" style="height:${H+8}px"><div class="l50" style="bottom:${50/mx*H}px"><span>50 સેકન્ડ</span></div>${tlc}</div>
  <div class="lg"><span><i style="background:#2f9e44"></i>સાચો</span><span><i style="background:#e03131"></i>ખોટો</span><span><i style="background:#adb5bd"></i>અનઉત્તરિત</span><span>સૌથી ધીમો: Q${R.reduce((a,x)=>x.t>a.t?x:a,R[0]).i+1} (${fm(Math.max(...R.map(x=>x.t)))})</span></div></div>
 <div class="panel"><h2>💡 વિગતવાર તારણો અને સલાહ</h2><ul class="ins">${I.map(([c,t])=>`<li class="${c}">${t}</li>`).join('')}</ul></div>
 <div class="panel"><h2>📝 પ્રશ્નવાર સમીક્ષા</h2><div class="flt" id="flt"></div><div id="rev"></div></div>
 <div class="acts2"><a class="o" href="#" id="aAgain">🔁 નવું રૅન્ડમ પેપર</a><button id="aPrint">🖨 પરિણામ પ્રિન્ટ / PDF</button><a href="index.html">🏠 હોમ</a></div>`;
 const F=[['all','બધા'],['ok','સાચા'],['no','ખોટા'],['sk','અનઉત્તરિત'],['mk','Marked']];
 const fl=q$('#flt'),rv=q$('#rev');
 const drawRev=f=>{rv.innerHTML=R.filter(x=>f==='all'||(f==='ok'&&x.ok)||(f==='no'&&x.att&&!x.ok)||(f==='sk'&&!x.att)||(f==='mk'&&x.mk)).map(x=>`<div class="rq ${x.ok?'ok':x.att?'no':''}"><div class="qm"><b>Q${x.i+1}</b><span>${SEC[x.q.si].n.replace('Quantitative Aptitude','Quant')} · ${esc(TP[x.q.t].n)}</span><span>⏱ ${fm(x.t)}</span><span class="tg2 ${x.ok?'g':x.att?'r':'n'}">${x.ok?'+1':x.att?'−'+neg:'0'}</span>${x.mk?'<span class="tg2 a">Marked</span>':''}<a href="topics/t${pad(x.q.t)}.html">📖 નોટ્સ</a></div><div class="qt2">${esc(x.q.q)}</div>${x.q.o.map((t,j)=>`<div class="ro${j===x.q.a?' c':j===x.r?' w':''}">${L[j]}. ${esc(t)}${j===x.q.a?' ✔ સાચો જવાબ':''}${j===x.r&&j!==x.q.a?' ✘ તમારો જવાબ':''}${j===x.r&&j===x.q.a?' (તમારો જવાબ)':''}</div>`).join('')}${x.att?'':'<p class="small">તમે આ પ્રશ્નનો જવાબ આપ્યો નથી.</p>'}</div>`).join('')||'<p class="small">આ શ્રેણીમાં કોઈ પ્રશ્ન નથી.</p>'};
 F.forEach(([k,l],i)=>{const b=document.createElement('button');b.textContent=l;b.className=i?'':'on';b.onclick=()=>{[...fl.children].forEach(c=>c.classList.remove('on'));b.classList.add('on');drawRev(k)};fl.append(b)});drawRev('all');
 q$('#aPrint').onclick=()=>print();
 q$('#aAgain').onclick=e=>{e.preventDefault();inName.value=S.name;show('scrSetup');upd()};
 show('scrRes')}
})();
