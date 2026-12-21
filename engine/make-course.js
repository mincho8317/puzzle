// 학습 순서대로 스테이지 목록을 만든다.
//   조각 1~30 을 셋씩 묶고, 각 묶음 뒤에 그 셋으로 만든 짝 셋을 붙인다. 31번은 맨 뒤.
//   node engine/make.js engine/make-course.js
const CORES=DATA('cores.json');
const REG=buildRegistry(CORES);
const B=DATA('built.json');
const solo={}; B.solo.forEach(s=>solo[s.idx]=s);
const pair={}; B.pairs.forEach(s=>pair[s.name]=s);
const PNAME={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
const kit=s=>{const o=[];for(const k in s.give)for(let i=0;i<s.give[k];i++)o.push(PNAME[k]);return o};
const KEEP=DATA('keep.json');
const GRP=[]; for(let k=0;k*3+2<KEEP.length;k++)GRP.push(KEEP.slice(k*3,k*3+3));
const out=[];
for(let k=1;k<=GRP.length;k++){
  const t=GRP[k-1];
  t.forEach(i=>{ const s=solo[i]; if(!s)throw new Error('조각 '+i+' 없음');
    out.push({ch:1,kind:'학습',name:s.name,g:s.g,s:s.s,e:s.e,give:s.give,min:s.min}); });
  [[t[0],t[1]],[t[0],t[2]],[t[1],t[2]]].forEach(([a,b])=>{
    const s=pair[a+'+'+b]||pair[b+'+'+a]; if(!s){console.log('  (짝 '+a+'+'+b+' 없음 — 건너뜀)');return}
    out.push({ch:1,kind:'섞기',name:'섞기 · '+kit(s).join(' + '),g:s.g,s:s.s,e:s.e,give:s.give,min:s.min}); });
}
const rest=KEEP.filter(n=>!GRP.flat().includes(n));
for(const n of rest){ const last=solo[n];
out.push({ch:1,kind:'학습',name:last.name,g:last.g,s:last.s,e:last.e,give:last.give,min:last.min}); }
// 이름이 겹치면 번호를 붙인다
const seen={};
out.forEach(s=>{ seen[s.name]=(seen[s.name]||0)+1; if(seen[s.name]>1)s.name+=' '+seen[s.name] });
fs.writeFileSync(ENG+'/data/course.json',JSON.stringify(out));
console.log('본편 '+out.length+'개 (학습 '+out.filter(o=>o.kind==='학습').length+' + 짝 '+out.filter(o=>o.kind==='섞기').length+')');
console.log('설비 1개 '+out.filter(s=>s.min===1).length+' / 2개 '+out.filter(s=>s.min===2).length
  +' / 3개 '+out.filter(s=>s.min===3).length);
console.log('지형 평균 '+(out.reduce((a,s)=>a+s.g.join('').split('#').length-1,0)/out.length).toFixed(1)+'칸');
console.log('앞 9개: '+out.slice(0,9).map((s,i)=>(i+1)+'.'+s.name).join('  '));
