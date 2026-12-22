// 함정해를 잰다. 설비 하나를 놓아보고, 도착점에 얼마나 가까이 갔다가 실패하는지 본다.
//   유도력이 센 함정이 있을수록 어려운 스테이지로 본다.
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
// 지형 덩어리 수 — 가로세로로 이어진 것은 하나로 본다
function clumps(g,near){
  const seen=Array.from({length:H},()=>new Array(W).fill(false));
  let n=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(g[y][x]!=='#'||seen[y][x])continue;
    let touch=false; const st=[[x,y]]; seen[y][x]=true;
    while(st.length){ const [cx,cy]=st.pop();
      if(!near||near(cx,cy))touch=true;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=cx+dx, ny=cy+dy;
        if(nx<0||nx>=W||ny<0||ny>=H||seen[ny][nx]||g[ny][nx]!=='#')continue;
        seen[ny][nx]=true; st.push([nx,ny]); } }
    if(touch)n++;
  }
  return n;
}
// 경로가 꺾인 횟수
function turns(pts){
  let n=0, last=null;
  for(let i=1;i<pts.length;i++){
    const dx=Math.sign(pts[i][0]-pts[i-1][0]), dy=Math.sign(pts[i][1]-pts[i-1][1]);
    if(dx===0&&dy===0)continue;
    const d=dx+','+dy;
    if(last!==null&&d!==last)n++;
    last=d;
  }
  return n;
}
const rows=[];
STG.forEach((s,i)=>{
  const g0=s.g.map(PR);
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const real=solveInv2(g0.map(r=>r.slice()),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  const gR=g0.map(r=>r.slice()); (real||[]).forEach(q=>q.c.forEach(([x,y])=>{gR[y][x]=q.p}));
  const realLen=(trace6(gR,s.s,s.e).pts||[]).length;
  const b0=(trace6(g0.map(r=>r.slice()),s.s,s.e).pts||[]);
  const bare=b0.length;
  const bareNear=b0.length?Math.min(...b0.map(q=>Math.abs(q[0]-s.e[0])+Math.abs(q[1]-s.e[1]))):99;
  let baits=0, best=0, tried=0;
  for(const p in s.give){
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(!legal(g0.map(r=>r.slice()),x,y,p))continue;
      tried++;
      const h=g0.map(r=>r.slice());
      const L=legal(h,x,y,p);
      if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
      const t=trace6(h,s.s,s.e);
      if(t.res==='win')continue;                       // 진짜 해는 함정이 아니다
      const pts=t.pts||[];
      if(pts.length<=bare)continue;                    // 아무것도 안 바뀌면 함정이 아니다
      const near=Math.min(...pts.map(q=>Math.abs(q[0]-s.e[0])+Math.abs(q[1]-s.e[1])));
      // 맨몸보다 확실히 가까이 갔다가 실패해야 유혹이 된다
      if(!(near<bareNear && (bareNear-near)>=Math.max(2,bareNear*0.3)))continue;
      baits++;
      // 유도력: 도착점에 가까이 갈수록, 진짜 해보다 짧아 보일수록 세다
      const pull=Math.min(1,(bareNear-near)/Math.max(1,bareNear)) * (pts.length<realLen?1:0.5);
      if(pull>best)best=pull;
    }
  }
  const rp=(trace6(gR.map(r=>r.slice()),s.s,s.e).pts||[]);
  const nearPath=(x,y)=>rp.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=3);
  rows.push({no:i+1,name:s.name,min:s.min,baits,best:+best.toFixed(2),tried,
    turns:turns(rp), lumpAll:clumps(g0,null), lumpNear:clumps(g0,nearPath), plen:rp.length});
});
const avg=(a,k)=>(a.reduce((x,r)=>x+r[k],0)/a.length).toFixed(1);
const grp=(a,t)=>{const b=a.filter(r=>r.baits>0).length;
  console.log(t+' '+a.length+'개 — 함정이 있는 스테이지 '+b+'개 ('+Math.round(b/a.length*100)+'%)'
  +', 함정 평균 '+(a.reduce((x,r)=>x+r.baits,0)/a.length).toFixed(1)+'개'
  +', 유도력 '+(a.reduce((x,r)=>x+r.best,0)/a.length).toFixed(2)
  +'  |  꺾임 '+avg(a,'turns')+'회, 지형 덩어리 '+avg(a,'lumpAll')+'개(경로 주변 '+avg(a,'lumpNear')+'개)')};
grp(rows.slice(0,31),'학습'); grp(rows.slice(31,61),'짝'); grp(rows.slice(61),'3~6개'); grp(rows,'전체');
console.log('\n= 단순해 보이는 쪽 (꺾임 적고 덩어리 적음) 10개 =');
rows.slice().sort((a,b)=>(a.turns+a.lumpNear)-(b.turns+b.lumpNear)).slice(0,10)
  .forEach(r=>console.log('  #'+String(r.no).padStart(3)+' 꺾임 '+String(r.turns).padStart(2)+'회 덩어리 '+String(r.lumpNear).padStart(2)
    +'개 함정 '+String(r.baits).padStart(2)+'개 유도력 '+r.best.toFixed(2)+'  설비'+r.min));
console.log('\n유도력이 센 10개 (어려운 쪽)');
rows.slice().sort((a,b)=>b.best-a.best||b.baits-a.baits).slice(0,10)
  .forEach(r=>console.log('  #'+String(r.no).padStart(3)+' 유도력 '+r.best.toFixed(2)+' 함정 '+String(r.baits).padStart(2)+'개  설비'+r.min+'  '+r.name));
console.log('\n함정이 아예 없는 스테이지 '+rows.filter(r=>r.baits===0).length+'개');
