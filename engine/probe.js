// 지형만으로 탐욕 되돌림을 어디까지 올릴 수 있나 — 천장 재기
//   싼 거름: 유닛이 지나는 길 둘레에 새 설비 자리를 만드는 발판만 남긴다
//   비싼 확인: 남은 것을 전수로 돌린다. 한 장 깔고, 그 위에 또 한 장.
//   node engine/make.js engine/probe.js <시작번호> <개수>
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const G=s=>s.g.map(r=>typeof r==='string'?PR(r):r.slice());
const FROM=+(process.argv[2]||30), N=+(process.argv[3]||5);

function okay(s,g){
  if(trace6(g.map(z=>z.slice()),s.s,s.e).res==='win')return false;
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const w=solveInv2(g,s.s,s.e,{...s.give},s.min+2);
  return !!(w && w.length===s.min);
}
// 유닛이 지나는 길 둘레에 설비를 놓을 수 있는 칸이 몇 군데인가
function slots(s,g){
  const t=trace6(g.map(z=>z.slice()),s.s,null);
  const pts=t.pts||[]; const key=new Set();
  for(const p in s.give){
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
      if(legal(g.map(z=>z.slice()),x,y,p))key.add(p+':'+x+','+y);
    } }
  return key;
}
function greedyUndo(s,g0,capTried){
  let tried=0,undo=0,done=false; const seen=new Set();
  const step=(g,left,depth)=>{
    if(done||tried>=capTried||depth>s.min+2)return;
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[];
    const ms=[];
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
    for(const m of ms){ if(done||tried>=capTried)return;
      tried++; if(m.win){done=true;return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(done)return; undo++; }
  };
  step(g0,Object.assign({},s.give),1);
  return done?undo:-1;
}
// 발판 후보 — 길이 2~4, 빈칸, 머리 위가 지형이면 안 됨
function cands(s,g){
  const out=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue;
    let ok=true;
    for(let k=0;k<len;k++){ const cx=x+k;
      if(g[y][cx]!=='.'){ok=false;break}
      if(cx===s.s[0]&&y===s.s[1]){ok=false;break}
      if(cx===s.e[0]&&y===s.e[1]){ok=false;break}
      if(y>0&&g[y-1][cx]==='#'){ok=false;break} }
    if(ok)out.push([x,y,len]);
  }
  return out;
}
const layRun=(g,[x,y,len])=>{const h=g.map(z=>z.slice());for(let k=0;k<len;k++)h[y][x+k]='#';return h};

console.log('\n= 지형만으로 탐욕 되돌림을 어디까지 올릴 수 있나 =');
for(let i=FROM;i<Math.min(STG.length,FROM+N);i++){
  const s={...STG[i]}, g0=G(s);
  const base=greedyUndo(s,g0,400);
  const S0=slots(s,g0);
  const all=cands(s,g0);
  // 싼 거름 — 길 둘레에 새 자리를 만드는 것만
  const kept=[];
  for(const c of all){
    const h=layRun(g0,c); const S1=slots(s,h);
    let plus=0; S1.forEach(k=>{ if(!S0.has(k))plus++ });
    if(plus>0)kept.push({c,plus,h});
  }
  kept.sort((a,b)=>b.plus-a.plus);
  // 비싼 확인 — 전수
  let best=base, bestC=null, nOK=0;
  for(const K of kept){
    if(!okay(s,K.h))continue; nOK++;
    const u=greedyUndo(s,K.h,400);
    if(u>best){best=u;bestC=K}
  }
  // 제일 좋은 한 장 위에 또 한 장
  let best2=best, two=null;
  if(bestC){
    const g1=bestC.h, S1=slots(s,g1);
    for(const c of cands(s,g1)){
      const h=layRun(g1,c); const S2=slots(s,h);
      let plus=0; S2.forEach(k=>{ if(!S1.has(k))plus++ });
      if(!plus)continue;
      if(!okay(s,h))continue;
      const u=greedyUndo(s,h,400);
      if(u>best2){best2=u;two=c}
    }
  }
  console.log(`#${i+1} ${String(s.name).slice(0,22).padEnd(24)} 지금 ${String(base).padStart(3)}`+
    `  후보 ${String(all.length).padStart(3)} → 거름 ${String(kept.length).padStart(3)} → 성립 ${String(nOK).padStart(3)}`+
    `  한장 ${String(best).padStart(3)}  두장 ${String(best2).padStart(3)}`);
}
