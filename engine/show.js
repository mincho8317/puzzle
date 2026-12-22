// 설비를 지정해 놓고 유닛이 어디로 가는지 본다
const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const PUT=JSON.parse(process.argv[2]||'[]');   // [["J",3,10],...]
const C1R={c:'CH',v:'CV'};
const GG=()=>S.g.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o});
const g=GG();
BLOCKED=new Set(); setBlocked(S.s,S.e);
for(const [p,x,y] of PUT){
  const L=legal(g,x,y,p);
  if(!L){console.log('못 놓음: '+p+' @ '+x+','+y);continue}
  L.forEach(([a,b])=>g[b][a]=p);
  console.log('놓음: '+p+' @ '+x+','+y);
}
const t=trace6(g.map(z=>z.slice()),S.s,S.e);
console.log('결과: '+t.res);
const kinds=(t.kinds||[]).filter((v,i,a)=>v!==a[i-1]);
console.log('동작: '+kinds.join(' → '));
// 지나간 칸을 판 위에 찍어서 보여준다
const ONE1={'CH':'c','CV':'v'};
const vis=g.map(r=>r.map(c=>c==='.'?'·':c==='#'?'█':(ONE1[c]||c)));  // 두 글자짜리는 한 글자로 — 안 그러면 줄이 밀린다
(t.pts||[]).forEach(([x,y],i)=>{ if(y>=0&&y<H&&x>=0&&x<W&&vis[y][x]==='·')vis[y][x]='o' });
vis[S.s[1]][S.s[0]]='S'; if(S.e)vis[S.e[1]][S.e[0]]='E';
vis.forEach((r,y)=>console.log(String(y).padStart(2)+' '+r.join('')));
