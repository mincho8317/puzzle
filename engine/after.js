// 설비 몇 개를 놓은 뒤, 탐욕이 그 시점에 보는 후보를 줄 세워 보여준다
const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const PUT=JSON.parse(process.argv[2]||'[]');
const C1={c:'CH',v:'CV'};
const GG=()=>S.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
const g=GG(); BLOCKED=new Set(); setBlocked(S.s,S.e);
const left={...S.give};
for(const [p,x,y] of PUT){ const L=legal(g,x,y,p); if(!L){console.log('못 놓음 '+p+x+','+y);return}
  L.forEach(([a,b])=>g[b][a]=p); left[p]--; }
const t=trace6(g.map(z=>z.slice()),S.s,S.e);
const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
const pts=t.pts||[];
const NM={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
const ms=[];
for(const p in left){ if(left[p]<=0)continue;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
    const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
    L.forEach(([a,b])=>h[b][a]=p);
    const t2=trace6(h.map(z=>z.slice()),S.s,S.e); const q=t2.pts||[];
    if(q.map(z=>z.join(',')).join(' ')===base)continue;
    ms.push({p,x,y,res:t2.res,
      near:Math.min(...q.map(z=>Math.abs(z[0]-S.e[0])+Math.abs(z[1]-S.e[1]))),len:q.length});
  } }
ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
console.log('이미 놓은 것: '+(PUT.map(p=>p[0]+'@'+p[1]+','+p[2]).join(' ')||'없음'));
console.log('지금 유닛 결과: '+t.res+'\n그 시점 후보 (좋아 보이는 순):');
ms.slice(0,10).forEach((m,i)=>console.log('  '+(i+1)+'. '+NM[m.p]+' @ '+m.x+','+m.y+
  '  도착까지 '+m.near+'  ('+m.res+')'));
