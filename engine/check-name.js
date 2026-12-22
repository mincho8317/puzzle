// 스테이지 이름이 말하는 전이와 판에서 실제로 일어나는 일이 맞는지 대조한다.
//   node engine/make.js engine/check-name.js
const course=DATA('course.json'), F=DATA('fleshed.json');
const rows=[];
course.forEach((c,i)=>{
  if(c.kind!=='학습')return;
  const s=F[i];
  const g=s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(g.map(r=>r.slice()),s.s,s.e,Object.assign({},s.give),Math.max(s.min,4));
  if(!sol){rows.push({no:i+1,name:c.name,bad:'못 풂'});return}
  const h=g.map(r=>r.slice()); sol.forEach(q=>q.c.forEach(([x,y])=>{h[y][x]=q.p}));
  const pts=(trace6(h,s.s,s.e).pts||[]);
  // 점프대를 밟은 뒤 얼마나 솟았나, 어디에 내려섰나
  const pad=sol.find(q=>q.p==='J');
  let rise=null, dropBack=null;
  if(pad){ const [px,py]=pad.c[0];
    const k=pts.findIndex(p=>p[0]===px&&p[1]===py);
    if(k>=0){ const top=Math.min(...pts.slice(k).map(p=>p[1]));
      rise=py-top;
      // 내려선 높이 — 솟은 뒤 처음으로 멈춰 선 줄
      for(let j=k+1;j<pts.length-1;j++){ const [x,y]=pts[j];
        if(y+1<H&&PLAT.has(h[y+1][x])){ dropBack=py-y; break } } } }
  const m=c.name.match(/(\d)솟/); const nameRise=m?+m[1]:null;
  const land=c.name.includes('/')?(c.name.includes('위')?'위':c.name.includes('아래')?'아래':'같음'):null;
  const bad=[];
  if(nameRise!==null&&rise!==null&&rise!==nameRise)bad.push('이름 '+nameRise+'솟 / 실제 '+rise+'칸 솟음');
  if(land&&dropBack!==null){
    const real=dropBack>0?'위':dropBack<0?'아래':'같음';
    if(real!==land)bad.push('이름 '+land+' / 실제 '+real+(dropBack?'('+Math.abs(dropBack)+'칸)':''));
  }
  rows.push({no:i+1,name:c.name,rise,dropBack,bad:bad.join(', ')});
});
const bad=rows.filter(r=>r.bad);
console.log('학습 '+rows.length+'개 중 이름과 판이 어긋난 것 '+bad.length+'개');
bad.forEach(r=>console.log('  #'+String(r.no).padStart(3)+' '+r.name+'  →  '+r.bad));
