// 관절이 있는 스킨. 그림을 뽑을 때와 게임에서 같은 함수를 쓴다(build.js 가 index.html 에 그대로 옮긴다).
// ph 걸음의 흐름, A 휘적거리는 세기, sp 낙하산처럼 펼침(+)과 모아 뻗음(-), tr 옆으로 날기, air 떠 있나, up 떨어지며 다리가 위로 쓸림
// 다리마다 마디 열셋을 차례로 이어 간다. 몸에서 퍼져 내려와 땅을 따라 눕고 끝은 위로 말린다.
// {b 몸 뒤 다리, f 몸 앞 다리, bag 자루 기울기와 부풀기, body 온몸 기울기와 늘이기} 를 돌려준다
const rigOcto=(ph,A,sp,tr,air,up)=>{
  const N=13, R=Math.PI/180, F=v=>v.toFixed(1), si=Math.sin, co=Math.cos, st=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x) }, open=Math.max(0,sp), shut=Math.max(0,-sp);
  const sm=Q=>{ let d='M'+Q[0].map(F).join(' '); for(let k=1;k<Q.length;k++)d+='Q'+Q[k-1].map(F).join(' ')+' '+F((Q[k-1][0]+Q[k][0])/2)+' '+F((Q[k-1][1]+Q[k][1])/2); return d+'L'+Q[Q.length-1].map(F).join(' ')+'Z' };
  const pa=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>', ci=(x,y,a,b,r,f)=>'<ellipse cx="'+F(x)+'" cy="'+F(y)+'" rx="'+F(a)+'" ry="'+F(b)+'" transform="rotate('+F(r)+' '+F(x)+' '+F(y)+')" fill="'+f+'"/>';
  // 살 붙이기. un 은 빨판이 있는 안쪽. 뿌리에서는 안쪽 색이 없다가 갈수록 드러나서 몸과 이어져 보인다
  const limb=(P,un,C,ring)=>{ const n=P.length-1, D=P.map((q,k)=>{ const u=P[Math.max(0,k-1)], v=P[Math.min(n,k+1)], X=v[0]-u[0], Y=v[1]-u[1], L=Math.hypot(X,Y)||1; return [-Y/L,X/L] });
    const off=(f,a=0)=>P.slice(a).map((q,k)=>{ const g=typeof f==='function'?f((k+a)/n):f; return [q[0]+D[k+a][0]*q[2]*g,q[1]+D[k+a][1]*q[2]*g] });
    const e=P[n], q=P[n-1], tl=Math.hypot(e[0]-q[0],e[1]-q[1])||1, tip=[e[0]+(e[0]-q[0])/tl*10,e[1]+(e[1]-q[1])/tl*10], band=(f,g,a=0)=>sm([...off(f,a),tip,...off(g,a).reverse()]);
    let s=pa(band(1,-1),C[0]);
    if(C[1]){ s+=pa(band(-un,t=>-un*(1-.5*st((t-.12)/.3)),1),C[1])+pa(band(un,t=>un*(1-.95*st((t-.1)/.35)),1),C[2])+pa(band(un,t=>un*(1-.3*st((t-.1)/.35)),1),C[3]);
      for(let k=3;k<n;k++){ const w=P[k][2], x=P[k][0]+D[k][0]*w*.56*un, y=P[k][1]+D[k][1]*w*.56*un, r=Math.atan2(D[k][1],D[k][0])/R; s+=ci(x,y,w*.31,w*.37,r,'#fffaf4')+ci(x,y,w*.14,w*.18,r,C[4]) }
      if(ring){ const w=P[ring][2]+2, [x,y]=P[ring], [X,Y]=D[ring], z=(m,g,f)=>'<path d="M'+F(x+X*w*m)+' '+F(y+Y*w*m)+'L'+F(x-X*w*m)+' '+F(y-Y*w*m)+'" stroke="'+f+'" stroke-width="'+g+'" stroke-linecap="round"/>'; s+=z(1,27,'#d88a22')+z(.98,17,'#ffd15a')+z(.5,6,'#fff3c4')+ci(x-X*w*.35*un,y-Y*w*.35*un,8,8,0,'#e8344a') } }
    return s };
  // 뿌리 x,y · 처음 뻗는 각 · 뒤쪽인가 · 길이 · 끝이 말리는 정도 · 굵기
  const NEAR=['#f2674c','#ff9d6e','#ffcfb8','#ffeadb','#ef8f8f'], LEG=[[420,842,-66,1,38,175,48],[716,836,70,1,38,240,46],[500,856,-24,1,29,130,42],[650,856,28,1,29,150,42],[404,862,-62,0,39,225,62],[726,860,64,0,39,215,60],[488,880,-26,0,31,195,59],[638,880,32,0,31,235,57]], out=['',''], mid=[];
  LEG.forEach(([x,y,a,b,l,cu,W],i)=>{
    const p=ph+i*2.36, sg=a<0?-1:1, P=[], reach=A*si(p), flat=air?88*(1-shut)+4*shut:88, inn=(i===2||i===3||i>5)?1:0; let cx=x, cy=y;
    for(let k=0;k<=N;k++){ const s=k/N, w=(W*Math.pow(1-s,.8)+8)*(1-.12*shut); P.push([cx,cy,w]);
      let t=a*(1-.8*shut)+reach*15; t+=(flat*sg-t)*st(s/.42); t+=sg*(cu-reach*50*sg)*Math.pow(Math.max(0,(s-.5)/.5),1.5)*(1-shut)*(1-.75*open);
      t+=(A*(6+30*s)+3*s)*si(p-s*4.2);
      t=t*(1-open)+open*(sg*((inn?38:70)+(inn?40:34)*st(s/.6)-62*Math.max(0,s-.62)/.38)+(5+16*s)*si(p-s*4));            // 낙하산
      t=t*(1-up)+up*(sg*((inn?92:98)+(inn?62:74)*st((s-(inn?.14:.04))/.42))+(8+26*s)*si(p*1.3-s*5));                       // 위로 쓸려 올라간다
      t=t*(1-tr)+tr*(sg*(inn?5:15)*(1-1.2*s)+(3+15*s)*si(p-s*5));                                                          // 몸 뒤로 한 줄로 뻗는다
      const L=l*(1+.42*shut+.12*open+.2*up+.4*tr+.05*reach); let nx=cx+si(t*R)*L, ny=cy+co(t*R)*L; const fl=1058-w*.9;
      if(!air&&ny>fl){ ny=fl; const d=Math.sqrt(Math.max(0,L*L-(ny-cy)*(ny-cy))); nx=cx+(si(t*R)*sg>-.2?sg:-sg)*d }
      cx=nx; cy=ny }
    mid[i]=P; if(i===1)return;                                  // 이 다리는 창을 든다
    out[b?0:1]+=limb(P,sg>0?1:-1,b?['#a8324a']:NEAR,i===4||i===5?4:0) });
  // 창을 든 다리. 솟을 땐 위로 치켜들고, 옆으로 날 땐 앞으로 겨눈다
  { const mx=(u,v,w)=>u+(v-u)*w, ps=[[902,726+si(ph)*(3+15*A),7+si(ph+.7)*(1.5+5*A)],[892,580,3,shut],[956,640,17,open],[884,540,-14,up],[846,560,28+3*si(ph),tr]];
    let [hx,hy,ti]=ps[0]; for(const q of ps.slice(1)){ hx=mx(hx,q[0],q[3]); hy=mx(hy,q[1],q[3]); ti=mx(ti,q[2],q[3]) }
    const x0=712,y0=842,cx=hx+34,cy=mx(884,(y0+hy)/2+60,Math.max(shut,tr,up)), P=[];
    for(let k=0;k<9;k++){ const s=k/8, a=(1-s)*(1-s), b=2*s*(1-s), c=s*s; P.push([a*x0+b*cx+c*(hx+22),a*y0+b*cy+c*(hy+22),46*Math.pow(1-s*.66,1.1)+3]) }
    for(const [x,y,w] of [[24,-8,15],[4,-26,13],[-20,-18,11],[-24,2,9],[-8,14,7]])P.push([hx+x,hy+y,w]);
    const pt=(a,f)=>'<path d="M'+a.map(q=>(hx+q[0]).toFixed(1)+' '+(hy+q[1]).toFixed(1)).join('L')+'Z" fill="'+f+'"/>';
    out[0]+=limb(P.slice(0,10),1,NEAR)+'<g transform="rotate('+F(ti)+' '+F(hx)+' '+F(hy)+')">'+pt([[-11,-270],[11,-270],[11,306],[-11,306]],'#ffcf4d')+pt([[-11,-270],[-2,-270],[-2,306],[-11,306]],'#d88a22')
      +pt([[-74,-286],[-74,-404],[-92,-400],[-62,-462],[-32,-400],[-50,-404],[-50,-316],[-13,-302],[-13,-426],[-32,-420],[0,-496],[32,-420],[13,-426],[13,-302],[50,-316],[50,-404],[32,-400],[62,-462],[92,-400],[74,-404],[74,-286],[24,-256],[-24,-256]],'#ffcf4d')
      +pt([[-74,-286],[-74,-404],[-92,-400],[-62,-462],[-62,-296],[-22,-276],[-3,-276],[-3,-488],[0,-496],[0,-256],[-24,-256]],'#e09a2a')+ci(hx,hy-268,23,23,0,'#d88a22')+ci(hx,hy-268,17,17,0,'#2bb7b0')+ci(hx-5,hy-274,6,6,0,'#d5fff8')
      +pt([[-15,288],[15,288],[15,306],[-15,306]],'#fff0b8')+'</g>'+limb(P.slice(7),1,NEAR) }
  // 펼쳤을 때 다리 사이를 잇는 막
  let web=''; const o=st(open*1.1); if(o>.05){ const at=(i,s)=>mid[i][Math.round(N*s*o)], O=[0,4,6,7,5], e=O.map(i=>at(i,.66)); let d='M'+F(e[0][0])+' '+F(e[0][1]);
    for(let k=1;k<e.length;k++){ const m=[(e[k-1][0]+e[k][0])/2,(e[k-1][1]+e[k][1])/2]; d+='Q'+F(m[0]+(565-m[0])*.2)+' '+F(m[1]+(850-m[1])*.32)+' '+F(e[k][0])+' '+F(e[k][1]) }
    web=pa(d+'L720 800L410 800Z','#c93f55')+pa(d.replace(/^M[^Q]*/,'M'+F(e[0][0])+' '+F(e[0][1]))+'L690 840L440 840Z','#e0586055') }
  return {b:out[0]+web,f:out[1],bag:[si(ph*.9)*(1+3.4*A)*(1-tr)-open*6+up*17-shut*12,1+si(ph*.55)*.022+open*.07-shut*.06],
    body:[tr*(62+4*si(ph)),1-.13*shut+.1*open-.1*up-.08*tr,1+.2*shut-.09*open+.17*up+.12*tr]} };
module.exports={rigOcto};
