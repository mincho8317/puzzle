// 엔진 하네스를 조립해 스크립트 하나를 돌린다.
//   node engine/make.js 내스크립트.js
// index.html 의 규칙(격자·stepUnit·legal·relevant)을 그대로 끌어다 쓰므로
// 게임 규칙을 고치면 엔진도 같은 규칙으로 돈다.
const fs=require('fs'), path=require('path'), os=require('os'), cp=require('child_process');
const root=path.join(__dirname,'..');
const strip=t=>t.replace(/^\s*const fs\s*=\s*require\(['"]fs['"]\);?\s*$/gm,'');
const js=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const core=js.split('// ================= 스테이지 데이터')[0].replace(/^let BLOCKED=/m,'var BLOCKED=');
const rel='function relevant'+js.split('function relevant')[1].split('function solve(')[0];
const E=f=>strip(fs.readFileSync(path.join(__dirname,f),'utf8'));
const user=process.argv[2];
const out=['const fs=require("fs");', core, rel, E('inv2.js'),
  'const inb4=(x,y)=>x>=0&&x<W&&y>=0&&y<H; const WHY4={}; const note=k=>{WHY4[k]=(WHY4[k]||0)+1};',
  E('attach.js'), E('attachg.js'), E('chain6.js'),
  'const ENG='+JSON.stringify(__dirname)+'; const DATA=p=>JSON.parse(fs.readFileSync(ENG+"/data/"+p,"utf8"));',
  user?strip(fs.readFileSync(user,'utf8')):''].join('\n');
const tmp=path.join(os.tmpdir(),'ENGINE_'+process.pid+'.js');
fs.writeFileSync(tmp,out);
if(!user){console.log('조립만 함: '+tmp); process.exit(0)}
process.exit(cp.spawnSync(process.execPath,[tmp,...process.argv.slice(3)],{stdio:"inherit"}).status||0);
