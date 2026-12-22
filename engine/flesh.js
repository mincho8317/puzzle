// 지어진 스테이지에 살을 붙인다.
//   1) 판을 아래로 내린다   2) 답이 아닌 지형을 더 깐다   3) 남는 설비를 준다
//   node engine/make.js engine/flesh.js [지형예산]
const BUDGET=+(process.argv[2]||14);
let seed=777; const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const G=s=>s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
const put=(s,pcs)=>{const g=G(s);pcs.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));return g};
const pathOf=(s,pcs)=>(trace6(put(s,pcs),s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ');
function want(s){ BLOCKED=new Set(); setBlocked(s.s,s.e);
  return solveInv2(G(s),s.s,s.e,Object.assign({},s.give),s.min) }
// 제대로 된 문제인가
// 유닛이 그리는 모양 — 첫 칸을 기준으로 한 상대 자취
function sig(s,w){
  const p=(trace6(put(s,w),s.s,s.e).pts||[]);
  if(!p.length)return '';
  const r=p.map(q=>(q[0]-p[0][0])+','+(q[1]-p[0][1]));
  return r.filter((v,i)=>v!==r[i-1]).join(' ');   // 같은 칸이 이어지면 하나로 — 끝에 붙는 중복 때문에 비교가 어긋난다
}
var KEEP=null;    // 학습 스테이지는 이 모양이 유지돼야 한다
function okay(s){
  if(trace6(G(s),s.s,s.e).res==='win')return null;          // 맨몸으로 닿으면 안 된다
  const w=want(s); if(!w||w.length!==s.min)return null;      // 최소해가 그대로여야 한다
  if(trace6(put(s,w),s.s,s.e).res!=='win')return null;
  const full=pathOf(s,w);
  for(const q of w) if(pathOf(s,w.filter(x=>x!==q))===full)return null;   // 장식 설비 금지
  if(KEEP!==null && !sig(s,w).startsWith(KEEP))return null;              // 전이 모양이 바뀌면 안 된다 (뒤로 더 걸어가는 건 괜찮다)
  return w;
}
// 판 모양 — 테두리까지 자르고 좌우 뒤집은 것과 견주어 작은 쪽
function shape(st){
  const g=st.g.map(r=>typeof r==='string'?r:r.join(''));
  let x0=99,x1=-1,y0=99,y1=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)
    if(g[y][x]==='#'){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  [st.s,st.e].forEach(([x,y])=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y});
  const A=[],B=[];
  for(let y=y0;y<=y1;y++){ let a='',b='';
    for(let x=x0;x<=x1;x++){ const m=(x===st.s[0]&&y===st.s[1])?'@':(x===st.e[0]&&y===st.e[1])?'E':g[y][x]; a+=m; b=m+b }
    A.push(a); B.push(b) }
  const u=A.join('/'), v=B.join('/');
  return (u<v?u:v)+'|'+Object.entries(st.give).sort().map(([k,n])=>k+n).join('');
}
// 도착점을 오른쪽으로 민다. 공중의 한 점이면 밑에 바닥을 깔아 착지시킨 뒤 걷게 한다.
function pushExit(s){
  const put1=(g,x,y)=>{const n=g.slice(); n[y]=n[y].substring(0,x)+'#'+n[y].substring(x+1); return n};
  let cur=s;
  for(let round=0;round<2;round++){
    const [ex,ey]=cur.e;
    const g=cur.g.map(r=>typeof r==='string'?r:r.join(''));
    if(ey+1<H && g[ey+1][ex]!=='#'){
      const t={...cur,g:put1(g,ex,ey+1)};
      if(okay(t))cur=t;
    }
    let moved=0;
    while(true){
      const nx=cur.e[0]+1, ny=cur.e[1]; if(nx>=W)break;
      let ok=false;
      for(const f of [true,false]){
        let gg=cur.g.map(r=>typeof r==='string'?r:r.join(''));
        if(gg[ny][nx]==='#')break;
        if(f){ if(ny+1>=H||gg[ny+1][nx]==='#')continue; gg=put1(gg,nx,ny+1) }
        const t={...cur,g:gg,e:[nx,ny]};
        if(trace6(G(t),t.s,t.e).res==='win')continue;
        if(!okay(t))continue;
        cur=t; ok=true; moved++; break;
      }
      if(!ok)break;
    }
    if(!moved)break;
  }
  return cur;
}
// 1) 아래로 내리기
function sink(s){
  let hi=-1; s.g.forEach((r,y)=>{ if((typeof r==='string'?r:r.join('')).indexOf('#')>=0)hi=y });
  const room=Math.min(H-1-hi, H-1-s.s[1], H-1-s.e[1]);
  for(let dy=room;dy>=1;dy--){
    const g=Array.from({length:H},()=>'.'.repeat(W));
    const src=s.g.map(r=>typeof r==='string'?r:r.join(''));
    for(let y=0;y<H;y++) if(y-dy>=0&&y-dy<src.length)g[y]=src[y-dy];
    const t={...s,g,s:[s.s[0],s.s[1]+dy],e:[s.e[0],s.e[1]+dy]};
    if(okay(t))return t;
  }
  return s;
}

// 지형 밑을 채워 땅처럼 보이게 한다. 유닛은 지형 위로 다니니 대개 영향이 없지만,
// 구덩이에 떨어지는 판은 달라지므로 한 칸씩 넣어보고 확인한다.

// 이 발판이 함정이 되는가 — 발판 위에 설비를 놓았을 때 도착점 가까이 갔다가 실패하면 함정
function baits(t,R){
  const b0=(trace6(G(t),t.s,t.e).pts||[]);
  const bareNear=b0.length?Math.min(...b0.map(q=>Math.abs(q[0]-t.e[0])+Math.abs(q[1]-t.e[1]))):99;
  for(let k=0;k<R.len;k++){
   for(const dx of [0,-1,1]){
    const x=R.x+k+dx, y=R.y-1; if(y<0||x<0||x>=W)continue;
    for(const p in t.give){
      const h=G(t);
      const L=legal(h,x,y,p); if(!L)continue;
      if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
      const tr=trace6(h,t.s,t.e);
      if(tr.res==='win')return false;                 // 더 싼 해가 생기면 안 된다
      const pts=tr.pts||[]; if(!pts.length)continue;
      const near=Math.min(...pts.map(q=>Math.abs(q[0]-t.e[0])+Math.abs(q[1]-t.e[1])));
      // 맨몸보다 확실히 가까이 갔다가 실패하면 함정이다
      if(near<bareNear && (bareNear-near)>=Math.max(2,bareNear*0.3))return true;
    }
   }
  }
  return false;
}
var NOCEIL=null;   // 학습 스테이지 — 이 칸들 위로는 지형을 깔지 않는다 (천장이 생기면 판이 덮인다)
const ceilBan=(x,y)=>NOCEIL!==null&&NOCEIL.some(p=>p[0]===x&&y<p[1]);
// 바닥을 옆으로 늘린다 — 전이가 일어나는 자리만 비워둔 채 땅이 이어지게
function widen(s,passes){
  let cur=s;
  for(let pass=0;pass<(passes===undefined?4:passes);pass++){
    const g=cur.g.map(r=>typeof r==='string'?r:r.join(''));
    const todo=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(g[y][x]!=='#')continue;
      for(const dx of [-1,1]){ const nx=x+dx;
        if(nx<0||nx>=W||g[y][nx]==='#')continue;
        if(nx===cur.s[0]&&y===cur.s[1])continue;
        if(nx===cur.e[0]&&y===cur.e[1])continue;
        if(ceilBan(nx,y))continue;
        todo.push([nx,y]); }
    }
    let grew=false;
    for(const [x,y] of todo){
      const gg=cur.g.map(r=>typeof r==='string'?r:r.join(''));
      if(gg[y][x]==='#')continue;
      const ng=gg.slice(); ng[y]=ng[y].substring(0,x)+'#'+ng[y].substring(x+1);
      const t={...cur,g:ng};
      if(trace6(G(t),t.s,t.e).res==='win')continue;
      if(!okay(t))continue;
      cur=t; grew=true;
    }
    if(!grew)break;
  }
  return cur;
}
function ground(s){
  let cur=s;
  for(let x=0;x<W;x++){
    let top=-1;
    const g=cur.g.map(r=>typeof r==='string'?r:r.join(''));
    for(let y=0;y<H;y++) if(g[y][x]==='#'){ top=y; break }
    if(top<0)continue;
    for(let y=top+1;y<H;y++){
      const gg=cur.g.map(r=>typeof r==='string'?r:r.join(''));
      if(gg[y][x]==='#')continue;
      if(x===cur.s[0]&&y===cur.s[1])continue;
      if(x===cur.e[0]&&y===cur.e[1])continue;
      if(ceilBan(x,y))continue;
      const ng=gg.slice(); ng[y]=ng[y].substring(0,x)+'#'+ng[y].substring(x+1);
      const t={...cur,g:ng};
      if(trace6(G(t),t.s,t.e).res==='win')continue;
      if(!okay(t))continue;
      cur=t;
    }
  }
  return cur;
}
// 2) 답이 아닌 지형을 더 깔기
function flesh(s,budget){
  let cur=s, added=0;
  const w0=want(cur)||[];
  const line=(trace6(put(cur,w0),cur.s,cur.e).pts||[]).concat([cur.s,cur.e]);
  const onLine=new Set(line.map(p=>p.join(',')));
  // 두세 칸짜리 발판을 통째로 놓는다. 한 칸씩 흩뿌리면 잡티처럼 보인다.
  const runs=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue;
    runs.push({x,y,len,r:rnd()});
  }
  runs.sort((p,q)=>p.r-q.r);
  for(const R of runs){
    if(added>=budget)break;
    const g=cur.g.map(r=>typeof r==='string'?r:r.join(''));
    let fit=true;
    for(let k=0;k<R.len;k++){ const x=R.x+k, y=R.y;
      if(g[y][x]==='#'){fit=false;break}
      if(onLine.has(x+','+y)){fit=false;break}          // 길 위에는 안 깐다
      if(x===cur.s[0]&&y===cur.s[1]){fit=false;break}
      if(x===cur.e[0]&&y===cur.e[1]){fit=false;break}
      if(y>0&&g[y-1][x]==='#'){fit=false;break}         // 머리 위가 막힌 자리는 발판이 못 된다
    }
    if(!fit)continue;
    const ng=g.slice();
    for(let k=0;k<R.len;k++){ const x=R.x+k; ng[R.y]=ng[R.y].substring(0,x)+'#'+ng[R.y].substring(x+1) }
    const t={...cur,g:ng};
    if(trace6(G(t),t.s,t.e).res==='win')continue;
    if(!baits(t,R))continue;              // 함정이 되는 발판만 깐다
    if(!okay(t))continue;
    cur=t; added+=R.len;
  }
  return {s:cur,added};
}

