// 지형은 그대로. 지급 설비 구성만 바꿔가며 장식 없는 함정이 되는 조합을 찾는다.
const B=JSON.parse(fs.readFileSync('/tmp/pick.json','utf8'))['41'];
const KINDS=['J','D','S','CH','CV','K'];
const TOTAL=5;           // 최소해 3 + 2
const C1={c:'CH',v:'CV'};
const GG=()=>B.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
function tryGive(give){
  const S={g:B.g,s:B.s,e:B.e,give,min:B.min};
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const w=solveInv2(GG(),S.s,S.e,{...give},S.min+2);
  if(!w||w.length!==S.min)return null;               // 최소해가 달라지면 탈락
  let tried=0,win=-1,moves=null; const seen=new Set();
  const walk1=(g,left,depth,hist)=>{
    if(win>=0||tried>=700||depth>S.min+2)return;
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
    for(const m of ms){ if(win>=0||tried>=700)return;
      tried++; if(m.win){win=depth;moves=hist.concat([[m.p,m.x,m.y]]);return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      walk1(m.g,nf,depth+1,hist.concat([[m.p,m.x,m.y]])); if(win>=0)return; }
  };
  walk1(GG(),Object.assign({},give),1,[]);
  if(win<0)return {give,used:-1,deco:0};
  let deco=0;
  for(let i=0;i<moves.length;i++){
    const g=GG(); BLOCKED=new Set(); setBlocked(S.s,S.e); let ok=true;
    for(const [p,x,y] of moves.filter((_,j)=>j!==i)){const L=legal(g,x,y,p); if(!L){ok=false;break} L.forEach(([a,b])=>g[b][a]=p)}
    if(ok&&trace6(g.map(z=>z.slice()),S.s,S.e).res==='win')deco++;
  }
  return {give,used:win,deco,moves};
}
// 다섯 개를 여섯 종류에 나누는 모든 조합
const res=[];
const rec=(i,left,cur)=>{
  if(i===KINDS.length){ if(left)return; const g={}; KINDS.forEach((k,j)=>{if(cur[j])g[k]=cur[j]});
    const r=tryGive(g); if(r)res.push(r); return }
  for(let n=0;n<=left;n++){ cur[i]=n; rec(i+1,left-n,cur) }
};
rec(0,TOTAL,[]);
const good=res.filter(r=>r.used>B.min&&!r.deco);
console.log('최소해가 유지되는 조합 '+res.length+'가지');
console.log('  그중 설비를 더 쓰게 만드는 것 '+res.filter(r=>r.used>B.min).length+'가지');
console.log('  그중 장식 없는 진짜 '+good.length+'가지\n');
good.slice(0,12).forEach(r=>console.log('  ★ '+JSON.stringify(r.give)+'  탐욕 '+r.used+'개 → 별 '+
  Math.max(0,3-(r.used-B.min))+'   수순 '+r.moves.map(m=>m[0]+'@'+m[1]+','+m[2]).join(' → ')));
