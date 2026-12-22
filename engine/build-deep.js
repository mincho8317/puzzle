// 조각 3~6개를 이어붙인 스테이지를 짓는다. 유사도 검사로 비슷한 판은 버린다.
//   node engine/make.js engine/build-deep.js [칸당목표] [조각수...]
const CORES=DATA('cores.json');
const REG=buildRegistry(CORES);
const IDX=CORES.map(c=>c.idx);
const TARGET=+(process.argv[2]||20);
const BUDGET=+(process.env.BUDGET||240);
const TIERS=(process.argv.slice(3).map(Number).filter(Boolean));
const WANT=TIERS.length?TIERS:[3,4,5,6];
let seed=20261218; const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
const one=()=>IDX[Math.floor(rnd()*IDX.length)];

// ---- 유사도 ----
// 판을 테두리까지 잘라내고 좌우 뒤집은 것과 견주어 작은 쪽을 쓴다.
function shape(s){
  const g=s.g.map(r=>typeof r==='string'?r:r.join(''));
  let x0=99,x1=-1,y0=99,y1=-1;
  for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++)
    if(g[y][x]==='#'){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  [s.s,s.e].forEach(([x,y])=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y});
  const cut=[],cutM=[];
  for(let y=y0;y<=y1;y++){ let a='',b='';
    for(let x=x0;x<=x1;x++){ const mark=(x===s.s[0]&&y===s.s[1])?'@':(x===s.e[0]&&y===s.e[1])?'E':g[y][x];
      a+=mark; b=mark+b }
    cut.push(a); cutM.push(b) }
  const A=cut.join('/'), B=cutM.join('/');
  return (A<B?A:B)+'|'+Object.entries(s.give).sort().map(([k,v])=>k+v).join('');
}
// 푸는 느낌: 설비 구성 + 유닛이 하는 동작의 순서
function feel(s){
  const g=s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
  s.want.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
  const t=trace6(g,s.s,s.e);
  const k=(t.kinds||[]).filter((v,i,a)=>v!==a[i-1]).join('>');
  return Object.entries(s.give).sort().map(([a,b])=>a+b).join('')+'|'+k;
}
function verify(s){
  const G=()=>s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
  const bad=[];
  if(trace6(G(),s.s,s.e).res==='win')bad.push('맨몸');
  const g=G(); s.want.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
  if(trace6(g,s.s,s.e).res!=='win')bad.push('못 닿음');
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(G(),s.s,s.e,Object.assign({},s.give),s.want.length);
  if(!sol||sol.length!==s.want.length)bad.push('최소해');
  const full=(trace6(g.map(r=>r.slice()),s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ');
  for(const q of s.want){ const h=G();
    s.want.filter(x=>x!==q).forEach(o=>o.c.forEach(([x,y])=>{h[y][x]=o.p}));
    if((trace6(h,s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ')===full){bad.push('장식 '+q.p);break} }
  return bad;
}
let AIMTURN=0;
function build(seq,budget){
  AIMTURN++;
  for(const aim of (AIMTURN%2 ? [1,-1] : [-1,1])){
    AIM6=aim; const r=build1(seq,budget); if(r)return r;
  }
  AIM6=0; return null }
function build1(seq,budget){
  let n=0;
  const SY=[]; for(let y=10;y>=1;y--)SY.push(y);   // 아래 줄부터 — 왼쪽 아래에서 시작하게
  for(let deep=0;deep<6;deep++)
  for(let sx=1;sx<=3;sx++) for(const sy of SY)
  for(const fl of [false,true]) for(const bw of [false,true]){
    if(++n>budget)return null;
    const r=chain6(seq.map(i=>REG[i]),sx,sy,fl,bw,deep); if(r)return r;
  } return null}
const PNAME={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
const kit=s=>{const o=[];for(const k in s.give)for(let i=0;i<s.give[k];i++)o.push(PNAME[k]);return o};
let out=[]; try{ out=DATA('deep.json') }catch(e){}
const seenShape=new Set(), seenFeel=new Set();
out.forEach(s=>{ const o={g:s.g,s:s.s,e:s.e,give:s.give};
  seenShape.add(shape(o)); });
out=out.filter(s=>!WANT.includes(s.n));      // 다시 짓는 단계는 비운다
const stat={};
for(const n of WANT){
  const t0=Date.now(); let got=0, tries=0, dupS=0, dupF=0, verr=0;
  const cap=n<=3?900:n===4?1400:n===5?900:700;
  const want=n<=4?TARGET:(n===5?Math.round(TARGET*0.75):Math.round(TARGET*0.5));
  while(got<want&&tries<cap){
    tries++;
    const seq=[]; for(let j=0;j<n;j++)seq.push(one());
    const r=build(seq,BUDGET); if(!r)continue;
    if(r.want.length!==n)continue;              // 조각 수와 설비 수가 다르면 건너뛴다
    const bad=verify(r); if(bad.length){verr++;continue}
    const sh=shape(r); if(seenShape.has(sh)){dupS++;continue}
    const fe=feel(r);  if(seenFeel.has(fe)){dupF++;continue}
    seenShape.add(sh); seenFeel.add(fe);
    out.push({ch:1,n,name:'설비 '+n+' · '+kit(r).join(' + '),g:r.g.map(x=>typeof x==='string'?x:x.join('')),
              s:r.s,e:r.e,give:r.give,min:r.min,cells:r.cells,seq});
    got++;
  }
  stat[n]={got,tries,dupS,dupF,verr,sec:((Date.now()-t0)/1000).toFixed(0)};
  fs.writeFileSync(ENG+'/data/deep.json',JSON.stringify(out));
  console.log('조각 '+n+'개 → '+got+'개  (시도 '+tries+', 판이 같아 버림 '+dupS
    +', 푸는 느낌이 같아 버림 '+dupF+', 검증 탈락 '+verr+', '+stat[n].sec+'초)');
}
fs.writeFileSync(ENG+'/data/deep.json',JSON.stringify(out));
console.log('합계 '+out.length+'개 저장');
