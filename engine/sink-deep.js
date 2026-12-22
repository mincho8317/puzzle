// 위쪽에서 시작하는 깊은 스테이지를 아래에서 시작하도록 다시 짓는다.
//   node engine/make.js engine/sink-deep.js [조각수]
const CORES=DATA('cores.json'); const REG=buildRegistry(CORES);
const TIER=+(process.argv[2]||3);
const deep=DATA('deep.json');
function verify(s){
  const G=()=>s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
  const bad=[];
  if(trace6(G(),s.s,s.e).res==='win')bad.push('맨몸');
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(G(),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)bad.push('못 풂'); else if(sol.length!==s.min)bad.push('최소해');
  const g=G(); const w=sol||[]; w.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
  const full=(trace6(g.map(r=>r.slice()),s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ');
  for(const q of w){ const h=G(); w.filter(x=>x!==q).forEach(o=>o.c.forEach(([x,y])=>{h[y][x]=o.p}));
    if((trace6(h,s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ')===full){bad.push('장식');break} }
  return bad;
}
let AIMT=0;
function build(seq,budget){ AIMT++;
  const SY=[]; for(let y=10;y>=1;y--)SY.push(y);
  for(const aim of (AIMT%2?[1,-1]:[-1,1])){ AIM6=aim; let n=0;
    for(let dp=0;dp<6;dp++) for(let sx=1;sx<=3;sx++) for(const sy of SY)
    for(const fl of [false,true]) for(const bw of [false,true]){
      if(++n>budget)break;
      const r=chain6(seq.map(i=>REG[i]),sx,sy,fl,bw,dp); if(r)return r; }}
  AIM6=0; return null }
let fixed=0, kept=0;
const out=deep.map(s=>{
  if(s.n!==TIER||s.s[1]>=8)return s;
  const r=build(s.seq,400);
  if(r&&r.s[1]>s.s[1]&&!verify(r).length){ fixed++;
    return {...s, g:r.g.map(x=>typeof x==='string'?x:x.join('')), s:r.s, e:r.e, give:r.give, min:r.min, cells:r.cells}; }
  kept++; return s;
});
console.log('설비 '+TIER+'개 — 아래로 다시 지은 것 '+fixed+'개, 그대로 둔 것 '+kept+'개');
fs.writeFileSync(ENG+'/data/deep.json',JSON.stringify(out));
