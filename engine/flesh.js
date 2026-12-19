// 지어진 스테이지에 살을 붙인다.
//   1) 판을 아래로 내린다   2) 답이 아닌 지형을 더 깐다   3) 남는 설비를 준다
//   node engine/make.js engine/flesh.js [지형예산]
const BUDGET=+(process.argv[2]||14);
let seed=777; const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const G=s=>s.g.map(r=>typeof r==='string'?r.split(''):r.slice());
const put=(s,pcs)=>{const g=G(s);pcs.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));return g};
const pathOf=(s,pcs)=>(trace6(put(s,pcs),s.s,s.e).pts||[]).map(p=>p.join(',')).join(' ');
function want(s){ BLOCKED=new Set(); setBlocked(s.s);
  return solveInv2(G(s),s.s,s.e,Object.assign({},s.give),s.min) }
// 제대로 된 문제인가
function okay(s){
  if(trace6(G(s),s.s,s.e).res==='win')return null;          // 맨몸으로 닿으면 안 된다
  const w=want(s); if(!w||w.length!==s.min)return null;      // 최소해가 그대로여야 한다
  if(trace6(put(s,w),s.s,s.e).res!=='win')return null;
  const full=pathOf(s,w);
  for(const q of w) if(pathOf(s,w.filter(x=>x!==q))===full)return null;   // 장식 설비 금지
  return w;
}
// 1) 아래로 내리기
function sink(s){
  let hi=-1; s.g.forEach((r,y)=>{ if((typeof r==='string'?r:r.join('')).indexOf('#')>=0)hi=y });
  const room=Math.min(H-1-hi, H-1-s.s[1], H-1-s.e[1]);
  for(let dy=room;dy>=1;dy--){
    const g=Array.from({length:H},()=>'.'.repeat(W));
    const src=s.g.map(r=>typeof r==='string'?r:r.join(''));
    for(let y=0;y<H;y++) if(y-dy>=0&&y-dy<src.length)g[y]=src[y-dy];
    const t={...s,g,s:[s.s[0],s.s[1]+dy],e:[s.e[0],s.e[1]+dy]};
    if(okay(t))return t;
  }
  return s;
}
// 2) 답이 아닌 지형을 더 깔기
function flesh(s,budget){
  let cur=s, added=0;
  const w0=want(cur)||[];
  const line=(trace6(put(cur,w0),cur.s,cur.e).pts||[]).concat([cur.s,cur.e]);
  const onLine=new Set(line.map(p=>p.join(',')));
  // 두세 칸짜리 발판을 통째로 놓는다. 한 칸씩 흩뿌리면 잡티처럼 보인다.
  const runs=[];
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)for(const len of [2,3,4]){
    if(x+len>W)continue;
    runs.push({x,y,len,r:rnd()});
  }
  runs.sort((p,q)=>p.r-q.r);
  for(const R of runs){
    if(added>=budget)break;
    const g=cur.g.map(r=>typeof r==='string'?r:r.join(''));
    let fit=true;
    for(let k=0;k<R.len;k++){ const x=R.x+k, y=R.y;
      if(g[y][x]==='#'){fit=false;break}
      if(onLine.has(x+','+y)){fit=false;break}          // 길 위에는 안 깐다
      if(x===cur.s[0]&&y===cur.s[1]){fit=false;break}
      if(x===cur.e[0]&&y===cur.e[1]){fit=false;break}
      if(y>0&&g[y-1][x]==='#'){fit=false;break}         // 머리 위가 막힌 자리는 발판이 못 된다
    }
    if(!fit)continue;
    const ng=g.slice();
    for(let k=0;k<R.len;k++){ const x=R.x+k; ng[R.y]=ng[R.y].substring(0,x)+'#'+ng[R.y].substring(x+1) }
    const t={...cur,g:ng};
    if(trace6(G(t),t.s,t.e).res==='win')continue;
    if(!okay(t))continue;
    cur=t; added+=R.len;
  }
  return {s:cur,added};
}
// 3) 남는 설비 주기
function spare(s,k,allow){
  const ALL=(allow&&allow.length?allow:['J','D','S','K','CH','CV']);
  let cur=s, got=0;
  for(const p of shuffle(ALL.slice()).concat(shuffle(ALL.slice()))){
    if(got>=k)break;
    const give={...cur.give}; give[p]=(give[p]||0)+1;
    const t={...cur,give};
    BLOCKED=new Set(); setBlocked(t.s);
    const sol=solveInv2(G(t),t.s,t.e,Object.assign({},give),t.min);
    if(!sol||sol.length!==t.min)continue;                    // 더 싸게 풀리면 안 된다
    cur=t; got++;
  }
  return {s:cur,spare:got};
}
// ---- 돌리기 ----
const course=DATA('course.json');
let deep=[]; try{ deep=DATA('deep.json') }catch(e){}
deep.sort((a,b)=>a.n-b.n);
const list=course.concat(deep.map(d=>({ch:1,name:d.name,g:d.g,s:d.s,e:d.e,give:d.give,min:d.min})));
const t0=Date.now(); let sunk=0,addTot=0,spTot=0,fail=0;
const learned=new Set();      // 그 시점까지 배운 설비만 남는 설비로 준다
const out=list.map((s0,i)=>{
  Object.keys(s0.give).forEach(p=>learned.add(p));
  let s={...s0,g:s0.g.map(r=>typeof r==='string'?r:r.join(''))};
  if(!okay(s)){fail++; return s}
  const a=sink(s); if(a!==s)sunk++; s=a;
  const extraCells=Math.round(BUDGET*(s.min>=3?1.6:1));
  const b=flesh(s,extraCells); s=b.s; addTot+=b.added;
  const c=spare(s,s.min<=2?1:2,[...learned]); s=c.s; spTot+=c.spare;
  return s;
});
console.log('아래로 내린 것 '+sunk+'/'+out.length+'  더 깐 지형 합계 '+addTot
  +' (평균 '+(addTot/out.length).toFixed(1)+'칸)  남는 설비 합계 '+spTot+'  처음부터 탈 난 것 '+fail);
console.log(((Date.now()-t0)/1000).toFixed(0)+'초');
fs.writeFileSync(ENG+'/data/fleshed.json',JSON.stringify(out));
