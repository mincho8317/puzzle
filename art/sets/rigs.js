// 전설 캐릭터의 움직임. build.js 가 index.html 에 그대로 옮긴다.
// 받는 값: ph 걸음의 흐름, A 세기, sp 펼침(+)/모아 뻗음(-), tr 옆으로 날기, air 떠 있나, up 뚝 떨어짐
// 돌려주는 값: 관절마다 [돌리기, 옮기기x, 옮기기y, 늘이기x, 늘이기y] 또는 매번 새로 그릴 그림
const RK={R:Math.PI/180,F:v=>v.toFixed(1),st:x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},
  // 마디를 이어 만든 꼬리·목도리. f(s) 는 그 자리의 방향(도, 0 이 오른쪽·90 이 아래쪽), w(s) 는 굵기의 반
  chain:(x,y,l,n,f)=>{const p=[[x,y]];for(let k=1;k<=n;k++){const a=f(k/n)*RK.R;x+=Math.cos(a)*l;y+=Math.sin(a)*l;p.push([x,y])}return p},
  nor:p=>p.map((q,k)=>{const u=p[Math.max(0,k-1)],v=p[Math.min(p.length-1,k+1)],X=v[0]-u[0],Y=v[1]-u[1],L=Math.hypot(X,Y)||1;return[-Y/L,X/L]}),
  sm:Q=>{const F=RK.F;let d='M'+Q[0].map(F).join(' ');for(let k=1;k<Q.length;k++)d+='Q'+Q[k-1].map(F).join(' ')+' '+F((Q[k-1][0]+Q[k][0])/2)+' '+F((Q[k-1][1]+Q[k][1])/2);return d+'L'+Q[Q.length-1].map(F).join(' ')+'Z'},
  band:(p,w,a,b,f)=>{const D=RK.nor(p),n=p.length-1,o=g=>p.map((q,k)=>[q[0]+D[k][0]*w(k/n)*g,q[1]+D[k][1]*w(k/n)*g]);return '<path d="'+RK.sm([...o(a),...o(b).reverse()])+'" fill="'+f+'"/>'},
  dot:(x,y,r,f,ry)=>'<ellipse cx="'+RK.F(x)+'" cy="'+RK.F(y)+'" rx="'+RK.F(r)+'" ry="'+RK.F(ry||r)+'" fill="'+f+'"/>',
  poly:(a,f)=>'<path d="M'+a.map(q=>q.map(RK.F).join(' ')).join('L')+'Z" fill="'+f+'"/>',
  // 그림에 자세를 입힌다
  put:(m,p,o)=>m.replace(/<g data-j="(\w+)"/g,(a,n)=>{const v=o[n];return Array.isArray(v)?a+' transform="'+RK.tr(p[n],v)+'"':a}).replace(/(<g data-j="(\w+)"[^>]*>)(?=<\/g>)/g,(a,b,n)=>typeof o[n]==='string'?b+o[n]:b),
  tr:(p,v)=>{const F=x=>(x||0).toFixed(2);return 'translate('+F(p[0]+(v[1]||0))+' '+F(p[1]+(v[2]||0))+') rotate('+F(v[0])+') scale('+F(v[3]===undefined?1:v[3])+' '+F(v[4]===undefined?1:v[4])+') translate('+F(-p[0])+' '+F(-p[1])+')'}};
