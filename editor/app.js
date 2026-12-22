// ── 판 편집기 ─────────────────────────────────────────────
const BLANK=()=>Array.from({length:H},()=>'.'.repeat(W));
let ST={g:BLANK(),s:[1,10],e:[10,4],give:{J:3,D:1}};
let tool='#', painting=false, paintTo='#';
const PN={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
const C1={c:'CH',v:'CV'};
const GG=()=>ST.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
const setCell=(x,y,ch)=>{ST.g[y]=ST.g[y].substring(0,x)+ch+ST.g[y].substring(x+1)};

function draw(){
  const b=document.getElementById('board'); b.innerHTML='';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const d=document.createElement('div'); d.className='c';
    const v=ST.g[y][x];
    if(v==='#')d.classList.add('t');
    if(ST.s[0]===x&&ST.s[1]===y)d.classList.add('st');
    if(ST.e[0]===x&&ST.e[1]===y)d.classList.add('ex');
    const m=(window.MARK||{})[x+','+y];
    if(m){ d.classList.add('m'+m.k); d.textContent=m.t||''; }
    d.dataset.x=x; d.dataset.y=y;
    b.appendChild(d);
  }
  document.getElementById('json').value=JSON.stringify(ST);
}
function hit(t){ if(!t||!t.dataset||t.dataset.x===undefined)return null;
  return [+t.dataset.x,+t.dataset.y]; }
function apply(x,y,ch){
  if(tool==='s'){ ST.s=[x,y]; }
  else if(tool==='e'){ ST.e=[x,y]; }
  else setCell(x,y,ch);
  window.MARK=null; draw();
}
document.addEventListener('pointerdown',ev=>{
  const p=hit(ev.target); if(!p)return;
  ev.preventDefault();
  if(tool==='s'||tool==='e'){ apply(p[0],p[1]); return }
  painting=true; paintTo = ST.g[p[1]][p[0]]==='#' ? '.' : '#';
  apply(p[0],p[1],paintTo);
});
document.addEventListener('pointermove',ev=>{
  if(!painting)return; const t=document.elementFromPoint(ev.clientX,ev.clientY);
  const p=hit(t); if(p)apply(p[0],p[1],paintTo);
});
document.addEventListener('pointerup',()=>painting=false);

// ── 재보기 ────────────────────────────────────────────────
function greedy(cap){
  BLOCKED=new Set(); setBlocked(ST.s);
  let tried=0,win=-1,first=null,moves=null;
  const seen=new Set();
  const step=(g,left,depth,hist)=>{
    if(win>=0||tried>=cap||depth>(ST.min||9)+2)return;
    const t=trace6(g.map(z=>z.slice()),ST.s,ST.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>h[b][a]=p);
        const t2=trace6(h.map(z=>z.slice()),ST.s,ST.e); const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,x,y,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-ST.e[0])+Math.abs(z[1]-ST.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    if(depth===1)first=ms.slice(0,6).map(m=>({p:m.p,x:m.x,y:m.y,n:m.near}));
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++;
      if(m.win){ win=depth; moves=hist.concat([[m.p,m.x,m.y]]); return }
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1,hist.concat([[m.p,m.x,m.y]])); if(win>=0)return; }
  };
  step(GG(),Object.assign({},ST.give),1,[]);
  return {win,first,moves};
}
function putAll(list){ const g=GG(); BLOCKED=new Set(); setBlocked(ST.s);
  for(const [p,x,y] of list){ const L=legal(g,x,y,p); if(!L)return null;
    L.forEach(([a,b])=>g[b][a]=p) } return g }
