/* CCE 2.0 shift-wise practice test · Made by Chirag Patel */
(()=>{
const KEY=window.EXAM_KEY,data=(window.__D||{})[KEY]||[],$=id=>document.getElementById(id);
const SK='cce-all-v1:'+KEY;
let i=0,state,running=true,last=Date.now();
const def=()=>({a:{},r:{},elapsed:0,minutes:60,i:0});
try{state=JSON.parse(localStorage.getItem(SK)||'null')||def()}catch(e){state=def()}
i=Math.min(state.i||0,data.length-1);
const save=()=>{try{localStorage.setItem(SK,JSON.stringify(state))}catch(e){}};
const img=s=>{const m=new Image();m.src='data:image/jpeg;base64,'+s;m.alt='Question';return m};
const pad=n=>String(n).padStart(2,'0');
function render(){
 const q=data[i];if(!q)return;state.i=i;
 const split=q[1].length===5;
 $('qn').textContent='પ્રશ્ન '+(i+1);$('qof').textContent=(i+1)+' / '+data.length;
 const b=$('badge');b.className='badge'+(state.a[i]?' ok':state.r[i]?' rv':'');b.textContent=state.a[i]?'✔ Answered':state.r[i]?'⚑ Review':'Not answered';
 $('qimg').replaceChildren(img(q[1][0]));
 $('hint').textContent=split?'સાચો વિકલ્પ પસંદ કરો':'વિકલ્પો પ્રશ્નની છબીમાં છે — મેળ ખાતો નંબર પસંદ કરો';
 const o=$('opts');o.replaceChildren();o.className='opts'+(split?'':' compact');
 for(let k=1;k<=4;k++){
  const l=document.createElement('label'),r=document.createElement('input'),n=document.createElement('span');
  l.className='opt'+(state.a[i]===k?' sel':'');r.type='radio';r.name='ans';r.checked=state.a[i]===k;
  n.className='no';n.textContent=split?'ABCD'[k-1]:k;
  r.onchange=()=>{state.a[i]=k;save();render()};
  l.append(r,n);
  if(split){const w=document.createElement('span');w.className='oi';w.append(img(q[1][k]));l.append(w)}
  o.append(l)}
 const nv=$('nav');nv.replaceChildren();
 data.forEach((v,j)=>{const x=document.createElement('button');x.textContent=j+1;
  x.className=[state.a[j]?'done':'',state.r[j]?'review':'',j===i?'cur':''].join(' ');
  x.onclick=()=>{i=j;render()};nv.append(x)});
 const na=Object.keys(state.a).length,nr=Object.keys(state.r).length;
 $('sa').textContent=na;$('sr').textContent=nr;$('su').textContent=data.length-na;
 $('pg').style.width=(na/data.length*100)+'%';
 $('prev').disabled=i===0;$('next').disabled=i===data.length-1;
 $('rev').textContent=state.r[i]?'⚑ Remove review':'⚑ Mark for review';$('rev').classList.toggle('on',!!state.r[i]);
 save();
 const c=nv.querySelector('.cur');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest'});
}
function tick(){
 const now=Date.now();if(running)state.elapsed+=(now-last)/1000;last=now;
 const s=Math.max(0,Math.ceil(state.minutes*60-state.elapsed));
 $('timer').textContent=pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60);
 $('timer').classList.toggle('low',s<300);
 if(!s&&running){running=false;$('pause').textContent='▶ Resume';finish()}
}
function finish(){
 tick();running=false;$('pause').textContent='▶ Resume';
 const na=Object.keys(state.a).length,t=Math.round(state.elapsed);
 const s=$('sum');s.classList.add('show');
 s.innerHTML='<b>📋 Summary</b><br>કુલ પ્રશ્નો: '+data.length+'<br>જવાબ આપ્યા: '+na+'<br>બાકી: '+(data.length-na)+'<br>Review માટે: '+Object.keys(state.r).length+'<br>સમય વપરાયો: '+Math.floor(t/60)+' મિ '+pad(t%60)+' સે<br><small>સત્તાવાર આન્સર કી ઉપલબ્ધ નથી, તેથી સ્કોર બતાવાતો નથી.</small>';
 save();
}
$('prev').onclick=()=>{if(i>0){i--;render()}};
$('next').onclick=()=>{if(i<data.length-1){i++;render()}};
$('clear').onclick=()=>{delete state.a[i];render()};
$('rev').onclick=()=>{state.r[i]?delete state.r[i]:state.r[i]=true;render()};
$('pause').onclick=()=>{tick();running=!running;$('pause').textContent=running?'⏸ Pause':'▶ Resume';save()};
$('minutes').value=state.minutes;
$('minutes').onchange=()=>{state.minutes=Math.max(1,Math.min(300,+$('minutes').value||60));save();tick()};
$('finish').onclick=finish;
$('reset').onclick=()=>{if(confirm('આ શિફ્ટ રીસેટ કરવી છે?')){state=def();i=0;running=true;last=Date.now();$('minutes').value=60;$('pause').textContent='⏸ Pause';$('sum').classList.remove('show');save();render();tick()}};
$('export').onclick=()=>{const csv='Question,Selected option,Review\n'+data.map((q,j)=>[j+1,state.a[j]??'',state.r[j]?'yes':'no'].join(',')).join('\n');
 const u=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),l=document.createElement('a');l.href=u;l.download=KEY+'.csv';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='radio')return;
 if(e.key==='ArrowRight')$('next').click();else if(e.key==='ArrowLeft')$('prev').click();
 else if('1234'.includes(e.key)&&e.key){state.a[i]=+e.key;save();render()}});
setInterval(()=>{tick();save()},1000);
render();tick();
})();
