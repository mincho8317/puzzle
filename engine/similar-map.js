// 모든 스테이지를 서로 겹쳐 보고 얼마나 닮았는지 잰다. 결과는 표준출력 대신 파일로 남긴다.
//   node engine/make.js engine/similar-map.js 나갈파일.json
const html=fs.readFileSync(ENG+'/../index.html','utf8'), body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const C1R={c:'CH',v:'CV'}, PR=r=>[...r].map(c=>C1R[c]||c);
const no={}; 
const R=STG.map((s,i)=>{ const g=s.g.map(PR); no[s.ch]=(no[s.ch]||0)+1; setBlocked(s.s,s.e);
  const sol=solveInv2(g.map(r=>r.slice()),s.s,s.e,{...s.give},Math.max(s.min,6)); const h=g.map(r=>r.slice()); let path=[], kinds=[];
  if(sol){ sol.forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p)); const t=run(h.map(r=>r.slice()),s.s,s.e,true); path=t.path||[]; kinds=(trace6(h,s.s,s.e).kinds||[]).filter((v,k,a)=>v!==a[k-1]) }
  return {i,ch:s.ch,no:no[s.ch],name:s.name||'',g:s.g,s:s.s,e:s.e,give:s.give,min:s.min,sol:sol?sol.map(q=>[q.p,q.c]):null,path,kinds} });
// 옮기고 뒤집어 가며 가장 잘 겹칠 때의 겹침 (0~1)
const cells=(r,f)=>{ const o=[]; r.g.forEach((row,y)=>[...row].forEach((c,x)=>{ if(c!=='.')o.push([f?11-x:x,y,c==='#'?1:c]) })); o.push([f?11-r.s[0]:r.s[0],r.s[1],'s'],[f?11-r.e[0]:r.e[0],r.e[1],'e']); return o };
const road=(r,f)=>[...new Set(r.path.map(p=>(f?11-p[0]:p[0])+','+p[1]))].map(k=>[...k.split(',').map(Number),0]);
function over(A,B){ const m=new Set(B.map(c=>c.join())); let best=0; const cnt={};
  for(const a of A)for(const b of B)if(a[2]===b[2]){ const k=(b[0]-a[0])+','+(b[1]-a[1]); cnt[k]=(cnt[k]||0)+1 }
  for(const k in cnt)best=Math.max(best,cnt[k]); return best/(A.length+B.length-best) }
const kit=r=>Object.entries(r.give).sort().map(q=>q.join('')).join(' '), P=[];
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){ const a=R[i],b=R[j];
  const B=cells(b), t=Math.max(over(cells(a),B),over(cells(a,1),B)), q=road(b), w=a.path.length&&b.path.length?Math.max(over(road(a),q),over(road(a,1),q)):0;
  const ka=(a.sol||[]).map(x=>x[0]).sort().join(), kb=(b.sol||[]).map(x=>x[0]).sort().join();
  P.push([i,j,+t.toFixed(3),+w.toFixed(3),kit(a)===kit(b)?1:0,ka===kb?1:0,a.kinds.join()===b.kinds.join()?1:0]) }
fs.writeFileSync(process.argv[2],JSON.stringify({R,P}));
const n=(f)=>P.filter(f).length;
console.log('푼 판',R.filter(r=>r.sol).length,'/',R.length);
for(const T of [1,.9,.8,.7,.6,.5,.45,.4])console.log('지형 겹침 '+T+' 이상',n(p=>p[2]>=T),' 길 겹침',n(p=>p[3]>=T),' 둘 평균',n(p=>(p[2]+p[3])/2>=T));
