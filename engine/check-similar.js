// index.html 에 실린 스테이지끼리 유사도를 본다.
//   node engine/make.js engine/check-similar.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
function shape(s){
  const g=s.g;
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
  return (u<v?u:v)+'|'+Object.entries(s.give).sort().map(([k,v2])=>k+v2).join('');
}
function feel(s){
  BLOCKED=new Set(); setBlocked(s.s,s.e);
  const sol=solveInv2(s.g.map(r=>r.slice()),s.s,s.e,Object.assign({},s.give),Math.max(s.min,6));
  if(!sol)return null;
  const g=s.g.map(r=>r.slice()); sol.forEach(q=>q.c.forEach(([x,y])=>{g[y][x]=q.p}));
  const t=trace6(g,s.s,s.e);
  const k=(t.kinds||[]).filter((v,i,a)=>v!==a[i-1]).join('>');
  return Object.entries(s.give).sort().map(([a,b])=>a+b).join('')+'|'+k;
}
const rows=STG.map((s,i)=>({no:i+1,name:s.name,ch:s.ch,g:s.g.map(PR),s:s.s,e:s.e,give:s.give,min:s.min}));
const byShape={}, byFeel={};
rows.forEach(r=>{ const a=shape(r); (byShape[a]=byShape[a]||[]).push(r);
  const b=feel(r); if(b)(byFeel[b]=byFeel[b]||[]).push(r); });
const grp=o=>Object.values(o).filter(a=>a.length>1).sort((a,b)=>b.length-a.length);
const gs=grp(byShape), gf=grp(byFeel);
console.log('= 판이 같은 무리 '+gs.length+'개 =');
gs.forEach(a=>console.log('  '+a.map(r=>'#'+r.no+' '+r.name).join('   |   ')));
console.log('\n= 푸는 느낌이 같은 무리 '+gf.length+'개 (판이 같은 것 빼고) =');
const shapeSet=new Set(gs.flat().map(r=>r.no));
let n=0;
gf.forEach(a=>{ if(a.every(r=>shapeSet.has(r.no)))return; n++;
  if(n<=14)console.log('  '+a.map(r=>'#'+r.no+' '+r.name).join('   |   ')); });
if(n>14)console.log('  ... 외 '+(n-14)+'무리');
console.log('\n겹치는 스테이지 총 '+new Set(gs.flat().concat(gf.flat()).map(r=>r.no)).size+'개 / '+rows.length);
