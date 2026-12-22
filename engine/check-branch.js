// 플레이어가 실제로 마주하는 갈림을 센다.
// 설비를 하나도 안 놓으면 유닛은 어딘가에서 죽는다. 플레이어는 그 죽기 전까지의
// 경로만 보고 설비를 놓는다. 그 구간에 놓을 수 있는 자리가 몇 군데인지가 진짜 선택지다.
//   node engine/make.js engine/check-branch.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const course=DATA('course.json');
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
function branches(s){
  const base=()=>s.g.map(PR);
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(base(),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)return null;
  const placed=[], steps=[];
  const left=Object.assign({},s.give);
  for(let round=0;round<sol.length;round++){
    const g=base(); placed.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
    const t=trace6(g.map(r=>r.slice()),s.s,s.e);
    if(t.res==='win')break;
    const seen=t.pts||[];
    const near=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    let n=0;
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)
        if(near(x,y)&&legal(g.map(r=>r.slice()),x,y,p))n++; }
    steps.push(n);
    // 이번에 놓아야 하는 설비 — 아직 안 놓은 것 중 이 구간에 걸리는 것
    const next=sol.find(q=>!placed.includes(q)&&q.c.some(c=>near(c[0],c[1])));
    const q=next||sol.find(x=>!placed.includes(x));
    if(!q)break;
    placed.push(q); left[q.p]--;
  }
  return steps;
}
const rows=[];
STG.forEach((s,i)=>{ const b=branches(s); if(!b||!b.length)return;
  rows.push({no:i+1,kind:(course[i]&&course[i].kind)||('설비'+s.min),min:s.min,
    steps:b, min1:Math.min(...b), avg:b.reduce((x,y)=>x+y,0)/b.length}); });
const by={}; rows.forEach(r=>{(by[r.kind]=by[r.kind]||[]).push(r)});
console.log('= 한 번 놓을 때마다 고를 수 있는 자리 =');
for(const k in by){const a=by[k];
  console.log('  '+k.padEnd(5)+' '+String(a.length).padStart(3)+'개 — 평균 '+(a.reduce((x,r)=>x+r.avg,0)/a.length).toFixed(1)
   +'군데, 가장 좁은 갈림 평균 '+(a.reduce((x,r)=>x+r.min1,0)/a.length).toFixed(1)+'군데'
   +'  / 갈림이 1군데뿐인 판 '+a.filter(r=>r.min1<=1).length+'개');}
console.log('\n갈림이 가장 좁은 10개');
rows.slice().sort((a,b)=>a.min1-b.min1||a.avg-b.avg).slice(0,10)
  .forEach(r=>console.log('  #'+String(r.no).padStart(3)+' '+r.kind.padEnd(5)+' 설비'+r.min+'  단계별 자리 ['+r.steps.join(', ')+']'));
