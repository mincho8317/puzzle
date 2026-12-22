// 함정의 세기를 잰다.
//   깊이 = 함정에 빠진 뒤 몇 수를 더 둘 수 있나. 0이면 놓자마자 들통, 클수록 한참 뒤에 들통.
//   무게 = 그 수가 앞쪽일수록 날리는 수가 많다. (남은 수 = 최소해 - 몇 번째 수 + 1)
//   세기 = 깊이 × 남은 수
//   node engine/make.js engine/check-strength.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const course=DATA('course.json');
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
function depthAfter(g0,st,ex,left,cap){
  let best=0;
  const go=(g,lf,d)=>{
    if(d>=cap){best=Math.max(best,d);return}
    const t=trace6(g.map(z=>z.slice()),st,ex);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const seen=t.pts||[];
    const near=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    let any=false;
    for(const p in lf){ if(lf[p]<=0||any)continue;
      for(let y=0;y<H&&!any;y++)for(let x=0;x<W&&!any;x++){
        if(!near(x,y))continue;
        const h=g.map(z=>z.slice());
        const L=legal(h,x,y,p); if(!L)continue;
        if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
        const t2=trace6(h.map(z=>z.slice()),st,ex);
        if((t2.pts||[]).map(q=>q.join(',')).join(' ')===base)continue;
        any=true;
        const nf=Object.assign({},lf); nf[p]--;
        go(h,nf,d+1);
      } }
    if(!any)best=Math.max(best,d);
  };
  go(g0,left,0);
  return best;
}
const rows=[];
STG.forEach((s,i)=>{
  const GG=()=>s.g.map(PR);
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(GG(),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)return;
  const placed=[], left=Object.assign({},s.give);
  const all=[];
  for(let r=0;r<sol.length;r++){
    const g=GG(); placed.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    if(t.res==='win')break;
    const seen=t.pts||[]; const base=seen.map(p=>p.join(',')).join(' ');
    const near=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    const rest=sol.length-r;             // 이 수를 포함해 남은 수
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!near(x,y))continue;
        const h=g.map(z=>z.slice());
        const L=legal(h,x,y,p); if(!L)continue;
        if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
        const t2=trace6(h.map(z=>z.slice()),s.s,s.e);
        if(t2.res==='win')continue;
        if((t2.pts||[]).map(q=>q.join(',')).join(' ')===base)continue;
        const lf=Object.assign({},left); lf[p]--;
        BLOCKED=new Set(); setBlocked(s.s,s.e);
        if(solveInv2(h.map(z=>z.slice()),s.s,s.e,lf,Math.max(s.min,6)))continue;
        const d=depthAfter(h.map(z=>z.slice()),s.s,s.e,lf,3);
        all.push({step:r+1,rest,depth:d,power:d*rest});
      } }
    const nx=sol.find(q=>!placed.includes(q)&&q.c.some(c=>near(c[0],c[1])))||sol.find(q=>!placed.includes(q));
    if(!nx)break; placed.push(nx); left[nx.p]--;
  }
  rows.push({no:i+1,kind:(course[i]&&course[i].kind)||('설비'+s.min),min:s.min,
    traps:all.length, instant:all.filter(a=>a.depth===0).length,
    deep:all.filter(a=>a.depth>=2).length,
    power:all.reduce((x,a)=>Math.max(x,a.power),0)});
});
const by={}; rows.forEach(r=>{(by[r.kind]=by[r.kind]||[]).push(r)});
console.log('= 함정의 세기 =');
console.log('  (즉시 들통 = 빠지면 바로 막힘 / 깊은 함정 = 빠진 뒤 2수 이상 더 둘 수 있음)');
for(const k in by){const a=by[k];
  const tr=a.reduce((x,r)=>x+r.traps,0), ins=a.reduce((x,r)=>x+r.instant,0), dp=a.reduce((x,r)=>x+r.deep,0);
  console.log('  '+k.padEnd(5)+' '+String(a.length).padStart(3)+'개 — 함정 '+String(tr).padStart(4)
   +'개 중 즉시 들통 '+String(ins).padStart(4)+' ('+Math.round(ins/Math.max(1,tr)*100)+'%), 깊은 함정 '+String(dp).padStart(3)
   +' ('+Math.round(dp/Math.max(1,tr)*100)+'%)  / 깊은 함정이 있는 판 '+a.filter(r=>r.deep>0).length+'개');}
const T=rows.reduce((x,r)=>x+r.traps,0), I=rows.reduce((x,r)=>x+r.instant,0), DP=rows.reduce((x,r)=>x+r.deep,0);
console.log('\n전체 함정 '+T+'개 중 즉시 들통 '+I+' ('+Math.round(I/T*100)+'%), 깊은 함정 '+DP+' ('+Math.round(DP/T*100)+'%)');
console.log('깊은 함정이 하나도 없는 판 '+rows.filter(r=>r.deep===0).length+' / '+rows.length);
