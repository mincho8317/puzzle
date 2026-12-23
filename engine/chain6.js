// ===== 공통 창구 =====
// make(g, pos, dir, opt) → {g, pieces, land} | null
//   g: 판(배열의 배열), pos: 유닛이 선 칸, dir: 보는 방향, opt: 전이별 변형 번호
const inb6=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
function blank6(){const a=[];for(let y=0;y<H;y++)a.push('.'.repeat(W).split(''));return a}
var ROUNDS6=6;
var SHOW6=false;   // 참이면 조각의 '보여줄 지형'까지 깐다 (학습 스테이지용)
var AIM6=0;
// 구역을 목표로 삼아 조각을 붙인다 — 가까워지는 길이 함정, 멀어지는 길이 정답
var ZONE6=null;   // {x0,y0,x1,y1,want:1 가까워져야 / -1 멀어져야}
// 길의 '모양'을 정한다. 점프대는 한 개로 세로 3칸을 버는데 가로는 한 칸마다 발판이 든다.
//   가파른 길(세로 우선) = 싼 길, 완만한 길(가로 우선) = 비싼 길.
//   want:1 가파르게 / -1 완만하게, only:n 앞 몇 조각만 본다.
var SLOPE6=null;
// 비용이 앞에 몰린 길인지 뒤에 몰린 길인지를 가른다.
//   조각 하나하나가 목표 구역까지의 거리를 얼마나 줄였는지(gain)를 재서,
//   함정(want:1)은 앞 조각이 크게 벌고 뒤 조각이 거의 못 벌게,
//   정답(want:-1)은 그 반대로 — 처음엔 헛걸음 같다가 뒤에서 한 번에 간다.
//   탐욕은 눈앞의 이득만 보므로 앞에서 크게 버는 쪽(함정)을 따라온다.
var GAIN6=null;
function zdist6(x,y){ if(!ZONE6)return 0;
  const dx=x<ZONE6.x0?ZONE6.x0-x:(x>ZONE6.x1?x-ZONE6.x1:0);
  const dy=y<ZONE6.y0?ZONE6.y0-y:(y>ZONE6.y1?y-ZONE6.y1:0);
  return dx+dy; }
// 마지막 조각의 착지를 특정 칸들 근처로 맞춘다 — 두 길의 끝을 겹치게 하려고
var AIMEND6=null;   // {cells:Set('x,y'), slack:n}
var ALLEX6=false;   // 참이면 통과한 출구를 전부 모아 돌려준다 (함정 지을 자리 고르기용)
var BAIT6=false;    // 참이면 통과한 출구 중 '함정이 되는' 쪽을 고른다

