const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const PUT=JSON.parse(process.argv[2]);
const GG=()=>S.g.map(r=>r.split(''));
const putAll=(list)=>{const g=GG(); BLOCKED=new Set(); setBlocked(S.s,S.e);
  for(const [p,x,y] of list){const L=legal(g,x,y,p); if(!L)return null; L.forEach(([a,b])=>g[b][a]=p)} return g};
const gAll=putAll(PUT);
if(!gAll){console.log('못 놓는 배치');} else {
  const t=trace6(gAll.map(z=>z.slice()),S.s,S.e);
  console.log('전부 놓으면: '+t.res+'  (설비 '+PUT.length+'개)');
  console.log('\n하나씩 빼봅니다 — 빼도 이기면 그건 장식입니다:');
  let deco=0;
  for(let i=0;i<PUT.length;i++){
    const rest=PUT.filter((_,j)=>j!==i);
    const h=putAll(rest);
    const r=h?trace6(h.map(z=>z.slice()),S.s,S.e).res:'못 놓음';
    const bad=(r==='win');
    if(bad)deco++;
    console.log('  '+PUT[i][0]+' @ '+PUT[i][1]+','+PUT[i][2]+' 를 빼면 → '+r+(bad?'   ← 장식!':'   ← 꼭 필요'));
  }
  console.log(deco?'\n장식이 '+deco+'개 있습니다. 진짜 함정이 아닙니다.':'\n셋 다 꼭 필요합니다. 진짜로 더 비싼 길입니다.');
}
