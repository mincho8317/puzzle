// 별을 깎는 발판이 '어디에' 놓이는가 — 모양을 보려고 전부 모은다
//   node engine/make.js engine/bait-where.js <판번호들...>
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const GG=s=>s.g.map(r=>typeof r==='string'?PR(r):r.slice());
const NUMS=process.argv.slice(2).map(Number).filter(Boolean);
function gUsed(s,g0,cap){
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  let tried=0,win=-1; const seen=new Set();
  const step=(g,left,depth)=>{
    if(win>=0||tried>=cap||depth>s.min+2)return;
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
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++; if(m.win){win=depth;return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(win>=0)return; }
  };
  step(g0,Object.assign({},s.give),1);
  return win;
}
const out=[];
for(const num of NUMS){
  const i=num-1, s=STG[i], g0=GG(s);
  const base=gUsed(s,g0,600);
  const path=(trace6(g0.map(z=>z.slice()),s.s,s.e).pts||[]).map(p=>[p[0],p[1]]);
  const hits=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue;
    let ok=true;
    for(let k=0;k<len;k++){ const cx=x+k;
      if(g0[y][cx]!=='.'){ok=false;break}
      if(cx===s.s[0]&&y===s.s[1]){ok=false;break}
      if(cx===s.e[0]&&y===s.e[1]){ok=false;break}
      if(y>0&&g0[y-1][cx]==='#'){ok=false;break} }
    if(!ok)continue;
    const h=g0.map(z=>z.slice()); for(let k=0;k<len;k++)h[y][x+k]='#';
    if(trace6(h.map(z=>z.slice()),s.s,s.e).res==='win')continue;
    BLOCKED=new Set(); setBlocked(s.s,s.e);
    const w=solveInv2(h.map(z=>z.slice()),s.s,s.e,{...s.give},s.min+2);
    if(!w||w.length!==s.min)continue;
    const u=gUsed(s,h,600);
    if(u>base&&u>0)hits.push({x,y,len,u});
  }
  out.push({n:num,min:s.min,base,g:g0.map(r=>r.join('')),s:s.s,e:s.e,give:s.give,path,hits});
  console.log(`#${num} 최소해 ${s.min} 탐욕 ${base} → 별 깎는 발판 ${hits.length}개`);
  hits.forEach(h=>console.log(`   가로${h.len}칸  x=${h.x}~${h.x+h.len-1} y=${h.y}  → 탐욕이 ${h.u}개 씀`));
}
fs.writeFileSync('/tmp/where.json',JSON.stringify(out));