const RIGF={
dragon:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),fl=s(ph*(air?1.3:.5)),g=1-air;
  const leg=(q,f)=>[g*A*30*s(ph+q)+z*(f?38:52)+tr*(f?-30:62)+o*(f?-12:14)+up*(f?-58:34),0,g*-A*22*Math.max(0,s(ph+q+1.6))];
  const flap=air?fl*(26+o*10):fl*(5+A*7);
  const p=RK.chain(352,800,37,13,t=>180+34*Math.sin(t*3.4+.5)-t*t*(112-60*z-80*tr)+z*(-70*(1-t))-up*100*t+(9+A*15)*t*s(ph*.8-t*4.4)+tr*8),w=t=>58*Math.pow(1-t,.9)+11,D=RK.nor(p);let sk='';
  for(let k=2;k<12;k+=2){const q=p[k],h=w(k/13);sk+=RK.poly([[q[0]+D[k][0]*h*.8+D[k][1]*20,q[1]+D[k][1]*h*.8-D[k][0]*20],[q[0]+D[k][0]*(h+34*(1-k/18)),q[1]+D[k][1]*(h+34*(1-k/18))],[q[0]+D[k][0]*h*.8-D[k][1]*20,q[1]+D[k][1]*h*.8+D[k][0]*20]],'#8a63d8')}
  const e=p[13],d=[p[13][0]-p[11][0],p[13][1]-p[11][1]],L=Math.hypot(d[0],d[1]),u=[d[0]/L,d[1]/L],v=[-u[1],u[0]],T=(a,b)=>[e[0]+u[0]*a+v[0]*b,e[1]+u[1]*a+v[1]*b];
  return {root:[tr*20-z*16+up*8,0,-air*20+(g*A*9*Math.abs(s(ph))),1+.09*tr-.08*z,1+.12*z+.06*up-.05*tr],tail:sk+RK.poly([T(-6,0),T(22,46),T(92,0),T(22,-46)],'#6a45b8')+RK.poly([T(-6,0),T(22,46),T(92,0)],'#a07ff0')+RK.band(p,w,1,-1,'#27a79d')+RK.band(p,w,-1,-.42,'#167a80')+RK.band(p,w,1,.45,'#4fd0bd'),
    wB:[-flap-(air?14:0)+z*-46+up*-34-tr*22,0,0,1+.25*air,1+.25*air],wF:[flap*-1-(air?10:0)+z*-40+up*-30-tr*18,0,0,1+.25*air,1+.25*air],
    l1:leg(3.14,1),l2:leg(0,0),l3:leg(0,1),l4:leg(3.14,0),neck:[s(ph+.5)*(1.5+4*A)*g+tr*24-z*20-up*14,0,0],head:[s(ph*.7)*2+g*A*4*s(ph+1)-tr*26+z*16+up*12],jaw:[tr*24+up*18+z*8+(1-A)*0],fire:[s(ph*4)*4,0,0,tr*(1+.16*s(ph*5)),tr*(1+.2*s(ph*6+1))]}},
cat:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),g=1-air;
  const leg=(q,f)=>[g*A*32*s(ph+q)+z*(f?-8:14)+tr*(f?-76:78)+o*(f?-58:56)+up*(f?-128:118)*.55,0,g*-A*20*Math.max(0,s(ph+q+1.6)),1,1+.16*tr+.12*o+.1*z];
  const p=RK.chain(318,716,33,13,t=>186+150*t-t*t*250*(1-air)-t*t*60*air+(8+14*A)*t*s(ph*.7-t*4)-up*(-20+100*t)-tr*70*t+z*(-80+60*t)-o*30*t),w=t=>30-8*t+(air&&up>.3?16*up:0),e=p[13],q=p[12],a=Math.atan2(e[1]-q[1],e[0]-q[0]),R=(x,y)=>{const b=a*.35-1.25+.22*s(ph*.9);return[e[0]+Math.cos(b)*x-Math.sin(b)*y,e[1]+Math.sin(b)*x+Math.cos(b)*y]};
  let r='';for(const [k,f] of [[3,1],[6,1],[9,1]]){const x=p[k],D=RK.nor(p)[k],h=w(k/13);r+='<path d="M'+RK.F(x[0]+D[0]*h)+' '+RK.F(x[1]+D[1]*h)+'L'+RK.F(x[0]-D[0]*h)+' '+RK.F(x[1]-D[1]*h)+'" stroke="#d9782a" stroke-width="20"/>'}
  const st=R(-40,0),en=R(250,0),fe=(t,l,f,wd)=>{const m=R(250,0),b=a*.35-1.25+t+.25*s(ph*1.3+t);return '<ellipse cx="'+RK.F(m[0]+Math.cos(b)*l*.5)+'" cy="'+RK.F(m[1]+Math.sin(b)*l*.5)+'" rx="'+RK.F(l*.5)+'" ry="'+wd+'" transform="rotate('+RK.F(b/RK.R)+' '+RK.F(m[0]+Math.cos(b)*l*.5)+' '+RK.F(m[1]+Math.sin(b)*l*.5)+')" fill="'+f+'"/>'};
  return {root:[tr*6-z*30+up*4,0,g*A*-9*Math.abs(s(ph))-air*16,1+.16*tr-.1*z+.05*o,1-.1*tr+.16*z],tail:'<path d="M'+st.map(RK.F).join(' ')+'L'+en.map(RK.F).join(' ')+'" stroke="#b8741f" stroke-width="13" stroke-linecap="round"/>'+fe(-.75,120,'#e8344a',20)+fe(.75,120,'#2bb7b0',20)+fe(0,150,'#ffcf4d',22)+RK.dot(en[0],en[1],15,'#fff0b8')+RK.band(p,w,1,-1,'#f7a83f')+RK.band(p,w,-1,-.35,'#df8229')+r+RK.dot(e[0],e[1],w(1)*1.12,'#fffaf2'),
    l1:leg(3.14,1),l2:leg(0,0),l3:leg(0,1),l4:leg(3.14,0),head:[s(ph*.6)*2.4+g*A*3*s(ph+1)-tr*8+z*24+up*-6,tr*16,-up*10],earB:[s(ph*1.7)*3-tr*26-up*-12],earF:[s(ph*1.7+1)*3-tr*30-up*-14],bell:[s(ph*1.2)*(5+16*A)+tr*60-up*10,0,-up*34],cloth:[0,0,-up*8-o*4]}},
