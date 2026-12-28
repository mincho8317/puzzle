// 스위치·문 판 뽑기 (3챕터)
//   1) 지형을 무작위로 깔고 설비 N개를 하나씩 놓아 길을 늘인다
//   2) 그 길에서 '걸어서 딛는 지형' 하나를 스위치로, 그 뒤에 지나는 빈칸을 문으로 바꾼다
//   3) 솔버로 최소해를 잰다. N개가 아니면 버린다
//   4) 스위치를 그냥 지형으로 바꿔도 N개로 풀리면 버린다 — 스위치가 장식이라는 뜻이다
//   5) TWO=1 : 스위치 없이 더 비싸게 가는 두 번째 길까지 있는 판만 남긴다
//   TRICK=1 : 거꾸로 — 스위치를 밟는 길이 더 비싼 판
//   SEED=1 SEC=300 OUT=/tmp/gg1.json node engine/make.js engine/gategen.js
rng=mulberry(+(process.env.SEED||1));
const SEC=+(process.env.SEC||60), OUT=process.env.OUT||'/tmp/gg.json', NS=(process.env.NS||'2,3,3,4,4,5').split(',').map(Number);
const t0=Date.now(), out=[], why={}; const no=k=>{why[k]=(why[k]||0)+1};
const cp=g=>g.map(r=>r.slice());
function terrain(){
  const g=Array.from({length:H},()=>Array(W).fill('.'));
  const n=ri(6,10);
  for(let i=0;i<n;i++){ const y=ri(4,H-1), x=ri(0,W-2), l=ri(2,6); for(let k=0;k<l&&x+k<W;k++)g[y][x+k]='#'; }
  for(let i=0;i<ri(2,5);i++){ const x=ri(1,W-1), y=ri(4,H-2), l=ri(1,3); for(let k=0;k<l&&y+k<H;k++)g[y+k][x]='#'; }
  return g;
}
function lay(g,list){const h=cp(g);list.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));return h}
function solveT(g,s,e,give,cap,ms){            // 시간 상한 있는 최소해. undefined = 시간 초과
  const T=Date.now(); let cut=false;
  for(let D=0;D<=cap;D++){ const seen=new Set();
    const dfs=(g,pl,left,inv,dk)=>{ if(cut||Date.now()-T>ms){cut=true;return null}
      const {r,path}=run(g,s,e,true); if(r==='win')return pl.slice(); if(!left)return null;
      const kit=Object.keys(inv).filter(k=>inv[k]>0);
      for(const q of relevant(g,path,kit)){ const k=dk.concat(q.k).sort().join('/'); if(seen.has(k))continue; seen.add(k);
        const h=cp(g); q.c.forEach(([x,y])=>h[y][x]=q.p);
        inv[q.p]--; const r2=dfs(h,pl.concat(q),left-1,inv,dk.concat(q.k)); inv[q.p]++; if(r2)return r2; if(cut)return null }
      return null };
    const r=dfs(cp(g),[],D,{...give},[]); if(cut)return undefined; if(r)return r }
  return null }
// 스위치를 밟고 '문이 있던 칸'을 지나서 이겼나
function viaGate(g0,g,s,e){ const h=cp(g), u=mkUnit(s); let fl=false, th=false;
  const hit=(x,y)=>{ if(g0[y]&&g0[y][x]==='G')th=true };
  for(let t=0;t<TURNS;t++){ const r=stepUnit(h,u,e); if(u.gz)fl=true;
    if(u.via)u.via.forEach(v=>hit(v[0],v[1])); hit(u.x,u.y);
    if(r!=='go')return {win:r==='win',fl,th} } return {win:false,fl,th} }
// 조건(ok)을 채우는 가장 싼 배치. undefined = 시간 초과
function solveIf(g0,s,e,give,cap,ms,ok){ const T=Date.now(); let cut=false;
  for(let D=0;D<=cap;D++){ const seen=new Set();
    const dfs=(g,pl,left,inv,dk)=>{ if(cut||Date.now()-T>ms){cut=true;return null}
      if(!left)return ok(viaGate(g0,g,s,e))?pl.slice():null;
      const {path}=run(g,s,e,true);
      for(const q of relevant(g,path,Object.keys(inv).filter(k=>inv[k]>0))){ const k=dk.concat(q.k).sort().join('/'); if(seen.has(k))continue; seen.add(k);
        const h=cp(g); q.c.forEach(([x,y])=>h[y][x]=q.p);
        inv[q.p]--; const r2=dfs(h,pl.concat(q),left-1,inv,dk.concat(q.k)); inv[q.p]++; if(r2)return r2; if(cut)return null }
      return null };
    const r=dfs(cp(g0),[],D,{...give},[]); if(cut)return undefined; if(r)return r }
  return null }
