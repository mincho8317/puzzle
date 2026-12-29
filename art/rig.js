// 관절이 있는 스킨. 그림을 뽑을 때와 게임에서 같은 함수를 쓴다(build.js 가 index.html 에 그대로 옮긴다).
// ph 걸음의 흐름, A 휘적거리는 세기, sp 벌어짐(떨어질 때 +, 솟을 때 -), tr 뒤로 쏠림(옆으로 날 때)
// 다리마다 마디 여덟을 차례로 이어 내려가고, 땅에 닿은 마디는 땅을 따라 눕는다. [몸 뒤, 몸 앞] 을 돌려준다
const rigOcto=(ph,A,sp,tr,air)=>{
  const N=8, R=Math.PI/180, F=v=>v.toFixed(1), si=Math.sin, co=Math.cos;
  const sm=(Q,z=1)=>{ let d='M'+Q[0].map(F).join(' '); for(let k=1;k<Q.length;k++)d+='Q'+Q[k-1].map(F).join(' ')+' '+F((Q[k-1][0]+Q[k][0])/2)+' '+F((Q[k-1][1]+Q[k][1])/2); return d+'L'+Q[Q.length-1].map(F).join(' ')+(z?'Z':'') };
  const pa=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>', ln=(d,s,w)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const ci=(x,y,r,f,ry)=>'<ellipse cx="'+F(x)+'" cy="'+F(y)+'" rx="'+F(r)+'" ry="'+F(ry||r)+'" fill="'+f+'"/>';
  // 마디를 따라 살을 붙인다. un 은 빨판이 있는 쪽
  const limb=(P,un,C,ring)=>{ const n=P.length-1, D=P.map((q,k)=>{ const u=P[Math.max(0,k-1)], v=P[Math.min(n,k+1)], X=v[0]-u[0], Y=v[1]-u[1], L=Math.hypot(X,Y)||1; return [-Y/L,X/L] });
    const off=(f,a=0)=>P.slice(a).map((q,k)=>[q[0]+D[k+a][0]*q[2]*f,q[1]+D[k+a][1]*q[2]*f]);
    const e=P[n], q=P[n-1], tl=Math.hypot(e[0]-q[0],e[1]-q[1])||1, tip=[e[0]+(e[0]-q[0])/tl*12,e[1]+(e[1]-q[1])/tl*12];
    const band=(f,g,a=0)=>sm([...off(f,a),tip,...off(g,a).reverse()]);
    let s=pa(band(1,-1),C[0]); if(C[1]){ s+=pa(band(-.62*un,-un),C[1])+pa(band(.2*un,un),C[2]);
      for(let k=2;k<n;k++){ const w=P[k][2], x=P[k][0]+D[k][0]*w*.62*un, y=P[k][1]+D[k][1]*w*.62*un; s+=ci(x,y,w*.34,'#fff0f6')+ci(x,y,w*.16,'#e07aa8') }
      for(const k of [3,5]){ const w=P[k][2], x=P[k][0]-D[k][0]*w*.35*un, y=P[k][1]-D[k][1]*w*.35*un; s+=ci(x,y,w*.2,C[3]) } }
    if(ring){ const k=ring, w=P[k][2]+1, a=[P[k][0]+D[k][0]*w,P[k][1]+D[k][1]*w], b=[P[k][0]-D[k][0]*w,P[k][1]-D[k][1]*w]; s+=ln('M'+a.map(F).join(' ')+'L'+b.map(F).join(' '),'#d88a22',19)+ln('M'+a.map(F).join(' ')+'L'+b.map(F).join(' '),'#ffd766',11) }
    return s };
  // 망토: 어깨에서 뒤로 흘러내려 끝자락이 물결친다
  const lift=sp*70+tr*60, cp=[], M=9; for(let i=0;i<=M;i++){ const s=i/M, w=si(ph*.8-s*5)*(8+16*A); cp.push([186+s*400-tr*30-(1-s)*Math.max(0,sp)*26, 1000-lift*(1-s*.7)-(1-s)*18+w*(1-s*.4)]) }
  const L=[[430,650],[338,690],[262,790-lift*.3],[212-tr*20,900-lift*.6]], cut=(l,q,z)=>sm(l,0)+'L'+sm(q,0).slice(1)+'L'+z+'Z', cape=cut(L,cp,'640 820L640 660');
  let back=pa(cape,'#1c8a94')+pa(cut([[430,650],[380,720],[340,840-lift*.3],[cp[3][0],cp[3][1]-4]],cp.slice(3,7),'500 820L480 660'),'#27a9ac')+pa(cut(L,cp.slice(0,3),F(300)+' '+F(870-lift*.5)+'L340 740'),'#126a78')+ln(sm(cp,0),'#ffcf4d',17)+ln(sm(cp.map(q=>[q[0],q[1]-24]),0),'#7fe0d6',5);
  for(let i=0;i<8;i++)back+=ci(cp[i][0],cp[i][1],5,'#fff6ee');
  // 귀처럼 생긴 지느러미
  const fl=si(ph*.9)*(9+13*A)-sp*24, fin=(x,y,d,m,k)=>{ const a=(d<0?180-fl-6:fl+2)*R, X=(u,v)=>[x+co(a)*u-si(a)*v*d,y-si(a*0+fl*R)*u*.9*0+si(d<0?-(fl+6)*R:-(fl)*R)*u+v]; const T=[[0,-60],[52,-112],[70,-70],[124,-64],[100,-20],[132,18],[84,30],[78,76],[34,56],[0,58]]; return pa('M'+T.map(q=>X(...q).map(F).join(' ')).join('L')+'Z',m)+pa('M'+T.map(q=>X(q[0]*.78,q[1]*.72).map(F).join(' ')).join('L')+'Z',k)+[[48,-92],[108,-52],[112,14],[70,60]].map(q=>ln('M'+X(4,q[1]*.25).map(F).join(' ')+'L'+X(...q).map(F).join(' '),m,8)).join('') };
  back+=fin(262,404,-1,'#6a3bb0','#b67cf5')+fin(730,360,1,'#6a3bb0','#b67cf5');
  const LEG=[[404,820,-60,1],[668,820,60,1],[452,836,-27,1],[614,836,29,1],[424,830,-42,0],[646,828,43,0],[496,846,-13,0],[572,846,15,0]];
  LEG.forEach(([x,y,a,b],i)=>{
    const p=ph+i*2.36, sg=a<0?-1:1, base=(a+A*17*si(p))*(1+.55*sp)*(1-tr)-tr*(68+i*3), P=[];
    let cx=x+A*7*co(p), cy=y;
    for(let k=0;k<=N;k++){ const s=k/N, w=41*Math.pow(1-s,.8)+8; P.push([cx,cy,w]);
      const t=base+sg*s*s*(64+70*Math.max(0,sp))*(1-tr)+(A*(9+40*s)+4*s)*si(p-s*3.1), l=39*(1+.12*Math.max(0,-sp));
      let nx=cx+si(t*R)*l, ny=cy+co(t*R)*l; const fl=1056-w*.8;
      if(!air&&ny>fl){ ny=fl; const d=Math.sqrt(Math.max(0,l*l-(ny-cy)*(ny-cy))); nx=cx+(si(t*R)*sg>-.3?sg:-sg)*d }
      cx=nx; cy=ny }
    back+=limb(P,sg>0?1:-1,b?['#5b2fa0']:['#a463ec','#c793ff','#ff9dc0','#ff9dc0'],b?0:i===4||i===7?3:0) });
  // 창을 든 팔
  const h=si(ph*1.0)*(3+9*A)-sp*34-tr*10, tilt=6+si(ph+.6)*(1.5+4*A)+tr*18, hx=796, hy=742+h;
  let front='<g transform="rotate('+F(tilt)+' '+hx+' '+F(hy)+')">'+ln('M'+hx+' '+F(hy-330)+'V'+F(hy+262),'#b8741f',22)+ln('M'+(hx-4)+' '+F(hy-330)+'V'+F(hy+258),'#ffcf4d',11)
    +pa('M'+[[742,-318],[742,-430],[726,-444],[750,-486],[774,-444],[760,-430],[764,-352],[800,-338],[800,-452],[784,-466],[812,-522],[840,-466],[824,-452],[824,-338],[860,-352],[864,-430],[850,-444],[874,-486],[898,-444],[882,-430],[882,-318],[844,-292],[780,-292]].map(q=>(q[0]+hx-812)+' '+F(hy+q[1])).join('L')+'Z','#ffcf4d')
    +pa('M'+[[742,-318],[742,-430],[726,-444],[750,-486],[750,-326],[790,-306],[806,-306],[806,-510],[812,-522],[812,-292],[780,-292]].map(q=>(q[0]+hx-812)+' '+F(hy+q[1])).join('L')+'Z','#e39a24')+ci(hx,hy-300,20,'#2bb7b0')+ci(hx-6,hy-306,8,'#c9fff6')+'</g>';
  const S0=[704,752], AP=[]; for(let k=0;k<=6;k++){ const s=k/6; AP.push([S0[0]+(hx-6-S0[0])*s+si(s*3.14)*26,S0[1]+(hy+8-S0[1])*s+si(s*3.14)*58,33-15*s]) }
  const K=[[hx-6,hy+8,18],[hx+20,hy-4,17],[hx+26,hy-24,15],[hx+6,hy-38,13],[hx-18,hy-32,11],[hx-24,hy-18,9]];
  front+=ci(S0[0]-2,S0[1]+2,33,'#c793ff',34);
  front+=limb([...AP.slice(0,6),...K],1,['#a463ec','#c793ff','#ff9dc0','#ff9dc0'],3);
  return [back,front] };
module.exports={rigOcto};
