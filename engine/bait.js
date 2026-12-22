// 함정이 될 재료가 판에 얼마나 있나 — 첫 수 기준
//   후보: 유닛이 지나는 길 둘레에 놓을 수 있는 모든 자리
//   그중 끝까지 풀리는 것 / 설비를 더 쓰게 되는 것 / 탐욕이 정답보다 좋게 보는 것
//   node engine/make.js engine/bait.js <시작> <개수>
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const GG=s=>s.g.map(r=>typeof r==='string'?PR(r):r.slice());
const FROM=+(process.argv[2]||30), N=+(process.argv[3]||4);

for(let i=FROM;i<Math.min(STG.length,FROM+N);i++){
  const s=STG[i], g0=GG(s);
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const t0=trace6(g0.map(z=>z.slice()),s.s,s.e);
  const base=(t0.pts||[]).map(p=>p.join(',')).join(' ');
  const pts=t0.pts||[];
  const moves=[];
  for(const p in s.give){ if(s.give[p]<=0)continue;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
      const h=g0.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
      L.forEach(([a,b])=>h[b][a]=p);
      const t2=trace6(h.map(z=>z.slice()),s.s,s.e); const q=t2.pts||[];
      if(q.map(z=>z.join(',')).join(' ')===base)continue;
      const near=Math.min(...q.map(z=>Math.abs(z[0]-s.e[0])+Math.abs(z[1]-s.e[1])));
      // 이 수를 두고 나면 몇 개를 더 써야 끝나나
      let total;
      if(t2.res==='win')total=1;
      else{ const inv={...s.give}; inv[p]--;
        BLOCKED=new Set(); setBlocked(s.s,s.e);
        const w=solveInv2(h,s.s,s.e,inv,s.min+1);
        total = w ? 1+w.length : null; }
      moves.push({p,x,y,near,total});
    } }
  const solv=moves.filter(m=>m.total!==null);
  const good=solv.filter(m=>m.total===s.min);           // 정답 첫 수
  const costly=solv.filter(m=>m.total>s.min);           // 설비를 더 쓰는 길
  const bestGood=good.length?Math.min(...good.map(m=>m.near)):99;
  const bait=costly.filter(m=>m.near<=bestGood);        // 탐욕이 정답만큼/보다 좋게 보는 길
  const strong=costly.filter(m=>m.near<bestGood);       // 정답보다 더 좋게 보는 길
  console.log(`#${i+1} 최소해 ${s.min}  첫 수 후보 ${String(moves.length).padStart(3)}`+
    `  끝까지 풀림 ${String(solv.length).padStart(3)}  더 쓰는 길 ${String(costly.length).padStart(3)}`+
    `  정답만큼 좋아 보임 ${String(bait.length).padStart(2)}  정답보다 좋아 보임 ${strong.length}`);
}
