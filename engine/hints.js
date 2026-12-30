// 힌트로 보여줄 설비를 차례대로 세 개까지 판마다 구해 index.html 에 h:[[설비,칸들],…] 로 적는다. 판을 더하거나 고치면 다시 돌린다
//   node engine/make.js engine/hints.js
const F=ENG+'/../index.html'; let html=fs.readFileSync(F,'utf8'); const L=html.split('\n');
const a=L.findIndex(l=>l.startsWith('const BASE_STAGES=['))+1; let n=0, moved=0; const bad=[];
const C1R={c:'CH',v:'CV'}, PR=r=>[...r].map(c=>C1R[c]||c), cp=g=>g.map(r=>r.slice());
// 깃발에 가까워 보이는 쪽부터 놓아 정답보다 많이 쓰고 깨지는 길의 설비들
function greedy(s,g0){
  const key=t=>(t.pts||[]).map(p=>p.join(',')).join(' '), seen=new Set(); let tried=0, out=null; const T=Date.now();
  const step=(g,left,pl)=>{ if(out||pl.length>=s.min+2||tried>1500||Date.now()-T>4000)return;
    const t=trace6(cp(g),s.s,s.e), base=key(t), ms=[];
    for(const m of relevant(g,t.pts||[],Object.keys(left).filter(k=>left[k]>0))){ const h=cp(g); m.c.forEach(([x,y])=>h[y][x]=m.p);
      const r=trace6(cp(h),s.s,s.e); if(key(r)===base)continue;
      ms.push({m,h,win:r.res==='win',near:Math.min(...r.pts.map(z=>Math.abs(z[0]-s.e[0])+Math.abs(z[1]-s.e[1]))),len:r.pts.length}) }
    ms.sort((a,b)=>(b.win-a.win)||(a.near-b.near)||(b.len-a.len));
    for(const q of ms){ if(out)return; tried++; const l=[...pl,q.m.p+q.m.c]; if(q.win){ if(l.length>s.min)out=l; continue }
      const k=q.h.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k); step(q.h,{...left,[q.m.p]:left[q.m.p]-1},l) } };
  step(g0,{...s.give},[]); return new Set(out||[]);
}
for(let i=a;L[i]!==']';i++){
  L[i]=L[i].replace(/,h:\[.*\]\}(,?)$/,'}$1'); const s=eval('('+L[i].replace(/,$/,'')+')'), g=s.g.map(PR);
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(cp(g),s.s,s.e,{...s.give},s.min); if(!sol||sol.length!==s.min){ bad.push(i-a+1+' 못 풂'); continue }
  // 유닛이 닿는 차례대로 보고, 빈 판에 바로 놓을 수 있는 설비를 고른다. 함정 길에 없는 것이 먼저다 — 둘 다에 있는 설비는 알려줘도 함정에서 못 꺼낸다
  const h=cp(g); sol.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));
  const pts=trace6(cp(h),s.s,s.e).pts||[], near=q=>{ const k=pts.findIndex(z=>q.c.some(([x,y])=>Math.abs(z[0]-x)+Math.abs(z[1]-y)<=1)); return k<0?1e9:k };
  const ok=[...sol].sort((p,q)=>near(p)-near(q)).filter(q=>{ const l=legal(g,q.c[0][0],q.c[0][1],q.p); return l&&l+''===q.c+'' });
  const tr=greedy(s,g), works=q=>{ const h=cp(g), inv={...s.give}; q.c.forEach(([x,y])=>h[y][x]=q.p); inv[q.p]--; if(trace6(cp(h),s.s,s.e).res==='win')return s.min===1; const r=solveInv2(h,s.s,s.e,inv,Math.max(s.min-1,1)); return !!r&&r.length===s.min-1 },
    f=[...ok.filter(q=>!tr.has(q.p+q.c)),...ok.filter(q=>tr.has(q.p+q.c))].find(works); if(f&&ok[0]!==f)moved++;
  if(!f){ bad.push(i-a+1+' 바로 놓을 것이 없음'); continue }
  // 둘째부터는 첫 힌트를 놓은 판의 풀이를 유닛이 닿는 차례로 잇는다. 받침이 먼저 와야 하므로 놓을 수 있는 것부터
  const g1=cp(g), inv={...s.give}; f.c.forEach(([x,y])=>g1[y][x]=f.p); inv[f.p]--; const list=[f], rest=s.min>1?solveInv2(cp(g1),s.s,s.e,inv,s.min-1):[];
  const h2=cp(g1); rest.forEach(q=>q.c.forEach(([x,y])=>h2[y][x]=q.p)); const p2=trace6(cp(h2),s.s,s.e).pts||[], n2=q=>{ const k=p2.findIndex(z=>q.c.some(([x,y])=>Math.abs(z[0]-x)+Math.abs(z[1]-y)<=1)); return k<0?1e9:k };
  rest.sort((p,q)=>n2(p)-n2(q)); while(rest.length&&list.length<3){ const k=Math.max(0,rest.findIndex(q=>holds(g1,q.p,q.c))), q=rest.splice(k,1)[0]; q.c.forEach(([x,y])=>g1[y][x]=q.p); list.push(q) }
  L[i]=L[i].replace(/\}(,?)$/,',h:'+JSON.stringify(list.map(q=>[q.p,q.c]))+'}$1'); n++;
}
fs.writeFileSync(F,L.join('\n')); console.log('힌트 '+n+'판 (함정 때문에 뒤엣것을 고른 판 '+moved+')'+(bad.length?' · 빠진 판 '+bad.join(', '):''));
