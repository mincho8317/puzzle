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
const NM={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
const sky=n=>Array(n).fill('............');
const P=r=>{const o=[];for(const ch of r)o.push(ch==='c'?'CH':ch==='v'?'CV':ch);return o};
function look(name,rows,st,ex,give){
  const g0=rows.map(P);
  BLOCKED=new Set(); setBlocked(st,ex);
  const bare=run(g0.map(r=>r.slice()),st,ex).r;
  let min=0,sol=null;
  for(let d=1;d<=5;d++){ BLOCKED=new Set(); setBlocked(st,ex);
    const s2=solveInv2(g0.map(r=>r.slice()),st,ex,give,d);
    if(s2){min=d;sol=s2;break} }
  let gg={win:-1,moves:[]};
  if(min)gg=greedyOf({g:rows,s:st,e:ex,give,min},8000);   // greedyOf 는 글자열 판을 받는다
  const star=min? Math.max(0,3-Math.max(0,(gg.win<0?9:gg.win)-min)) : '-';
  if(sol){ const g2=g0.map(r=>r.slice());
    sol.forEach(q=>q.c.forEach(([x,y])=>g2[y][x]=q.p));
    const u=mkUnit(st), L=[];
    for(let t=0;t<30;t++){ const r=stepUnit(g2,u,ex);
      L.push(u.kind[0]+u.x+','+u.y+(u.gz?'열':'닫')); if(r!=='go'){L.push('→'+r);break} }
    console.log('    '+L.join(' ')); }
  console.log(name.padEnd(22)+' 맨몸:'+bare.padEnd(8)
    +' 최소해:'+(min||'못품')+(sol?' ['+sol.map(q=>NM[q.p]+'@'+q.c[0]).join(' ')+']':'')
    +'  탐욕:'+(gg.win<0?'못품':gg.win)+'  별'+star);
}
// A 학습 — 구덩이를 건너 스위치를 밟으면 문이 열린다
look('A 문 여는 법',
  [...sky(10), '........G...', '###.#W######', '############'], [1,10],[10,10], {D:2,J:2});
// B 학습 — 구덩이 바닥에 스위치. 밟고 설비로 빠져나온다
look('B 구덩이 속 스위치',
  [...sky(10), '........G...', '###..#######', '###W########'], [1,10],[10,10], {J:2,D:2});
// C 바닥 문 — 열리면 구멍이 되어 아래 방으로 떨어진다
look('C 바닥 문',
  [...sky(8), '............', '#.#W##G#####', '######.#####', '######.#####', '############'],
  [0,8],[6,11], {D:2,J:2});
// D 스위치 둘 — 둘 다 밟으면 도로 닫힌다. 하나만 밟아야 한다
look('D 두 번 밟으면 닫힘',
  [...sky(10), '........G...', '##W##W######', '############'], [1,10],[10,10], {J:2,D:2,K:2});
// E 열린 문 — 밟으면 닫힌다. 스위치를 피해 가야 한다
look('E 밟으면 닫힘',
  [...sky(10), '........g...', '####W#######', '############'], [1,10],[10,10], {J:2,D:2,K:2});
