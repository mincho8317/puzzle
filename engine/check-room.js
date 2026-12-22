// 왜 어떤 구간은 발판을 깔아도 안 움직이나?
// 후보 발판이 어느 문턱에서 걸러지는지 단계별로 센다.
//   자리 있음 → 판이 성립함(okay) → 탐욕 되돌림이 늚
//   node engine/make.js engine/check-room.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const G=s=>s.g.map(r=>typeof r==='string'?PR(r):r.slice());

function solves(s,g,cap){ BLOCKED=new Set(); setBlocked(s.s,s.e);
  return solveInv2(g,s.s,s.e,{...s.give},cap); }
// 판이 성립하나: 맨몸으론 못 가고, 최소해가 그대로여야 한다
function okay(s,g){
  if(trace6(g.map(z=>z.slice()),s.s,s.e).res==='win')return false;
  const w=solves(s,g,s.min+2);
  return !!(w && w.length===s.min);
}
function greedyUndo(s,g0,capTried){
  BLOCKED=new Set(); setBlocked(s.s,s.e);   // 출발 칸 제한 — 게임과 같은 조건으로
  let tried=0,undo=0,done=false; const seen=new Set();
  const step=(g,left,depth)=>{
    if(done||tried>=capTried||depth>s.min+2)return;
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[];
    const nr=(x,y)=>pts.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!nr(x,y))continue;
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
const band=i=> i<16?'학습':i<30?'섞기':i<50?'설비3':i<70?'설비4':i<85?'설비5':'설비6';
const acc={};
const PICK={};  // 구간마다 다섯 판만 재서 시간을 아낀다
STG.forEach((s0,i)=>{ const b0=band(i); PICK[b0]=(PICK[b0]||0)+1; s0.__skip=PICK[b0]>5; });
STG.forEach((s0,i)=>{
  if(s0.__skip)return;
  const s={...s0}, g=G(s);
  const b=band(i); acc[b]=acc[b]||{n:0,빈칸:0,자리:0,성립:0,늚:0,되돌림:0};
  const A=acc[b]; A.n++;
  let empty=0; for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]==='.')empty++;
  A.빈칸+=empty;
  const base=greedyUndo(s,g,250); A.되돌림+=Math.max(0,base);
  // 발판 후보를 전부 훑는다 (길이 2~4, 머리 위가 비어야)
  let fit=0,ok=0,up=0;
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue;
    let good=true;
    for(let k=0;k<len;k++){ const cx=x+k;
      if(g[y][cx]!=='.'){good=false;break}
      if(cx===s.s[0]&&y===s.s[1]){good=false;break}
      if(cx===s.e[0]&&y===s.e[1]){good=false;break}
      if(y>0&&g[y-1][cx]==='#'){good=false;break} }
    if(!good)continue;
    fit++;
    const h=g.map(z=>z.slice()); for(let k=0;k<len;k++)h[y][x+k]='#';
    if(!okay(s,h))continue;
    ok++;
    const u=greedyUndo(s,h,250);
    if(u>Math.max(0,base))up++;
  }
  A.자리+=fit; A.성립+=ok; A.늚+=up;
});
console.log('\n= 발판 후보가 어디서 걸러지나 (판 하나당 평균) =');
console.log('구간    판수  빈칸   자리   성립   되돌림늚   지금되돌림');
for(const b of ['학습','섞기','설비3','설비4','설비5','설비6']){
  const A=acc[b]; if(!A)continue;
  const f=n=>(n/A.n).toFixed(1).padStart(6);
  console.log(b.padEnd(7)+String(A.n).padStart(3)+f(A.빈칸)+f(A.자리)+f(A.성립)+f(A.늚)+'   '+(A.되돌림/A.n).toFixed(1));
}
