// 고른 변형 후보의 판과 해를 뽑아낸다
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
const V=JSON.parse(fs.readFileSync(ENG+'/data/variants.json','utf8'));
const WANT=(process.env.PICK||'').split(',').map(Number);
const toC=(g0,l)=>{const g=g0.map(r=>r.split(''));const o=[];
  for(const[p,x,y]of l){BLOCKED=new Set();const L=legal(g,x,y,p);if(!L)return null;
    L.forEach(([a,b])=>g[b][a]=p);o.push({p,c:L})}return o};
const flat=sol=>sol.map(q=>[q.p,q.c[0][0],q.c[0][1]]);
const out=[];
for(const w of WANT){
  const v=V.find(o=>o.base===w-1); if(!v)continue;
  const S=ST[v.base];
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const mn=solveInv2(S.g.map(r=>r.split('')),S.s,S.e,S.give,8);
  const gg=greedyOf(S,6000);
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const m2=solveInv2(v.g.map(r=>r.split('')),S.s,S.e,v.give,9);
  const lay=(g0,mv)=>{const g=g0.map(r=>r.split(''));BLOCKED=new Set();setBlocked(S.s,S.e);
    mv.forEach(([p,x,y])=>{const L=legal(g,x,y,p); if(L)L.forEach(([a,b])=>g[b][a]=p)});
    return {rows:g.map(r=>r.join('')), pts:(trace6(g,S.s,S.e).pts||[])}};
  out.push({no:w, s:S.s, e:S.e,
    A:lay(v.g,flat(m2)), B:lay(S.g,flat(m2)), C:lay(S.g,flat(mn)),
    orig:S.g, origMin:flat(mn), origGreedy:gg.moves,
    vari:v.g, variMin:flat(m2), was:S.min, now:v.min, laid:v.laid});
}
fs.writeFileSync('/tmp/vshow.json',JSON.stringify(out));
console.log('뽑은 판: '+out.map(o=>o.no+'번').join(', '));