robot:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),g=1-air,j=air*(.55+.45*z+.4*tr)*(1-.75*up)*(1+.18*s(ph*5));
  const hip=q=>g*A*30*s(ph+q)+tr*16-up*0+o*(q?-18:18)+up*(q?-34:30),kn=q=>g*A*36*Math.max(0,s(ph+q-1.2))+up*30+tr*8;
  return {root:[tr*58-z*2+up*(8*s(ph*1.4)),0,g*-A*12*Math.abs(s(ph))-air*8,1-.07*z,1+.1*z],key:[ph*(air?70:34),0,0],body:[0,0,g*A*6*s(ph*2)],head:[g*A*4*s(ph)+up*7*s(ph*2)-tr*34,0,-up*46-z*-12-o*10],neck:[0,0,0,1,1+up*.9+o*.2],ant:[s(ph*1.4)*(3+14*A)-tr*30+up*24*s(ph*2)],
    l1:[hip(3.14)],k1:[kn(3.14)],l2:[hip(0)],k2:[kn(0)],j1:[0,0,0,.7+.3*air,j],j2:[0,0,0,.7+.3*air,j],aB:[g*A*-26*s(ph)+tr*-128-up*(108+20*s(ph*1.6))-o*56+z*10],aF:[g*A*22*s(ph)-tr*140+up*(112+20*s(ph*1.6))+o*48+z*156,0,0]}},
