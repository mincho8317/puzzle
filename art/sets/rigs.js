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
};
module.exports={RK,RIGF};
