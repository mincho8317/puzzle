// 곡괭이를 넣으면 '놓아볼 자리'가 얼마나 늘어나는지 재본다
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
const D=JSON.parse(fs.readFileSync(ENG+'/data/diff.json','utf8'));
const rows=[];
ST.forEach((S,i)=>{
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const g=S.g.map(r=>r.split(''));
  let dirt=0; for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]==='#')dirt++;
  // 맨몸으로 걸었을 때 지나는 길
  const {path}=run(g.map(a=>a.slice()),S.s,S.e,true);
  const near=new Set(), foot=new Set();
  for(const [x,y] of (path||[])){
    for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){
      const nx=x+dx, ny=y+dy;
      if(nx<0||ny<0||nx>=W||ny>=H)continue;
      if(g[ny][nx]!=='#')continue;
      near.add(nx+','+ny);
      // '발밑'만 — 바로 위가 비어 유닛이 설 수 있는 지형
      if(ny-1>=0 && g[ny-1][nx]!=='#')foot.add(nx+','+ny);
    }
  }
  // 판 전체에서 발밑이 되는 지형
  let footAll=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)
    if(g[y][x]==='#' && (y-1<0||g[y-1][x]!=='#'))footAll++;
  rows.push({no:i+1, 지형:dirt, 길옆지형:near.size, 길옆발밑:foot.size,
             발밑전체:footAll, 지금자리:D[i].all, 경로근처:D[i].spots});
});
const q=a=>{const s=a.slice().sort((x,y)=>x-y);
  return [s[0],s[(s.length*.5)|0],s[s.length-1]]};
const sum=k=>q(rows.map(r=>r[k]));
console.log('                     최소 / 중앙 / 최대');
console.log('지형 칸 전체        '+sum('지형').join('  /  '));
console.log('그중 길이 닿는 지형  '+sum('길옆지형').join('  /  '));
console.log('지금 놓을 자리(판 전체) '+sum('지금자리').join('  /  '));
console.log('그중 발밑만         '+sum('길옆발밑').join('  /  '));
console.log('지금 놓을 자리(경로 근처) '+sum('경로근처').join('  /  '));
const a=rows.reduce((t,r)=>t+r.지금자리,0), b=rows.reduce((t,r)=>t+r.지형,0);
const c=rows.reduce((t,r)=>t+r.경로근처,0), d2=rows.reduce((t,r)=>t+r.길옆지형,0);
console.log('\n판 전체로 치면 놓을 자리가 '+(100*b/a).toFixed(0)+'% 늘어난다');
console.log('경로 근처만 보면      '+(100*d2/c).toFixed(0)+'% 늘어난다');
const e2=rows.reduce((t,r)=>t+r.길옆발밑,0), f2=rows.reduce((t,r)=>t+r.발밑전체,0);
console.log("'발밑만' 규칙을 두면  판 전체 +"+(100*f2/a).toFixed(0)+'%,  경로 근처 +'+(100*e2/c).toFixed(0)+'%');