const kitOf=(...ls)=>{const n={};ls.forEach(l=>{const c={};l.forEach(q=>c[q.p]=(c[q.p]||0)+1);for(const p in c)n[p]=Math.max(n[p]||0,c[p])});return n};
while(Date.now()-t0<SEC*1000){
  const N=pick(NS), g=terrain();
  const st=[]; for(let y=4;y<H-1;y++)for(let x=0;x<3;x++)if(g[y][x]==='.'&&g[y-1][x]==='.'&&g[y+1][x]==='#')st.push([x,y]);
  if(!st.length)continue; const s=pick(st);
  // 1) 설비를 하나씩 — 길이 제일 길어지는 쪽에서 고른다
  let list=[], ok=true; const NOE=[-9,-9]; setBlocked(s,null);
  for(let i=0;i<N;i++){ const h=lay(g,list), a=run(h,s,NOE,true), key=a.path.join(' ');
    const c=[]; for(const q of relevant(h,a.path,PK)){ if(list.filter(z=>z.p===q.p).length>=2)continue;
      const b=run(lay(g,list.concat(q)),s,NOE,true); if(b.path.join(' ')===key)continue;
      const cells=new Set(b.path.map(p=>p[0]+','+p[1])).size; c.push({q,cells}) }
    if(!c.length){ok=false;break}
    c.sort((x,y)=>y.cells-x.cells); list.push(pick(c.slice(0,Math.max(3,c.length>>2))).q) }
  if(!ok){no('길 못 이음');continue}
  const kinds=new Set(list.map(q=>q.p)).size; if(kinds<Math.min(N,2)||(N>=4&&kinds<3)){no('종류 적음');continue}
  const full=lay(g,list), P=run(full,s,NOE,true).path, used=new Set(list.flatMap(q=>q.c.map(c=>c+'')));
  if(P.length<14){no('길 짧음');continue}
  // 2) 스위치·문·출구를 길 위에
  let made=null;
  for(let t=0;t<30&&!made;t++){
    const i=ri(2,Math.floor(P.length*.6)), [sx,sy]=P[i];
    if(!['walk','turn'].includes(P[i][3])||at(g,sx,sy+1)!=='#')continue;
    const j=ri(i+2,P.length-3), [gx,gy]=P[j]; if(at(full,gx,gy)!=='.'||(gx===s[0]&&gy===s[1]))continue;
    if(P.slice(0,i+1).some(p=>p[0]===gx&&p[1]===gy))continue;
    const g2=cp(g); g2[sy+1][sx]='W'; g2[gy][gx]='G';
    for(let k=1;k<=2;k++)if(rng()<.6&&at(full,gx,gy-k)==='.'&&!P.some(p=>p[0]===gx&&p[1]===gy-k))g2[gy-k][gx]=rng()<.5?'G':'#'; else break;
    if(rng()<.25){ const f=P[ri(j+1,P.length-1)]; if(at(g2,f[0],f[1]+1)==='#'&&!used.has(f[0]+','+(f[1]+1)))g2[f[1]+1][f[0]]='G' }
    const e=P[ri(j+1,P.length-1)].slice(0,2);
    if(at(g2,e[0],e[1])!=='.'||at(full,e[0],e[1])!=='.'||Math.abs(e[0]-s[0])+Math.abs(e[1]-s[1])<5||P.slice(0,j).some(p=>p[0]===e[0]&&p[1]===e[1]))continue;
    if(!isP(at(g2,e[0],e[1]+1)))continue;                       // 깃발은 땅 위에
    setBlocked(s,e); if(run(lay(g2,list),s,e).r==='win')made={g:g2,e};
    setBlocked(s,null) }
  if(!made){no('얹을 자리 없음');continue}
  // 3) 최소해
  const e=made.e, give={}; list.forEach(q=>give[q.p]=(give[q.p]||0)+1);
  const more=PK.slice().sort(()=>rng()-.5).slice(0,2); more.forEach(p=>give[p]=(give[p]||0)+1);
  setBlocked(s,e);
  // TRICK=1 : 거꾸로 — 스위치를 밟는 길이 더 비싼 판. 눌러 열고 싶어지지만 안 누르는 게 싸다
  if(process.env.TRICK){
    const kit={}; PK.forEach(p=>kit[p]=Math.max(give[p]||0,1));
    const m=solveT(made.g,s,e,kit,N-1,8000); if(!m){no(m===null?'싼 길 없음':'시간');continue}
    const M=m.length; if(M<2||M<N-2){no('차이 큼');continue}
    if(m.some(q=>q.c.some(c=>c[1]<=1))){no('꼭대기에 놓음');continue}
    const press=solveIf(made.g,s,e,kit,M>=4?2:1,3000,v=>v.fl); if(!press){no('스위치가 멀다');continue}
    const sw=solveIf(made.g,s,e,kit,M+2,M>=4?40000:12000,v=>v.win&&v.fl&&v.th); if(!sw){no(sw===null?'스위치 길 비쌈':'시간');continue}
    if(sw.length<=M){no('스위치 길이 안 비쌈');continue}
    if(viaGate(made.g,lay(made.g,m),s,e).fl){no('싼 길도 스위치');continue}
    if(sw.some((_,i)=>{const h=cp(made.g);let ok=true;sw.forEach((q,j)=>{if(j!==i&&ok){if(q.c.some(([x,y])=>h[y][x]!=='.')||!legal(h,q.c[0][0],q.c[0][1],q.p))ok=false;else q.c.forEach(([x,y])=>h[y][x]=q.p)}});return ok&&run(h,s,e).r==='win'})){no('헛놓음');continue}
    const set=l=>new Set(trace6(lay(made.g,l),s,e).pts.map(String)), A=set(m),B=set(sw), over=[...A].filter(k=>B.has(k)).length/Math.min(A.size,B.size);
    if(over>.55){no('두 길이 겹침');continue}
    const gv=kitOf(m,sw), a2=solveT(made.g,s,e,gv,M,20000); if(!a2||a2.length!==M){no('지급 바꾸니 달라짐');continue}
    out.push({ch:3,name:'',g:made.g.map(r=>r.join('')),s,e,give:gv,min:M,sw:sw.length,press:press.length,over,A:m,B:sw,kinds:[...new Set(m.map(q=>q.p))]});
    fs.writeFileSync(OUT,JSON.stringify(out)); continue }
  const sol=solveT(made.g,s,e,give,N,N>=6?60000:N>=5?25000:12000);
  if(sol===undefined){no('시간 초과');continue}
  if(!sol||sol.length!==N){no('더 싼 해 '+(sol?sol.length:'?')+'/'+N);continue}
  // 4) 스위치가 꼭 필요한가
  const flat=made.g.map(r=>r.map(c=>c==='W'?'#':c)); const s2=solveT(flat,s,e,give,N,N>=6?90000:25000);
  if(s2!==null){no('스위치가 장식');continue}
  // 5) TWO=1 이면 '스위치를 안 쓰는 더 비싼 길'도 있어야 한다. 두 길이 서로 갈라져야 한다
  let alt=null, over=0;
  if(process.env.TWO){ const all={}; PK.forEach(p=>all[p]=2);
    alt=solveT(flat,s,e,all,N+2,N>=4?30000:9000); if(!alt){no('두 번째 길 없음');continue}
    const need={}; const cnt=l=>l.reduce((m,q)=>(m[q.p]=(m[q.p]||0)+1,m),{}); const ca=cnt(alt), cb=cnt(sol);
    PK.forEach(p=>{const n=Math.max(ca[p]||0,cb[p]||0); if(n)need[p]=n});
    const rb=run(lay(made.g,alt),s,e,true); if(rb.r!=='win'){no('두 번째 길이 스위치에 걸림');continue}
    const set=l=>new Set(trace6(lay(made.g,l),s,e).pts.map(String)); const A=set(sol),B=set(alt);
    over=[...A].filter(k=>B.has(k)).length/Math.min(A.size,B.size); if(over>.55){no('두 길이 겹침');continue}
    if(alt.length<=N){no('두 번째 길이 더 쌈');continue}
    Object.keys(give).forEach(p=>delete give[p]); Object.assign(give,need);
    const again=solveT(made.g,s,e,give,N,25000); if(!again||again.length!==N){no('지급 바꾸니 달라짐');continue} }
  out.push({ch:3,name:'',g:made.g.map(r=>r.join('')),s,e,give,min:N,kinds:[...new Set(sol.map(q=>q.p))],
    ...(alt?{A:sol.map(q=>({p:q.p,c:q.c})),B:alt.map(q=>({p:q.p,c:q.c})),over}:{})});
  fs.writeFileSync(OUT,JSON.stringify(out));
}
const c={};out.forEach(o=>c[o.min]=(c[o.min]||0)+1); console.log('뽑음',out.length,JSON.stringify(c),'\n버림',JSON.stringify(why));
