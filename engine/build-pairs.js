// 조각 31종과 짝 30개를 짓고, 따로 검증한다.
//   node engine/make.js engine/build-pairs.js
const CORES=DATA('cores.json');
const REG=buildRegistry(CORES);
const NAMES=[...new Set(DATA('combo6.json').map(o=>o.name).concat(['17+18']))];
function build(seq){
  for(let deep=0;deep<6;deep++)
  for(let sx=1;sx<=3;sx++) for(let sy=1;sy<=10;sy++)
  for(const fl of [false,true]) for(const bw of [false,true]){
    const r=chain6(seq.map(i=>REG[i]),sx,sy,fl,bw,deep); if(r)return r;
  } return null}
// 한 스테이지가 제대로 된 문제인지 따로 본다
function verify(s){
  const G=()=>s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
  const bad=[];
  if(trace6(G(),s.s,s.e).res==='win')bad.push('맨몸으로 닿음');
  const g=G(); s.want.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
  if(trace6(g,s.s,s.e).res!=='win')bad.push('설비 다 놓아도 못 닿음');
  BLOCKED=new Set(); setBlocked(s.s);
  const sol=solveInv2(G(),s.s,s.e,Object.assign({},s.give),s.want.length);
  if(!sol)bad.push('풀이기가 못 풂');
  else if(sol.length!==s.want.length)bad.push('최소해 '+sol.length+'개 (설비 '+s.want.length+'개)');
  const full=(trace6(g.map(r=>r.slice()),s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ');
  for(const q of s.want){ const h=G();
    s.want.filter(x=>x!==q).forEach(o=>o.c.forEach(([x,y])=>{h[y][x]=o.p}));
    if((trace6(h,s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ')===full)bad.push(q.p+' 있으나 마나'); }
  return bad;
}
const t0=Date.now(), out={solo:[],pairs:[]}; let fail=0;
for(const c of CORES){ const r=build([c.idx]);
  if(!r){console.log('✗ 조각 '+c.idx+' '+c.name); fail++; continue}
  const bad=verify(r); if(bad.length){console.log('✗ 조각 '+c.idx+': '+bad.join(', ')); fail++}
  out.solo.push(Object.assign({idx:c.idx,name:c.name},r)); }
for(const nm of NAMES){ const [a,b]=nm.split('+').map(Number);
  const r=build([a,b])||build([b,a]);
  if(!r){console.log('✗ 짝 '+nm); fail++; continue}
  const bad=verify(r); if(bad.length){console.log('✗ 짝 '+nm+': '+bad.join(', ')); fail++}
  out.pairs.push(Object.assign({name:nm},r)); }
const cs=out.pairs.map(r=>r.cells);
console.log('조각 '+out.solo.length+'/'+CORES.length+'  짝 '+out.pairs.length+'/'+NAMES.length
  +'  검증 실패 '+fail+'  지형 평균 '+(cs.reduce((a,b)=>a+b,0)/cs.length).toFixed(1)+'칸'
  +'  ('+((Date.now()-t0)/1000).toFixed(1)+'초)');
fs.writeFileSync(ENG+"/data/built.json",JSON.stringify(out));
