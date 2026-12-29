// 관절이 있는 스킨. 그림을 뽑을 때와 게임에서 같은 함수를 쓴다(build.js 가 index.html 에 그대로 옮긴다).
// ph 걸음의 흐름, A 휘적거리는 세기, sp 벌어짐(떨어질 때 +, 솟을 때 -), tr 뒤로 쏠림(옆으로 날 때), air 떠 있나
// 다리마다 마디 열셋을 차례로 이어 간다. 몸에서 퍼져 내려와 땅을 따라 눕고 끝은 위로 말린다.
// [몸 뒤 다리, 몸 앞 다리, 몸통 자루의 기울기, 자루의 부풀기] 를 돌려준다
const rigOcto=(ph,A,sp,tr,air)=>{
  const N=13, R=Math.PI/180, F=v=>v.toFixed(1), si=Math.sin, co=Math.cos, st=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x) };
  const sm=Q=>{ let d='M'+Q[0].map(F).join(' '); for(let k=1;k<Q.length;k++)d+='Q'+Q[k-1].map(F).join(' ')+' '+F((Q[k-1][0]+Q[k][0])/2)+' '+F((Q[k-1][1]+Q[k][1])/2); return d+'L'+Q[Q.length-1].map(F).join(' ')+'Z' };
  const pa=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>', ci=(x,y,a,b,r,f)=>'<ellipse cx="'+F(x)+'" cy="'+F(y)+'" rx="'+F(a)+'" ry="'+F(b)+'" transform="rotate('+F(r)+' '+F(x)+' '+F(y)+')" fill="'+f+'"/>';
  // 살 붙이기. un 은 빨판이 있는 안쪽. 뿌리에서는 안쪽 색이 없다가 갈수록 드러나서 몸과 이어져 보인다
  const limb=(P,un,C)=>{ const n=P.length-1, D=P.map((q,k)=>{ const u=P[Math.max(0,k-1)], v=P[Math.min(n,k+1)], X=v[0]-u[0], Y=v[1]-u[1], L=Math.hypot(X,Y)||1; return [-Y/L,X/L] });
    const off=(f,a=0)=>P.slice(a).map((q,k)=>{ const g=typeof f==='function'?f((k+a)/n):f; return [q[0]+D[k+a][0]*q[2]*g,q[1]+D[k+a][1]*q[2]*g] });
    const e=P[n], q=P[n-1], tl=Math.hypot(e[0]-q[0],e[1]-q[1])||1, tip=[e[0]+(e[0]-q[0])/tl*9,e[1]+(e[1]-q[1])/tl*9], band=(f,g,a=0)=>sm([...off(f,a),tip,...off(g,a).reverse()]);
    let s=pa(band(1,-1),C[0]);
    if(C[1]){ s+=pa(band(-un,t=>-un*(1-.5*st((t-.12)/.3)),1),C[1])+pa(band(un,t=>un*(1-.95*st((t-.1)/.35)),1),C[2])+pa(band(un,t=>un*(1-.3*st((t-.1)/.35)),1),C[3]);
      for(let k=3;k<n;k++){ const w=P[k][2], g=.56, x=P[k][0]+D[k][0]*w*g*un, y=P[k][1]+D[k][1]*w*g*un, r=Math.atan2(D[k][1],D[k][0])/R; s+=ci(x,y,w*.3,w*.36,r,'#fffaf0')+ci(x,y,w*.13,w*.17,r,C[4]) } }
    return s };
  // 뿌리 x,y · 처음 뻗는 각 · 뒤쪽인가 · 길이 · 끝이 말리는 정도 · 굵기
  const LEG=[[420,836,-66,1,39,165,46],[716,830,68,1,38,190,44],[500,850,-24,1,30,120,40],[650,850,28,1,30,150,40],[404,858,-64,0,41,215,58],[726,856,66,0,41,200,56],[492,876,-26,0,33,180,55],[634,876,32,0,33,225,53]], out=['',''];
  LEG.forEach(([x,y,a,b,l,cu,W],i)=>{
    const p=ph+i*2.36, sg=a<0?-1:1, P=[], reach=A*si(p), flat=air?(sp>0?100:24):88; let cx=x, cy=y;
    for(let k=0;k<=N;k++){ const s=k/N, w=W*Math.pow(1-s,.82)+6; P.push([cx,cy,w]);
      let t=a*(1+.35*sp)+reach*15; t+=(flat*sg-t)*st(s/.42)*(1-.0*tr); t+=sg*(cu+Math.max(0,sp)*30-reach*50*sg)*Math.pow(Math.max(0,(s-.5)/.5),1.5)*(sp<0?1+sp*.7:1);
      t+=(A*(6+30*s)+3*s)*si(p-s*4.2); t=t*(1-tr)-tr*(74+i*3-16*s+(6+26*s)*si(p-s*4.2)*.5);
      const L=l*(1+.1*Math.max(0,-sp)+.05*reach); let nx=cx+si(t*R)*L, ny=cy+co(t*R)*L; const fl=1058-w*.9;
      if(!air&&ny>fl){ ny=fl; const d=Math.sqrt(Math.max(0,L*L-(ny-cy)*(ny-cy))); nx=cx+(si(t*R)*sg>-.2?sg:-sg)*d }
      cx=nx; cy=ny }
    out[b?0:1]+=limb(P,sg>0?1:-1,b?['#8f2638']:['#e2553f','#f58a55','#ffc9ae','#ffe9d6','#e58a78']) });
  return [out[0],out[1],si(ph*.9)*(1+3.4*A)-sp*13+tr*20,1+si(ph*.55)*.022-sp*.05] };
module.exports={rigOcto};
