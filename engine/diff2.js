const html=fs.readFileSync(ENG+'/../index.html','utf8');
const src=html.slice(html.indexOf('const BASE_STAGES=['));
const ST=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const D=JSON.parse(fs.readFileSync(ENG+'/data/diff.json','utf8'));
ST.forEach((S,i)=>{
  BLOCKED=new Set(); setBlocked(S.s,S.e);
  const g=S.g.map(r=>r.split(''));
  const kit=Object.keys(S.give).filter(k=>S.give[k]>0);
  let all=0, empty=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ if(g[y][x]!=='.')continue; empty++;
    for(const p of kit) if(legal(g,x,y,p))all++; }
  D[i].all=all; D[i].empty=empty;
});
fs.writeFileSync(ENG+'/data/diff.json',JSON.stringify(D));
const g=f=>{const m={};D.forEach(r=>{const v=f(r);m[v]=(m[v]||0)+1});return m};
const q=a=>{const s=a.slice().sort((x,y)=>x-y);return [s[0],s[(s.length*.25)|0],s[(s.length*.5)|0],s[(s.length*.75)|0],s[s.length-1]]};
console.log('판 전체에 놓을 수 있는 자리: '+JSON.stringify(g(r=>r.all<15?'~14':r.all<25?'15-24':r.all<35?'25-34':r.all<45?'35-44':'45+')));
console.log('  최소~최대: '+q(D.map(r=>r.all)).join(' / '));
console.log('경로 근처 자리  최소~최대: '+q(D.map(r=>r.spots)).join(' / '));
console.log('빈칸 수        최소~최대: '+q(D.map(r=>r.empty)).join(' / '));
