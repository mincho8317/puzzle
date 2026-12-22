// 지형 한 장(또는 한 칸 파기)으로 '장식 없는 진짜 함정'이 되는 자리를 전수로 찾는다
const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const C1={c:'CH',v:'CV'};
const GG=g=>g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
function okay(rows){
  const g=GG(rows);
  if(trace6(g.map(z=>z.slice()),S.s,S.e).res==='win')return null;
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const w=solveInv2(GG(rows),S.s,S.e,{...S.give},S.min+2);
  return (w&&w.length===S.min)?w:null;
}
let TOUCH=null;   // 탐욕이 계산한 모든 경로가 건드린 칸 (둘레 한 칸 포함)
// 경로는 솟거나 날아갈 때 중간 칸을 건너뛰고 기록된다.
// 이어지는 두 점 사이를 네모로 메워야 빠뜨리지 않는다.
const addCell=(x,y)=>{ for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const a=x+dx,b=y+dy; if(a>=0&&a<W&&b>=0&&b<H)TOUCH.add(a+','+b); } };
const markTouch=pts=>{ if(!TOUCH||!pts)return;
  for(let i=0;i<pts.length;i++){
    const [x,y]=pts[i]; addCell(x,y);
    if(i){ const [px,py]=pts[i-1];
      for(let a=Math.min(px,x);a<=Math.max(px,x);a++)
        for(let b=Math.min(py,y);b<=Math.max(py,y);b++) addCell(a,b); }
  } };
function greedy(rows,cap){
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
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e); markTouch(t2.pts); const q=t2.pts||[];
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
    const g=GG(rows); BLOCKED=new Set(); setBlocked(S.s,S.e); let ok=true;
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
TOUCH=new Set();
const base=greedy(S.g,2000);
const baseDeco=base.win>0?decoCount(S.g,base.moves):0;
console.log('원본: 최소해 '+S.min+'  탐욕 '+base.win+'개  장식 '+baseDeco+'개');

console.log('탐욕이 건드리는 칸: '+TOUCH.size+' / '+(W*H));
const touched=c=>{ for(let k=0;k<c.len;k++) if(TOUCH.has((c.x+k)+','+c.y))return true; return false; };
const live=cands.filter(touched);
console.log('후보 '+cands.length+'가지 중 '+live.length+'가지만 봅니다 ('+
  (cands.length-live.length)+'가지는 탐욕이 닿지도 않는 자리)');
const T0=Date.now();
const hits=[];
for(const c of live){
  const rows=S.g.slice();
  if(c.kind==='깔기'){ for(let k=0;k<c.len;k++){const cx=c.x+k; rows[c.y]=rows[c.y].substring(0,cx)+'#'+rows[c.y].substring(cx+1)} }
  else rows[c.y]=rows[c.y].substring(0,c.x)+'.'+rows[c.y].substring(c.x+1);
  if(!okay(rows))continue;
  const g=greedy(rows,700);
  if(g.win<0)continue;
  const d=decoCount(rows,g.moves);
  // 원본보다 나아져야 걸림: 설비를 더 쓰게 되거나, 장식이 줄거나
  const better = (g.win>base.win) || (g.win===base.win && d<baseDeco);
  if(!better)continue;
  if(g.win<=S.min)continue;              // 별이 안 깎이면 소용없다
  hits.push({...c,used:g.win,deco:d,moves:g.moves});
}
console.log('걸린 시간 '+Math.round((Date.now()-T0)/1000)+'초');
hits.sort((a,b)=>(a.deco-b.deco)||(b.used-a.used));
console.log('원본보다 나아진 자리 '+hits.length+'개, 그중 장식 없는 것 '+hits.filter(h=>!h.deco).length+'개\n');
hits.slice(0,10).forEach(h=>console.log('  '+h.kind+' '+h.len+'칸 @ '+h.x+','+h.y+
  '  → 탐욕 '+h.used+'개  장식 '+h.deco+'개  별 '+Math.max(0,3-(h.used-S.min))+
  (h.deco?'':'   ★진짜')));
if(hits.length)fs.writeFileSync('/tmp/hits.json',JSON.stringify(hits.slice(0,10)));
