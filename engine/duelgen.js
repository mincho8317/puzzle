// 대결용 판 뽑기 (별 모으기)
//   1) 지형을 무작위로 깔고 설비를 하나씩 놓아 길을 늘인 뒤, 그 길 끝쪽에 깃발을 세운다
//   2) 솔버로 최소해를 잰다
//   3) 최소해보다 딱 하나 더 쓰는 '진짜 돌아가는 길'이 있는 판만 남긴다
//      — 거기서 뭘 빼도 못 이기는 풀이라야 한다. 그래야 별 2개로 깨는 사람이 나온다
//   SEED=1 SEC=300 NS=1,2,3 OUT=/tmp/d1.json node engine/make.js engine/duelgen.js
rng=mulberry(+(process.env.SEED||1));
const SEC=+(process.env.SEC||60), OUT=process.env.OUT||'/tmp/d.json', NS=(process.env.NS||'1,2,2,3,3').split(',').map(Number);
const t0=Date.now(), out=[], why={}; const no=k=>{why[k]=(why[k]||0)+1};
const cp=g=>g.map(r=>r.slice());
const put0=(g,l)=>{const h=cp(g);l.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));return h};
function terrain(){
  const g=Array.from({length:H},()=>Array(W).fill('.'));
  for(let i=ri(6,10);i--;){ const y=ri(4,H-1), x=ri(0,W-2), l=ri(2,6); for(let k=0;k<l&&x+k<W;k++)g[y][x+k]='#'; }
  for(let i=ri(1,4);i--;){ const x=ri(1,W-1), y=ri(4,H-2), l=ri(1,3); for(let k=0;k<l&&y+k<H;k++)g[y+k][x]='#'; }
  return g;
}
// 설비 D개를 딱 채워 이기는 배치를 찾는다. ok 를 통과해야 한다. undefined = 시간 초과
function findD(g0,s,e,give,D,ms,ok){ const T=Date.now(), seen=new Set(); let cut=false;
  const dfs=(g,pl,left,inv,dk)=>{ if(cut||Date.now()-T>ms){cut=true;return null}
    const {r,path}=run(g,s,e,true);
    if(!left)return r==='win'&&ok(pl)?pl.slice():null;
    if(r==='win')return null;                          // 이미 이겼으면 더 놓는 건 헛놓음
    for(const q of relevant(g,path,Object.keys(inv).filter(k=>inv[k]>0))){
      const k=dk.concat(q.k).sort().join('/'); if(seen.has(k))continue; seen.add(k);
      const h=cp(g); q.c.forEach(([x,y])=>h[y][x]=q.p);
      inv[q.p]--; const z=dfs(h,pl.concat(q),left-1,inv,dk.concat(q.k)); inv[q.p]++; if(z)return z; if(cut)return null }
    return null };
  const r=dfs(cp(g0),[],D,{...give},[]); return cut?undefined:r }
const C1={CH:'c',CV:'v'};
while(Date.now()-t0<SEC*1000){
  const N=pick(NS), g=terrain(), st=[];
  for(let y=4;y<H-1;y++)for(let x=0;x<3;x++)if(g[y][x]==='.'&&g[y-1][x]==='.'&&g[y+1][x]==='#')st.push([x,y]);
  if(!st.length)continue; const s=pick(st), NOE=[-9,-9]; setBlocked(s,null);
  let list=[], ok=true;
  for(let i=0;i<N;i++){ const h=put0(g,list), a=run(h,s,NOE,true), key=a.path.join(' '), c=[];
    for(const q of relevant(h,a.path,PK)){ if(list.filter(z=>z.p===q.p).length>=2)continue;
      const b=run(put0(g,list.concat(q)),s,NOE,true); if(b.path.join(' ')===key)continue;
      c.push({q,n:new Set(b.path.map(p=>p[0]+','+p[1])).size}) }
    if(!c.length){ok=false;break}
    c.sort((x,y)=>y.n-x.n); list.push(pick(c.slice(0,Math.max(3,c.length>>2))).q) }
  if(!ok){no('길 못 이음');continue}
  const full=put0(g,list), P=run(full,s,NOE,true).path;
  if(P.length<9){no('길 짧음');continue}
  const base=new Set(run(cp(g),s,NOE,true).path.map(p=>p[0]+','+p[1]));
  const ex=P.slice(P.length>>1).filter(p=>['walk','turn'].includes(p[3])&&at(g,p[0],p[1]+1)==='#'&&at(full,p[0],p[1])==='.'
    &&!base.has(p[0]+','+p[1])&&Math.abs(p[0]-s[0])+Math.abs(p[1]-s[1])>=6);
  if(!ex.length){no('깃발 자리 없음');continue}
  const q=pick(ex.slice(-4)), e=[q[0],q[1]];
  const give={}; list.forEach(z=>give[z.p]=(give[z.p]||0)+1);
  for(let i=0;i<(N===1?2:ri(1,2));i++){ const p=pick(PK); give[p]=Math.min(2,(give[p]||0)+1) }
  setBlocked(s,e); let sol=null, D=0;
  for(;D<=N&&!sol;D++){ sol=findD(g,s,e,give,D,2500,()=>true); if(sol===undefined)break }
  if(!sol){no(sol===undefined?'시간 초과':'못 풂');continue}
  const m=sol.length; if(m<1||m!==N){no('최소해 다름');continue}
  const tot=Object.values(give).reduce((a,b)=>a+b,0); if(tot<=m){no('여분 없음');continue}
  const need=pl=>pl.every((_,i)=>run(put0(g,pl.filter((z,j)=>j!==i)),s,e,false).r!=='win');
  const det=findD(g,s,e,give,m+1,4000,need); if(!det){no('돌아가는 길 없음');continue}
  const L=run(put0(g,sol),s,e,true).path.length;
  out.push({g:g.map(r=>r.join('')),s,e,give,min:m,a:sol.map(z=>[z.p,z.c]),d:det.map(z=>[z.p,z.c]),L});
  fs.writeFileSync(OUT,JSON.stringify(out));
}
const by={}; out.forEach(o=>by[o.min]=(by[o.min]||0)+1); console.log(out.length,by,why);
