const html=fs.readFileSync(ENG+'/../index.html','utf8');
const src=html.slice(html.indexOf('const BASE_STAGES=['));
const ST=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const S=ST[60], g=S.g.map(r=>r.split(''));
BLOCKED=new Set(); setBlocked(S.s,S.e);
const N=200000;
let t=Date.now(); for(let i=0;i<N;i++)run(g,S.s,S.e); const withScan=Date.now()-t;
// 검사 없이 (문 없는 판에서 치르는 값만 뽑아 본다)
const real=hasGate; globalThis.hasGate=()=>false;
t=Date.now(); for(let i=0;i<N;i++)run(g,S.s,S.e); const without=Date.now()-t;
hasGate=real;
console.log('문 검사 있음 '+withScan+'ms,  없음 '+without+'ms  → '
  +(100*(withScan-without)/without).toFixed(1)+'% 더 걸린다');
