// 난이도 재기 — 세 가지 날것의 값을 뽑는다
//   ① 생각 없이 풀면 몇 점  : 탐욕해가 최소해보다 몇 개 더 쓰나
//   ② 정답이 몇 갈래        : 최소 개수로 통하는 서로 다른 해의 수 (상한 있음)
//   ④ 놓을 자리가 얼마나 많나: 첫 수에 '볼 만한' 자리의 수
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
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const src=html.slice(html.indexOf('const BASE_STAGES=['));
const ST=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));

// 최소 개수로 통하는 해를 센다 (상한·시간 제한)
function countSol(g0,st,ex,inv0,D,cap,ms){
  const t0=Date.now(); let n=0, cut=false; const seen=new Set();
  const dfs=(g,left,inv,dk)=>{
    if(n>=cap||Date.now()-t0>ms){cut=true;return}
    const {r,path}=run(g,st,ex,true);
    if(r==='win'){ if(left===D)return; n++; return }   // 맨몸 클리어는 안 센다
    if(left===0)return;
    const kit=Object.keys(inv).filter(k=>inv[k]>0); if(!kit.length)return;
    for(const s of relevant(g,path,kit)){
      if(n>=cap||Date.now()-t0>ms){cut=true;return}
      let ok=true; for(const[cx,cy]of s.c){ if(g[cy][cx]!=='.'){ok=false;break} }
      if(!ok)continue;
      const ent=s.p+s.c.map(c=>c[0]+'_'+c[1]).join(';');
      const k=dk.concat(ent).sort().join('|'); if(seen.has(k))continue; seen.add(k);
      const h=g.map(r2=>r2.slice()); for(const[cx,cy]of s.c)h[cy][cx]=s.p;
      inv[s.p]--; dk.push(ent);
      dfs(h,left-1,inv,dk);
      dk.pop(); inv[s.p]++;
    }
  };
  dfs(g0.map(a=>a.slice()),D,{...inv0},[]);
  return {n, cut};
}

const rows=[];
ST.forEach((S,i)=>{
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const g=S.g.map(r=>r.split(''));
  // ④ 첫 수에 볼 만한 자리
  const {path}=run(g.map(a=>a.slice()),S.s,S.e,true);
  const kit=Object.keys(S.give).filter(k=>S.give[k]>0);
  const spots=relevant(g.map(a=>a.slice()),path,kit).length;
  // ① 탐욕
  const gg=greedyOf(S,6000);
  const gap = gg.win<0 ? -1 : gg.win-S.min;
  // ② 갈래
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const c=countSol(g,S.s,S.e,S.give,S.min,40,2500);
  rows.push({no:i+1, ch:S.ch, min:S.min, gap, ways:c.n, cut:c.cut, spots, kinds:kit.length});
  if((i+1)%20===0)process.stderr.write((i+1)+'판… ');
});
fs.writeFileSync(ENG+'/data/diff.json',JSON.stringify(rows));
const g=(k,f)=>{const m={};rows.forEach(r=>{const v=f(r);m[v]=(m[v]||0)+1});return m};
console.log('\n장별 판수: '+JSON.stringify(g(0,r=>r.ch)));
console.log('① 탐욕이 더 쓰는 개수(-1은 못 품): '+JSON.stringify(g(0,r=>r.gap)));
console.log('② 정답 갈래 수: '+JSON.stringify(g(0,r=>r.ways>=40?'40+':r.ways<=1?r.ways:r.ways<=3?'2-3':r.ways<=9?'4-9':'10-39')));
console.log('   (상한·시간에 걸려 끊긴 판: '+rows.filter(r=>r.cut).length+')');
console.log('④ 첫 수 볼 만한 자리: '+JSON.stringify(g(0,r=>r.spots<20?'~19':r.spots<40?'20-39':r.spots<60?'40-59':r.spots<80?'60-79':'80+')));
console.log('   설비 개수: '+JSON.stringify(g(0,r=>r.min))+'   설비 종류: '+JSON.stringify(g(0,r=>r.kinds)));
