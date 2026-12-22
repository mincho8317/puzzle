// 엔진이 뽑은 '겹친 판'을 고치기 단계에서 다듬는다
//   node engine/make.js engine/fixzone.js
const B=DATA('zoneover.json');
const C1={c:'CH',v:'CV'};
const GR=rows=>rows.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
let TOUCH=null;
const addCell=(x,y)=>{ for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const a=x+dx,b=y+dy; if(a>=0&&a<W&&b>=0&&b<H)TOUCH.add(a+','+b); } };
const markTouch=pts=>{ if(!TOUCH||!pts)return;
  for(let i=0;i<pts.length;i++){ const [x,y]=pts[i]; addCell(x,y);
    if(i){ const [px,py]=pts[i-1];
      for(let a=Math.min(px,x);a<=Math.max(px,x);a++)
        for(let b=Math.min(py,y);b<=Math.max(py,y);b++) addCell(a,b); } } };
function greedyS(S,rows,cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  let tried=0,win=-1,moves=null; const seen=new Set();
  const step=(g,left,depth,hist)=>{
    if(win>=0||tried>=cap||depth>S.min+2)return;
    const t=trace6(g.map(z=>z.slice()),S.s,S.e); markTouch(t.pts);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>{h[b][a]=p; markTouch([[a,b]])});
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e); markTouch(t2.pts);
        const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,x,y,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-S.e[0])+Math.abs(z[1]-S.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++; if(m.win){win=depth;moves=hist.concat([[m.p,m.x,m.y]]);return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1,hist.concat([[m.p,m.x,m.y]])); if(win>=0)return; }
  };
  step(GR(rows),Object.assign({},S.give),1,[]);
  return {win,moves};
}
function decoS(S,rows,list){
  if(!list)return 0; let n=0;
  for(let i=0;i<list.length;i++){
    const g=GR(rows); BLOCKED=new Set(); setBlocked(S.s,S.e); let ok=true;
    for(const [p,x,y] of list.filter((_,j)=>j!==i)){
      const L=legal(g,x,y,p); if(!L){ok=false;break} L.forEach(([a,b])=>g[b][a]=p) }
    if(ok&&trace6(g.map(z=>z.slice()),S.s,S.e).res==='win')n++;
  }
  return n;
}
let fixed=0;
const out=[];
let already=0, slow=0;
const BUDGET=(+(process.env.BUDGET||3))*1000;   // 판 하나가 몇 초를 넘기면 포기한다
B.forEach((S,i)=>{
  const _t=Date.now(); let cut=false; const _el=()=>((Date.now()-_t)/1000).toFixed(1)+'초';
  TOUCH=new Set();
  const base=greedyS(S,S.g,6000);
  const baseDeco=base.win>0?decoS(S,S.g,base.moves):0;
  const star=b=>b<0?-1:Math.max(0,3-Math.max(0,b-S.min));
  if(base.win>S.min&&baseDeco===0){   // 이미 쓸 만한 판 — 엔진이 통과시킨 것이라 손대면 중복이 된다
    console.log('판'+(i+1)+' 최소해'+S.min+' 탐욕'+base.win+'(장식0) 별'+star(base.win)+'  이미 통과 — 건드리지 않음  ['+_el()+']');
    out.push(S); already++; return;
  }
  const cands=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++){
    for(const len of [1,2,3,4]){
      if(x+len>W)continue;
      let fit=true;
      for(let k=0;k<len;k++){const cx=x+k;
        if(S.g[y][cx]!=='.'){fit=false;break}
        if(cx===S.s[0]&&y===S.s[1]){fit=false;break}
        if(cx===S.e[0]&&y===S.e[1]){fit=false;break}}
      if(fit)cands.push({kind:'깔기',x,y,len});
    }
    if(S.g[y][x]==='#')cands.push({kind:'파기',x,y,len:1});
  }
  const live=cands.filter(c=>{ for(let k=0;k<c.len;k++) if(TOUCH.has((c.x+k)+','+c.y))return true; return false; });
  let best=null;
  for(const c of live){
    const rows=S.g.slice();
    if(c.kind==='깔기'){ for(let k=0;k<c.len;k++){const cx=c.x+k; rows[c.y]=rows[c.y].substring(0,cx)+'#'+rows[c.y].substring(cx+1)} }
    else rows[c.y]=rows[c.y].substring(0,c.x)+'.'+rows[c.y].substring(c.x+1);
    if(trace6(GR(rows),S.s,S.e).res==='win')continue;
    BLOCKED=new Set(); setBlocked(S.s,S.e);
    const w=solveInv2(GR(rows),S.s,S.e,{...S.give},S.min+2);
    if(!w||w.length!==S.min)continue;
    if(Date.now()-_t>BUDGET){ cut=true; break }   // 판 하나에 쓰는 시간 상한
    const g=greedyS(S,rows,6000);
    if(g.win<=S.min)continue;
    const d=decoS(S,rows,g.moves);
    if(d)continue;
    best={...c,used:g.win,rows}; break;
  }
  if(cut)slow++;
  const tag=best?'★ 고침 '+best.kind+best.len+'칸@'+best.x+','+best.y+' → 별 '+star(best.used):'못 고침';
  console.log('판'+(i+1)+' 최소해'+S.min+' 탐욕'+base.win+'(장식'+baseDeco+') 별'+star(base.win)+
    '  후보'+live.length+'/'+cands.length+'  '+tag+(cut?' (시간 넘겨 중단)':'')+'  ['+_el()+']');
  if(best){fixed++; out.push({...S,g:best.rows,used:best.used})}
});
console.log('\n겹친 판 '+B.length+'개 — 이미 통과 '+already+'개, 고쳐서 살린 것 '+fixed+'개, 합쳐서 쓸 수 있는 판 '+out.length+'개'+', 시간 넘겨 중단 '+slow+'개');
if(out.length)fs.writeFileSync(ENG+'/data/zonefixed.json',JSON.stringify(out));
