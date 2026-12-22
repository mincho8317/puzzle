// 탐욕과 풀이기가 계산한 '모든 경로'가 판의 어디를 건드리는가
const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const C1={c:'CH',v:'CV'};
const GG=()=>S.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
const TOUCH=new Set();
const mark=pts=>{ for(const [x,y] of (pts||[]))
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const a=x+dx,b=y+dy; if(a>=0&&a<W&&b>=0&&b<H)TOUCH.add(a+','+b); } };
BLOCKED=new Set(); setBlocked(S.s,S.e);
let traces=0;
function gUsed(cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  let tried=0,win=-1; const seen=new Set();
  const step=(g,left,depth)=>{
    if(win>=0||tried>=cap||depth>S.min+2)return;
    const t=trace6(g.map(z=>z.slice()),S.s,S.e); traces++; mark(t.pts);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>{h[b][a]=p; mark([[a,b]])});
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e); traces++; mark(t2.pts);
        const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-S.e[0])+Math.abs(z[1]-S.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++; if(m.win){win=depth;return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1); if(win>=0)return; }
  };
  step(GG(),Object.assign({},S.give),1);
  return win;
}
const t0=Date.now(); gUsed(8000);
console.log('탐욕이 경로를 '+traces+'번 계산, '+(Date.now()-t0)+'ms');
console.log('그 경로들이 건드리는 칸: '+TOUCH.size+' / '+(W*H)+'  ('+Math.round(TOUCH.size/(W*H)*100)+'%)');
// 후보 중 몇 개가 건드리는 칸 밖인가
let n=0,outside=0;
for(let y=1;y<H;y++)for(let x=0;x<W;x++){
  const add=[];
  for(const len of [1,2,3,4]){ if(x+len>W)continue;
    let fit=true;
    for(let k=0;k<len;k++){const cx=x+k;
      if(S.g[y][cx]!=='.'){fit=false;break}
      if(cx===S.s[0]&&y===S.s[1]){fit=false;break}
      if(cx===S.e[0]&&y===S.e[1]){fit=false;break}}
    if(fit)add.push(len); }
  for(const len of add){ n++;
    let out=true; for(let k=0;k<len;k++) if(TOUCH.has((x+k)+','+y))out=false;
    if(out)outside++; }
  if(S.g[y][x]==='#'){ n++; if(!TOUCH.has(x+','+y))outside++; }
}
console.log('후보 '+n+'가지 중 건드리는 칸 밖: '+outside+'가지 ('+Math.round(outside/n*100)+'%)');
console.log('  → 이만큼은 검사를 건너뛰어도 결과가 같음이 보장됨');
// 판 그림
const vis=S.g.map((r,y)=>r.split('').map((c,x)=>TOUCH.has(x+','+y)?(c==='#'?'▓':'·'):(c==='#'?'█':' ')).join(''));
console.log('\n건드리는 칸(· ▓) vs 전혀 안 닿는 칸(빈칸 █):');
vis.forEach((r,y)=>console.log(' '+String(y).padStart(2)+' '+r));
