function greedyOf(S,cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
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
      tried++; if(m.win){win=depth;moves=hist.concat([[m.p,m.x,m.y]]);return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1,hist.concat([[m.p,m.x,m.y]])); if(win>=0)return; }
  };
  step(S.g.map(r=>r.split('')),Object.assign({},S.give),1,[]);
  return {win,moves};
}
const sky=n=>Array(n).fill('............');
const NM={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
// 구덩이 바닥에 스위치, 길 위에 문.
//   싼 길 : 구덩이에 떨어져 스위치를 밟고, 설비 하나로 빠져나와 열린 문을 지난다
//   비싼 길: 구덩이를 다리로 건너뛰고(스위치 안 밟힘) 문을 설비로 넘어간다
const S={ ch:3, name:'스위치 시험',
  g:[...sky(10), '........G...', '###..#######', '###W########'],
  s:[1,10], e:[10,10], give:{J:3,D:2,K:2}, min:0 };
BLOCKED=new Set(); setBlocked(S.s,S.e);
console.log('맨몸으로 :', run(S.g.map(r=>r.split('')),S.s,S.e).r);
for(let d=1;d<=4;d++){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const sol=solveInv2(S.g.map(r=>r.split('')),S.s,S.e,S.give,d);
  if(sol){ S.min=sol.length;
    console.log('최소해 '+sol.length+'개 :', sol.map(q=>NM[q.p]+'@'+q.c[0]).join(' + '));
    break }
}
const gg=greedyOf(S,8000);
console.log('탐욕    '+(gg.win<0?'못 품':gg.win+'개 : '+gg.moves.map(m=>NM[m[0]]+'@'+m[1]+','+m[2]).join(' + ')));
console.log('→ 별 '+Math.max(0,3-Math.max(0,(gg.win<0?9:gg.win)-S.min))+'개');
// 최소해가 어떻게 이기는지 걸음마다 본다
BLOCKED=new Set(); setBlocked(S.s,S.e);
const sol=solveInv2(S.g.map(r=>r.split('')),S.s,S.e,S.give,S.min);
const g2=S.g.map(r=>r.split(''));
sol.forEach(q=>q.c.forEach(([x,y])=>g2[y][x]=q.p));
const u=mkUnit(S.s); const log=[];
for(let t=0;t<24;t++){ const r=stepUnit(g2,u,S.e);
  log.push(u.kind+'@'+u.x+','+u.y+(u.gz?'[열]':'[닫]'));
  if(r!=='go'){ log.push('→'+r); break } }
console.log('\n최소해 수순:\n  '+log.join(' '));