ghost:(ph,A,sp,tr,air,up)=>{const s=Math.sin,F=RK.F,o=Math.max(0,sp),z=Math.max(0,-sp),n=12,lag=A*26*(1-air)+tr*250,w=1+.34*o-.3*z+.24*up-.16*tr,ln=1+.3*z-.1*o-.34*up+.16*tr;
  const hem=(k,d)=>{const u=k/n,x=550+(u-.5)*470*w-lag*(1-.25*u)+s(ph*1.1+u*7+d)*(14+16*A),y=905*ln+(1-ln)*560+(k%2?46:-26)*(1+.25*o)+s(ph*1.4+u*8+d)*(13+15*A)-up*(80*Math.abs(u-.5)*3.4);return[x,y]};
  const cur=(d,dy)=>{let q='',p=hem(0,d);for(let k=1;k<=n;k++){const a=hem(k,d),m=(p[0]+a[0])/2;q+='C'+F(m)+' '+F(p[1]+dy)+' '+F(m)+' '+F(a[1]+dy)+' '+F(a[0])+' '+F(a[1]+dy);p=a}return q};
  const a0=hem(0,0),a9=hem(n,0),b0=hem(0,1.7),b9=hem(n,1.7),L='C'+F(300-lag*.1)+' 470 '+F(a0[0]+(330-a0[0])*.55)+' 700 ',body='M550 150C410 146 330 250 322 400'+L.replace('C','C')+F(a0[0])+' '+F(a0[1])+cur(0,0)+'C'+F(a9[0]-8)+' 720 798 520 778 380C764 240 690 154 550 150Z';
  const sh='M470 162C380 190 330 280 322 400'+L+F(a0[0])+' '+F(a0[1])+(()=>{let q='',p=hem(0,0);for(let k=1;k<=4;k++){const a=hem(k,0),m=(p[0]+a[0])/2;q+='C'+F(m)+' '+F(p[1])+' '+F(m)+' '+F(a[1])+' '+F(a[0])+' '+F(a[1]);p=a}return q})()+'C430 760 384 560 398 400C404 290 430 210 470 162Z';
  return {root:[tr*36+s(ph*.5)*2,0,-34+s(ph*.8)*(12+10*A)-air*14,1-.1*z,1+.08*z],in:'<path d="M'+F(b0[0]+34)+' 700L'+F(b0[0]+26)+' '+F(b0[1]-8)+cur(1.7,-34)+'L'+F(b9[0]-30)+' 700Z" fill="#7f86c4"/>',sheet:'<path d="'+body+'" fill="#f5f6ff"/><path d="'+sh+'" fill="#ccd1f2"/>',
    hat:[-13+s(ph*.7)*3+up*22-tr*20+z*-6,-74+tr*-20,22-up*130-o*26+z*8,.66,.66],face:[0,A*3*s(ph),up*-8],aB:[s(ph+2)*(4+12*A)-up*84-o*50+z*34-tr*78,0,0],aF:[s(ph)*(4+10*A)+up*66+o*34-z*70-tr*56,0,0],lan:[s(ph*1.2)*(5+13*A)+tr*42-up*30,0,0],fire:[s(ph*3)*4,0,0,1+.08*s(ph*5),1+.14*s(ph*4)],bow:[s(ph*1.1)*3,0,0]}},
snowman:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),g=1-air,h=Math.abs(s(ph*.5)),q=RK.chain(470,664,27,9,t=>178-20*t+s(ph*.9-t*4)*(10+22*A)*t+30*(1-A)*t*g+tr*6-up*(96*Math.min(1,t*2.4))+z*-86*t-o*24),w=t=>34-6*t,e=q[9],D=RK.nor(q)[9];
  let f='';for(const i of [-1,-.4,.2,.8])f+='<path d="M'+RK.F(e[0]+D[0]*26*i)+' '+RK.F(e[1]+D[1]*26*i)+'l'+RK.F(-D[1]*-26)+' '+RK.F(D[0]*-26)+'" stroke="#b92540" stroke-width="10" stroke-linecap="round"/>';
  let st='';for(const [a,b] of [[2,3],[5,6]]){const c1=RK.nor(q)[a],c2=RK.nor(q)[b],v=[[q[a][0]+c1[0]*w(a/9),q[a][1]+c1[1]*w(a/9)],[q[b][0]+c2[0]*w(b/9),q[b][1]+c2[1]*w(b/9)],[q[b][0]-c2[0]*w(b/9),q[b][1]-c2[1]*w(b/9)],[q[a][0]-c1[0]*w(a/9),q[a][1]-c1[1]*w(a/9)]];st+=RK.poly(v,'#fffaf0')}
  return {root:[tr*26-z*2+g*A*5*s(ph*.5),0,g*A*-34*h-air*12,1+.05*(1-h)*A*g-.1*z,1-.06*(1-h)*A*g+.08*z],roll:[ph*18*(A>.4&&g>.5?1:0)+tr*ph*30,0,0],base:[0,tr*-46,up*-10+z*34,1+.05*o,1-.04*o],head:[s(ph*.5)*(2+6*A)*g-tr*6,tr*58,-up*96-z*46-o*16-g*A*16*h],hat:[s(ph*.5+1)*4*A-tr*26+up*16,tr*-26,-up*110-z*4-o*24-g*A*14*h],scarf:f+RK.band(q,w,1,-1,'#e8344a')+st+RK.band(q,w,-1,-.4,'#00000022'),
    aB:[s(ph*.5)*(3+12*A)-up*70-o*40+z*40-tr*50],aF:[-s(ph*.5)*(3+12*A)-up*(34+8*s(ph*1.6))-o*20-z*42-tr*66,0,0]}},
