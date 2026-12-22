


const W=12,H=13,TURNS=90,JUMP=3,GLIDE=2,ONE='\u0000';  // GLIDE: 점프 후 앞으로 가는 칸 수
const PLAT=new Set(['#','D','S','K']);   // 바닥 부착 설비(점프대·대포)는 발판이 아니다
const WALL=new Set(['#','K']);
const PART={S:{n:'계단'},J:{n:'점프대'},K:{n:'블록'},D:{n:'다리'},CH:{n:'수평대포'},CV:{n:'수직대포'}};
const PK=Object.keys(PART);

let rng=mulberry(1);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
const pick=a=>a[Math.floor(rng()*a.length)];

const isBase=c=>PLAT.has(c)&&c!=='S';   // 계단 위에는 설치 불가
const at=(g,x,y)=>(x<0||x>=W||y<0||y>=H)?'X':g[y][x];
const SHOT=new Set(['#','K','S','J']);   // 수직대포를 막는 것 — 다리만 통과시킨다
const SHOTH=new Set(['#','K','S']);      // 수평대포를 막는 것 — 점프대는 바닥에 붙어 있어 옆으로는 지나친다
const CATCH=new Set(['CH','CV']);  // 대포가 그 칸에 내려놓고 발동시키는 설비 (점프대는 막는다)
// 판 위쪽 밖은 트인 하늘로 친다. 솟아오를 땐 안 막으면서 옆으로만 막으면 제자리에 갇힌다.
const openSide=(g,x,y)=> x>=0 && x<W && (y<0 ? true : (at(g,x,y)!=='X' && !isW(at(g,x,y))));
const openBelow=(g,x,y)=> y+1<0 ? true : !isW(at(g,x,y+1));
const isW=c=>WALL.has(c), isP=c=>PLAT.has(c), isS=c=>SHOT.has(c), isSH=c=>SHOTH.has(c);

const MOUNT=new Set(['J','CH','CV']);
var BLOCKED=new Set();                      // 시작문 자리 — 아무것도 설치 불가
function setBlocked(st){ BLOCKED = st ? new Set([st[0]+','+st[1]]) : new Set(); }   // 출발 칸만 막는다 — 윗칸은 설비를 놓아도 된다
function legal(g,x,y,p){
  if(g[y][x]!=='.')return null;
  if(BLOCKED.has(x+','+y))return null;
  if(MOUNT.has(p))return isBase(at(g,x,y+1))?[[x,y]]:null;
  if(p==='S'){
    if(!isBase(at(g,x,y+1)))return null;
    if(!(isW(at(g,x+1,y))||isW(at(g,x-1,y))))return null;
    return [[x,y]];
  }
  if(p==='K'){                       // 격자 밖은 빈 칸으로 취급 — 양끝 열에도 설치 가능
    const op=c=>c==='.'||c==='X';
    if(!op(at(g,x+1,y))||!op(at(g,x-1,y)))return null;
    return [[x,y]];
  }
  if(p==='D'){
    let lx=x; while(lx-1>=0&&at(g,lx-1,y)==='.')lx--;
    let rx=x; while(rx+1<W&&at(g,rx+1,y)==='.')rx++;
    if(!isW(at(g,lx-1,y))||!isW(at(g,rx+1,y)))return null;
    const o=[]; for(let c=lx;c<=rx;c++){ if(BLOCKED.has(c+','+y))return null; o.push([c,y]); } return o;
  }
  return null;
}

function mkUnit(st){ return {x:st[0],y:st[1],d:1,fall:0,glide:false,jumped:false,jy:0,
  seen:new Set(),air:0,kind:'start',via:null,glideLeft:0} }