// 함정에 빠진 뒤 몇 수를 더 둘 수 있나 — 0이면 놓자마자 들통, 2 이상이면 한참 뒤에 들통
function depthAfter(g0,st,ex,left,cap){
  let best=0;
  const go=(g,lf,d)=>{
    if(d>=cap){best=Math.max(best,d);return}
    const t=trace6(g.map(z=>z.slice()),st,ex);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const seen=t.pts||[];
    const nr=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    let any=false;
    for(const p in lf){ if(lf[p]<=0||any)continue;
      for(let y=0;y<H&&!any;y++)for(let x=0;x<W&&!any;x++){
        if(!nr(x,y))continue;
        const h=g.map(z=>z.slice());
        const L=legal(h,x,y,p); if(!L)continue;
        if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
        const t2=trace6(h.map(z=>z.slice()),st,ex);
        if((t2.pts||[]).map(q=>q.join(',')).join(' ')===base)continue;
        any=true; const nf=Object.assign({},lf); nf[p]--; go(h,nf,d+1);
      } }
    if(!any)best=Math.max(best,d);
  };
  go(g0,left,0); return best;
}
// 깊은 함정의 개수 — 놓으면 남은 설비로 못 풀고, 빠진 뒤에도 두 수는 더 둘 수 있는 자리
function deepTraps(s,capStep){
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(G(s),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)return null;
  const placed=[], left=Object.assign({},s.give);
  let deep=0;
  for(let r=0;r<Math.min(sol.length,capStep||99);r++){
    const g=G(s); placed.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    if(t.res==='win')break;
    const seen=t.pts||[]; const base=seen.map(p=>p.join(',')).join(' ');
    const nr=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!nr(x,y))continue;
        const h=g.map(z=>z.slice());
        const L=legal(h,x,y,p); if(!L)continue;
        if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
        const t2=trace6(h.map(z=>z.slice()),s.s,s.e);
        if(t2.res==='win')continue;
        if((t2.pts||[]).map(q=>q.join(',')).join(' ')===base)continue;
        const lf=Object.assign({},left); lf[p]--;
        BLOCKED=new Set(); setBlocked(s.s,s.e);
        if(solveInv2(h.map(z=>z.slice()),s.s,s.e,lf,Math.max(s.min,6)))continue;
        if(depthAfter(h.map(z=>z.slice()),s.s,s.e,lf,2)>=2)deep++;
      } }
    const nx=sol.find(q=>!placed.includes(q)&&q.c.some(c=>nr(c[0],c[1])))||sol.find(q=>!placed.includes(q));
    if(!nx)break; placed.push(nx); left[nx.p]--;
  }
  return deep;
}
// 깊은 함정이 늘어나는 발판을 깐다
function deepen(s,budget,target,tries){
  let cur=s, added=0, tried=0;
  let sc=deepTraps(cur,2); if(sc===null)return {s:cur,added:0};
  const runs=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue; runs.push({x,y,len,r:rnd()}); }
  runs.sort((p,q)=>p.r-q.r);
  for(const R of runs){
    if(added>=budget||sc>=(target||6)||tried>=(tries||120))break;
    const g=cur.g.map(r=>typeof r==='string'?r:r.join(''));
    let fit=true;
    for(let k=0;k<R.len;k++){ const x=R.x+k,y=R.y;
      if(g[y][x]==='#'){fit=false;break}
      if(x===cur.s[0]&&y===cur.s[1]){fit=false;break}
      if(x===cur.e[0]&&y===cur.e[1]){fit=false;break}
      if(y>0&&g[y-1][x]==='#'){fit=false;break}
      if(ceilBan(x,y)){fit=false;break} }
    if(!fit)continue;
    const ng=g.slice();
    for(let k=0;k<R.len;k++){const x=R.x+k; ng[R.y]=ng[R.y].substring(0,x)+'#'+ng[R.y].substring(x+1)}
    const t={...cur,g:ng};
    if(!okay(t))continue;
    tried++;
    const s2=deepTraps(t,2); if(s2===null)continue;
    if(s2<=sc)continue;
    cur=t; sc=s2; added+=R.len;
  }
  return {s:cur,added};
}

