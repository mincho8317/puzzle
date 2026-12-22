// 여러 배치를 한 번에 재본다
const V=JSON.parse(fs.readFileSync('/tmp/variants.json','utf8'));
const C1R={c:'CH',v:'CV'};
const GG=S=>S.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o});
function gUsed(S,cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  let tried=0,win=-1,first=null;const seen=new Set();
  const step=(g,left,depth)=>{
    if(win>=0||tried>=cap||depth>S.min+2)return;
    const t=trace6(g.map(z=>z.slice()),S.s,S.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[];const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice());const L=legal(h,x,y,p);if(!L)continue;
        L.forEach(([a,b])=>h[b][a]=p);
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e);const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,x,y,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-S.e[0])+Math.abs(z[1]-S.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    if(depth===1)first=ms.slice(0,3).map(m=>m.p+'@'+m.x+','+m.y+'(거리'+m.near+')');
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++; if(m.win){win=depth;return}
      const k=m.g.map(r=>r.join('')).join('|');if(seen.has(k))continue;seen.add(k);
      const nf=Object.assign({},left);nf[m.p]--;
      step(m.g,nf,depth+1);if(win>=0)return; }
  };
  step(GG(S),Object.assign({},S.give),1);
  return {win,first};
}
for(const S of V){
  const bare=trace6(GG(S),S.s,S.e).res;
  let min=null;
  for(const cap of [1,2,3,4]){
    BLOCKED=new Set(); setBlocked(S.s,S.e);
    const w=solveInv2(GG(S),S.s,S.e,{...S.give},cap);
    if(w){min=w.length;S.min=min;break}
  }
  if(min===null){console.log(S.name+': 못 푸는 판 (맨몸 '+bare+')');continue}
  const r=gUsed(S,8000);
  const star=r.win<0?'못 품':'별 '+Math.max(0,3-Math.max(0,r.win-min))+'개';
  console.log(S.name+': 맨몸 '+bare+'  최소해 '+min+'  탐욕 '+(r.win<0?'못품':r.win)+'개 → '+star);
  console.log('   탐욕 첫 수 후보: '+(r.first||[]).join('  '));
}