mushroom:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),g=1-air,h=s(ph*2),lg=q=>[g*A*34*s(ph+q)+tr*44+(q?-1:1)*(o*22+up*36),0,g*-A*18*Math.max(0,s(ph+q+1.6)),1,1+.2*z];
  let d='';if(air||A>.7)for(let i=0;i<9;i++){const t=(ph*.09+i/9)%1,x=300+((i*197)%520)-tr*420*t,y=air?(up||o?430-t*420*up-t*260*o:560+t*520*z):700-t*120;d+=RK.dot(x+s(ph*.7+i)*16,y,(9-6*t)*(air?1.5:.8),i%2?'#ffe27a':'#fff6c8')}
  return {root:[tr*30+g*A*3*s(ph),0,g*A*-12*Math.abs(s(ph))-air*10],stem:[0,0,0,1-.08*z,1+.12*z],cap:[g*A*3*s(ph+.8)-tr*22,tr*-34,g*A*7*h-up*96-o*62-z*14,1+.05*h*A*g-.28*z+.12*o+.08*up-.08*tr,1-.07*h*A*g+.2*z+.02*o+.16*up],gill:[0,0,o*4+up*8,1,1+.35*o+.6*up],leaf:[s(ph)*(2+5*A)*g-tr*30-up*24,0,0,1+.12*up,1-.2*up],l1:lg(3.14),l2:lg(0),
    arm:[s(ph)*(4+12*A)*g-z*64-tr*62-up*26-o*14],bell:[s(ph*1.3)*(6+16*A)+tr*56-up*40],snail:[s(ph*.6)*4-tr*14,0,-up*22],spore:d}},
dino:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),g=1-air;
  const leg=(q,f)=>[g*A*26*s(ph+q)+z*(f?20:36)+tr*(f?-58:64)+o*(f?-26:28)+up*(f?-64:56),0,g*-A*20*Math.max(0,s(ph+q+1.6))];
  const p=RK.chain(300,770,36,11,t=>172+(g?20*s(t*3):0)+t*34*(1-air)+(8+16*A)*t*s(ph*.8-t*3.6)-up*(96*t)-z*(70*t)+tr*10-o*20*t),w=t=>84*Math.pow(1-t,.8)+15,D=RK.nor(p),e=p[11],q=p[9],L=Math.hypot(e[0]-q[0],e[1]-q[1]),u=[(e[0]-q[0])/L,(e[1]-q[1])/L];
  let sk='';for(const [k,side,l] of [[8,1,96],[10,1,104],[8,-1,70],[10,-1,78]]){const c=p[k],h=w(k/11)*.5,n=[D[k][0]*side,D[k][1]*side],b=[c[0]+n[0]*h,c[1]+n[1]*h];sk+=RK.poly([[b[0]-u[0]*19,b[1]-u[1]*19],[b[0]+n[0]*l+u[0]*26,b[1]+n[1]*l+u[1]*26],[b[0]+u[0]*19,b[1]+u[1]*19]],side>0?'#fff3dc':'#e0c3a2')}
  let pl='';for(const [k,h] of [[1.2,104],[3.2,84],[5.2,60],[7,40]]){const i=Math.floor(k),f=k-i,c=[p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f],r=w(k/11)*.82,n=D[i],v=[-n[1],n[0]],B=(a,b)=>[c[0]+n[0]*a+v[0]*b,c[1]+n[1]*a+v[1]*b],m=h*.46,y=s(ph*1.2-k)*6*A;pl+=RK.poly([B(r-14,-m*.6),B(r+h*.5,-m),B(r+h,y),B(r+h*.5,m),B(r-14,m*.6)],'#ff8a4a')+RK.poly([B(r-14,m*.1),B(r+h,y),B(r+h*.5,m),B(r-14,m*.6)],'#dd6230')}
  const P=(i)=>[s(ph*1.2-i*.7)*(2+6*A)-tr*16+up*(i%2?9:-9),0,-up*20-z*0,1,1+.1*up+.08*o];
  return {root:[tr*8-z*24+up*6,0,g*A*-10*Math.abs(s(ph))-air*14,1+.1*tr-.06*z,1+.1*z-.04*tr],tail:sk+pl+RK.band(p,w,1,-1,'#7cc04a')+RK.band(p,w,-1,-.4,'#dff0a8')+RK.band(p,w,-.4,.1,'#559a38'),
    p1:P(1),p2:P(2),p3:P(3),p4:P(4),p5:P(5),l1:leg(3.14,1),l2:leg(0,0),l3:leg(0,1),l4:leg(3.14,0),head:[s(ph*.7)*2.5+g*A*5*s(ph+1)-z*-20+up*-14+tr*-6,tr*16,g*A*5*s(ph*2)],jaw:[up*20+tr*14+z*10],neck:[s(ph*1.1)*(3+9*A)+tr*40,0,-up*30],feat:[s(ph*1.1)*(3+8*A)-tr*40-up*-6-z*10]}},