// 유닛 한 마리의 한 턴. 'go' | 'win' | 'out' | 'stuck'
function stepUnit(g,u,ex){
  u.via=null;
  if(u.x===ex[0]&&u.y===ex[1])return 'win';
  const k=u.x+','+u.y+','+u.d+','+Math.min(u.fall,3)+','+(u.glide?1:0)+','+(u.jumped?1:0)+','+(u.jumped?u.jy:0)+','+u.glideLeft;
  if(u.seen.has(k))return 'stuck';
  u.seen.add(k);
  if(!isP(at(g,u.x,u.y+1))){                 // 공중
    if(u.glide){
      if(u.glideLeft>0){
        if(openSide(g,u.x+u.d,u.y)&&openBelow(g,u.x+u.d,u.y)){ u.x+=u.d; u.glideLeft--; }
        else u.glide=false;
      } else u.glide=false;
    }
    u.y++; if(!u.jumped)u.fall++; u.air++;
    u.kind=u.glide?'glide':'fall';
    if(u.y>=H)return 'out';
    return 'go';
  }
  u.air=0;
  if(u.jumped){ u.jumped=false; u.glide=false; }
  u.fall=0;
  const c=at(g,u.x,u.y);
  if(c==='J'){
    let ny=u.y;
    for(let i=0;i<JUMP;i++){ if(isW(at(g,u.x,ny-1)))break; ny--; }
    if(ny!==u.y){
      const x0=u.x;
      // 솟아오르는 도중 출구 칸을 지나면 그 자리에서 도착 처리
      for(let yy=u.y-1;yy>=ny;yy--){ if(x0===ex[0]&&yy===ex[1]){ u.y=yy; u.kind='rise'; u.via=[[x0,yy]]; return 'win'; } }
      u.jy=u.y; u.y=ny; u.glide=true; u.jumped=true; u.glideLeft=GLIDE;
      if(u.glideLeft>0 && openSide(g,u.x+u.d,u.y)){ u.x+=u.d; u.glideLeft--; }
      // 정점을 경유점으로 남겨, 올라간 뒤 넘어가는 모양으로 그려지게 한다
      u.via = (u.x!==x0) ? [[x0,ny],[u.x,u.y]] : null;
      u.kind='rise'; return 'go';
    }
  }
  if(c==='CH'){
    let nx=u.x; const via=[]; let mode='wall';
    while(true){
      const tt=at(g,nx+u.d,u.y);
      if(tt==='X'){ u.x=nx; u.via=via; u.kind='fly'; return 'out'; }
      if(tt==='S'){ mode='stair'; break; }                  // 계단: 앞칸에 멈추고 방향 유지
      if(CATCH.has(tt)){ mode='part'; nx+=u.d; via.push([nx,u.y]); if(nx===ex[0]&&u.y===ex[1]){ u.x=nx; u.via=via; u.kind='fly'; return 'win'; } break; }  // 다른 대포: 그 칸에 내려앉는다
      if(isSH(tt))break;                                    // 지형·블록: 튕겨서 반전 (점프대·다리는 지나친다)
      nx+=u.d; via.push([nx,u.y]);
      if(nx===ex[0]&&u.y===ex[1]){ u.x=nx; u.via=via; u.kind='fly'; return 'win'; }
    }
    if(nx!==u.x){ u.x=nx; if(mode==='wall')u.d=-u.d; u.via=via; u.kind='fly'; return 'go'; }
  }
  if(c==='CV'){
    let ny=u.y, ceil=false; const via=[];
    while(ny-1>=0){
      const tt=at(g,u.x,ny-1);
      if(CATCH.has(tt)){ ny--; via.push([u.x,ny]); ceil=true; if(u.x===ex[0]&&ny===ex[1]){ u.y=ny; u.via=via; u.kind='shoot'; return 'win'; } break; }  // 설비 칸에 내려앉는다
      if(isS(tt)){ ceil=true; break; }
      ny--; via.push([u.x,ny]);
      if(u.x===ex[0]&&ny===ex[1]){ u.y=ny; u.via=via; u.kind='shoot'; return 'win'; }
    }
    if(!ceil){ u.y=0; u.via=via; u.kind='shoot'; return 'out'; }
    if(ny!==u.y){ u.y=ny; u.via=via; u.kind='shoot'; return 'go'; }
  }
  if(c==='S'){ if(!isW(at(g,u.x,u.y-1))){ u.y--; u.kind='step'; return 'go'; } }
  const ah=at(g,u.x+u.d,u.y);
  if(isW(ah)||ah===ONE){ u.d=-u.d; u.kind='turn'; return 'go'; }
  if(ah==='X')return 'out';
  u.x+=u.d; u.kind='walk';
  return 'go';
}
function run(g,st,ex,trace){
  const u=mkUnit(st); const path=trace?[[st[0],st[1],0,'start']]:null;
  for(let t=0;t<TURNS;t++){
    const r=stepUnit(g,u,ex);
    if(trace&&r!=='win'&&r!=='stuck'){
      if(u.via)for(const[vx,vy]of u.via)path.push([vx,vy,0,u.kind]);
      else path.push([u.x,u.y,u.fall,u.kind]);
    }
    if(r!=='go')return{r,path};
  }
  return{r:'timeout',path};
}

function relevant(g,path,kit){
  const near=new Set();
  for(const [px,py] of path)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)near.add((px+dx)+','+(py+dy));
  const out=[],seen=new Set();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!near.has(x+','+y))continue;
    for(const p of kit){ const c=legal(g,x,y,p); if(!c)continue;
      const k=p+'|'+c.map(a=>a.join(':')).join(' ');
      if(seen.has(k))continue; seen.add(k); out.push({c,p,k}); }
  }
  return out;
}

function solveInv2(g0,st,ex,inv0,cap){
  for(let D=0;D<=cap;D++){ const seen=new Set();
    const dfs=(g,pl,left,inv,dk)=>{
      const {r,path}=run(g,st,ex,true);
      if(r==='win')return pl.slice(); if(left===0)return null;
      const kit=Object.keys(inv).filter(k=>inv[k]>0); if(!kit.length)return null;
      for(const s of relevant(g,path,kit)){
        let ok=true; for(const[cx,cy]of s.c){ if(g[cy][cx]!=='.'){ok=false;break} }
        if(!ok)continue;
        const ent=s.p+s.c.map(c=>c[0]+'_'+c[1]).join(';');
        const k=dk.concat(ent).sort().join('|'); if(seen.has(k))continue; seen.add(k);
        const h=g.map(r2=>r2.slice()); for(const[cx,cy]of s.c)h[cy][cx]=s.p;
        inv[s.p]--; pl.push(s); dk.push(ent);
        const r2=dfs(h,pl,left-1,inv,dk);
        dk.pop(); pl.pop(); inv[s.p]++;
        if(r2)return r2 }
      return null };
    const r=dfs(g0.map(a=>a.slice()),[],D,{...inv0},[]); if(r)return r }
  return null;
}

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
