// 전설 캐릭터 공통 도구. 캐릭터는 관절 나무로 짠다: J(이름, 축x, 축y, 안에 든 것…). 안에 든 것은 그림(P)이거나 다른 관절이고 적은 순서대로 겹친다.
// 움직임은 rigs.js 의 같은 이름 함수가 정한다. 그림판은 문어와 같은 큰 틀(BV)
const lib=require('../lib'),{tf,c,e,box,S,L,svg}=lib;
const BV='-300 -420 1680 1980';
let U=0;
const P=fn=>{const k='@'+(++U).toString(36)+'_';return svg(BV,fn).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(/id="c/g,'id="'+k).replace(/url\(#c/g,'url(#'+k)};
const J=(n,x,y,...k)=>({n,x,y,k});
const build=t=>{const p={};const go=q=>typeof q==='string'?q:(p[q.n]=[q.x,q.y],`<g data-j="${q.n}"${q.n==='e1'||q.n==='e2'?' style="display:none"':''}>${q.k.map(go).join('')}</g>`);U=0;return{m:go(t),p}};
const star=(x,y,r,f,n=5,q=.48,a0=-Math.PI/2)=>{let s='';for(let i=0;i<n*2;i++){const a=a0+i*Math.PI/n,z=i%2?r*q:r;s+=(x+Math.cos(a)*z).toFixed(1)+','+(y+Math.sin(a)*z).toFixed(1)+'* '}S(c(s.trim()),f)};
const gem=(x,y,r,f='#e8344a',l='#ffb3b8')=>{S(e(x,y,r+5),'#d88a22');S(e(x,y,r+1),'#ffd15a');S(e(x,y,r*.78),f);S(e(x-r*.26,y-r*.28,r*.26),l)};
// 눈 셋(보통·놀람·깜빡). iris 셋은 짙은 것·가운데·밝은 것
const eye=(x,y,a,b,{iris=['#e88f1f','#ffbe3d','#ffe27a'],lid='#444',line='#333',mode=0,look=.18,pup='#22131c',slit=0,w='#fffaf0'}={})=>{
  if(mode===2){S(e(x,y,a,b),lid);L(c(`${x-a*.84},${y+b*.1} ${x-a*.35},${y+b*.42} ${x+a*.35},${y+b*.44} ${x+a*.84},${y+b*.06}`,1),line,Math.max(9,a*.15));return}
  const z=mode?.5:1,X=x+a*look,Y=y+b*(mode?0:.05);S(e(x,y,a,b),w,[[c(`${x-a},${y-b}* ${x+a},${y-b}* ${x+a},${y-b*.5}* ${x},${y-b*.74} ${x-a},${y-b*.36}*`),'#e6d6dc']]);
  S(e(X,Y,a*.74*z,b*.78*z),iris[0],[[e(X,Y+b*.4*z,a*.72*z,b*.54*z),iris[1]],[e(X,Y+b*.62*z,a*.5*z,b*.3*z),iris[2]]]);
  S(slit?e(X,Y,a*.2*z,b*.58*z):e(X,Y,a*.5*z,b*.52*z),pup);S(e(X-a*.27*z,Y-b*.3*z,a*.25*z,b*.24*z),'#fff');S(e(X+a*.28*z,Y+b*.26*z,a*.11*z,b*.1*z),'#fff')};
const eyes=fn=>['e0','e1','e2'].map((n,i)=>J(n,0,0,P(()=>fn(i))));
const V={J:'40 60 720 448',S:'0 0 400 400',K:'0 0 400 400',D:'0 0 400 400',CH:'0 0 400 240',CV:'0 0 400 240'};
const arrow=(m,l,y=0)=>S(c(`400,${88+y}* 506,${142+y}* 442,${142+y}* 442,${178+y}* 358,${178+y}* 358,${142+y}* 294,${142+y}*`),m,[[box(290,80+y,110,110),l]]);
module.exports={...lib,BV,P,J,build,star,gem,eye,eyes,V,arrow};