function deco(list){
  const out=[];
  for(let i=0;i<list.length;i++){
    const h=putAll(list.filter((_,j)=>j!==i));
    out.push(h ? trace6(h.map(z=>z.slice()),ST.s,ST.e).res==='win' : false);
  }
  return out;
}
function measure(){
  const R=document.getElementById('out'); R.innerHTML='재는 중…';
  setTimeout(()=>{
   try{
    const bare=trace6(GG(),ST.s,ST.e).res;
    let min=null,sol=null;
    for(let cap=1;cap<=6;cap++){
      BLOCKED=new Set(); setBlocked(ST.s);
      const w=solveInv2(GG(),ST.s,ST.e,Object.assign({},ST.give),cap);
      if(w){min=w.length;sol=w;break}
    }
    ST.min=min;
    let h='<div class="row"><b>맨몸으로 걸으면</b> '+(bare==='win'?'<span class=bad>도착해버림 — 판이 깨짐</span>':bare)+'</div>';
    if(min===null){ h+='<div class="row bad">풀이기가 못 풉니다 (설비 6개까지 봄)</div>'; R.innerHTML=h; window.MARK=null; draw(); return }
    h+='<div class="row"><b>최소해</b> 설비 '+min+'개 — '+sol.map(q=>PN[q.p]+' '+q.c[0]).join(', ')+'</div>';
    const g=greedy(6000);   // 상한이 낮으면 풀리는 판도 "못 품"으로 나온다
    const MK={}; sol.forEach(q=>q.c.forEach(([x,y])=>MK[x+','+y]={k:'sol',t:PN[q.p][0]}));
    if(g.win<0){ h+='<div class="row bad"><b>탐욕</b> 못 풉니다</div>'; }
    else{
      const d=deco(g.moves);
      const real=g.moves.filter((_,i)=>!d[i]).length;
      const star=Math.max(0,3-Math.max(0,g.win-min));
      h+='<div class="row"><b>탐욕이 쓰는 설비</b> '+g.win+'개 → <b class="'+(star<3?'good':'')+'">별 '+star+'개</b>'+
          (d.some(Boolean)?' <span class=bad>(장식 '+d.filter(Boolean).length+'개 — 진짜 함정 아님)</span>':' <span class=good>(장식 없음)</span>')+'</div>';
      h+='<div class="row small">둔 수: '+g.moves.map((m,i)=>PN[m[0]]+'@'+m[1]+','+m[2]+(d[i]?' <span class=bad>장식</span>':'')).join(' → ')+'</div>';
      g.moves.forEach((m,i)=>{ MK[m[1]+','+m[2]]={k:d[i]?'deco':'gre',t:PN[m[0]][0]} });
    }
    if(g.first) h+='<div class="row small"><b>탐욕이 본 첫 수</b><br>'+
      g.first.map((f,i)=>(i+1)+'. '+PN[f.p]+' '+f.x+','+f.y+' — 도착까지 '+f.n).join('<br>')+'</div>';
    window.MARK=MK; R.innerHTML=h; draw();
   }catch(err){ R.innerHTML='<div class="row bad">오류: '+err.message+'</div>' }
  },30);
}
// ── 버튼 ──────────────────────────────────────────────────
function setTool(t,el){ tool=t; [...document.querySelectorAll('.tb')].forEach(b=>b.classList.remove('on')); el.classList.add('on') }
function bump(p,d){ ST.give[p]=Math.max(0,(ST.give[p]||0)+d); if(!ST.give[p])delete ST.give[p]; kit(); }
function kit(){
  const k=document.getElementById('kit'); k.innerHTML='';
  for(const p of ['J','D','S','K','CH','CV']){
    const n=ST.give[p]||0;
    k.insertAdjacentHTML('beforeend',
      '<div class="kr"><span>'+PN[p]+'</span><button onclick="bump(\''+p+'\',-1)">−</button>'+
      '<b>'+n+'</b><button onclick="bump(\''+p+'\',1)">+</button></div>');
  }
}
function clearAll(){ ST.g=BLANK(); window.MARK=null; draw() }
function load(){ try{ const o=JSON.parse(document.getElementById('json').value);
  if(o.g&&o.s&&o.e){ ST={g:o.g.slice(),s:o.s,e:o.e,give:o.give||{J:3}}; window.MARK=null; kit(); draw(); } }
  catch(e){ alert('JSON을 읽지 못했습니다') } }