alien:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),g=1-air,u=Math.min(1,o+tr);
  const lg=q=>[g*A*30*s(ph+q)+(q-2)*(o*3+up*18)+tr*10,0,g*-A*20*Math.max(0,s(ph+q+1.6)),1,1+.35*z-.42*u+.1*up];
  return {root:[tr*20+g*A*3*s(ph),0,g*A*-12*Math.abs(s(ph))-air*24-u*(24+8*s(ph*.8)),1-.12*z+.05*o,1+.16*z+.08*up],ufo:[s(ph*.8)*3,0,0,u,u],lights:[0,0,0],beam:[0,0,0,1+.1*s(ph*2),u*(.75+.25*s(ph*3))],l1:lg(4.1),l2:lg(2),l3:lg(0),
    cape:[s(ph*.8)*(2+6*A)+tr*46+up*-0,0,-up*60,1+.12*o+.1*up,1-.12*z+.16*tr-.5*up],aB:[s(ph)*(4+14*A)*g-up*112-o*44+z*26-tr*36],aF:[s(ph)*-(4+12*A)*g+up*60+o*14-z*50-tr*10],a1:[s(ph*1.3)*(4+10*A)-tr*40+z*16-up*12,0,0,1,1+.3*up-.2*z],a2:[s(ph*1.3+1)*(4+10*A)-tr*40-z*6+up*20,0,0,1,1+.3*up-.2*z]}},
bee:(ph,A,sp,tr,air,up)=>{const s=Math.sin,o=Math.max(0,sp),z=Math.max(0,-sp),f=s(ph*(3.2+4*A*(1-.7*up)))*(1-.75*up),k=q=>[s(ph*1.2+q)*(5+10*A)+tr*44-up*96+z*30-o*8,0,0,1,1+.12*o];
  return {root:[s(ph*.7)*2-A*5*(1-air)+tr*10-z*46+up*(22+8*s(ph*1.4)),0,-52+s(ph*1.1)*(12+9*A)-air*12,1+.12*tr-.06*z,1-.05*tr+.06*z],wB:[-8+f*24-tr*26+up*-30,0,0,1,.72+.28*Math.abs(f)+.25*up],wF:[f*-26-tr*26+up*-24,0,0,1,.7+.3*Math.abs(f)+.25*up],abd:[s(ph*1.1+1)*(3+5*A)-tr*14+up*16+z*18,0,0,1+.12*tr+.02*s(ph*1.3),1-.06*tr],
    head:[s(ph*.8)*3+z*22-tr*4+up*-14],n1:[s(ph*1.3)*(4+8*A)-tr*34+up*-26],n2:[s(ph*1.3+1)*(4+8*A)-tr*34+up*-16],l1:k(0),l2:k(1),l3:k(2),arm:[30+s(ph)*(4+7*A)-z*10+tr*16-up*26,46,-8],drop:[0,0,0,1,1+.25*s(ph*.9)+.6*tr*0]}},
};
module.exports={RK,RIGF};
