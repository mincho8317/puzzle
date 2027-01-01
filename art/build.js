// node art/build.js  →  index.html 의 그림 자리를 새로 채운다
const fs=require('fs'),p=require('path').join(__dirname,'..','index.html'),art={...require('./items'),...require('./gacha'),...require('./map'),...require('./jobs').art,...require('./heroes').art,...require('./props').art,...require('./legend').art};
for(const k of ['base','pang'])art['img-logo-'+k]=fs.readFileSync(require('path').join(__dirname,'logo-'+k+'.svg'),'utf8');   // art/logo.py 가 만든다
let t=fs.readFileSync(p,'utf8');
const a='  /* 그림 시작 — art/build.js 가 채운다. 손으로 고치지 않는다 */\n',b='  /* 그림 끝 */\n';
const enc=s=>s.replace(/"/g,"'").replace(/[%#<>]/g,x=>'%'+x.charCodeAt(0).toString(16).toUpperCase());
const out=a+Object.entries(art).map(([k,s])=>`  --${k}:url("data:image/svg+xml,${enc(s)}");\n`).join('')+b;
for(const k in art)if(t.includes(b))t=t.slice(0,t.indexOf(b))+t.slice(t.indexOf(b)).replace(new RegExp(`\\n  --${k}:url\\("[^"]*"\\);`),'');
if(t.includes(a))t=t.slice(0,t.indexOf(a))+out+t.slice(t.indexOf(b)+b.length);
else{for(const k in art)t=t.replace(new RegExp(`\\n  --${k}:url\\("[^"]*"\\);`),'');t=t.replace('\n  --ic-play:',()=>'\n'+out+'  --ic-play:')}
const fa='/* 글꼴 시작 */',fb='/* 글꼴 끝 */',ff=fa+"@font-face{font-family:Jua;font-display:swap;src:url(data:font/woff2;base64,"+fs.readFileSync(require('path').join(__dirname,'jua.woff2')).toString('base64')+") format('woff2')}"+fb;
t=t.includes(fa)?t.slice(0,t.indexOf(fa))+ff+t.slice(t.indexOf(fb)+fb.length):t.replace('<style>\n',()=>'<style>\n'+ff+'\n');
// 일반 스킨의 색 표와 드묾·희귀 목록
const sa='/* 일반 스킨 시작 — art/skins.js */',sb='/* 일반 스킨 끝 */',list=require('./skins').list;
if(!t.includes(sa)||!t.includes(sb))throw Error('일반 스킨 자리가 없다');
t=t.slice(0,t.indexOf(sa))+sa+'\nconst DYED=[\n'+list.map(s=>`{id:'${s.id}',k:'${s.k}',n:'${s.n}',c:'${Object.entries(s.c).map(x=>x.join('')).join(' ')}'}`).join(',\n')+'];\nconst JOBS=['+require('./jobs').list.map(s=>`{id:'${s.id}',n:'${s.n}',v:'${s.v}'}`).join(',')+'];\nconst RARES=['+[...require('./heroes').list,...require('./props').list].map(s=>`{id:'${s.id}',k:'${s.k||'unit'}',n:'${s.n}',v:'${s.v}'}`).join(',')+'];\nconst LEGENDS='+JSON.stringify(require('./legend').list)+';\nconst rigOcto='+require('./rig').rigOcto.toString()+';\n'+fs.readFileSync(require('path').join(__dirname,'sets','rigs.js'),'utf8').split('\n').filter(l=>!/^\s*\/\/|^module/.test(l)).join('\n')+'\nconst RIGM='+JSON.stringify(require('./legend').rigs)+';\n'+t.slice(t.indexOf(sb));
fs.writeFileSync(p,t);console.log('그림',Object.keys(art).length,'개,',Math.round(out.length/1024)+'KB');
