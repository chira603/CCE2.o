/* CCE PYQ practice renderer (lazy, batched) */
(function(){
const sec=document.querySelector('#cce[data-t]');if(!sec||!window.CCEPYQ)return;
const t=sec.dataset.t,all=window.CCEPYQ[t]||[];if(!all.length)return;
const list=sec.querySelector('.cq-list'),more=sec.querySelector('.cq-more'),tools=sec.querySelector('.cq-tools');
let saved={};const SK='cce2-pyq-'+t;try{saved=JSON.parse(localStorage.getItem(SK)||'{}')}catch(e){}
const persist=()=>{try{localStorage.setItem(SK,JSON.stringify(saved))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const chapters=[...new Set(all.map(x=>x[5]))];
let cur=all,shown=0;const B=12;
const stat=document.createElement('div');stat.className='cq-stat';
tools.append(stat);
if(chapters.length>1){const s=document.createElement('select');s.innerHTML='<option value="">બધા પ્રકરણ ('+all.length+')</option>'+chapters.map(c=>'<option>'+esc(c)+'</option>').join('');
 s.onchange=()=>{cur=s.value?all.filter(x=>x[5]===s.value):all;list.innerHTML='';shown=0;next()};tools.prepend(s)}
const upd=()=>{const k=Object.keys(saved),c=k.filter(x=>saved[x][1]).length;stat.textContent='પ્રયાસ: '+k.length+' · સાચા: '+c};
function card(x){
 const id=x[0]+'/'+x[1],s=saved[id],d=document.createElement('div');d.className='cq'+(s?' d':'');
 d.innerHTML='<div class="cqh"><b>'+x[4]+'.</b><span>'+esc(x[5])+(x[3]?' · '+esc(x[3]):'')+'</span></div>'+
 '<img loading="lazy" decoding="async" alt="CCE પ્રશ્ન '+x[4]+'" src="../topicwise/part'+x[0]+'/assets/'+x[1]+'">'+
 '<div class="cqo">'+'ABCD'.split('').map(v=>'<button data-v="'+v+'">'+v+'</button>').join('')+'</div><div class="cqf"></div>';
 const bs=[...d.querySelectorAll('.cqo button')],f=d.querySelector('.cqf');
 const mark=(v)=>{d.classList.add('d');bs.forEach(b=>{b.disabled=true;if(x[2].includes(b.dataset.v))b.classList.add('ok');else if(b.dataset.v===v)b.classList.add('no')});
  f.textContent=(x[2].includes(v)?'✓ સાચો જવાબ! ':'✗ ખોટો. ')+'સાચો વિકલ્પ: '+x[2]};
 bs.forEach(b=>b.onclick=()=>{if(d.classList.contains('d'))return;saved[id]=[b.dataset.v,x[2].includes(b.dataset.v)?1:0];persist();mark(b.dataset.v);upd()});
 if(s)mark(s[0]);return d}
function next(){const fr=document.createDocumentFragment();cur.slice(shown,shown+B).forEach(x=>fr.append(card(x)));list.append(fr);shown+=B;more.hidden=shown>=cur.length;more.textContent='વધુ પ્રશ્નો બતાવો ↓ ('+Math.min(shown,cur.length)+' / '+cur.length+')';upd()}
more.onclick=next;
const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();next()}},{rootMargin:'400px'});io.observe(sec);
})();
