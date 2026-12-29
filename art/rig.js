// 관절이 있는 스킨. 그림을 뽑을 때와 게임에서 같은 함수를 쓴다(build.js 가 index.html 에 그대로 옮긴다).
// ph 걸음의 흐름, A 휘적거리는 세기, sp 벌어짐(떨어질 때 +, 솟을 때 -), tr 뒤로 쏠림(옆으로 날 때)
// 다리마다 마디 일곱을 차례로 이어 내려가고, 땅에 닿은 마디는 땅을 따라 눕는다. [뒤쪽 다리, 앞쪽 다리] 를 돌려준다
const rigOcto=(ph,A,sp,tr,air)=>{
  const LEG=[[404,820,-60,1],[668,820,60,1],[452,836,-27,1],[614,836,29,1],[424,830,-42,0],[646,828,43,0],[496,846,-13,0],[572,846,15,0]], out=['',''], N=8, R=Math.PI/180;
  LEG.forEach(([x,y,a,b],i)=>{
    const p=ph+i*2.36, sg=a<0?-1:1, base=(a+A*17*Math.sin(p))*(1+.55*sp)*(1-tr)-tr*(68+i*3), P=[];
    let cx=x+A*7*Math.cos(p), cy=y;
    for(let k=0;k<=N;k++){ const s=k/N, w=37*Math.pow(1-s,.85)+8; P.push([cx,cy,w]);
      const t=base+sg*s*s*(58+70*Math.max(0,sp))*(1-tr)+(A*(9+40*s)+4*s)*Math.sin(p-s*3.1), l=39*(1+.12*Math.max(0,-sp));
      let nx=cx+Math.sin(t*R)*l, ny=cy+Math.cos(t*R)*l; const fl=1056-w*.8;
      if(!air&&ny>fl){ ny=fl; const d=Math.sqrt(Math.max(0,l*l-(ny-cy)*(ny-cy))); nx=cx+(Math.sin(t*R)*sg>-.3?sg:-sg)*d }
      cx=nx; cy=ny }
    const D=P.map((q,k)=>{ const u=P[Math.max(0,k-1)], v=P[Math.min(N,k+1)], X=v[0]-u[0], Y=v[1]-u[1], L=Math.hypot(X,Y)||1; return [-Y/L,X/L] });
    const off=f=>P.map((q,k)=>[q[0]+D[k][0]*q[2]*f,q[1]+D[k][1]*q[2]*f]);
    const sm=Q=>{ let d='M'+Q[0].map(v=>v.toFixed(1)).join(' '); for(let k=1;k<Q.length;k++){ const m=[(Q[k-1][0]+Q[k][0])/2,(Q[k-1][1]+Q[k][1])/2]; d+='Q'+Q[k-1].map(v=>v.toFixed(1)).join(' ')+' '+m.map(v=>v.toFixed(1)).join(' ') } return d+'L'+Q[Q.length-1].map(v=>v.toFixed(1)).join(' ')+'Z' };
    const e=P[N], q=P[N-1], tl=Math.hypot(e[0]-q[0],e[1]-q[1])||1, tip=[e[0]+(e[0]-q[0])/tl*11,e[1]+(e[1]-q[1])/tl*11];
    const r=off(1), l=off(-1), side=sg>0?r:l, un=sg>0?1:-1;
    let g='<path d="'+sm([...r,tip,...l.reverse()])+'" fill="'+(b?'#6a3bb0':'#a56bea')+'"/>';
    if(!b){ const m=off(.25*un).reverse(); g+='<path d="'+sm([...(sg>0?r:off(-1)),tip,...m])+'" fill="#8450cf"/>';
      for(let k=2;k<N;k++)g+='<circle cx="'+(P[k][0]+D[k][0]*P[k][2]*.5*un).toFixed(1)+'" cy="'+(P[k][1]+D[k][1]*P[k][2]*.5*un).toFixed(1)+'" r="'+(P[k][2]*.3).toFixed(1)+'" fill="#f6c9ff"/>' }
    out[b?0:1]+=g });
  return out };
module.exports={rigOcto};
