// 후보 410가지 중 몇 가지가 '아무것도 안 바꾸는' 헛일인가
const S=JSON.parse(fs.readFileSync('/tmp/stage.json','utf8'));
const C1={c:'CH',v:'CV'};
const GG=rows=>rows.map(r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1[r[i]]||r[i]);return o});
BLOCKED=new Set(); setBlocked(S.s,S.e);
const sig=rows=>{const t=trace6(GG(rows),S.s,S.e);return t.res+'|'+(t.pts||[]).map(p=>p.join(',')).join(' ')};
const base=sig(S.g);
// 최소해 경로 둘레 칸 모으기
const w0=solveInv2(GG(S.g),S.s,S.e,{...S.give},S.min+2);
const solG=GG(S.g); (w0||[]).forEach(q=>q.c.forEach(([x,y])=>solG[y][x]=q.p));
const solPts=(trace6(solG.map(z=>z.slice()),S.s,S.e).pts||[]);
const barePts=(trace6(GG(S.g),S.s,S.e).pts||[]);
const near=(x,y,pts,d)=>pts.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=d);
let n=0,sameBare=0,farBoth=0,t0=Date.now(),solverCalls=0;
const cands=[];
for(let y=1;y<H;y++)for(let x=0;x<W;x++){
  for(const len of [1,2,3,4]){
    if(x+len>W)continue;
    let fit=true;
    for(let k=0;k<len;k++){const cx=x+k;
      if(S.g[y][cx]!=='.'){fit=false;break}
      if(cx===S.s[0]&&y===S.s[1]){fit=false;break}
      if(cx===S.e[0]&&y===S.e[1]){fit=false;break}}
    if(fit)cands.push({x,y,len,kind:'깔기'});
  }
  if(S.g[y][x]==='#')cands.push({x,y,len:1,kind:'파기'});
}
for(const c of cands){
  n++;
  const rows=S.g.slice();
  if(c.kind==='깔기'){for(let k=0;k<c.len;k++){const cx=c.x+k;rows[c.y]=rows[c.y].substring(0,cx)+'#'+rows[c.y].substring(cx+1)}}
  else rows[c.y]=rows[c.y].substring(0,c.x)+'.'+rows[c.y].substring(c.x+1);
  if(sig(rows)===base)sameBare++;
  let f=true;
  for(let k=0;k<c.len;k++){const cx=c.x+k;
    if(near(cx,c.y,barePts,1)||near(cx,c.y,solPts,1))f=false}
  if(f)farBoth++;
}
console.log('후보 '+n+'가지');
console.log('  맨몸 경로가 하나도 안 바뀌는 것: '+sameBare+'가지 ('+Math.round(sameBare/n*100)+'%)');
console.log('  맨몸 경로와 정답 경로 양쪽에서 두 칸 넘게 떨어진 것: '+farBoth+'가지 ('+Math.round(farBoth/n*100)+'%)');
console.log('  맨몸 한 번 재는 데: '+((Date.now()-t0)/n).toFixed(3)+'ms');
