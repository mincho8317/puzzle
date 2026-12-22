const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const PUT=JSON.parse(process.argv[2]||'[]');
const C1={c:'CH',v:'CV'};
const GG=()=>S.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
const g=GG(); BLOCKED=new Set(); setBlocked(S.s,S.e); const left={...S.give};
for(const [p,x,y] of PUT){const L=legal(g,x,y,p); if(!L){console.log('못 놓음');return} L.forEach(([a,b])=>g[b][a]=p); left[p]--}
const t=trace6(g.map(z=>z.slice()),S.s,S.e);
console.log('놓은 뒤 결과: '+t.res+'   남은 설비 '+JSON.stringify(left));
for(let cap=1;cap<=4;cap++){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const w=solveInv2(g.map(z=>z.slice()),S.s,S.e,{...left},cap);
  if(w){console.log('  남은 '+w.length+'개로 풀림: '+w.map(q=>q.p+'@'+q.c[0]).join(' ')+
    '   → 총 '+(PUT.length+w.length)+'개');return}
}
console.log('  남은 설비로는 못 풂 — 막다른 길');
