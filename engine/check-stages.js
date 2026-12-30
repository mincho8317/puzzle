// index.html 에 실린 스테이지를 전부 검사한다.
//   node engine/make.js engine/check-stages.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=','')); 
let ok=0; const bad=[];
STG.forEach((s,i)=>{
  const C1R={c:'CH',v:'CV'};
  const G=()=>s.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o});
  const p=[];
  if(s.g[s.s[1]][s.s[0]]!=='.'||s.g[s.e[1]][s.e[0]]!=='.')p.push('출발이나 깃발이 지형에 묻힘');
  if(trace6(G(),s.s,s.e).res==='win')p.push('맨몸으로 닿음');
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(G(),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)p.push('못 풂');
  else if(sol.length!==s.min)p.push('최소해 '+sol.length+' (적힌 min '+s.min+')');
  if(!s.h)p.push('힌트 없음 (engine/hints.js)');
  else{ const g=G(), inv={...s.give}; let ok=s.h.length===Math.min(3,s.min);
    for(const [q,c] of s.h){ if(!holds(g,q,c)||c.some(([x,y])=>g[y][x]!=='.'))ok=false; c.forEach(([x,y])=>g[y][x]=q); if(--inv[q]<0)ok=false }
    if(!ok)p.push('힌트를 차례대로 못 놓음');
    else{ const left=s.min-s.h.length, w=trace6(g.map(r=>r.slice()),s.s,s.e).res==='win', r=left?solveInv2(g,s.s,s.e,inv,left):null; if(left?w||!r||r.length!==left:!w)p.push('힌트대로면 별 셋이 안 됨') } }
  if(p.length)bad.push('#'+(i+1)+' ch'+s.ch+' '+s.name+' — '+p.join(', ')); else ok++;
});
console.log('스테이지 '+STG.length+'개 중 통과 '+ok);
bad.slice(0,12).forEach(b=>console.log('  ✗ '+b));
if(bad.length>12)console.log('  ... 외 '+(bad.length-12)+'개');
