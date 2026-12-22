// 새 잣대: 탐욕으로 풀면 설비를 몇 개 쓰나 → 별 몇 개를 받나
//   최소해와 같으면 생각 없이 별 3개. 1~2개 더 쓰면 결과 화면에서 "어?"가 나온다.
//   node engine/make.js engine/check-stars.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const GG=s=>s.g.map(r=>typeof r==='string'?PR(r):r.slice());

// 탐욕 플레이어: 도착점에 가장 가까워지는 자리에 놓는다. 막히면 되돌린다.
// 이기면 그때까지 쓴 설비 개수를 돌려준다.
function greedyPlay(s,g0,capTried){
  BLOCKED=new Set(); setBlocked(s.s,s.e);   // 출발 칸 제한 — 게임과 같은 조건으로
  let tried=0, undo=0, win=-1; const seen=new Set();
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
      tried++;
      if(m.win){ win=depth; return }          // 이 수가 마지막 — 지금까지 depth개를 썼다
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(win>=0)return; undo++; }
  };
  step(g0,Object.assign({},s.give),1);
  return {used:win,undo};
}
// 판의 이름으로 구간을 가른다 — 순서를 바꿔도 분류가 안 틀어진다
const band=(i,s)=>{ const n=(s&&s.name)||'';
  const m=n.match(/^설비 (\d+)/); if(m)return '설비'+m[1];
  if(n.startsWith('섞기'))return '섞기';
  return '학습' };
const acc={}; const three=[]; const hard=[];
STG.forEach((s0,i)=>{
  const s={...s0}, g=GG(s);
  const r=greedyPlay(s,g,600);
  const extra = r.used<0 ? null : r.used-s.min;
  const st = extra===null ? null : Math.max(0,3-Math.max(0,extra));
  const b=band(i,s0); acc[b]=acc[b]||{n:0,별3:0,별2:0,별1:0,못품:0};
  acc[b].n++;
  if(st===null){acc[b].못품++; hard.push((i+1)+' '+(s0.name||''))}
  else if(st>=3){acc[b].별3++; three.push(i+1)}
  else if(st===2)acc[b].별2++; else acc[b].별1++;
});
console.log('\n= 탐욕으로(생각 없이) 풀면 별이 몇 개 나오나 =');
console.log('구간     판수   별3(생각없이만점)  별2   별1  못품');
let T3=0,T=0;
for(const b of Object.keys(acc).sort()){
  const A=acc[b]; if(!A)continue; T3+=A.별3; T+=A.n;
  console.log(b.padEnd(8)+String(A.n).padStart(4)+String(A.별3).padStart(14)+
    String(A.별2).padStart(7)+String(A.별1).padStart(6)+String(A.못품).padStart(6));
}
console.log('\n전체 '+T+'판 중 탐욕이 별 3개를 그냥 가져가는 판 '+T3+'개 ('+Math.round(T3/T*100)+'%)');
console.log('그 판 번호: '+three.join(' '));
if(hard.length)console.log('\n탐욕이 못 푸는 판: '+hard.join(' / '));
