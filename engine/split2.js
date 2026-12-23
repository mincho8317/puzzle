const html=fs.readFileSync(ENG+'/../index.html','utf8');
const src=html.slice(html.indexOf('const BASE_STAGES=['));
const ST=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const NM={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
const kits=ST.map(S=>Object.keys(S.give).filter(k=>S.give[k]>0));
const cnt={}; kits.forEach(k=>k.forEach(p=>cnt[p]=(cnt[p]||0)+1));
console.log('지급에 들어가는 판 수');
Object.entries(cnt).sort((a,b)=>b[1]-a[1]).forEach(([p,n])=>console.log('  '+NM[p]+'  '+n+'판'));
const tr=(name,f)=>{ const yes=kits.filter(f).length;
  console.log('  '+name+' : 쓰는 판 '+yes+'  /  안 쓰는 판 '+(118-yes)); };
console.log('\n이 설비로 가르면');
tr('대포(수평·수직)', k=>k.includes('CH')||k.includes('CV'));
tr('계단',            k=>k.includes('S'));
tr('다리',            k=>k.includes('D'));
tr('블록',            k=>k.includes('K'));
tr('계단 또는 대포',   k=>k.includes('S')||k.includes('CH')||k.includes('CV'));
tr('점프대·다리 말고 뭐든', k=>k.some(p=>p!=='J'&&p!=='D'));
// 학습 16판은 어디에 들어가나
const learn=ST.map((S,i)=>({S,i})).filter(o=>o.S.ch===1);
const lc=learn.filter(o=>kits[o.i].some(p=>p==='CH'||p==='CV')).length;
console.log('\n학습 16판 중 대포가 나오는 판: '+lc);
console.log('학습 16판이 쓰는 설비: '+[...new Set(learn.flatMap(o=>kits[o.i]))].map(p=>NM[p]).join(', '));
// 설비 개수 분포를 두 쪽으로
const g=(f)=>{const m={};ST.forEach((S,i)=>{if(!f(kits[i]))return;m[S.min]=(m[S.min]||0)+1});return m};
const can=k=>k.includes('CH')||k.includes('CV');
console.log('\n대포로 가른 경우 설비 개수 분포');
console.log('  안 쓰는 쪽: '+JSON.stringify(g(k=>!can(k))));
console.log('  쓰는 쪽  : '+JSON.stringify(g(can)));
