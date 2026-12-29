// 그림을 그리는 작은 도구. 점을 이어 부드러운 덩어리를 만들고 SVG로 뽑는다.
// 점 뒤에 * 를 붙이면 그 점은 뾰족한 모서리가 된다.
let M=[1,0,0,1,0,0],buf='',defs='',N=0;
const f1=v=>String(+v.toFixed(1));
const tf=(deg=0,cx=0,cy=0,dx=0,dy=0)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);M=[c,s,-s,c,cx-c*cx+s*cy+dx,cy-s*cx-c*cy+dy]};
const q=(x,y)=>f1(M[0]*x+M[2]*y+M[4])+' '+f1(M[1]*x+M[3]*y+M[5]);
const c=(str,open)=>{const P=str.trim().split(/\s+/).map(t=>{const k=t.endsWith('*'),[x,y]=t.replace('*','').split(',').map(Number);return{x,y,k}}),n=P.length,g=i=>open?P[Math.max(0,Math.min(n-1,i))]:P[(i+n)%n];
  let d='M'+q(P[0].x,P[0].y);
  for(let i=0;i<(open?n-1:n);i++){const a=g(i-1),b=g(i),e=g(i+1),h=g(i+2),L=Math.hypot(e.x-b.x,e.y-b.y);
    if(b.k&&e.k){d+='L'+q(e.x,e.y);continue}
    const T=(u,v,p,to)=>{if(p.k)return[(to.x-p.x)/3,(to.y-p.y)/3];const X=v.x-u.x,Y=v.y-u.y,l=Math.hypot(X,Y)||1;return[X/l*L*.36,Y/l*L*.36]};
    const t1=T(a,e,b,e),t2=e.k?[(e.x-b.x)/3,(e.y-b.y)/3]:T(b,h,e,h);
    d+='C'+q(b.x+t1[0],b.y+t1[1])+' '+q(e.x-t2[0],e.y-t2[1])+' '+q(e.x,e.y)}
  return d+(open?'':'Z')};
const box=(x,y,w,h)=>c(`${x},${y}* ${x+w},${y}* ${x+w},${y+h}* ${x},${y+h}*`);
const e=(x,y,a,b=a,deg=0)=>{const r=deg*Math.PI/180,C=Math.cos(r),s=Math.sin(r),k=.5523,p=(u,v)=>q(x+u*C-v*s,y+u*s+v*C);
  return `M${p(-a,0)}C${p(-a,-b*k)} ${p(-a*k,-b)} ${p(0,-b)}C${p(a*k,-b)} ${p(a,-b*k)} ${p(a,0)}C${p(a,b*k)} ${p(a*k,b)} ${p(0,b)}C${p(-a*k,b)} ${p(-a,b*k)} ${p(-a,0)}Z`};
// S(모양, 바탕색, [[명암 모양, 색], ...])  — 명암은 바탕 모양 밖으로 나가지 않는다
const S=(d,f,inn=[])=>{buf+=`<path d="${d}" fill="${f}"/>`;if(!inn.length)return;const k='c'+(++N);defs+=`<clipPath id="${k}"><path d="${d}"/></clipPath>`;
  buf+=`<g clip-path="url(#${k})">`+inn.map(([b,k2])=>`<path d="${b}" fill="${k2}"/>`).join('')+'</g>'};
const L=(d,k,w)=>{buf+=`<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round"/>`};
// 관절 묶음. G('l1') 로 열고 G() 로 닫는다. 정지 그림에는 아무 영향이 없고, 움직일 때 묶음째 돌린다
const G=n=>{buf+=n?`<g data-j="${n}">`:'</g>'};
const svg=(vb,fn,extra='')=>{buf='';defs='';N=0;tf();fn();return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${extra}>${defs?`<defs>${defs}</defs>`:''}${buf}</svg>`};
module.exports={tf,c,e,box,S,L,G,svg};
