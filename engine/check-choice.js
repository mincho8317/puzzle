// 스테이지마다 "설비를 놓을 수 있는 자리"가 몇 군데인지 센다. 적을수록 답이 뻔하다.
//   node engine/make.js engine/check-choice.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const rows=[];
STG.forEach((s,i)=>{
  const g=s.g.map(PR);
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const bare=(trace6(g.map(r=>r.slice()),s.s,s.e).pts||[]).map(q=>q.join(',')).join(' ');
  let spots=0, legalN=0; const per={};
  for(const p in s.give){ let n=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(!legal(g.map(r=>r.slice()),x,y,p))continue;
      legalN++;
      const h=g.map(r=>r.slice());
      if(p==='D'){ const d=legal(h,x,y,p); if(Array.isArray(d))d.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p; }
      else h[y][x]=p;
      const t=(trace6(h,s.s,s.e).pts||[]).map(q=>q.join(',')).join(' ');
      if(t!==bare)n++;
    }
    per[p]=n; spots+=n; }
  const cells=g.reduce((t,r)=>t+r.filter(c=>c==='#').length,0);
  rows.push({no:i+1,name:s.name,min:s.min,cells,spots,legalN,per});
});
const g1=rows.filter(r=>r.min<=2), g2=rows.filter(r=>r.min>=3);
const avg=a=>(a.reduce((t,r)=>t+r.spots,0)/a.length).toFixed(1);
console.log('= 유닛의 행로를 바꾸는 자리 수 =');
console.log('  앞부분(설비 1~2개) '+g1.length+'개 — 평균 '+avg(g1)+'군데, 지형 평균 '
  +(g1.reduce((t,r)=>t+r.cells,0)/g1.length).toFixed(1)+'칸');
console.log('  뒷부분(설비 3~6개) '+g2.length+'개 — 평균 '+avg(g2)+'군데, 지형 평균 '
  +(g2.reduce((t,r)=>t+r.cells,0)/g2.length).toFixed(1)+'칸');
console.log('\n= 자리가 가장 적은 10개 =');
rows.slice().sort((a,b)=>a.spots-b.spots).slice(0,10)
  .forEach(r=>console.log('  #'+String(r.no).padStart(3)+' 자리 '+String(r.spots).padStart(3)
    +' (놓을 수 있는 칸 '+String(r.legalN).padStart(3)+') 지형 '+String(r.cells).padStart(2)+'칸  설비'+r.min+'  '+r.name));
console.log('\n= 자리가 가장 많은 5개 =');
rows.slice().sort((a,b)=>b.spots-a.spots).slice(0,5)
  .forEach(r=>console.log('  #'+String(r.no).padStart(3)+' 자리 '+String(r.spots).padStart(3)
    +' (놓을 수 있는 칸 '+String(r.legalN).padStart(3)+') 지형 '+String(r.cells).padStart(2)+'칸  설비'+r.min+'  '+r.name));
const only1=rows.filter(r=>r.spots<=r.min);
console.log('\n놓을 자리가 설비 개수와 같거나 적은 스테이지: '+only1.length+'개 (답이 하나뿐)');
