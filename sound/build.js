// node sound/build.js  →  list.json 에 적힌 소리 파일을 index.html 에 넣는다. 파일을 바꾸거나 list.json 을 고친 뒤 돌린다
const fs=require('fs'),p=require('path'),I=p.join(__dirname,'..','index.html'),L=JSON.parse(fs.readFileSync(p.join(__dirname,'list.json'),'utf8'));
const a='/* 소리 파일 시작 — sound/build.js 가 채운다. 손으로 고치지 않는다 */\n',b='/* 소리 파일 끝 */\n',names=[...new Set(Object.values(L).flat())];
let t=fs.readFileSync(I,'utf8'); if(!t.includes(a)||!t.includes(b))throw Error('자리가 없다');
const out='const CLIPS='+JSON.stringify(L)+';\nconst CLIPD={\n'+names.map(n=>JSON.stringify(n)+':"'+fs.readFileSync(p.join(__dirname,n+'.mp3')).toString('base64')+'"').join(',\n')+'};\n';
// 배경음. bgm.json 에 어디서 어느 곡을 틀지 적는다. len 은 한 바퀴 길이(초)
const B=JSON.parse(fs.readFileSync(p.join(__dirname,'bgm.json'),'utf8')), fs2=[...new Set(Object.values(B).map(o=>o.f))];
const song='const SONGS='+JSON.stringify(B)+';\n'+fs2.map(n=>'CLIPD['+JSON.stringify('bgm-'+n)+']="'+fs.readFileSync(p.join(__dirname,'bgm',n+'.mp3')).toString('base64')+'";\n').join('');
t=t.slice(0,t.indexOf(a)+a.length)+out+song+t.slice(t.indexOf(b)); fs.writeFileSync(I,t); console.log('배경음',fs2.join(' '),Math.round(song.length/1024)+'KB'); console.log('소리',names.length,'개,',Math.round(out.length/1024)+'KB');
