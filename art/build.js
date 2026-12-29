// node art/build.js  →  index.html 의 그림 자리를 새로 채운다
const fs=require('fs'),p=require('path').join(__dirname,'..','index.html'),art=require('./items');
let t=fs.readFileSync(p,'utf8');
const a='  /* 그림 시작 — art/build.js 가 채운다. 손으로 고치지 않는다 */\n',b='  /* 그림 끝 */\n';
const enc=s=>s.replace(/"/g,"'").replace(/[%#<>]/g,x=>'%'+x.charCodeAt(0).toString(16).toUpperCase());
const out=a+Object.entries(art).map(([k,s])=>`  --${k}:url("data:image/svg+xml,${enc(s)}");\n`).join('')+b;
if(t.includes(a))t=t.slice(0,t.indexOf(a))+out+t.slice(t.indexOf(b)+b.length);
else{for(const k in art)t=t.replace(new RegExp(`\\n  --${k}:url\\("[^"]*"\\);`),'');t=t.replace('\n  --ic-play:',()=>'\n'+out+'  --ic-play:')}
fs.writeFileSync(p,t);console.log('그림',Object.keys(art).length,'개,',Math.round(out.length/1024)+'KB');
