// 95판 전체에 '고칠 자리 찾기'를 돌린다 — 빠른 거름(탐욕이 건드린 칸)을 걸어서
//   node engine/make.js engine/fixall.js [시작] [개수]
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const srcS=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(srcS.slice(0,srcS.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const FROM=+(process.argv[2]||1), CNT=+(process.argv[3]||STG.length);
const band=i=> i<16?'학습':i<30?'섞기':i<50?'설비3':i<70?'설비4':i<85?'설비5':'설비6';
const C1={c:'CH',v:'CV'};
const GR=rows=>rows.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});

let TOUCH=null;
const addCell=(x,y)=>{ for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const a=x+dx,b=y+dy; if(a>=0&&a<W&&b>=0&&b<H)TOUCH.add(a+','+b); } };
// 경로는 솟거나 날아갈 때 중간 칸을 건너뛰고 기록된다. 두 점 사이를 네모로 메운다.
const markTouch=pts=>{ if(!TOUCH||!pts)return;
  for(let i=0;i<pts.length;i++){ const [x,y]=pts[i]; addCell(x,y);
    if(i){ const [px,py]=pts[i-1];
      for(let a=Math.min(px,x);a<=Math.max(px,x);a++)
        for(let b=Math.min(py,y);b<=Math.max(py,y);b++) addCell(a,b); } } };

function okayS(S,rows){
  if(trace6(GR(rows),S.s,S.e).res==='win')return null;
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const w=solveInv2(GR(rows),S.s,S.e,{...S.give},S.min+2);
  return (w&&w.length===S.min)?w:null;
}
function greedyS(S,rows,cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  let tried=0,win=-1,moves=null; const seen=new Set();
  const step=(g,left,depth,hist)=>{
    if(win>=0||tried>=cap||depth>S.min+2)return;
    const t=trace6(g.map(z=>z.slice()),S.s,S.e); markTouch(t.pts);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>{h[b][a]=p; markTouch([[a,b]])});
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e); markTouch(t2.pts);
        const q=t2.pts||[];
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
  step(GR(rows),Object.assign({},S.give),1,[]);
  return {win,moves};
}
function decoS(S,rows,list){
  let n=0;
  for(let i=0;i<list.length;i++){
    const g=GR(rows); BLOCKED=new Set(); setBlocked(S.s,S.e); let ok=true;
    for(const [p,x,y] of list.filter((_,j)=>j!==i)){
      const L=legal(g,x,y,p); if(!L){ok=false;break} L.forEach(([a,b])=>g[b][a]=p) }
    if(ok&&trace6(g.map(z=>z.slice()),S.s,S.e).res==='win')n++;
  }
  return n;
}
function runOne(S){
  TOUCH=new Set();
  const base=greedyS(S,S.g,2500);
  const baseDeco=base.win>0?decoS(S,S.g,base.moves):0;
  const cands=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++){
    for(const len of [1,2,3,4]){
      if(x+len>W)continue;
      let fit=true;
      for(let k=0;k<len;k++){const cx=x+k;
        if(S.g[y][cx]!=='.'){fit=false;break}
        if(cx===S.s[0]&&y===S.s[1]){fit=false;break}
        if(cx===S.e[0]&&y===S.e[1]){fit=false;break}}
      if(fit)cands.push({kind:'깔기',x,y,len});
    }
    if(S.g[y][x]==='#')cands.push({kind:'파기',x,y,len:1});
  }
  const live=cands.filter(c=>{ for(let k=0;k<c.len;k++) if(TOUCH.has((c.x+k)+','+c.y))return true; return false; });
  const hits=[];
  for(const c of live){
    const rows=S.g.slice();
    if(c.kind==='깔기'){ for(let k=0;k<c.len;k++){const cx=c.x+k; rows[c.y]=rows[c.y].substring(0,cx)+'#'+rows[c.y].substring(cx+1)} }
    else rows[c.y]=rows[c.y].substring(0,c.x)+'.'+rows[c.y].substring(c.x+1);
    if(!okayS(S,rows))continue;
    const g=greedyS(S,rows,700);
    if(g.win<0)continue;
    const d=decoS(S,rows,g.moves);
    const better=(g.win>base.win)||(g.win===base.win&&d<baseDeco);
    if(!better)continue;
    if(g.win<=S.min)continue;
    hits.push({...c,used:g.win,deco:d});
  }
  hits.sort((a,b)=>(a.deco-b.deco)||(b.used-a.used));
  return {base,baseDeco,hits,live:live.length,all:cands.length};
}
const rows=[];
for(let i=FROM-1;i<Math.min(STG.length,FROM-1+CNT);i++){
  const s0=STG[i];
  const S={name:s0.name,g:s0.g,s:s0.s,e:s0.e,give:s0.give,min:s0.min};
  const t0=Date.now();
  let r; try{ r=runOne(S) }catch(e){ console.log('#'+(i+1)+' 오류: '+e.message); continue }
  const star=b=>b<0?-1:Math.max(0,3-Math.max(0,b-S.min));
  const real=r.hits.filter(h=>!h.deco);
  rows.push({n:i+1,band:band(i),min:S.min,base:r.base.win,baseDeco:r.baseDeco,
    live:r.live,all:r.all,real:real.length,any:r.hits.length,
    best:real[0]||null,sec:+((Date.now()-t0)/1000).toFixed(1)});
  const b=rows[rows.length-1];
  console.log('#'+String(b.n).padStart(2)+' '+b.band.padEnd(5)+
    ' 최소해'+b.min+' 탐욕'+b.base+'(장식'+b.baseDeco+') 별'+star(b.base)+
    '  후보'+String(b.live).padStart(3)+'/'+String(b.all).padStart(3)+
    '  고칠자리 '+b.real+'개'+
    (b.best?(' ← '+b.best.kind+b.best.len+'칸@'+b.best.x+','+b.best.y+' 별'+star(b.best.used)):'')+
    '  '+b.sec+'초');
}
const starOf=r=>r.base<0?-1:Math.max(0,3-Math.max(0,r.base-r.min));
const need=rows.filter(r=>starOf(r)===3||r.baseDeco>0);
console.log('\n= 정리 =');
console.log('본 판 '+rows.length+'개,  총 '+Math.round(rows.reduce((a,b)=>a+b.sec,0))+'초');
console.log('손봐야 할 판(별3이거나 장식 있음): '+need.length+'개');
console.log('  고칠 자리가 있는 판: '+need.filter(r=>r.real>0).length+'개');
console.log('  고칠 수 없는 판: '+need.filter(r=>r.real===0).length+'개');
fs.writeFileSync(ENG+'/data/fixall.json',JSON.stringify(rows));
