(function(){
const NS='http://www.w3.org/2000/svg',PAL=['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#38d9a9','#4dabf7','#9775fa','#f783ac','#e599f7','#a9e34b','#74c0fc','#ff8787','#63e6be','#ffc078','#b197fc'];
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
const h=(t,c,p,html)=>{const e=document.createElement(t);if(c)e.className=c;if(html!=null)e.innerHTML=html;p&&p.appendChild(e);return e};
const esc=s=>String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
function init(root,D){
 const B=GKB[D.mode],vb0=B.vb.slice();let vb=vb0.slice(),W=1;
 root.classList.add('gkm');if(D.items.length<=45)root.classList.add('lab');
 const gcol={};D.groups.forEach((g,i)=>gcol[g]=PAL[i%PAL.length]);
 const tb=h('div','tb',root);
 const bTour=h('button','',tb,'▶ ટૂર (સ્વયં-પ્રવાસ)'),bRe=h('button','',tb,'⟲ રીસેટ'),bLab=h('button','',tb,'🏷 નામ'),
  sp=h('button','',tb,'⏩ ઝડપ: 1×'),q=h('input','',tb);q.placeholder='🔍 શોધો…';
 const chips=h('div','chips',root);
 if(D.groups.length>1)D.groups.forEach(g=>{const c=h('span','chip',chips,`<i style="background:${gcol[g]}"></i>${esc(g)}`);c.onclick=()=>{c.classList.toggle('off');filter()}});
 const body=h('div','body',root),stage=h('div','stage',body),list=h('div','list',body);
 const svg=el('svg',{viewBox:vb.join(' '),preserveAspectRatio:'xMidYMid meet'},stage);
 // graticule
 const gr=el('g',{},svg);
 for(let x=vb0[0];x<=vb0[0]+vb0[2];x+=D.mode=='india'?40:80)el('line',{x1:x,x2:x,y1:vb0[1],y2:vb0[1]+vb0[3],class:'sea'},gr);
 for(let y=vb0[1];y<=vb0[1]+vb0[3];y+=D.mode=='india'?40:80)el('line',{y1:y,y2:y,x1:vb0[0],x2:vb0[0]+vb0[2],class:'sea'},gr);
 const hl={};D.hl.forEach(([k,g])=>hl[k]=g);
 const lg=el('g',{},svg),lands={};let di=0;
 for(const n in B.paths){const p=el('path',{d:B.paths[n],class:'land'+(hl[n]?' hl':'')},lg);lands[n]=p;
  if(hl[n]){p.style.setProperty('--hc',D.mode=='india'?`hsl(${(di*47)%360} 50% 38%)`:(gcol[hl[n]]?gcol[hl[n]]+'88':'#2aa88988'));p.style.setProperty('--d',(di++*0.05)+'s')}else p.style.animationDelay=(Math.random()*.6)+'s';
  el('title',{},p).textContent=n;}
 if(D.mode=='india'||D.labelc)for(const n in B.cent)if(hl[n]||D.mode=='india'){const c=B.cent[n];if(D.mode=='india'&&!hl[n]&&n.length>14)continue;const t=el('text',{x:c[0],y:c[1]+ (D.mode=='india'?0:0),class:'sl'},lg);t.textContent=n.replace('Andaman and Nicobar Islands','A&N').replace('Dadra and Nagar Haveli','DNH')}
 const tl=el('g',{},svg),ll=el('g',{},svg),pl=el('g',{},svg);
 (D.lines||[]).forEach((L,i)=>{const d='M'+L.pts.map(p=>p.join(' ')).join('L');const path=el('path',{d,class:'ln'},ll);path.style.stroke=gcol[L.g]||'#ffd43b';
  let len=0;for(let j=1;j<L.pts.length;j++)len+=Math.hypot(L.pts[j][0]-L.pts[j-1][0],L.pts[j][1]-L.pts[j-1][1]);path.style.setProperty('--len',len+10);path.style.setProperty('--d',(i*.12)+'s');path.style.strokeDasharray=len+10;path.style.strokeDashoffset=len+10;
  const hit=el('path',{d,fill:'none',stroke:'transparent','stroke-width':8,style:'cursor:pointer'},ll);hit.onclick=e=>{e.stopPropagation();select(L)};const tx=el('text',{x:L.pts[Math.floor(L.pts.length/2)][0],y:L.pts[Math.floor(L.pts.length/2)][1]-4,class:'sl',style:'opacity:.9;font-size:7px;fill:#fff;paint-order:stroke;stroke:#06121c;stroke-width:2px'},ll);tx.textContent=L.n.replace(' Line','');L.node=path;L.hit=hit;L.mid=L.pts[Math.floor(L.pts.length/2)]});
 const items=D.items.concat(D.lines||[]);
 D.items.forEach((it,i)=>{
  const col=gcol[it.g]||PAL[0];const g=el('g',{class:'pin',transform:`translate(${it.x} ${it.y})`},pl);
  const inner=el('g',{},g);const sc=el('g',{class:'sc'},inner);
  const dly=(.4+i*Math.min(.06,3/D.items.length))+'s';g.style.setProperty('--pc',col);g.style.setProperty('--d',dly);
  el('circle',{class:'rg',r:5},sc);
  el('circle',{class:'b',r:6.5},sc);
  const t=el('text',{class:'n',y:2.6},sc);t.textContent=D.icon&&D.items.length<=60?D.icon:(i+1);
  const lb=el('text',{class:'lb',y:-10,'text-anchor':'middle'},sc);lb.textContent=it.n.length>26?it.n.slice(0,25)+'…':it.n;
  it.node=g;it.sc=sc;g.onclick=e=>{e.stopPropagation();select(it)};
  const li=h('div','li',list,`<em>${i+1}</em><div><b>${esc(it.n)}</b><small>${esc(it.loc||it.g||'')}</small></div>`);li.style.setProperty('--pc',col);li.style.setProperty('--d',(i*.015)+'s');it.li=li;li.onclick=()=>{select(it,true)};});
 (D.lines||[]).forEach((L,i)=>{const li=h('div','li',list,`<em>━</em><div><b>${esc(L.n)}</b><small>${esc(L.loc||'')}</small></div>`);li.style.setProperty('--pc',gcol[L.g]||'#ffd43b');L.li=li;li.onclick=()=>select(L,true)});
 const cnt=h('div','cnt',stage,`📍 ${items.length}`);
 const card=h('div','card',stage);
 const hud=h('div','hud',stage),bz=h('button','',hud,'+'),bm=h('button','',hud,'−');
 let cur=null;
 function select(it,fly){
  if(cur){cur.node&&cur.node.classList.remove('sel');cur.li&&cur.li.classList.remove('sel')}cur=it;it.node&&it.node.classList.add('sel');it.li.classList.add('sel');
  if(it.li.scrollIntoView)list.scrollTop=it.li.offsetTop-list.clientHeight/2;
  card.innerHTML=`<span class="x">✕</span><b class="t">${esc(it.n)}</b>`+(it.d||[]).map(([k,v])=>`<div class="kv">${k?`<span>${esc(k)}:</span> `:''}${esc(v)}</div>`).join('')+(it.loc?`<div class="kv"><span>📍</span> ${esc(it.loc)}</div>`:'');
  card.classList.add('show');card.querySelector('.x').onclick=()=>card.classList.remove('show');
  const x=it.x!=null?it.x:it.mid[0],y=it.y!=null?it.y:it.mid[1];
  if(fly||tour)flyTo(x,y,D.mode=='india'?.45:.5);
  if(0)lands[it.hl]&&pulse(lands[it.hl]);
 }
 function pulse(p){p.classList.add('act');setTimeout(()=>p.classList.remove('act'),1500)}
 // camera
 let anim=0;
 function setVB(v){vb=v;svg.setAttribute('viewBox',v.map(n=>n.toFixed(2)).join(' '));const z=v[2]/vb0[2];stage.style.setProperty('--z',z);
  const px=stage.clientWidth||600,s=Math.max(.3,Math.min(1.1,v[2]/px*1.5));
  items.forEach(it=>it.sc&&it.sc.setAttribute('transform',`scale(${s})`));
  svg.style.setProperty('--fs',(6*Math.min(1,z*1.2+.25))+'px');
  root.classList.toggle('lab',D.items.length<=45||z<.35||labOn)}
 let labOn=false;bLab.onclick=()=>{labOn=!labOn;bLab.classList.toggle('on',labOn);setVB(vb)};
 function flyTo(x,y,zf){const ar=stage.clientHeight/stage.clientWidth;const w=vb0[2]*(zf||1);const h2=Math.max(w*ar,w*.6);
  const to=[x-w/2,y-w*ar/2,w,w*ar];tween(to)}
 function tween(to,dur=900,done){cancelAnimationFrame(anim);const from=vb.slice(),t0=performance.now();
  const f=t=>{let k=Math.min(1,(t-t0)/dur);k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;setVB(from.map((v,i)=>v+(to[i]-v)*k));if(k<1)anim=requestAnimationFrame(f);else done&&done()};anim=requestAnimationFrame(f)}
 function fit(){const ar=stage.clientHeight/stage.clientWidth||.8;let w=vb0[2],hh=vb0[3];if(hh/w<ar){hh=w*ar}else{w=hh/ar}
  return [vb0[0]+vb0[2]/2-w/2,vb0[1]+vb0[3]/2-hh/2,w,hh]}
 function zoom(f,cx,cy){const r=svg.getBoundingClientRect();const ar=vb[3]/vb[2];const nx=vb[0]+(cx==null?.5:(cx-r.left)/r.width)*vb[2],ny=vb[1]+(cy==null?.5:(cy-r.top)/r.height)*vb[3];
  const w=Math.max(40,Math.min(vb0[2]*1.1,vb[2]*f)),k=w/vb[2];setVB([nx-(nx-vb[0])*k,ny-(ny-vb[1])*k,w,vb[3]*k])}
 bz.onclick=()=>zoom(.7);bm.onclick=()=>zoom(1.4);
 stage.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87,e.clientX,e.clientY)},{passive:false});
 let drag=null;stage.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,v:vb.slice()}});
 addEventListener('pointermove',e=>{if(!drag)return;const r=svg.getBoundingClientRect(),k=drag.v[2]/r.width;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>3)stage.classList.add('dg');setVB([drag.v[0]-(e.clientX-drag.x)*k,drag.v[1]-(e.clientY-drag.y)*k,drag.v[2],drag.v[3]])});
 addEventListener('pointerup',()=>{drag=null});
 bRe.onclick=()=>{stopTour();tween(fit());card.classList.remove('show')};
 // tour
 let tour=false,ti=0,spd=1,tm;
 sp.onclick=()=>{spd=spd==1?2:spd==2?.5:1;sp.textContent='⏩ ઝડપ: '+spd+'×'};
 function stopTour(){tour=false;clearTimeout(tm);bTour.textContent='▶ ટૂર (સ્વયં-પ્રવાસ)';bTour.classList.remove('on');tl.innerHTML=''}
 function step(){if(!tour)return;const vis=items.filter(i=>!i.hide);if(!vis.length)return stopTour();if(ti>=vis.length){stopTour();tween(fit());return}
  const it=vis[ti],prev=vis[ti-1];
  if(prev&&prev.x!=null&&it.x!=null){tl.innerHTML='';const a=[prev.x,prev.y],b=[it.x,it.y],m=[(a[0]+b[0])/2,(a[1]+b[1])/2-Math.hypot(b[0]-a[0],b[1]-a[1])*.25];el('path',{d:`M${a} Q${m} ${b}`,class:'trail'},tl)}
  select(it,true);ti++;tm=setTimeout(step,2600/spd)}
 bTour.onclick=()=>{if(tour){stopTour();return}tour=true;ti=0;bTour.textContent='⏸ રોકો';bTour.classList.add('on');step()};
 // filter
 function filter(){const off=new Set([...chips.querySelectorAll('.chip.off')].map(c=>c.textContent.trim()));const s=q.value.toLowerCase();
  items.forEach(it=>{const t=(it.n+' '+(it.loc||'')+' '+(it.d||[]).map(x=>x.join(' ')).join(' ')).toLowerCase();it.hide=off.has(it.g)||(s&&!t.includes(s));
   it.node&&it.node.classList.toggle('dim',it.hide);it.li.style.display=it.hide?'none':'';if(it.hit)it.node.style.display=it.hide?'none':''});
  cnt.textContent='📍 '+items.filter(i=>!i.hide).length+' / '+items.length}
 q.oninput=filter;
 stage.onclick=e=>{if(stage.classList.contains('dg')){stage.classList.remove('dg');}};
 setVB(fit());
 new ResizeObserver(()=>{if(!cur&&!tour)setVB(fit())}).observe(stage);
}
window.GKInit=function(){const n=document.getElementById('gkd');if(!n)return;const D=JSON.parse(n.textContent);const root=document.getElementById('gkm');
 const go=()=>init(root,D);if('IntersectionObserver'in window){const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();go()}},{rootMargin:'200px'});io.observe(root)}else go()};
document.addEventListener('DOMContentLoaded',GKInit);
})();
