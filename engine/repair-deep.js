// 규칙이 바뀌어 깨진 깊은 스테이지만 다시 짓는다.
//   node engine/make.js engine/repair-deep.js
const CORES=DATA('cores.json'); const REG=buildRegistry(CORES);
const deep=DATA('deep.json');
function verify(s){
  const G=()=>s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
  const bad=[];
  if(trace6(G(),s.s,s.e).res==='win')bad.push('맨몸');
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(G(),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)bad.push('못 풂'); else if(sol.length!==s.min)bad.push('최소해 '+sol.length);
  return bad;
}
let AIMT=0;
function build(seq){ AIMT++;
  for(const aim of (AIMT%2?[1,-1]:[-1,1])){ AIM6=aim;
    for(let deepN=0;deepN<6;deepN++)
    for(let sx=1;sx<=3;sx++) for(let sy=1;sy<=10;sy++)
    for(const fl of [false,true]) for(const bw of [false,true]){
      const r=chain6(seq.map(i=>REG[i]),sx,sy,fl,bw,deepN); if(r)return r;
    }}
  AIM6=0; return null }
let fixed=0, lost=0;
const out=deep.map(s=>{
  const bad=verify(s); if(!bad.length)return s;
  const r=build(s.seq);
  if(r&&!verify(r).length){ fixed++;
    return {...s, g:r.g.map(x=>typeof x==='string'?x:x.join('')), s:r.s, e:r.e, give:r.give, min:r.min, cells:r.cells}; }
  lost++; console.log('  못 고침: '+s.name+' ('+bad.join(', ')+')');
  return null;
}).filter(Boolean);
console.log('깨진 것 다시 지음 '+fixed+'개, 버린 것 '+lost+'개, 남은 깊은 스테이지 '+out.length);
fs.writeFileSync(ENG+'/data/deep.json',JSON.stringify(out));
