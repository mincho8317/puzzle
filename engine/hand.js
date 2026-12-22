// 손으로 만든 판을 바로 재본다: 맨몸 / 최소해 / 탐욕
const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const GG=()=>S.g.map(r=>PR(r));
function gUsed(cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  let tried=0,win=-1,first=null; const seen=new Set();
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
    if(depth===1)first=ms.map(m=>({설비:m.p,칸:m.x+','+m.y,도착까지:m.near,이김:m.win}));
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++; if(m.win){win=depth; S.__path=hist.concat([m.p+'@'+m.x+','+m.y]); return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1,hist.concat([m.p+'@'+m.x+','+m.y])); if(win>=0)return; }
  };
  step(GG(),Object.assign({},S.give),1,[]);
  return {win,first};
}
const bare=trace6(GG(),S.s,S.e);
console.log('맨몸으로 걸으면: '+bare.res);
BLOCKED=new Set(); setBlocked(S.s,S.e);
for(const cap of [1,2,3,4]){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const w=solveInv2(GG(),S.s,S.e,{...S.give},cap);
  if(w){ console.log('풀이기 최소해: 설비 '+w.length+'개 — '+w.map(q=>q.p+'@'+q.c[0]).join(' ')); S.min=w.length; break }
  if(cap===4)console.log('풀이기: 못 품');
}
const r=gUsed(+(process.argv[2]||900));
console.log('탐욕이 쓰는 설비: '+(r.win<0?'못 품':r.win+'개')+
  (r.win>0&&S.min?'  → 별 '+Math.max(0,3-Math.max(0,r.win-S.min))+'개':''));
if(S.__path)console.log('  탐욕이 둔 수: '+S.__path.join(' → '));
console.log('\n탐욕이 첫 수로 본 후보 (좋아 보이는 순):');
(r.first||[]).slice(0,6).forEach((f,i)=>console.log('  '+(i+1)+'. '+f.설비+' @ '+f.칸+'  도착까지 '+f.도착까지+(f.이김?'  (바로 이김)':'')));
