// 전설 벌 모음. 새 벌을 만들면 여기 이름을 더한다
const {svg,V}=require('./kit'),fs=require('fs'),path=require('path');
// 정지 그림의 틀. python3 art/sets/box.py 가 잰 값
const B=fs.existsSync(path.join(__dirname,'box.json'))?JSON.parse(fs.readFileSync(path.join(__dirname,'box.json'))):{};
const ORDER=['dragon','cat','robot','ghost','snowman','mushroom','dino','alien','bee'];
const art={},list=[],rigs={};
ORDER.forEach((k,i)=>{if(!fs.existsSync(path.join(__dirname,k+'.js')))return;const m=require('./'+k),id='l'+(i+2);rigs[k]=m.char();
  list.push({id,k:'unit',n:m.n,v:'sk-'+k,set:k,rig:k,vb:B[k]||'-300 -420 1680 1980'});for(const p of ['S','J','K','D','CH','CV']){art['sk-'+p+'-'+k]=svg(V[p],m.F[p][1]);list.push({id:p+'-'+k,k:p,n:m.F[p][0],v:'sk-'+p+'-'+k,set:k})}});
module.exports={art,list,rigs};
