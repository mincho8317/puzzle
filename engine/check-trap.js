// 진짜 함정을 센다 — 놓으면 남은 설비로 못 푸는 자리.
// '도착점에 가까워지는가'로 거르지 않는다. 맨몸으로도 도착점 옆을 스치는 판이 많아
// 그 잣대로는 함정이 안 잡힌다. 대신 '유닛의 길이 달라지는가'로만 거른다.
//   node engine/make.js engine/check-trap.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const course=DATA('course.json');
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const rows=[];
STG.forEach((s,i)=>{
  const GG=()=>s.g.map(PR);
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(GG(),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)return;
  const placed=[], left=Object.assign({},s.give);
  let traps=0, opts=0, steps=[];
  for(let r=0;r<sol.length;r++){
    const g=GG(); placed.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
    const t=trace6(g.map(z=>z.slice()),s.s,s.e);
    if(t.res==='win')break;
    const seen=t.pts||[]; const base=seen.map(p=>p.join(',')).join(' ');
    const near=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
    let n=0, tr=0;
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!near(x,y))continue;
        const h=g.map(z=>z.slice());
        const L=legal(h,x,y,p); if(!L)continue;
        n++;
        if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
        const t2=trace6(h.map(z=>z.slice()),s.s,s.e);
        if(t2.res==='win')continue;
        if((t2.pts||[]).map(q=>q.join(',')).join(' ')===base)continue;   // 아무것도 안 바뀌면 수가 아니다
        const lf=Object.assign({},left); lf[p]--;
        BLOCKED=new Set(); setBlocked(s.s,s.e);
        if(!solveInv2(h.map(z=>z.slice()),s.s,s.e,lf,Math.max(s.min,6)))tr++;
      } }
    steps.push(n+'/'+tr); opts+=n; traps+=tr;
    const nx=sol.find(q=>!placed.includes(q)&&q.c.some(c=>near(c[0],c[1])))||sol.find(q=>!placed.includes(q));
    if(!nx)break; placed.push(nx); left[nx.p]--;
  }
  rows.push({no:i+1,kind:(course[i]&&course[i].kind)||('설비'+s.min),min:s.min,traps,opts,steps});
});
const by={}; rows.forEach(r=>{(by[r.kind]=by[r.kind]||[]).push(r)});
console.log('= 진짜 함정 (놓으면 남은 설비로 못 푸는 자리) =');
for(const k in by){const a=by[k];
  console.log('  '+k.padEnd(5)+' '+String(a.length).padStart(3)+'개 — 함정이 하나라도 있는 판 '
   +a.filter(r=>r.traps>0).length+'개 ('+Math.round(a.filter(r=>r.traps>0).length/a.length*100)+'%)'
   +', 판당 함정 평균 '+(a.reduce((x,r)=>x+r.traps,0)/a.length).toFixed(1)
   +', 고를 자리 평균 '+(a.reduce((x,r)=>x+r.opts,0)/a.length).toFixed(1));}
console.log('\n함정이 많은 10개 (자리/함정)');
rows.slice().sort((a,b)=>b.traps-a.traps).slice(0,10)
  .forEach(r=>console.log('  #'+String(r.no).padStart(3)+' '+r.kind.padEnd(5)+' 설비'+r.min+'  '+r.steps.join('  ')));
console.log('\n함정이 하나도 없는 판 '+rows.filter(r=>r.traps===0).length+' / '+rows.length);
