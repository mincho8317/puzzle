// 뽑은 판을 한 통에 모은다 (같은 판은 한 번만)
//   node engine/make.js engine/pool.js
const F=ENG+'/data/pool.json', G=ENG+'/data/zonefixed.json';
let pool=[]; try{ pool=JSON.parse(fs.readFileSync(F,'utf8')) }catch(e){}
let got=[]; try{ got=JSON.parse(fs.readFileSync(G,'utf8')) }catch(e){}
const key=S=>S.g.join('|')+'#'+S.s.join(',')+'>'+S.e.join(',');
const seen=new Set(pool.map(key)); let add=0;
for(const S of got){ const k=key(S); if(seen.has(k))continue; seen.add(k); pool.push(S); add++ }
fs.writeFileSync(F,JSON.stringify(pool));
console.log('새로 '+add+'개 — 통에 모두 '+pool.length+'개');
