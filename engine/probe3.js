// 지형 한 장으로 탐욕이 설비를 더 쓰게 만들 수 있나 — 전수
//   node engine/make.js engine/probe2.js <시작> <개수>
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const GG=s=>s.g.map(r=>typeof r==='string'?PR(r):r.slice());
const FROM=+(process.argv[2]||30), N=+(process.argv[3]||3);
function okay2(s,g){
  if(trace6(g.map(z=>z.slice()),s.s,s.e).res==='win')return false;
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const w=solveInv2(g,s.s,s.e,{...s.give},s.min+2);
  return !!(w && w.length===s.min);
}
function gUsed(s,g0,capTried){
  BLOCKED=new Set(); setBlocked(s.s,s.e);   // 출발 칸 제한 — 게임과 같은 조건으로
  let tried=0,win=-1; const seen=new Set();
  const step=(g,left,depth)=>{
    if(win>=0||tried>=capTried||depth>s.min+2)return;
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
        const t2=trace6(h.map(z=>z.slice()),s.s,s.e); const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-s.e[0])+Math.abs(z[1]-s.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=capTried)return;
      tried++; if(m.win){win=depth;return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(win>=0)return; }
  };
  step(g0,Object.assign({},s.give),1);
  return win;      // 쓴 설비 개수, 못 풀면 -1
}
for(let i=FROM;i<Math.min(STG.length,FROM+N);i++){
  const s={...STG[i]}, g0=GG(s);
  const base=gUsed(s,g0,600);
  let nFit=0,nOK=0,best=base,bestAt=null; const ups=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue;
    let good=true;
    for(let k=0;k<len;k++){ const cx=x+k;
      if(g0[y][cx]!=='.'){good=false;break}
      if(cx===s.s[0]&&y===s.s[1]){good=false;break}
      if(cx===s.e[0]&&y===s.e[1]){good=false;break}
      if(y>0&&g0[y-1][cx]==='#'){good=false;break} }
    if(!good)continue;
    nFit++;
    const h=g0.map(z=>z.slice()); for(let k=0;k<len;k++)h[y][x+k]='#';
    if(!okay2(s,h))continue; nOK++;
    const u=gUsed(s,h,600);
    if(u>base&&u>0)ups.push({x,y,len,u});
    if(u>best){best=u;bestAt=[x,y,len]}
  }
  ups.sort((a,b)=>b.u-a.u);
  const st=n=>n<0?'못품':('별'+Math.max(0,3-Math.max(0,n-s.min)));
  console.log(`#${i+1} 최소해 ${s.min}  탐욕이 쓰는 설비 ${base}(${st(base)})  성립한 발판 ${nOK}개`+
    `  더 쓰게 만든 발판 ${ups.length}개  최고 ${best}(${st(best)})`);
}
