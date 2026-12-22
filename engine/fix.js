// 지형 한 장(또는 한 칸 파기)으로 '장식 없는 진짜 함정'이 되는 자리를 전수로 찾는다
const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const C1={c:'CH',v:'CV'};
const GG=g=>g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
function okay(rows){
  const g=GG(rows);
  if(trace6(g.map(z=>z.slice()),S.s,S.e).res==='win')return null;
  BLOCKED=new Set(); setBlocked(S.s);
  const w=solveInv2(GG(rows),S.s,S.e,{...S.give},S.min+2);
  return (w&&w.length===S.min)?w:null;
}
function greedy(rows,cap){
  BLOCKED=new Set(); setBlocked(S.s);
  let tried=0,win=-1,moves=null; const seen=new Set();
  const step=(g,left,depth,hist)=>{
    if(win>=0||tried>=cap||depth>S.min+2)return;
    const t=trace6(g.map(z=>z.slice()),S.s,S.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>h[b][a]=p);
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e); const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,x,y,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-S.e[0])+Math.abs(z[1]-S.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++;
      if(m.win){win=depth;moves=hist.concat([[m.p,m.x,m.y]]);return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1,hist.concat([[m.p,m.x,m.y]])); if(win>=0)return; }
  };
  step(GG(rows),Object.assign({},S.give),1,[]);
  return {win,moves};
}
function decoCount(rows,list){
  let n=0;
  for(let i=0;i<list.length;i++){
    const g=GG(rows); BLOCKED=new Set(); setBlocked(S.s); let ok=true;
    for(const [p,x,y] of list.filter((_,j)=>j!==i)){const L=legal(g,x,y,p); if(!L){ok=false;break} L.forEach(([a,b])=>g[b][a]=p)}
    if(ok&&trace6(g.map(z=>z.slice()),S.s,S.e).res==='win')n++;
  }
  return n;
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
console.log('후보 '+cands.length+'가지를 봅니다…');
const hits=[];
for(const c of cands){
  const rows=S.g.slice();
  if(c.kind==='깔기'){ for(let k=0;k<c.len;k++){const cx=c.x+k; rows[c.y]=rows[c.y].substring(0,cx)+'#'+rows[c.y].substring(cx+1)} }
  else rows[c.y]=rows[c.y].substring(0,c.x)+'.'+rows[c.y].substring(c.x+1);
  if(!okay(rows))continue;
  const g=greedy(rows,700);
  if(g.win<=S.min)continue;
  const d=decoCount(rows,g.moves);
  hits.push({...c,used:g.win,deco:d,moves:g.moves});
}
hits.sort((a,b)=>(a.deco-b.deco)||(b.used-a.used));
console.log('더 쓰게 만든 자리 '+hits.length+'개, 그중 장식 없는 것 '+hits.filter(h=>!h.deco).length+'개\n');
hits.slice(0,10).forEach(h=>console.log('  '+h.kind+' '+h.len+'칸 @ '+h.x+','+h.y+
  '  → 탐욕 '+h.used+'개  장식 '+h.deco+'개  별 '+Math.max(0,3-(h.used-S.min))+
  (h.deco?'':'   ★진짜')));
if(hits.length)fs.writeFileSync('/tmp/hits.json',JSON.stringify(hits.slice(0,10)));
