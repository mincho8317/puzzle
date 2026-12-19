// course.json(학습+짝) 과 deep.json(3~6개) 을 index.html 의 BASE_STAGES 로 쓴다.
//   node engine/make.js engine/install.js
let all=null;
try{ all=DATA('fleshed.json'); console.log('살 붙인 것을 쓴다') }catch(e){}
if(!all){
  const course=DATA('course.json');
  let deep=[]; try{ deep=DATA('deep.json') }catch(e){}
  deep.sort((a,b)=>a.n-b.n);
  all=course.concat(deep.map(s=>({ch:1,name:s.name,g:s.g,s:s.s,e:s.e,give:s.give,min:s.min})));
}
all=all.map(s=>({ch:1,name:s.name,g:s.g,s:s.s,e:s.e,give:s.give,min:s.min}));
const seen={}; all.forEach(s=>{ seen[s.name]=(seen[s.name]||0)+1; if(seen[s.name]>1)s.name+=' '+seen[s.name] });
const P=ENG+'/../index.html';
const src=fs.readFileSync(P,'utf8');
const head='const BASE_STAGES=[\n', a=src.indexOf(head)+head.length, b=src.indexOf('\n]\nconst CUSTOM_KEY');
const row=s=>'{ch:1,name:"'+s.name+'",g:['+s.g.map(r=>'"'+(typeof r==='string'?r:r.join(''))+'"').join(',')
  +'],s:['+s.s[0]+', '+s.s[1]+'],e:['+s.e[0]+', '+s.e[1]+'],give:{'
  +Object.entries(s.give).map(([k,v])=>'"'+k+'":'+v).join(',')+'},min:'+s.min+'}';
fs.writeFileSync(P, src.slice(0,a)+all.map(row).join(',\n')+src.slice(b));
const by={}; all.forEach(s=>by[s.min]=(by[s.min]||0)+1);
console.log('본편 '+all.length+'개');
console.log('설비 개수별: '+Object.entries(by).sort().map(([k,v])=>k+'개 '+v).join(' / '));
console.log('지형 평균 '+(all.reduce((t,s)=>t+s.g.join('').split('#').length-1,0)/all.length).toFixed(1)+'칸');
