// 일반 스킨. 기본 그림의 색만 바꾼다. 그림을 따로 담지 않고 [원래 색 → 바꿀 색] 표만 만들어 build.js 가 index.html 에 넣는다.
const {A}=require('./hero');
const rgb=h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255);
const light=h=>{const v=rgb(h);return (Math.max(...v)+Math.min(...v))/2};
const hex=(h,s,l)=>{const a=s*Math.min(l,1-l);return [0,8,4].map(k=>{const q=(k+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(q-3,9-q,1)))).toString(16).padStart(2,'0')}).join('')};
// 색상, 진하기, 그늘로 갈수록 옮겨 갈 색상, 밝기 더하기, 명암 폭
const paint=(from,[h,s,sh=0,dl=0,k=1])=>{const l=light(from),m=Math.max(.05,Math.min(.95,.5+(l-.5)*k+dl));return hex((h+sh*Math.max(0,.62-l)*2.2+360)%360,l>.85?Math.min(1,s*1.1):s,m)};

// 설비. 쇠·나무·금색 부분은 그대로 둔다
const TONE={mint:['민트',165,.52,25,.02],berry:['딸기',346,.82,-14,.04],lemon:['레몬',45,.95,-20,-.02],grape:['포도',266,.62,-12,0],blue:['소다',216,.86,10,0],orange:['귤',25,.95,-12,0],mono:['먹색',240,.05,0,-.13]};
const PART={J:'ffc795 fb8a3c e8742c cf5a22 a5411b',CH:'ffb3c2 f2587a c5344f a3264a 7d1b3c d8557a',CV:'b8fbf6 2fc9cb 1a9fa8 137f8b 0d626f 4fb6bf',S:'a5d0ff 7db4f7 4b8ff0 3f81e3 3473d4',K:'a0a0aa 7a7a87 6a6a75 585862 414148 323238 46464e',D:'ecd9ff c591fb b57cf2 9a60da 8d52cf 6d3aa8 5a2d90 4b2478'};
// 기본색과 비슷한 것은 뺀다
const USE={J:['mint','berry','lemon','grape','blue','mono'],S:['mint','berry','lemon','orange','grape','mono'],K:['mint','berry','lemon','orange','grape','blue'],D:['mint','berry','lemon','orange','blue','mono'],CH:['mint','lemon','grape','orange','blue','mono'],CV:['berry','lemon','grape','orange','blue','mono']};
// 블록은 기본이 먹색이라 어둡다. 색을 입힐 때는 이 밝기를 기준으로 삼는다
const BASE={'a0a0aa':'dfe6f4','7a7a87':'b3bfd8','6a6a75':'a0adc8','585862':'8b99b9','414148':'73819f','323238':'65728f','46464e':'7886a6'};
const LIFT={mono:{CV:.02,D:-.02},blue:{CV:.1},mint:{},berry:{CV:.1},lemon:{CV:.1},grape:{CV:.1},orange:{CV:.1}};

// 캐릭터. 얼굴과 머리는 두고 옷·모자·스카프·신발만
const z=a=>[].concat(a).map(x=>x.slice(1)),PIECE={hat:[...z(A.hat),'da9d38','b36b2e','b57a34'],band:z(A.band),top:[...z(A.top),...z(A.cuff)],scarf:[...z(A.scarf),'a3242f'],pants:[...z(A.pants),...z(A.hem)],boot:[...z(A.boot),...z(A.sole),...z(A.dark)],belt:z(A.belt)};
const SUIT={
 c1:['민트',{hat:[165,.5,20,.06],band:[190,.5,0,.02],top:[186,.55,14,.02],scarf:[44,.95,-18,.08],pants:[38,.38,-10,.22]}],
 c2:['딸기',{hat:[346,.8,-12,.08],band:[338,.55,0,.05],top:[352,.58,-10,.02],scarf:[30,.6,-20,.38,.6],pants:[345,.2,-10,.2]}],
 c3:['포도',{hat:[266,.55,-12,.06],band:[262,.5,0,0],top:[282,.42,-10,-.01],scarf:[165,.5,20,.1],pants:[255,.18,-8,.16]}],
 c4:['레몬',{hat:[52,.95,-22,.06],band:[95,.4,0,.08],top:[46,.92,-20,.14],scarf:[100,.45,20,-.02],pants:[88,.26,14,-.04]}],
 c5:['귤',{hat:[25,.95,-12,.02],band:[14,.6,0,.08],top:[16,.78,-10,.06],scarf:[48,.95,-18,.12],pants:[220,.28,8,-.12]}],
 c6:['먹색',{hat:[240,.05,0,-.22],band:[240,.05,0,.55],top:[240,.05,0,-.16],scarf:[240,.04,0,.28],pants:[240,.04,0,.12],boot:[240,.06,0,-.06],belt:[240,.05,0,-.1]}]};

const list=[];
for(const id in SUIT){const [n,m]=SUIT[id],c={};for(const p in m)for(const f of PIECE[p])c[f]=paint(f,m[p]);list.push({id,k:'unit',n,c})}
for(const p in USE)for(const t of USE[p]){const [n,h,s,sh,dl]=TONE[t],c={};for(const f of PART[p].split(' '))c[f]=paint(p==='K'?BASE[f]:f,[h,s,sh,dl+(LIFT[t][p]||0)]);if(p==='J'&&t==='lemon')Object.assign(c,{fff0bd:'a8480f',fbc95f:'843409'}); // 노란 화살표가 묻혀서 갈색으로
 list.push({id:p+'-'+t,k:p,n,c})}
module.exports={list};
