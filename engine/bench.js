const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const C1={c:'CH',v:'CV'};
const GG=()=>S.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
// trace6 한 번
let t0=Date.now(), N=20000;
for(let i=0;i<N;i++) trace6(GG(),S.s,S.e);
const perTrace=(Date.now()-t0)/N;
console.log('trace6 한 번: '+perTrace.toFixed(3)+'ms   (판 복사 포함)');
// legal 한 번
t0=Date.now(); const g=GG(); BLOCKED=new Set(); setBlocked(S.s,S.e);
for(let i=0;i<200000;i++) legal(g,5,11,'J');
console.log('legal 한 번: '+((Date.now()-t0)/200000).toFixed(5)+'ms');
// 탐욕 한 번 (후보 수와 trace 호출 수도 센다)
let traces=0, cands=0;
function gUsed(cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  let tried=0,win=-1; const seen=new Set();
  const step=(gg,left,depth)=>{
    if(win>=0||tried>=cap||depth>S.min+2)return;
    const t=trace6(gg.map(z=>z.slice()),S.s,S.e); traces++;
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=gg.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>h[b][a]=p); cands++;
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e); traces++;
        const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-S.e[0])+Math.abs(z[1]-S.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++; if(m.win){win=depth;return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(win>=0)return; }
  };
  step(GG(),Object.assign({},S.give),1);
  return win;
}
t0=Date.now(); const w=gUsed(8000); const ms=Date.now()-t0;
console.log('\n탐욕 한 번: '+ms+'ms   (설비 '+w+'개로 풀었고, trace6를 '+traces+'번, 설비 놓아보기를 '+cands+'번)');
console.log('  → trace6가 '+Math.round(traces*perTrace)+'ms,  즉 전체의 '+Math.round(traces*perTrace/ms*100)+'%');
