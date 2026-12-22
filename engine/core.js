const fs=require('fs');
const inb2=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
const ORD=JSON.parse(fs.readFileSync(ENG+'/data/order1.json','utf8'));
function trace(rows,st,parts){
  const h=rows.map(r=>r.split('')); (parts||[]).forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));
  const u={x:st[0],y:st[1],d:1,fall:0,glide:0,jumped:false,jy:0,seen:new Set(),air:0,kind:'walk',via:null,glideLeft:0};
  const pts=[[u.x,u.y]], kinds=['walk'];
  for(let t=0;t<150;t++){const r=stepUnit(h,u,[-9,-9]);
    pts.push([u.x,u.y]); kinds.push(u.kind);
    if(r!=='go')break}
  return {pts,kinds};
}
ORD.forEach(e=>{const o=e.o;
  if(!o.want||!o.want.length){
    BLOCKED=new Set(); setBlocked(o.s,o.e);
    const sol=solveInv2(o.g.map(r=>r.split('')),o.s,o.e,Object.assign({},o.give),o.min);
    o.want=sol?sol.map(q=>({p:q.p,c:q.c})):[];
  }
});
// 전이가 '일어나는 구간'만 남긴 조각을 뽑는다
function core(o){
  const t=trace(o.g,o.s,o.want);
  const act=new Set(['rise','fly','shoot','step','turn']);
  let a=-1,b=-1;
  for(let i=0;i<t.kinds.length;i++)if(act.has(t.kinds[i])){if(a<0)a=i;b=i}
  if(a<0){ // 다리처럼 걷기만 하는 설비 — 설비 칸 위에 서 있는 구간을 쓴다
    const on=new Set(); o.want.forEach(q=>q.c.forEach(c=>on.add(c[0]+','+(c[1]-1))));
    for(let i=0;i<t.pts.length;i++)if(on.has(t.pts[i][0]+','+t.pts[i][1])){if(a<0)a=i;b=i}
  }
  if(a<0)return null;
  a=Math.max(0,a-1);                                  // 설비에 올라서기 직전
  // 착지까지: 마지막 동작 뒤 처음 땅을 딛는 자리
  let land=b;
  const ex0=t.pts[a];
  for(let i=b;i<t.pts.length;i++){const [x,y]=t.pts[i];
    if(x===ex0[0]&&y===ex0[1])continue;                     // 제자리는 도착점이 될 수 없다
    if(inb2(x,y+1)&&(o.g[y+1][x]==='#'||o.want.some(q=>q.c.some(c=>c[0]===x&&c[1]===y+1)))){land=i;break}}
  if(t.pts[land][0]===ex0[0]&&t.pts[land][1]===ex0[1]){     // 되돌아서는 전이 — 돌아간 끝까지 본다
    for(let i=t.pts.length-1;i>b;i--){const [x,y]=t.pts[i];
      if(x===ex0[0]&&y===ex0[1])continue;
      if(inb2(x,y+1)&&o.g[y+1][x]==='#'){land=i;break}}
  }
  const seg=t.pts.slice(a,land+1);
  // 그 구간의 자취를 바꾸는 지형만 남긴다
  const keep=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(o.g[y][x]!=='#')continue;
    const q=o.g.slice(); q[y]=q[y].substring(0,x)+'.'+q[y].substring(x+1);
    const t2=trace(q,t.pts[a],o.want);
    const s2=t2.pts.slice(0,seg.length);
    if(JSON.stringify(s2)!==JSON.stringify(seg))keep.push([x,y]);
  }
  // 설비를 놓을 수 있게 해주는 지형도 남긴다 (계단 옆 벽, 점프대 밑 발판, 다리 양끝 벽)
  const kept=new Set(keep.map(c=>c[0]+','+c[1]));
  BLOCKED=new Set(); setBlocked(o.s,o.e);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(o.g[y][x]!=='#'||kept.has(x+','+y))continue;
    const q=o.g.map(r=>r.split('')); q[y][x]='.';
    let needed=false;
    for(const w of o.want){ if(!legal(q,w.c[0][0],w.c[0][1],w.p))needed=true }
    if(needed){keep.push([x,y]);kept.add(x+','+y)}
  }
  // 비워둬야 할 칸 — 채우면 자취가 달라지는 칸을 모두 찾는다
  let bx0=W,bx1=0,by0=H,by1=0;
  const mk2=(x,y)=>{bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);by0=Math.min(by0,y);by1=Math.max(by1,y)};
  keep.forEach(c=>mk2(c[0],c[1])); seg.forEach(c=>mk2(c[0],c[1]));
  o.want.forEach(q=>q.c.forEach(c=>mk2(c[0],c[1])));
  const empt=[];
  for(let y=Math.max(0,by0-2);y<=Math.min(H-1,by1+2);y++)
  for(let x=Math.max(0,bx0-1);x<=Math.min(W-1,bx1+1);x++){
    if(o.g[y][x]==='#')continue;
    if(o.want.some(q=>q.c.some(c=>c[0]===x&&c[1]===y)))continue;
    const q=o.g.slice(); q[y]=q[y].substring(0,x)+'#'+q[y].substring(x+1);
    const t2=trace(q,t.pts[a],o.want);
    const s2=t2.pts.slice(0,seg.length);
    if(JSON.stringify(s2)!==JSON.stringify(seg))empt.push([x,y]);
  }
  // 보여줄 지형 — 기계적으로 꼭 필요하진 않아도 이 전이가 무엇인지 보여주는 지형.
  // 2칸 벽 넘기의 벽처럼, 없어도 자취는 같지만 없으면 뭘 배우는지 알 수 없다.
  const shown=[];
  for(let y=Math.max(0,by0-3);y<=Math.min(H-1,by1+2);y++)
  for(let x=Math.max(0,bx0-2);x<=Math.min(W-1,bx1+2);x++)
    if(o.g[y][x]==='#')shown.push([x,y]);
  const ax=t.pts[a][0], ay=t.pts[a][1];
  return {name:o.name, give:o.give,
    show:shown.map(c=>[c[0]-ax,c[1]-ay]),
    empty:empt.map(c=>[c[0]-ax,c[1]-ay]),
    solid:keep.map(c=>[c[0]-ax,c[1]-ay]),
    want:o.want.map(q=>({p:q.p,c:q.c.map(c=>[c[0]-ax,c[1]-ay])})),
    path:seg.map(c=>[c[0]-ax,c[1]-ay]),
    land:[seg[seg.length-1][0]-ax, seg[seg.length-1][1]-ay]};
}
const C=[];
ORD.forEach((e,i)=>{const c=core(e.o);
  if(!c)return console.log('✗ '+(i+1)+' '+e.o.name);
  const xs=c.solid.concat(c.path).map(p=>p[0]);
  c.span=Math.max(...xs)-Math.min(...xs)+1; c.idx=i+1;
  C.push(c);
});
const w=C.map(c=>c.span);
console.log('조각 '+C.length+'개 · 폭 '+Math.min(...w)+'~'+Math.max(...w)+'칸 평균 '+(w.reduce((a,b)=>a+b,0)/w.length).toFixed(1));
C.slice().sort((a,b)=>b.span-a.span).slice(0,6).forEach(c=>console.log('  폭 '+c.span+'  지형 '+c.solid.length+'  '+c.idx+' '+c.name));
fs.writeFileSync(ENG+'/data/cores.json',JSON.stringify(C));
