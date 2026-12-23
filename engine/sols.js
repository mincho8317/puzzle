const html=fs.readFileSync(ENG+'/../index.html','utf8');
const src=html.slice(html.indexOf('const BASE_STAGES=['));
const ST=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const out=[];
const want=['S','D','K','CH','CV'];
for(const w of want){
  const i=ST.findIndex(S=>S.give[w]>0 && Object.keys(S.give).length<=2);
  if(i<0)continue;
  const S=ST[i]; BLOCKED=new Set(); setBlocked(S.s,S.e);
  const sol=solveInv2(S.g.map(r=>r.split('')),S.s,S.e,S.give,8);
  if(sol)out.push({no:i, want:w, moves:sol.map(q=>[q.p,q.c[0][0],q.c[0][1]])});
}
fs.writeFileSync('/tmp/sols.json',JSON.stringify(out));
console.log(out.map(o=>o.want+'→'+(o.no+1)+'번('+o.moves.length+'수)').join('  '));
