// 두 갈래 길을 지어본다 — 앞부분은 공유하고 뒤에서 갈라진다
//   길 A = 최소해, 길 B = 더 비싼 길(함정)
//   node engine/make.js engine/twopath.js [시도수]
const CORES=DATA('cores.json');
const REG=buildRegistry(CORES);
const IDX=CORES.map(c=>c.idx);
let seed=20261222; const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
const one=()=>IDX[Math.floor(rnd()*IDX.length)];
const TRY=+(process.argv[2]||60), BTRY=+(process.argv[3]||40);
let bTriesTot=0, repaired=0;
const SY=[]; for(let y=10;y>=2;y--)SY.push(y);

const GOODSEQ=[];           // 지어진 적 있는 조각 조합을 기억해 다시 쓴다
function buildA(seq){
  for(let deep=0;deep<3;deep++)
  for(let sx=1;sx<=3;sx++) for(const sy of SY)
  for(const fl of [false,true]) for(const bw of [false,true]){
    DBG6=[]; ALLEX6=true;
    const q=chain6(seq.map(i=>REG[i]),sx,sy,fl,bw,deep);
    if(q&&q.length){ GOODSEQ.push(seq.slice());
      return {hits:q,snaps:DBG6.filter(d=>d.cur&&d.pieces&&d.g),sx,sy,fl,bw,deep}; }
  }
  return null;
}
const got=[];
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
function decoOf(S,list){
  if(!list)return 0; let n=0;
  for(let i=0;i<list.length;i++){
    const g=S.g.map(r=>r.split('')); BLOCKED=new Set(); setBlocked(S.s,S.e); let ok=true;
    for(const [p,x,y] of list.filter((_,j)=>j!==i)){
      const L=legal(g,x,y,p); if(!L){ok=false;break} L.forEach(([a,b])=>g[b][a]=p) }
    if(ok&&trace6(g.map(z=>z.slice()),S.s,S.e).res==='win')n++;
  }
  return n;
}
// 합친 판에서 더 싼 해가 생기면 막는다 (엔진의 '짧은 해 막기'를 합친 판에 다시 적용)
function repairMerged(rows,st,ex,give,keep,routes,targetMin,rounds){
  const good=new Set(keep.map(p=>p[0]+','+p[1]));
  const alive=t3=>routes.every(r=>{
    const h=t3.map(q=>q.split('')); r.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));
    return trace6(h,st,ex).res==='win'; });
  for(let round=0;round<rounds;round++){
    if(trace6(rows.map(r=>r.split('')),st,ex).res==='win')return null;   // 맨몸으로 닿으면 못 씀
    BLOCKED=new Set(); setBlocked(st);
    const sol=solveInv2(rows.map(r=>r.split('')),st,ex,Object.assign({},give),targetMin);
    if(!sol)return null;
    if(sol.length===targetMin)return rows;                              // 됐다
    const h2=rows.map(r=>r.split('')); sol.forEach(q=>q.c.forEach(([x,y])=>h2[y][x]=q.p));
    const badPath=trace6(h2,st,ex).pts||[];
    const tries=[];
    const free=(x,y)=>inb6(x,y)&&!good.has(x+','+y);
    const put=(x,y,ch)=>{ if(!free(x,y))return;
      if(ch==='#'&&rows[y][x]==='#')return;
      if(ch==='.'&&rows[y][x]!=='#')return;
      tries.push([x,y,ch]) };
    for(const q of sol){
      const [qx,qy]=q.c[0];
      put(qx,qy,'#');
      if(MOUNT.has(q.p))put(qx,qy+1,'.');
      if(q.p==='S'){ put(qx-1,qy,'.'); put(qx+1,qy,'.') }
      if(q.p==='K'){ put(qx-1,qy,'#'); put(qx+1,qy,'#') }
      if(q.p==='D'){ const xs=q.c.map(c=>c[0]), y=q.c[0][1];
        put(Math.min(...xs)-1,y,'.'); put(Math.max(...xs)+1,y,'.');
        q.c.forEach(([bx,by])=>put(bx,by,'#')); }
    }
    for(const [x,y] of badPath){ put(x,y,'#'); if(inb6(x,y+1))put(x,y+1,'.'); }
    let fixed=false;
    for(const [x,y,ch] of tries){
      const t3=rows.slice(); t3[y]=t3[y].substring(0,x)+ch+t3[y].substring(x+1);
      if(trace6(t3.map(r=>r.split('')),st,ex).res==='win')continue;     // 맨몸으로 닿으면 안 됨
      if(!alive(t3))continue;                                           // 두 길이 다 살아야 함
      rows=t3; fixed=true; break;
    }
    if(!fixed)return null;
  }
  return null;
}
let built=0, bTried=0, bBuilt=0, overlap=0, cheaper=0, ok=0;
const notes={};
for(let t=0;t<TRY;t++){
  // 반은 지어진 적 있는 조합에서, 반은 새로
  const seqA=(GOODSEQ.length&&rnd()<0.5)?GOODSEQ[Math.floor(rnd()*GOODSEQ.length)].slice()
                                        :[one(),one(),one()];
  const A=buildA(seqA);
  if(!A){notes['A를 못 지음']=(notes['A를 못 지음']||0)+1;continue}
  built++;
  const a=A.hits[0];                       // 길 A (최소해 a.min개)
  const exA=new Set(A.hits.map(h=>h.e.join(',')));
  // 갈라질 지점: 마지막 조각 하나 전
  const snap=A.snaps[Math.max(0,A.snaps.length-1)];
  if(!snap||!snap.pieces||!snap.pieces.length){notes['갈림점이 없음']=(notes['갈림점이 없음']||0)+1;continue}
  const basePieces=snap.pieces, baseG=snap.g, baseCur=snap.cur;
  // 길 B — 조각 둘을 더 붙여 더 비싸게
  // A의 출구에 닿는 B가 나올 때까지 여러 번 지어본다
  let B=null, common=null, anyB=false, tries=0;
  for(let k=0;k<BTRY&&!B;k++){
    bTried++; tries++;
    const nB=2;                                // 조각 둘 — A보다 비싸게
    const seqB=[]; for(let z=0;z<nB;z++)seqB.push(one());
    DBG6=null; ALLEX6=true;
    const q=chain6(seqB.map(i=>REG[i]),A.sx,A.sy,false,false,k%3,
                   {g:baseG,pieces:basePieces,cur:baseCur});
    if(!q||!q.length)continue;
    anyB=true;
    const exB=new Set(q.map(h=>h.e.join(',')));
    const c=[...exA].filter(e=>exB.has(e));
    if(c.length){B=q; common=c}
  }
  if(!anyB){notes['B를 못 지음']=(notes['B를 못 지음']||0)+1;continue}
  bBuilt++;
  if(!B){notes['공통 출구 없음']=(notes['공통 출구 없음']||0)+1;continue}
  overlap++; bTriesTot+=tries;
  const b=B[0];
  if(b.min===a.min){notes['두 길 값이 같음']=(notes['두 길 값이 같음']||0)+1;continue}
  cheaper++;
  // 공통 출구를 하나씩 재본다 — 탐욕이 비싼 길을 고르는 출구를 찾는다
  const merged=b.g.slice();
  let best=null;
  for(const ce of common){
    const ex=ce.split(',').map(Number);
    BLOCKED=new Set(); setBlocked(b.s,b.e);
    const w=solveInv2(merged.map(r=>r.split('')),b.s,ex,{...b.give},a.min+2);
    if(!w)continue;
    const trueMin=w.length;
    const give2=Object.assign({},b.give);
    let tot=0; for(const k in give2)tot+=give2[k];
    const need={}; w.forEach(q=>need[q.p]=(need[q.p]||0)+1);
    for(const k in need) if((give2[k]||0)<need[k]) give2[k]=need[k];
    tot=0; for(const k in give2)tot+=give2[k];
    while(tot>trueMin+2){ let cut=false;
      for(const k in give2){ if(give2[k]>(need[k]||0)&&tot>trueMin+2){give2[k]--;tot--;cut=true} }
      if(!cut)break; }
    while(tot<trueMin+2){ give2.J=(give2.J||0)+1; tot++ }
    const SS={g:merged,s:b.s,e:ex,give:give2,min:trueMin};
    const gg=greedyOf(SS,6000);
    if(gg.win<=trueMin)continue;
    const nd=decoOf(SS,gg.moves);
    if(!best||nd<best.nd||(nd===best.nd&&gg.win>best.used))
      best={ex,trueMin,give2,used:gg.win,nd};
    if(!nd)break;
  }
  if(!best){notes['어느 출구도 탐욕을 못 속임']=(notes['어느 출구도 탐욕을 못 속임']||0)+1;continue}
  if(best.nd){notes['장식이 섞임']=(notes['장식이 섞임']||0)+1;continue}
  const rows=merged, ex=best.ex, trueMin=best.trueMin, give2=best.give2, gg={win:best.used};
  ok++; got.push({min:trueMin,used:gg.win,ex,g:rows,s:b.s,give:give2});
}
console.log('\n= 두 갈래 길 짓기 =');
console.log('시도 '+TRY+'번');
console.log('  길 A를 지음            '+built);
console.log('  길 B도 지음            '+bBuilt+'  (B 시도 '+bTried+'번)');
console.log('  출구가 겹침            '+overlap);
console.log('  두 길의 값이 다름      '+cheaper);
console.log('  탐욕이 더 쓰고 장식 없음 '+ok+'   ← 쓸 수 있는 판');

console.log('  (B를 평균 '+(overlap?Math.round(bTriesTot/overlap):0)+'번 지어야 출구가 겹침)');
if(got.length)fs.writeFileSync(ENG+'/data/twopath.json',JSON.stringify(got));
console.log('\n막힌 이유:');
Object.entries(notes).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log('  '+k+': '+v+'번'));
