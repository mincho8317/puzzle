const fs=require('fs');
const inb=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
const CS=16;
const PICT={J:['#f0923a','점'],D:['#a26bd6','다'],S:['#4a9fe0','계'],K:['#8d99ae','블'],CH:['#e2576b','수'],CV:['#2bd3da','직']};
function board(rows,parts,st,tracks,ex){
  const R=rows.map(r=>r.padEnd(W,'.').split(''));
  const put={}; (parts||[]).forEach((q,i)=>q.c.forEach(c=>put[c[0]+','+c[1]]={p:q.p,i}));
  let x0=W,x1=0,y0=H,y1=0;
  const mark=(x,y)=>{if(!inb(x,y))return;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(R[y][x]==='#')mark(x,y);
  tracks.forEach(t=>t.pts.forEach(([x,y])=>mark(x,y)));
  Object.keys(put).forEach(k=>{const[x,y]=k.split(',').map(Number);mark(x,y)});
  if(ex)mark(ex[0],ex[1]); if(st)mark(st[0],st[1]);
  x0=Math.max(0,x0-1);x1=Math.min(W-1,x1+1);y0=Math.max(0,y0-1);y1=Math.min(H-1,y1+1);
  const w=x1-x0+1,h=y1-y0+1, px=x=>(x-x0)*CS+CS/2, py=y=>(y-y0)*CS+CS/2;
  let s=`<svg viewBox="0 0 ${w*CS} ${h*CS}" class="bd"><rect width="${w*CS}" height="${h*CS}" fill="#d9eefc"/>`;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){ if(R[y][x]!=='#')continue;
    s+=`<rect x="${(x-x0)*CS}" y="${(y-y0)*CS}" width="${CS}" height="${CS}" fill="#9d6c49"/>`;
    if(y===0||R[y-1][x]!=='#')s+=`<rect x="${(x-x0)*CS}" y="${(y-y0)*CS}" width="${CS}" height="${CS*0.3}" fill="#64bf4a"/>`}
  if(ex)s+=`<rect x="${(ex[0]-x0)*CS+2}" y="${(ex[1]-y0)*CS+2}" width="${CS-4}" height="${CS-4}" rx="2" fill="none" stroke="#1c2b3a" stroke-width="1.7" stroke-dasharray="2.5 2"/>`;
  tracks.forEach(t=>{ const pts=[]; t.pts.forEach(p=>{const l=pts[pts.length-1];if(!l||l[0]!==p[0]||l[1]!==p[1])pts.push(p)});
    if(pts.length<2)return;
    const d=pts.filter(p=>inb(p[0],p[1])).map(p=>`${px(p[0])},${py(p[1])}`).join(' ');
    s+=`<polyline points="${d}" fill="none" stroke="#fff" stroke-width="4" opacity=".75" stroke-linejoin="round" stroke-linecap="round"${t.dash?' stroke-dasharray="4 3"':''}/>`;
    s+=`<polyline points="${d}" fill="none" stroke="${t.color}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"${t.dash?' stroke-dasharray="4 3"':''}/>`});
  for(const k in put){const[x,y]=k.split(',').map(Number);const[col,ch]=PICT[put[k].p]||['#555','?'];
    s+=`<rect x="${(x-x0)*CS+1}" y="${(y-y0)*CS+1}" width="${CS-2}" height="${CS-2}" rx="3" fill="${col}" stroke="#fff" stroke-width="1.2"/>`;
    s+=`<text x="${px(x)}" y="${py(y)+3.6}" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">${ch}</text>`}
  if(st&&!put[st[0]+','+st[1]])s+=`<circle cx="${px(st[0])}" cy="${py(st[1])}" r="4.8" fill="#fff" stroke="#1c2b3a" stroke-width="1.6"/>`;
  return s+'</svg>';
}
function walk(rows,st,parts){
  const h=rows.map(r=>r.split(''));(parts||[]).forEach(q=>q.c.forEach(([x,y])=>h[y][x]=q.p));
  const u={x:st[0],y:st[1],d:1,fall:0,glide:0,jumped:false,jy:0,seen:new Set(),air:0,kind:'walk',via:null,glideLeft:0};
  const p=[[u.x,u.y]];
  for(let t=0;t<120;t++){const r=stepUnit(h,u,[-9,-9]);p.push([u.x,u.y]);if(r!=='go')break}
  return p;
}
module.exports={board,PICT,walk};
