// 변형 스테이지 후보 뽑기
//   함정이 걸린 판에서 '정해'(싼 길)를 지형으로 막아 함정해가 유일해가 되게 만든다.
//   그 변형판을 본선에 두고 원본을 샛길로 빼면,
//   본선에서 배운 길이 원본에서는 정답이 아니라는 걸 알게 된다.
function greedyOf(S,cap){
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  let tried=0,win=-1,moves=null; const seen=new Set();
  const step=(g,left,depth,hist)=>{
    if(win>=0||tried>=cap||depth>S.min+2)return;
    const t=trace6(g.map(z=>z.slice()),S.s,S.e);
    const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
    const pts=t.pts||[]; const ms=[];
    for(const p in left){ if(left[p]<=0)continue;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(!pts.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<=1))continue;
        const h=g.map(z=>z.slice()); const L=legal(h,x,y,p); if(!L)continue;
        L.forEach(([a,b])=>h[b][a]=p);
        const t2=trace6(h.map(z=>z.slice()),S.s,S.e); const q=t2.pts||[];
        if(q.map(z=>z.join(',')).join(' ')===base)continue;
        ms.push({p,x,y,g:h,win:t2.res==='win',
          near:Math.min(...q.map(z=>Math.abs(z[0]-S.e[0])+Math.abs(z[1]-S.e[1]))),len:q.length});
      } }
    ms.sort((a,b)=>(a.near-b.near)||(b.len-a.len));
    for(const m of ms){ if(win>=0||tried>=cap)return;
      tried++; if(m.win){win=depth;moves=hist.concat([[m.p,m.x,m.y]]);return}
      const k=m.g.map(r=>r.join('')).join('|'); if(seen.has(k))continue; seen.add(k);
      const nf=Object.assign({},left); nf[m.p]--;
      step(m.g,nf,depth+1,hist.concat([[m.p,m.x,m.y]])); if(win>=0)return; }
  };
  step(S.g.map(r=>r.split('')),Object.assign({},S.give),1,[]);
  return {win,moves};
}
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const src=html.slice(html.indexOf('const BASE_STAGES=['));
const ST=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const NM={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
const toC=(g0,l)=>{const g=g0.map(r=>r.split(''));const o=[];
  for(const[p,x,y]of l){BLOCKED=new Set();const L=legal(g,x,y,p);if(!L)return null;
    L.forEach(([a,b])=>g[b][a]=p);o.push({p,c:L})}return o};
const put=(g0,it)=>{const g=g0.map(r=>r.split(''));it.forEach(i=>i.c.forEach(([a,b])=>g[b][a]=i.p));return g};
const out=[];
ST.forEach((S,i)=>{
  if(S.ch===1)return;                                  // 학습 판은 건드리지 않는다
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const mn=solveInv2(S.g.map(r=>r.split('')),S.s,S.e,S.give,8);
  if(!mn||mn.length!==S.min)return;
  const gg=greedyOf(S,6000);
  if(gg.win<0||gg.win<=S.min)return;                   // 함정이 안 걸린 판
  const gc=toC(S.g,gg.moves); if(!gc)return;
  const deco=gg.moves.filter((_,k)=>{BLOCKED=new Set();setBlocked(S.s,S.e);
    const h=toC(S.g,gg.moves.filter((_,j)=>j!==k));
    return !!h&&trace6(put(S.g,h),S.s,S.e).res==='win'}).length;
  if(deco)return;                                      // 장식이 섞인 판은 제외
  // 함정해가 쓰는 칸은 남기고, 정해가 쓰는 칸만 지형으로 메운다
  const keep=new Set(); gc.forEach(q=>q.c.forEach(([x,y])=>keep.add(x+','+y)));
  const tg=trace6(put(S.g,gc),S.s,S.e);
  (tg.pts||[]).forEach(([x,y])=>keep.add(x+','+y));
  const g2=S.g.map(r=>r.split(''));
  let laid=0;
  for(const q of mn)for(const [x,y] of q.c){
    if(keep.has(x+','+y))continue;
    if(x===S.s[0]&&y===S.s[1])continue;
    if(x===S.e[0]&&y===S.e[1])continue;
    if(g2[y][x]==='#')continue;
    g2[y][x]='#'; laid++;
  }
  if(!laid)return;
  const rows=g2.map(r=>r.join(''));
  // 지급은 함정해보다 두 개 넉넉하게
  const give={}; gg.moves.forEach(([p])=>give[p]=(give[p]||0)+1);
  give.J=(give.J||0)+2;
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const m2=solveInv2(rows.map(r=>r.split('')),S.s,S.e,give,9);
  if(!m2||m2.length!==gg.win)return;                   // 함정해가 유일해가 되어야 한다
  if(trace6(rows.map(r=>r.split('')),S.s,S.e).res==='win')return;   // 맨몸 클리어
  const kinds={}; m2.forEach(q=>kinds[q.p]=(kinds[q.p]||0)+1);
  out.push({base:i, g:rows, s:S.s, e:S.e, give, min:gg.win, laid,
    was:S.min, kinds:Object.entries(kinds).map(([k,v])=>NM[k]+(v>1?'×'+v:'')).join('+')});
});
fs.writeFileSync(ENG+'/data/variants.json',JSON.stringify(out));
console.log('변형을 만들 수 있는 판: '+out.length+'개\n');
out.forEach(o=>console.log('  '+(o.base+1)+'번  최소해 '+o.was+' → '+o.min
  +'  (지형 '+o.laid+'칸 추가)  '+o.kinds));
