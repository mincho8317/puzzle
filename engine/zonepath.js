// 구역을 목표로 두 길을 짓는다
//   구역 = 판을 3×3으로 나눈 칸. 설비가 많을수록 출발에서 먼 구역을 고른다.
//   함정 길 = 구역에 가까워지며 가는 길 (탐욕이 따라온다)
//   정답 길 = 구역에서 멀어지며 도는 길 (탐욕이 안 본다)
//   도착점 = 두 길의 끝이 겹치는 자리
//   node engine/make.js engine/zonepath.js [시도수]
const CORES=DATA('cores.json'); const REG=buildRegistry(CORES);
const IDX=CORES.map(c=>c.idx);
let seed=+(process.env.SEED||20261222); const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
const one=()=>IDX[Math.floor(rnd()*IDX.length)];
const TRY=+(process.argv[2]||40);
const NZ=3;                                   // 3×3 구역
const ZW=Math.ceil(W/NZ), ZH=Math.ceil(H/NZ);
const zoneOf=(x,y)=>[Math.min(NZ-1,Math.floor(x/ZW)),Math.min(NZ-1,Math.floor(y/ZH))];
const zoneBox=(zx,zy)=>({x0:zx*ZW,y0:zy*ZH,x1:Math.min(W-1,zx*ZW+ZW-1),y1:Math.min(H-1,zy*ZH+ZH-1)});
const zoneGap=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);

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

// 합친 판에서 생긴 지름길을 막는다.
//   길을 따로 지을 땐 엔진이 그 길 안에서만 짧은 해를 막는다. 두 길을 겹쳐 놓으면
//   함정의 발판에서 정답의 발판으로 건너뛰는 제3의 길이 생기는데 아무도 안 본다.
//   의도한 설비 자리는 그대로 두고, 지름길에만 쓰인 설비 자리를 메우거나 받침을 판다.
function blockShort(rows,st,ex,give,wantMin,keep){
  let g=rows.slice();
  for(let round=0;round<12;round++){
    BLOCKED=new Set(); setBlocked(st);
    const sol=solveInv2(g.map(r=>r.split('')),st,ex,Object.assign({},give),8);
    if(!sol)return null;                       // 막다가 아예 못 풀게 됐다
    if(sol.length>=wantMin)return {g,min:sol.length};
    let cut=false;
    for(const q of sol){
      const [qx,qy]=q.c[0];
      if(keep.has(qx+','+qy))continue;         // 의도한 설비 자리는 건드리지 않는다
      if(qx===ex[0]&&qy===ex[1])continue;
      if(qx===st[0]&&qy===st[1])continue;
      const h=g.map(r=>r.split(''));
      if(h[qy][qx]!=='#'){ h[qy][qx]='#' }                                   // 그 칸을 지형으로 메운다
      else if(MOUNT.has(q.p)&&qy+1<H&&h[qy+1][qx]==='#'){ h[qy+1][qx]='.' }  // 바닥 부착 설비 — 받침을 파낸다
      else continue;
      g=h.map(r=>r.join('')); cut=true; break;
    }
    if(!cut)return null;                       // 막을 칸이 없다
  }
  return null;
}

const over=[]; const SAMP={};
const keep=(k,v)=>{ if(!SAMP[k])SAMP[k]=v };
const notes={}; const bump=k=>notes[k]=(notes[k]||0)+1;
const W6={}; const soak=()=>{for(const k in WHY6)W6[k]=(W6[k]||0)+WHY6[k]};
const endAt={}; const mark=i=>endAt[i]=(endAt[i]||0)+1;
const nA2={}; const bumpA=k=>nA2[k]=(nA2[k]||0)+1;
// 함정 길에 성공한 조각 조합을 길이별로 기억해 두고 다음 시도에서 먼저 써본다.
//   시간의 6할을 먹는 자리라, 통하는 조합을 다시 쓰는 것만으로도 효과가 있을 수 있다.
const GOOD={}; let reuseWin=0, reuseTry=0;
const pickSeq=(n,k)=>{
  const pool=GOOD[n]||[];
  if(pool.length&&k<Math.min(+(process.env.REUSE||8),pool.length)){
    reuseTry++; return {seq:pool[pool.length-1-k].slice(),reused:true} }
  const seq=[]; for(let i=0;i<n;i++)seq.push(one()); return {seq,reused:false};
};
const keepSeq=(n,seq)=>{ const a=GOOD[n]=GOOD[n]||[];
  const k=seq.join(','); if(a.some(x=>x.join(',')===k))return;
  a.push(seq); if(a.length>40)a.shift() };
let nTrap=0,nAns=0,nCommon=0,ok=0; const got=[];
const SY=[]; for(let y=10;y>=5;y--)SY.push(y);   // 위쪽 구역을 목표로 삼을 여지가 남게

