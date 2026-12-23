// 난이도 점수 매기기
const D=JSON.parse(fs.readFileSync(ENG+'/data/diff.json','utf8'));
const W_={ways:1.0, gap:0.7, all:0.4, min:0.25};        // 배율
const sGap=g=> g<0?100 : g===0?0 : g===1?50 : 85;
const sWay=w=> w<=1?100 : w<=3?70 : w<=9?40 : 15;
const sAll=a=> a<15?10 : a<25?35 : a<35?55 : a<45?75 : 100;
const sMin=m=> m<=1?0 : m===2?25 : m===3?50 : m===4?75 : 100;
D.forEach(r=>{ r.sc = +(sWay(r.ways)*W_.ways + sGap(r.gap)*W_.gap
  + sAll(r.all)*W_.all + sMin(r.min)*W_.min).toFixed(1); });
const MAX=100*(W_.ways+W_.gap+W_.all+W_.min);
const learn=D.filter(r=>r.ch===1), rest=D.filter(r=>r.ch!==1).sort((a,b)=>a.sc-b.sc);
const band=s=>s<MAX*.2?'아주 쉬움':s<MAX*.4?'쉬움':s<MAX*.6?'보통':s<MAX*.8?'어려움':'아주 어려움';
const tally=(a,f)=>{const m={};a.forEach(r=>{const v=f(r);m[v]=(m[v]||0)+1});return m};
console.log('만점 '+MAX+'점');
console.log('학습 16판 점수대: '+JSON.stringify(tally(learn,r=>band(r.sc))));
console.log('나머지 102판 점수대: '+JSON.stringify(tally(rest,r=>band(r.sc))));
console.log('  가장 쉬운 판 '+rest[0].sc+'점 ~ 가장 어려운 판 '+rest[rest.length-1].sc+'점');
// 네 장으로 고르게 나눈다
const cuts=[0,26,51,77,102];
console.log('\n고르게 넷으로 나누면 (점수 경계):');
for(let k=0;k<4;k++){ const seg=rest.slice(cuts[k],cuts[k+1]);
  const mins=tally(seg,r=>r.min+'개'), ways=tally(seg,r=>r.ways<=1?'외길':r.ways<=3?'두세갈래':'넉넉');
  console.log('  '+(k+2)+'장  '+seg.length+'판  '+seg[0].sc+'~'+seg[seg.length-1].sc+'점'
    +'   설비 '+JSON.stringify(mins)+'  '+JSON.stringify(ways)); }
// 지금 순서와 얼마나 다른가
const now=D.filter(r=>r.ch!==1), moved=now.filter(r=>{
  const k=rest.indexOf(r), newCh=k<26?2:k<51?3:k<77?4:5; return newCh!==r.ch; }).length;
console.log('\n지금 장과 달라지는 판: '+moved+' / 102');
fs.writeFileSync(ENG+'/data/diff.json',JSON.stringify(D));
