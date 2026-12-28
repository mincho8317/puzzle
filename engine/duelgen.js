// 대결용 예비 판 뽑기 (별 모으기)
//   대결 판은 게임이 그때그때 만든다. 폰이 느려 못 대면 쓸 예비를 여기서 미리 뽑는다.
//   만드는 규칙은 index.html 의 duelTry 하나뿐이다 — 고치면 양쪽이 같이 바뀐다.
//   SEED=1 SEC=300 NS=1,2,3 OUT=/tmp/d1.json node engine/make.js engine/duelgen.js
const html=fs.readFileSync(ENG+'/../index.html','utf8'), C1={CH:'c',CV:'v'};
eval(html.slice(html.indexOf('function duelTry('),html.indexOf('// ── 판 만드는 일꾼')).replace(/^function (duelTry|duelFind)/gm,'globalThis.$1=function'));
rng=mulberry(+(process.env.SEED||1));
const SEC=+(process.env.SEC||60), OUT=process.env.OUT||'/tmp/d.json', NS=(process.env.NS||'1,2,2,3,3').split(',').map(Number);
const out=[], why={}, ms={}, n={};
for(const t0=Date.now();Date.now()-t0<SEC*1000;){
  const N=pick(NS), a=Date.now(), m=duelTry(N,[],+(process.env.TOT||0)); ms[N]=(ms[N]||0)+Date.now()-a;
  if(typeof m==='string'){ why[m]=(why[m]||0)+1; continue }
  n[N]=(n[N]||0)+1; out.push(m); }
fs.writeFileSync(OUT,JSON.stringify(out));
for(const k in ms)console.log('설비 '+k+'개: '+(n[k]||0)+'판, 한 판에 '+(ms[k]/1000/(n[k]||1)).toFixed(2)+'초');
console.log(why);
