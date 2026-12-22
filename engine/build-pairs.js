// 조각 31종과 짝 30개를 짓고, 따로 검증한다.
//   node engine/make.js engine/build-pairs.js
const CORES=DATA('cores.json');
const REG=buildRegistry(CORES);
const KEEP=DATA('keep.json');                         // 가르치기로 한 조각만
const GRP=[]; for(let k=0;k*3+2<KEEP.length;k++)GRP.push(KEEP.slice(k*3,k*3+3));
const NAMES=GRP.flatMap(t=>[[t[0],t[1]],[t[0],t[2]],[t[1],t[2]]].map(p=>p.join('+')));
// 판 모양: 테두리까지 자르고 좌우 뒤집은 것과 견주어 작은 쪽
function shape(s){
  const g=s.g.map(r=>typeof r==='string'?r:r.join(''));
  let x0=99,x1=-1,y0=99,y1=-1;
  for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++)
    if(g[y][x]==='#'){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  [s.s,s.e].forEach(([x,y])=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y});
  const A=[],B=[];
  for(let y=y0;y<=y1;y++){ let a='',b='';
    for(let x=x0;x<=x1;x++){ const m=(x===s.s[0]&&y===s.s[1])?'@':(x===s.e[0]&&y===s.e[1])?'E':g[y][x];
      a+=m; b=m+b }
    A.push(a); B.push(b) }
  const u=A.join('/'), v=B.join('/');
  return (u<v?u:v)+'|'+Object.entries(s.give).sort().map(([k,n])=>k+n).join('');
}
const SEEN=new Set();   // 이미 나온 판 모양은 다시 쓰지 않는다
let dup=0;
let AIMTURN=0;
function build(seq,sideways){   // sideways===true 면 옆으로 가는 출구 우선, 아무 값이나 있으면 아래 줄부터
  AIMTURN++;
  for(const aim of (sideways===true ? [2,-1,1,0] : (AIMTURN%2 ? [1,-1,0] : [-1,1,0]))){
    AIM6=aim; const r=build1(seq,sideways); if(r)return r;
  }
  AIM6=0; return null }
function build1(seq,lowFirst){
  let first=null;
  const SY=[]; for(let y=1;y<=10;y++)SY.push(y);
  if(lowFirst)SY.reverse();                       // 학습은 아래 줄부터 — 왼쪽 아래에서 시작하게
  for(let deep=0;deep<6;deep++)
  for(let sx=1;sx<=3;sx++) for(const sy of SY)
  for(const fl of [false,true]) for(const bw of [false,true]){
    const r=chain6(seq.map(i=>REG[i]),sx,sy,fl,bw,deep); if(!r)continue;
    if(!first)first=r;
    const sh=shape(r); if(SEEN.has(sh)){dup++;continue}
    SEEN.add(sh); return r;
  }
  if(first)SEEN.add(shape(first));
  return first}
// 한 스테이지가 제대로 된 문제인지 따로 본다
function verify(s){
  const G=()=>s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
  const bad=[];
  if(trace6(G(),s.s,s.e).res==='win')bad.push('맨몸으로 닿음');
  const g=G(); s.want.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
  if(trace6(g,s.s,s.e).res!=='win')bad.push('설비 다 놓아도 못 닿음');
  BLOCKED=new Set(); setBlocked(s.s,s.e);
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
SHOW6=true;                                        // 학습은 보여줄 지형까지 깐다
for(const c of CORES.filter(c=>KEEP.includes(c.idx))){ const r=build([c.idx],true);   // 학습은 옆으로 가는 판
  if(!r){console.log('✗ 조각 '+c.idx+' '+c.name); fail++; continue}
  const bad=verify(r); if(bad.length){console.log('✗ 조각 '+c.idx+': '+bad.join(', ')); fail++}
  out.solo.push(Object.assign({idx:c.idx,name:c.name},r)); }
SHOW6=false;
for(const nm of NAMES){ const [a,b]=nm.split('+').map(Number);
  const r=build([a,b],true)||build([b,a],true);   // 짝도 아래 줄부터
  if(!r){console.log('✗ 짝 '+nm); fail++; continue}
  const bad=verify(r); if(bad.length){console.log('✗ 짝 '+nm+': '+bad.join(', ')); fail++}
  out.pairs.push(Object.assign({name:nm},r)); }
const cs=out.pairs.map(r=>r.cells);
console.log('판이 같아 다시 찾은 횟수 '+dup);
console.log('조각 '+out.solo.length+'/'+KEEP.length+'  짝 '+out.pairs.length+'/'+NAMES.length
  +'  검증 실패 '+fail+'  지형 평균 '+(cs.reduce((a,b)=>a+b,0)/cs.length).toFixed(1)+'칸'
  +'  ('+((Date.now()-t0)/1000).toFixed(1)+'초)');
fs.writeFileSync(ENG+"/data/built.json",JSON.stringify(out));