// 탐욕 플레이어 — 도착점에 가장 가까워지는 자리에 놓고, 막히면 되돌린다.
// 이 사람이 최소해보다 설비를 더 쓰면, 클리어는 하는데 별이 깎인다. 그게 목표다.
function greedyUsed6(g0,st,ex,give,min,capTried){
  BLOCKED=new Set(); setBlocked(st);
  let tried=0, win=-1; const seen=new Set();
  const step=(g,left,depth)=>{
    if(win>=0||tried>=capTried||depth>min+2)return;
    const t=trace6(g.map(z=>z.slice()),st,ex);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>h[b][a]=p);
        const t2=trace6(h.map(z=>z.slice()),st,ex); const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-ex[0])+Math.abs(z[1]-ex[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=capTried)return;
      tried++; if(m.win){win=depth;return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(win>=0)return; }
  };
  step(g0,Object.assign({},give),1);
  return win;
}   // 1이면 위로, -1이면 아래로, 2면 옆으로(오른쪽·같은 높이) 가는 출구를 먼저 본다
const FIX6={};
const WHY6={}; const note6=k=>{WHY6[k]=(WHY6[k]||0)+1}; var DBG6=null;
var STALL6={};   // 몇 번째 조각에서 멈췄나 (조각 수별)
function trace6(g,st,ex){
  const u={x:st[0],y:st[1],d:1,fall:0,glide:0,jumped:false,jy:0,seen:new Set(),air:0,kind:'walk',via:null,glideLeft:0};
  const pts=[[u.x,u.y]], kinds=['walk'];
  for(let t=0;t<180;t++){const r=stepUnit(g,u,ex||[-9,-9]);
    if(u.via)u.via.forEach(v=>{pts.push(v);kinds.push(u.kind)});
    pts.push([u.x,u.y]); kinds.push(u.kind);
    if(r!=='go')return {pts,kinds,res:r}}
  return {pts,kinds,res:'t'};
}
// 유닛이 지금 어느 칸에서 어느 쪽을 보는지
function facingAt(g,pieces,st,cur){
  const h=g.map(r=>r.slice()); pieces.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));
  const t=trace6(h,st,null);
  for(let i=0;i<t.pts.length-1;i++){
    if(t.pts[i][0]===cur[0]&&t.pts[i][1]===cur[1]){
      const dx=t.pts[i+1][0]-cur[0];
      if(dx!==0)return dx>0?1:-1;
    }
  }
  return 1;
}
// ── 점프대 전이: 기록된 모양을 찍는다
function stampMaker(core){
  const mir=c=>({solid:c.solid.map(p=>[-p[0],p[1]]), empty:(c.empty||[]).map(p=>[-p[0],p[1]]),
                 show:(c.show||[]).map(p=>[-p[0],p[1]]),
                 path:c.path.map(p=>[-p[0],p[1]]), land:[-c.land[0],c.land[1]],
                 want:c.want.map(q=>({p:q.p,c:q.c.map(p=>[-p[0],p[1]])}))});
  return function(g,pos,dir,opt){
    const b=(opt%2===0)?core:mir(core);
    const [ax,ay]=pos, h=g.map(r=>r.slice());
    for(const [dx,dy] of (b.empty||[])){const x=ax+dx,y=ay+dy;
      if(inb6(x,y)&&h[y][x]==='#'){note6('찍기: 비울 칸이 지형');return null}}
    for(const [dx,dy] of b.path){const x=ax+dx,y=ay+dy;
      if(!inb6(x,y)){note6('찍기: 자취가 틀 밖');return null}
      if(h[y][x]==='#'){note6('찍기: 자취가 지형에 막힘');return null}}
    for(const [dx,dy] of b.solid){const x=ax+dx,y=ay+dy;
      if(!inb6(x,y)){note6('찍기: 지형이 틀 밖');return null} h[y][x]='#'}
    // 학습 스테이지에서는 '보여줄 지형'까지 깐다 — 뭘 배우는지 판에 드러나야 한다
    if(SHOW6) for(const [dx,dy] of (b.show||[])){const x=ax+dx,y=ay+dy;
      if(!inb6(x,y)){note6('찍기: 보여줄 지형이 틀 밖');return null} h[y][x]='#'}
    const pieces=[];
    for(const q of b.want){const cc=q.c.map(p=>[p[0]+ax,p[1]+ay]);
      if(cc.some(p=>!inb6(p[0],p[1])||h[p[1]][p[0]]==='#')){note6('찍기: 설비가 지형에 묻힘');return null}
      pieces.push({p:q.p,c:cc})}
    const land=[ax+b.land[0], ay+b.land[1]];
    if(!inb6(land[0],land[1])){note6('찍기: 착지가 틀 밖');return null}
    if(!inb6(land[0],land[1]+1)){note6('찍기: 착지 밑이 틀 밖');return null}
    if(h[land[1]+1][land[0]]!=='#'){
      if(h[land[1]][land[0]]!=='.'){note6('찍기: 착지 바닥을 못 깔음');return null}
      h[land[1]+1][land[0]]='#';
    }
    return {g:h,pieces,land};
  };
}
// ── 나머지: 빌더를 같은 창구로 감싼다
function wrapBuilder(kind,fn,paramList){
  return function(g,pos,dir,opt){
    const p=paramList[opt%paramList.length];
    const r=fn(g.map(r2=>r2.slice()),pos,dir,...p);
    if(!r)return null;
    return {g:r.g, pieces:r.pieces||[r.piece], land:r.land};
  };
}
// ===== 전이 31개를 전부 같은 창구로 등록 =====
function buildRegistry(CORES){
  const reg={};
  const P2=[]; for(let k=0;k<=4;k++)P2.push([k]);
  const PD=[]; for(let k=0;k<=4;k++)for(let p=1;p<=3;p++)PD.push([k,p]);
  const PG=[]; for(let d=2;d<=9;d++)for(let e=1;e<=5;e++)PG.push([d,e]);
  CORES.forEach(c=>{
    const nm=(c.name||'').split(' (')[0];
    const pt=Object.keys(c.give)[0];
    let make=null, opts=2;
    if(G2[nm]){ make=wrapBuilder(nm,G2[nm],PG); opts=PG.length }
    else if(c.want.length===1&&pt==='S'){ make=wrapBuilder('S',attachS,P2); opts=P2.length }
    else if(c.want.length===1&&pt==='K'){ make=wrapBuilder('K',attachK,P2); opts=P2.length }
    else if(c.want.length===1&&pt==='D'){ make=wrapBuilder('D',attachD,PD); opts=PD.length }
    else { make=stampMaker(c); opts=2 }
    reg[c.idx]={core:c,make,opts,name:c.name,stamped:!G2[nm]&&!(c.want.length===1&&['S','K','D'].includes(pt))};
  });
  return reg;
}
// ===== 엔진: 길 하나만 안다 =====
// 설비마다 빼봐서 자취가 달라지는지 — 하나라도 장식이면 false
function allUseful6(gRaw,pieces,st){
  const h=gRaw.map(r=>r.slice()); pieces.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));
  const full=(trace6(h,st,null).pts||[]).map(p=>p[0]+','+p[1]).join(' ');
  for(const q of pieces){
    const hq=gRaw.map(r=>r.slice());
    pieces.forEach(o=>{ if(o!==q)o.c.forEach(([x,y])=>hq[y][x]=o.p) });
    if((trace6(hq,st,null).pts||[]).map(p=>p[0]+','+p[1]).join(' ')===full)return false;
  }
  return true;
}
// base를 주면 이미 지어진 판 위에 이어 짓는다 — 두 번째 길을 낼 때 쓴다
//   base = {g:[줄 문자열...], pieces:[...], cur:[x,y]}
function chain6(seq,sx,sy,floorRow,backWall,deep,base){
  for(const k in WHY6)delete WHY6[k];
  if(!inb6(sx,sy+1))return null;
  let g;
  if(base){ g=base.g.map(r=>typeof r==='string'?r.split(''):r.slice()); }
  else{
    g=blank6();
    if(floorRow)for(let x=0;x<W;x++)g[sy+1][x]='#';
    g[sy+1][sx]='#';
    if(backWall&&inb6(sx+1,sy))g[sy][sx+1]='#';
  }
  const st=[sx,sy]; let cur=base?base.cur.slice():[sx,sy];
  const pieces=base?JSON.parse(JSON.stringify(base.pieces)):[], marks=[];
  for(let i=0;i<seq.length;i++){
    const e=seq[i];
    const dir0=facingAt(g,pieces,st,cur);
    let done=false;
    // 탐욕이 재는 것과 같은 값으로 맞춘다 — 착지점이 아니라 '경로가 구역에 가장 가까웠던 거리'
    let zPrev=Infinity;
    if(ZONE6){
      const hp=g.map(x=>x.slice()); pieces.forEach(q=>q.c.forEach(([x,y])=>hp[y][x]=q.p));
      const tp=trace6(hp,st,null);
      const ps=(tp.pts&&tp.pts.length)?tp.pts:[st];
      zPrev=Math.min(...ps.map(p=>zdist6(p[0],p[1])));
    }
    if(DBG6)DBG6.push({step:i,cur:cur.slice(),dir:dir0,g:g.map(r=>r.join('')),pieces:JSON.parse(JSON.stringify(pieces))});
    // 조각 하나를 그 자리에 찍어보고, 검사를 통과하면 붙인다
    const tryAt=(g1,pos,dir,how,o,dp)=>{
      for(let opt=0;opt<e.opts;opt++){
        const r=e.make(g1,pos,dir,opt);
        if(!r)continue;
        const all=pieces.concat(r.pieces);
        BLOCKED=new Set(); setBlocked(st);
        let bad=false;
        for(const q of all){
          const gq=r.g.map(x=>x.slice());
          all.forEach(o2=>{ if(o2!==q)o2.c.forEach(([x,y])=>gq[y][x]=o2.p) });   // 다른 설비는 놓인 상태로
          if(!legal(gq,q.c[0][0],q.c[0][1],q.p)){bad=true;note6('못 놓음: '+q.p);break}
        }
        if(bad)continue;
        const h=r.g.map(x=>x.slice()); all.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));
        const t=trace6(h,st,null);
        // 놓은 설비가 저마다 결과를 바꾸는가 — 빼봐서 자취가 같으면 장식이다
        const fullPath=t.pts.map(p=>p[0]+','+p[1]).join(' ');
        for(const q of all){
          const hq=r.g.map(x=>x.slice());
          all.forEach(o2=>{ if(o2!==q)o2.c.forEach(([x,y])=>hq[y][x]=o2.p) });
          const tq=trace6(hq,st,null);
          if(tq.pts.map(p=>p[0]+','+p[1]).join(' ')===fullPath){bad=true;note6('빼도 똑같은 설비: '+q.p);break}
        }
        if(bad)continue;
        if(!t.pts.some(p=>p[0]===r.land[0]&&p[1]===r.land[1])){note6('착지를 안 밟음');continue}
        if(AIMEND6&&i===seq.length-1){            // 마지막 조각만 — 끝을 맞춘다
          let d=99;
          for(const c of AIMEND6.cells){ const [cx,cy]=c.split(',').map(Number);
            d=Math.min(d,Math.abs(r.land[0]-cx)+Math.abs(r.land[1]-cy)); }
          if(d>AIMEND6.slack){note6('끝이 목표에서 멂');continue}
        }
        if(SLOPE6&&(SLOPE6.only===undefined||i<SLOPE6.only)){   // 길의 기울기
          const dx=Math.abs(r.land[0]-st[0]), dy=st[1]-r.land[1];
          if(SLOPE6.want>0&&dy<dx){note6('덜 가파름');continue}
          if(SLOPE6.want<0&&dx<dy){note6('덜 완만함');continue}
        }
        if(GAIN6&&ZONE6){                        // 비용이 앞/뒤 어디에 몰렸나
          const zg=Math.min(...t.pts.map(p=>zdist6(p[0],p[1])));
          const gain=zPrev-zg, big=GAIN6.big===undefined?2:GAIN6.big;
          const late=i>=Math.floor(seq.length/2);
          if(GAIN6.want>0){
            if(!late&&gain<big){note6('앞 조각이 덜 벌었다');continue}
            if(late&&gain>=big){note6('뒤 조각이 너무 벌었다');continue}
          }else{
            if(!late&&gain>=big){note6('앞 조각이 너무 벌었다');continue}
            if(late&&gain<big){note6('뒤 조각이 덜 벌었다');continue}
          }
        }
        if(ZONE6&&(ZONE6.only===undefined||i<ZONE6.only)){   // 구역 조건 (only를 주면 앞 몇 조각만)
          const zNow=Math.min(...t.pts.map(p=>zdist6(p[0],p[1])));
          // 최근접은 한 번 줄면 더 줄기 어렵다(포화). 멀어지지만 않으면 통과로 둔다.
          if(ZONE6.want>0&&zNow>zPrev){note6('구역에서 멀어짐');continue}
          if(ZONE6.want<0&&zNow<zPrev){note6('구역에 가까워짐');continue}
        }
        g=r.g; pieces.length=0; all.forEach(q=>pieces.push(q));
        marks.push({idx:e.core.idx,land:r.land}); cur=r.land;
        if(DBG6)DBG6[DBG6.length-1].placed={land:r.land.slice(),opt,o,dir,how,dp:dp||0};
        return true;
      }
      return false;
    };
    // 걸어갈 바닥을 o칸 깐다 — 못 깔면 null
    const layWalk=(dir,o)=>{
      const g1=g.map(r=>r.slice());
      for(let k2=1;k2<=o;k2++){const px=cur[0]+k2*dir,py=cur[1];
        if(!inb6(px,py)||!inb6(px,py+1)||g1[py][px]==='#')return null;
        if(g1[py+1][px]!=='#')g1[py+1][px]='#'}
      return g1;
    };
    // ① 걸어가서 붙이기 — 보는 방향으로 먼저, 막히면 반대쪽으로
    for(const dir of [dir0,-dir0]){ if(done)break;
    for(let o=(i===0?1:0);o<=5&&!done;o++){
      const g1=layWalk(dir,o);
      if(!g1){note6('걸어갈 바닥이 없음');continue}
      done=tryAt(g1,[cur[0]+o*dir,cur[1]],dir,'걷기',o,0);
    }}
    // ② 떨어져서 붙이기 — 앞 조각이 떨어뜨리는 지점을 다음 조각의 진입으로 삼는다
    for(const dir of [dir0,-dir0]){ if(done)break;
    const DPS=[]; for(let k=0;k<6;k++)DPS.push(1+((((deep||0)+k)%6)));
    for(let o=0;o<=4&&!done;o++){
    for(const dp of DPS){ if(done)break;
      const g1=layWalk(dir,o);
      if(!g1){note6('떨어지기: 걸어갈 바닥이 없음');continue}
      const fx=cur[0]+(o+1)*dir, fy=cur[1]+dp;
      if(!inb6(fx,fy)||!inb6(fx,fy+1)){note6('떨어지기: 틀 밖');continue}
      let clear=true;
      for(let k2=0;k2<dp;k2++){ if(g1[cur[1]+k2][fx]!=='.'){clear=false;break} }
      if(!clear){note6('떨어지기: 낙하 통로가 막힘');continue}
      done=tryAt(g1,[fx,fy],dir,'떨어지기',o,dp);
    }}}
    if(!done){note6('조각 '+(i+1)+'을 못 놓음');return null}
  }
  if(DBG6)DBG6.push({after:true,g:g.map(r=>r.join('')),pieces:JSON.parse(JSON.stringify(pieces))});
  // 마무리 — 출구를 자취에서 찾는다. 착지점만이 출구는 아니다.
  const give={}; pieces.forEach(q=>give[q.p]=(give[q.p]||0)+1);
  const hh=g.map(r=>r.slice()); pieces.forEach(q=>q.c.forEach(([x,y])=>hh[y][x]=q.p));
  let tr=trace6(hh,st,null);
  // 마지막 설비를 쓴 뒤 떨어져 죽으면, 받칠 바닥을 깔아 '떨어짐'도 하나의 전이로 삼는다
  if(tr.res==='out'){
    for(let i=tr.pts.length-1;i>=1;i--){const [x,y]=tr.pts[i];
      if(!inb6(x,y)||!inb6(x,y+1))continue;
      if(hh[y][x]!=='.'||hh[y+1][x]!=='.')continue;
      if(pieces.some(q=>q.c.some(c=>c[0]===x&&c[1]===y+1)))continue;
      g[y+1][x]='#'; hh[y+1][x]='#';
      const t2=trace6(hh,st,null);
      if(t2.res!=='out'&&allUseful6(g,pieces,st)){tr=t2;break}
      if(t2.res!=='out')note6('받침을 깔았더니 설비가 죽음');
      g[y+1][x]='.'; hh[y+1][x]='.';
    }
  }
  // 마지막 전이가 터진 뒤부터 — 전이 도중과 그 뒤 이동까지 모두 후보
  let lastFire=0;
  for(let i=0;i<tr.pts.length;i++){
    const [x,y]=tr.pts[i];
    if(pieces.some(q=>q.c.some(c=>(c[0]===x&&c[1]===y)||(q.p==='K'&&Math.abs(c[0]-x)+Math.abs(c[1]-y)===1))))lastFire=i;
  }
  const rows0=g.map(r=>r.join(''));
  const seen=new Set(), after=[], before=[];
  const push=(i,bin)=>{const [x,y]=tr.pts[i]; if(!inb6(x,y))return;
    if(x===st[0]&&y===st[1])return;
    if(pieces.some(q=>q.c.some(c=>c[0]===x&&c[1]===y)))return;
    if(seen.has(x+','+y))return; seen.add(x+','+y); bin.push([x,y])};
  for(let i=lastFire;i<tr.pts.length;i++)push(i,after);
  for(let i=1;i<lastFire;i++)push(i,before);
  // 출발점에서 먼 쪽부터 본다 — 가까우면 깔아둔 지형이 의미가 없어진다.
  // AIM6 가 있으면 위로 가는 판과 아래로 가는 판을 갈라 섞는다.
  const far=([x,y])=>Math.abs(x-st[0])+Math.abs(y-st[1]);
  const rank = AIM6===2
    ? ([x,y])=> (x>st[0]?0:8) + Math.min(4,Math.abs(y-st[1]))     // 오른쪽으로, 높이는 비슷하게
    : AIM6===0 ? ()=>0
    : ([x,y])=> (AIM6>0 ? (y<st[1]?0:1) : (y>st[1]?0:1));
  const cmp=(a,b)=>(rank(a)-rank(b))||(far(b)-far(a));
  after.sort(cmp); before.sort(cmp);
  const cand=after.concat(before);
  if(DBG6)DBG6.push({fin:true,g:rows0,st,pieces:JSON.parse(JSON.stringify(pieces)),cand:cand.slice(),verdict:[]});
  if(!cand.length){note6('끝: 출구 후보가 없음');return null}
  const onP=new Set(); pieces.forEach(q=>q.c.forEach(c=>onP.add(c[0]+','+c[1])));
  const hits=[]; let first0=null, nTried=0;
  for(const ex of cand){
    let rows=rows0.slice();
    const h0=rows.map(r=>r.split('')); pieces.forEach(q=>q.c.forEach(([x,y])=>h0[y][x]=q.p));
    if(trace6(h0,st,ex).res!=='win'){note6('출구후보: 의도대로 안 닿음');
      if(DBG6&&DBG6.length)DBG6[DBG6.length-1].verdict.push([ex,'의도대로 안 닿음']);continue}
    const good=new Set(trace6(h0,st,ex).pts.map(p=>p[0]+','+p[1]));
    let okEx=false;
    for(let round=0;round<ROUNDS6;round++){
      if(trace6(rows.map(r=>r.split('')),st,ex).res==='win'){note6('출구후보: 걸어도 닿음');
        if(DBG6&&DBG6.length)DBG6[DBG6.length-1].verdict.push([ex,'걸어도 닿음']);break}
      BLOCKED=new Set(); setBlocked(st,ex);   // 도착 칸에도 못 놓는다 — 게임과 같은 조건
      const sol=solveInv2(rows.map(r=>r.split('')),st,ex,Object.assign({},give),pieces.length);
      if(!sol){note6('출구후보: 솔버가 못 풂');break}
      if(sol.length===pieces.length){okEx=true;break}
      const h2=rows.map(r=>r.split('')); sol.forEach(q=>q.c.forEach(([x,y])=>h2[y][x]=q.p));
      const badPath=trace6(h2,st,ex).pts;
      let fixed=false;
      const tries=[];
      const free=(x,y)=>inb6(x,y)&&!good.has(x+','+y)&&!onP.has(x+','+y);
      const put=(x,y,ch)=>{ if(!free(x,y))return;
        if(ch==='#'&&rows[y][x]==='#')return;
        if(ch==='.'&&rows[y][x]!=='#')return;
        tries.push([x,y,ch]) };
      // ① 싸게 쓰인 설비를 아예 못 놓게 만든다 — 받침을 파거나, 그 칸을 지형으로 메운다
      const mine=new Set(pieces.map(q=>q.p+'@'+q.c[0][0]+','+q.c[0][1]));
      for(const q of sol){
        if(mine.has(q.p+'@'+q.c[0][0]+','+q.c[0][1]))continue;   // 우리가 의도한 설비는 건드리지 않는다
        const [qx,qy]=q.c[0];
        put(qx,qy,'#');                                          // 그 칸을 지형으로 메운다
        if(MOUNT.has(q.p))put(qx,qy+1,'.');                      // 바닥 부착 설비 — 받침을 파낸다
        if(q.p==='S'){ put(qx-1,qy,'.'); put(qx+1,qy,'.') }      // 계단 — 기댈 벽을 없앤다
        if(q.p==='K'){ put(qx-1,qy,'#'); put(qx+1,qy,'#') }      // 블록 — 옆칸을 막아 못 놓게 한다
        if(q.p==='D'){                                           // 다리 — 양끝 받침 벽을 없애거나 구덩이를 메운다
          const xs=q.c.map(c=>c[0]), y=q.c[0][1];
          put(Math.min(...xs)-1,y,'.'); put(Math.max(...xs)+1,y,'.');
          q.c.forEach(([bx,by])=>put(bx,by,'#'));
        }
      }
      // ② 짧은 해가 지나는 칸을 막거나 발밑을 판다
      for(const [x,y] of badPath){
        put(x,y,'#');
        if(inb6(x,y+1))put(x,y+1,'.');
      }
      const rej={};
      for(const [x,y,ch] of tries){
        const t3=rows.slice(); t3[y]=t3[y].substring(0,x)+ch+t3[y].substring(x+1);
        const h3=t3.map(r=>r.split('')); pieces.forEach(q=>q.c.forEach(([xx,yy])=>h3[yy][xx]=q.p));
        if(trace6(h3,st,ex).res!=='win'){rej['의도한 길이 깨짐']=(rej['의도한 길이 깨짐']||0)+1;continue}
        if(trace6(t3.map(r=>r.split('')),st,ex).res==='win'){rej['맨몸으로 닿게 됨']=(rej['맨몸으로 닿게 됨']||0)+1;continue}
        BLOCKED=new Set(); setBlocked(st,ex);
        if(pieces.some(q=>!legal(t3.map(r=>r.split('')),q.c[0][0],q.c[0][1],q.p))){rej['우리 설비가 못 놓이게 됨']=(rej['우리 설비가 못 놓이게 됨']||0)+1;continue}
        rows=t3; fixed=true; FIX6[ch==='#'?'메우기':'파내기']=(FIX6[ch==='#'?'메우기':'파내기']||0)+1; break;
      }
      if(DBG6&&!fixed&&DBG6.length)(DBG6[DBG6.length-1].why=DBG6[DBG6.length-1].why||[]).push(
        {ex:ex.slice(),round,sol:sol.map(q=>q.p+'@'+q.c.map(c=>c.join(',')).join(' ')),tries:tries.length,rej});
      if(!fixed){note6('출구후보: 짧은 해를 못 막음');
        if(DBG6&&DBG6.length)DBG6[DBG6.length-1].verdict.push([ex,'설비 '+sol.length+'개로 풀리는데 막을 칸 없음']);break}
    }
    if(okEx){
      const got={g:rows,s:st,e:ex,give,min:pieces.length,
                 cells:rows.join('').split('#').length-1,want:pieces,marks};
      if(BAIT6){
        // 이 출구에서 탐욕이 최소해보다 설비를 더 쓰나
        const gg=rows.map(r=>r.split(''));
        const u=greedyUsed6(gg,st,ex,give,pieces.length,220);
        if(u>pieces.length){ got.bait=u-pieces.length; return got }   // 찾았으면 바로
        if(!first0)first0=got;
        if(++nTried>=8){ note6('출구: 함정 되는 곳 없음'); return first0 }
        continue;
      }
      if(!ALLEX6)return got;
      hits.push(got);
      if(hits.length>=12)break;      // 열두 개면 고르기에 충분하다
    }
  }
  if(ALLEX6&&hits.length)return hits;
  if(BAIT6&&first0)return first0;
  note6('끝: 쓸 만한 출구가 없음'); return null;
}