for(let t=0;t<TRY;t++){
  const sx=1+Math.floor(rnd()*3), sy=SY[Math.floor(rnd()*SY.length)];
  const sz=zoneOf(sx,sy);
  // 설비가 많을수록 먼 구역 — 조각 수로 가늠한다
  const nCore=(+(process.env.NC||4))+Math.floor(rnd()*3);              // 조각 4~6개 — 설비가 많아야 함정이 산다
  const wantGap=nCore>=4?3:(nCore===3?2:1);
  // 목표 구역은 출발보다 '위'이면서 '옆'이어야 한다.
  //   아래로 가는 건 떨어지기만 하면 되니 설비가 안 들고,
  //   옆으로만 가면 거리가 판 너비에서 막힌다. 둘 다 벌어져야 길이 길어진다.
  const zs=[];
  for(let zx=0;zx<NZ;zx++)for(let zy=0;zy<NZ;zy++){
    const dy=sz[1]-zy, dx=Math.abs(zx-sz[0]);
    if(dy<1||dx<1)continue;
    if(dx+dy<wantGap)continue;
    zs.push([zx,zy]);
  }
  if(!zs.length){bump('쓸 구역이 없음');continue}
  const z=zs[Math.floor(rnd()*zs.length)];
  const box=zoneBox(z[0],z[1]);
  // ── 함정 길: 구역에 가까워지며
  let TR=null;
  for(let k=0;k<24&&!TR;k++){
    const pk=pickSeq(nCore,k); const seq=pk.seq;
    ZONE6={...box,want:0};            // 거리를 재는 기준으로만 쓴다
    GAIN6={want:1,big:+(process.env.BIG||1)};             // 함정 — 앞에서 크게 벌고 뒤에서 못 번다
    SLOPE6=null; ALLEX6=true; DBG6=null;
    const q=chain6(seq.map(i=>REG[i]),sx,sy,k%2===0,false,k%3);
    soak();
    if(!q||!q.length){ let far=0; for(const k2 in WHY6){const m=k2.match(/^조각 (\d+)을 못 놓음/); if(m)far=Math.max(far,+m[1])} mark(far||'끝에서') }
    if(q&&q.length){TR=q; keepSeq(nCore,seq); if(pk.reused)reuseWin++}
  }
  ZONE6=null; SLOPE6=null; GAIN6=null;
  if(!TR){bump('함정 길을 못 지음');keep('함정 길을 못 지음',{zone:box,s:[sx,sy],nCore});continue}
  nTrap++;
  const tr=TR[0];
  const exT=new Set(TR.map(h=>h.e.join(',')));
  keep('함정 길 성공보기',{g:tr.g,s:[sx,sy],zone:box,exT:[...exT],nCore});
  // ── 정답 길: 같은 판 위에, 구역에서 멀어지며, 조각을 적게
  let AN=null, common=null, lastExA=[], lastAnG=null;
  // 앞부분을 한 번 짓고, 마지막 조각만 31가지를 전부 갈아끼워 본다.
  //   통째로 다시 짓는 것보다 훨씬 싸게 많은 끝자리를 시험할 수 있다.
  const BIGV=+(process.env.BIG||1);
  const PRE=+(process.env.PRE||60);
  for(let k=0;k<PRE&&!AN;k++){
    const nA=Math.max(2,nCore-(+(process.env.NAD||2)));   // 정답은 함정보다 이만큼 짧게 — 1개짜리 정답은 탐욕이 그냥 맞춘다
    ZONE6={...box,want:0}; SLOPE6=null; AIMEND6=null; ALLEX6=false; DBG6=null;
    let head={g:tr.g,pieces:[],cur:[sx,sy]};
    if(nA>1){                                   // 앞부분 — 처음엔 헛걸음 같게
      GAIN6=process.env.NOTRAP?null:{want:-1,big:BIGV};
      const seq=[]; for(let i=0;i<nA-1;i++)seq.push(one());
      const pre=chain6(seq.map(i=>REG[i]),sx,sy,false,false,k%3,head);
      if(!pre){bumpA('앞부분을 못 지음');continue}
      // 앞부분의 설비와 현재 위치를 그대로 넘긴다.
      //   지형만 넘기면 엔진이 '이 길은 설비 한 개짜리'로 알고 짧은 해를 안 막는다.
      head={g:pre.g, pieces:JSON.parse(JSON.stringify(pre.want)),
            cur:pre.marks[pre.marks.length-1].land.slice()};
    }
    GAIN6=null;                                  // 마지막 조각은 끝만 맞추면 된다
    AIMEND6={cells:exT,slack:(+(process.env.SLACK||2))+(k%3)}; ALLEX6=true;
    for(const idx of IDX){                       // 조각 31가지를 차례로
      const q=chain6([REG[idx]],sx,sy,false,false,k%3,head);
      if(!q||!q.length)continue;
      const exA=new Set(q.map(h=>h.e.join(',')));
      lastExA=[...exA]; lastAnG=q[0];
      const c=[...exT].filter(e=>exA.has(e));
      if(c.length){AN=q; common=c; break}
    }
    if(!AN)bumpA('마지막 조각 31가지 다 빗나감');
  }
  ZONE6=null; SLOPE6=null; GAIN6=null; AIMEND6=null;
  if(!AN){bump('정답 길을 못 지음/겹치는 끝이 없음');
    if(lastExA.length)keep('겹치는 끝이 없음',{trap:tr,ans:lastAnG,s:[sx,sy],zone:box,exT:[...exT],exA:lastExA});
    continue}
  nAns++; nCommon++;
  const an=AN[0];
  // ── 도착점을 겹치는 자리에서 골라 재본다
  let best=null; let anyBoard=null;
  // 두 길이 의도한 설비 자리 — 지름길을 막을 때 건드리면 안 된다
  const safeCells=new Set();
  [].concat(tr.want||[],an.want||[]).forEach(q=>q.c.forEach(([x,y])=>safeCells.add(x+','+y)));
  const bothGive={}; for(const o of [an.give,tr.give])for(const k in o)bothGive[k]=(bothGive[k]||0)+o[k];
  for(const ce of common){
    const ex=ce.split(',').map(Number);
    // 도착이 출발 바로 윗칸이면 유닛이 거기서 태어나 즉시 클리어된다
    if(ex[0]===sx&&ex[1]===sy-1){bumpA('도착이 출발 바로 위');continue}
    BLOCKED=new Set(); setBlocked([sx,sy]);
    const want=Math.max(an.min||1,2);
    const fixed=blockShort(an.g,[sx,sy],ex,bothGive,want,safeCells);
    if(!fixed){bumpA('합친 판의 짧은 해를 못 막음');continue}
    const merged=fixed.g;
    const w=solveInv2(merged.map(r=>r.split('')),[sx,sy],ex,bothGive,8);
    if(!w)continue;
    const trueMin=w.length;
    const give2={}; w.forEach(q=>give2[q.p]=(give2[q.p]||0)+1);
    let tot=trueMin; while(tot<trueMin+2){ give2.J=(give2.J||0)+1; tot++ }
    const SS={g:merged,s:[sx,sy],e:ex,give:give2,min:trueMin};
    if(trace6(merged.map(r=>r.split('')),SS.s,ex).res==='win')continue;
    if(!anyBoard)anyBoard=SS;   // 겹치기까지 온 판은 다 남긴다 — 다듬기는 고치기 단계가 한다
    const gg=greedyOf(SS,6000);
    if(gg.win<=trueMin)continue;
    const nd=decoOf(SS,gg.moves);
    if(!best||nd<best.nd)best={ex,SS,used:gg.win,nd,moves:gg.moves};
    if(!nd)break;
  }
  if(anyBoard)over.push(anyBoard);
  if(!best){bump('어느 끝에서도 탐욕을 못 속임');
    if(anyBoard){ const gg=greedyOf(anyBoard,6000);
      keep('탐욕을 못 속임',{...anyBoard,moves:gg.moves,used:gg.win,zone:box}); }
    continue}
  if(best.nd){bump('장식이 섞임');
    keep('장식이 섞임',{...best.SS,moves:best.moves,used:best.used,nd:best.nd,zone:box});continue}
  ok++; got.push({...best.SS,used:best.used});
}
console.log('\n= 구역을 목표로 두 길 짓기 (3×3) =');
console.log('시도 '+TRY+'번');
console.log('  함정 길을 지음          '+nTrap);
console.log('  정답 길도 짓고 끝이 겹침 '+nCommon);
console.log('  탐욕이 더 쓰고 장식 없음 '+ok+'   ← 쓸 수 있는 판');
console.log('\n정답 길 안쪽:'); Object.entries(nA2).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log('  '+k+': '+v+'번'));
console.log('\n함정 길이 멈춘 자리 (조각 번호):');
Object.entries(endAt).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log('  '+(k==='끝에서'?'조각은 다 놓고 출구에서':(k+'번째 조각'))+': '+v+'번'));
console.log('\n엔진이 버린 이유 (많은 순 10개):');
Object.entries(W6).sort((a,b)=>b[1]-a[1]).slice(0,10).forEach(([k,v])=>console.log('  '+k+': '+v));
console.log('\n막힌 이유:');
Object.entries(notes).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log('  '+k+': '+v+'번'));
fs.writeFileSync(ENG+'/data/zonepath.json',JSON.stringify(got));
fs.writeFileSync(ENG+'/data/zoneover.json',JSON.stringify(over));
fs.writeFileSync(ENG+'/data/zonesamp.json',JSON.stringify(SAMP));
console.log('막힌 보기 '+Object.keys(SAMP).join(' / ')+' 를 data/zonesamp.json 에 남겼습니다.');
console.log('\n겹치기까지 온 판 '+over.length+'개를 data/zoneover.json 에 남겼습니다.');
