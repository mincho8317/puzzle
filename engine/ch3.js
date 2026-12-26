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
    console.log('    '+name+': '+L.join(' ')); }
  console.log(name.padEnd(22)+' 맨몸:'+bare.padEnd(8)
    +' 최소해:'+(min||'못품')+(sol?' ['+sol.map(q=>NM[q.p]+'@'+q.c[0]).join(' ')+']':'')
    +'  탐욕:'+(gg.win<0?'못품':gg.win)+'  별'+star);
}
// F 수평대포는 닫힌 문에 막힌다
look('F 대포와 닫힌 문',
  [...sky(10), '........G...', '##W##.......', '............'], [1,10],[10,10], {CH:2,D:2,J:2});
// G 날아 지나가면 스위치가 안 눌린다
look('G 날면 안 눌린다',
  [...sky(10), '........G...', '###.##W#####', '############'], [1,10],[10,10], {CH:2,J:2,D:2});
// H 계단으로 턱 위 스위치에 오른다
look('H 계단과 스위치',
  [...sky(11), '......W.G...', '############'], [1,11],[10,11], {S:2,J:2,D:2,K:2});
// M 문 둘이 함께 뒤집힌다 — 열린 쪽은 닫히고 닫힌 쪽은 열린다
look('M 문이 둘',
  [...sky(10), '....g...G...', '###.##W#####', '############'], [1,10],[10,10], {D:2,J:2,K:2});
// J 블록으로 돌려세워 스위치를 피한다
look('J 블록과 스위치',
  [...sky(10), '.G..........', '######W#####', '############'], [5,10],[0,10], {K:2,J:2,D:2});
// K 두 종류 섞기
look('K 두 종류',
  [...sky(9), '............', '........G...', '###.#W###.##', '############'], [1,10],[10,10], {J:2,D:2,S:2,K:2});
// L 세 종류 섞기
look('L 세 가지 일',
  [...sky(9), '............', '........G..#', '###.#W######', '############'], [1,10],[11,9], {J:2,D:2,S:2,K:2});