// 탐욕으로 풀어본다 — 도착점에 가장 가까워지는 자리에 놓고, 막히면 되돌린다.
// 되돌림 횟수가 곧 '플레이어가 실제로 밟는 함정'의 양이다.
function greedyUndo(s,capTried){
  BLOCKED=new Set(); setBlocked(s.s,s.e);   // 출발 칸 제한 — 게임과 같은 조건으로
  const g0=G(s);
  let tried=0, undo=0, done=false;
  const seenState=new Set();
  const step=(g,left,depth)=>{
    if(done||tried>=capTried||depth>s.min+2)return;
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const seen=t.pts||[];
    const nr=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!nr(x,y))continue;
        const h=g.map(z=>z.slice());
        const L=legal(h,x,y,p); if(!L)continue;
        if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
        const t2=trace6(h.map(z=>z.slice()),s.s,s.e);
        const pts=t2.pts||[];
        if(pts.map(q=>q.join(',')).join(' ')===base)continue;
        ms.push({p,g:h,win:t2.res==='win',
          near:Math.min(...pts.map(q=>Math.abs(q[0]-s.e[0])+Math.abs(q[1]-s.e[1]))),len:pts.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){
      if(done||tried>=capTried)return;
      tried++;
      if(m.win){done=true;return}
      const key=m.g.map(r=>r.join('')).join('|');
      if(seenState.has(key))continue; seenState.add(key);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1);
      if(done)return;
      undo++;
    }
  };
  step(g0,Object.assign({},s.give),1);
  return done?undo:-1;      // -1 = 이 예산 안에 못 풂
}
// 탐욕으로 풀 때 되돌림이 늘어나는 발판을 깐다
// 탐욕이 최소해보다 설비를 더 쓰게 만드는 발판을 깐다.
// 목표는 헤매게 하는 게 아니라, 클리어는 했는데 별이 깎여 있게 하는 것.
// 되는 자리는 '정답이 지나는 길 바로 옆, 비슷한 높이'에 몰려 있다 (6판 85곳을 재서 얻은 규칙).
// 그래서 전수로 뒤지지 않고 그 순서대로 훑다가 처음 걸리는 것을 쓴다.
function greedyUsed(s,gIn,capTried){
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const g0=gIn||G(s);
  let tried=0, win=-1; const seen=new Set();
  const step=(g,left,depth)=>{
    if(win>=0||tried>=capTried||depth>s.min+2)return;
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>h[b][a]=p);
        const t2=trace6(h.map(z=>z.slice()),s.s,s.e); const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-s.e[0])+Math.abs(z[1]-s.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=capTried)return;
      tried++; if(m.win){win=depth;return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(win>=0)return; }
  };
  step(g0,Object.assign({},s.give),1);
  return win;
}
function harden(s,budget,target,tries){
  const base=greedyUsed(s,null,500);
  if(base<0)return {s,added:0,used:base};
  if(base>s.min)return {s,added:0,used:base};      // 이미 별이 깎인다
  const w=want(s); if(!w)return {s,added:0,used:base};
  const sol=(trace6(put(s,w),s.s,s.e).pts||[]).map(p=>[p[0],p[1]]);
  if(!sol.length)return {s,added:0,used:base};
  const g0=G(s);
  const cands=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue;
    let fit=true;
    for(let k=0;k<len;k++){ const cx=x+k;
      if(g0[y][cx]!=='.'){fit=false;break}
      if(cx===s.s[0]&&y===s.s[1]){fit=false;break}
      if(cx===s.e[0]&&y===s.e[1]){fit=false;break}
      if(y>0&&g0[y-1][cx]==='#'){fit=false;break}
      if(ceilBan(cx,y)){fit=false;break} }
    if(!fit)continue;
    const mx=x+(len>>1);
    const d=Math.min(...sol.map(([a,b])=>Math.abs(mx-a)+Math.abs(y-b)));
    const near=sol.reduce((p,q)=>(Math.abs(mx-q[0])+Math.abs(y-q[1])<Math.abs(mx-p[0])+Math.abs(y-p[1])?q:p),sol[0]);
    const dy=Math.abs(y-near[1]);
    if(d>3||dy>1)continue;                          // 길에서 멀거나 높이가 뜨면 아무 일도 안 난다
    cands.push({x,y,len,rank:dy*10+d});
  }
  cands.sort((a,b)=>(a.rank-b.rank)||(a.len-b.len));
  let n=0;
  for(const c of cands){
    if(++n>(tries||70))break;
    const rows=s.g.map(r=>typeof r==='string'?r:r.join(''));
    const ng=rows.slice();
    for(let k=0;k<c.len;k++){const cx=c.x+k; ng[c.y]=ng[c.y].substring(0,cx)+'#'+ng[c.y].substring(cx+1)}
    const t={...s,g:ng};
    if(!okay(t))continue;
    const u=greedyUsed(t,null,500);
    if(u>s.min)return {s:t,added:c.len,used:u};     // 첫 번째로 걸리는 것을 쓴다
  }
  return {s,added:0,used:base};
}
function spare(s,k,allow){
  const ALL=(allow&&allow.length?allow:['J','D','S','K','CH','CV']);
  let cur=s, got=0;
  for(const p of shuffle(ALL.slice()).concat(shuffle(ALL.slice()))){
    if(got>=k)break;
    const give={...cur.give}; give[p]=(give[p]||0)+1;
    const t={...cur,give};
    BLOCKED=new Set(); setBlocked(t.s,t.e);
    const sol=solveInv2(G(t),t.s,t.e,Object.assign({},give),t.min);
    if(!sol||sol.length!==t.min)continue;                    // 더 싸게 풀리면 안 된다
    cur=t; got++;
  }
  return {s:cur,spare:got};
}
// ---- 돌리기 ----
const course=DATA('course.json');
let deep=[]; try{ deep=DATA('deep.json') }catch(e){}
deep.sort((a,b)=>a.n-b.n);
const list=course.map(c=>({...c})).concat(deep.map(d=>({ch:1,name:d.name,g:d.g,s:d.s,e:d.e,give:d.give,min:d.min})));
const t0=Date.now(); let sunk=0,addTot=0,spTot=0,fail=0,groundTot=0,deepTot=0,hardTot=0,starCut=0;
const learned=new Set(); const SHAPES=new Set();      // 그 시점까지 배운 설비만 남는 설비로 준다
const out=list.map((s0,i)=>{
  Object.keys(s0.give).forEach(p=>learned.add(p));
  let s={...s0,g:s0.g.map(r=>typeof r==='string'?r:r.join(''))}; delete s.kind;
  KEEP=null;
  if(!okay(s)){fail++; return s}
  const LEARN=(s0.kind==='학습');            // 학습 스테이지만 — 딱 필요한 것만 보이게
  NOCEIL=null;
  if(LEARN){ const w0=want(s); KEEP=w0?sig(s,w0):null;
    NOCEIL=w0?(trace6(put(s,w0),s.s,s.e).pts||[]).map(p=>[p[0],p[1]]):null;
    s=pushExit(s); }               // 먼저 오른쪽으로 밀어야 내릴 자리가 생긴다
  const a=sink(s); if(a!==s)sunk++; s=a;
  if(LEARN){ s=pushExit(s); const g0=s.g.join('').split('#').length-1;
    let best=null;
    for(const passes of [4,3,2,1,0]){                 // 모양이 겹치면 덜 늘린다
      const cand=ground(widen(s,passes));
      if(!best)best=cand;
      if(!SHAPES.has(shape(cand))){ best=cand; break }
    }
    s=best; SHAPES.add(shape(s));
    groundTot+=s.g.join('').split('#').length-1-g0; }
  else {
    const c=spare(s,s.min<=2?1:2,[...learned]); s=c.s; spTot+=c.spare;   // 남는 설비를 먼저 줘야 그걸로도 함정이 생긴다
    const b=flesh(s,Math.round(BUDGET*(s.min>=3?1.6:1))); s=b.s; addTot+=b.added;
    const dp=deepen(s,30,6,120); s=dp.s; deepTot+=dp.added;      // 깊은 함정 만들기
    const hd=harden(s,24,8,70); s=hd.s; hardTot+=hd.added;        // 별이 깎이게 만들기
    if(hd.used>s.min)starCut++;
    SHAPES.add(shape(s));
  }
  return s;
});
console.log('학습 바닥 채운 칸 '+groundTot+'  깊은 함정용 지형 '+deepTot+'  별 깎는 지형 '+hardTot+'  별이 깎이게 된 판 '+starCut);
console.log('아래로 내린 것 '+sunk+'/'+out.length+'  더 깐 지형 합계 '+addTot
  +' (평균 '+(addTot/out.length).toFixed(1)+'칸)  남는 설비 합계 '+spTot+'  처음부터 탈 난 것 '+fail);
console.log(((Date.now()-t0)/1000).toFixed(0)+'초');
fs.writeFileSync(ENG+'/data/fleshed.json',JSON.stringify(out));
