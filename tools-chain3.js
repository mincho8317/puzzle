// 조각을 하나 놓을 때마다, 유닛이 그 점프대를 실제로 밟고 의도한 전이가 나는지,
// 그리고 앞서 놓은 조각들이 전부 아직 제 전이를 내는지 돌려본다.
function legOf(l){return l.head+'솟'+l.span+'칸'+(l.raw<0?'아래':l.raw===0?'같음':'위')+'/'+l.obs}
function trace2(g,st,pads,ex){
  const h=g.map(r=>r.slice()); pads.forEach(([x,y])=>h[y][x]='J');
  const u={x:st[0],y:st[1],d:1,fall:0,glide:0,jumped:false,jy:0,seen:new Set(),air:0,kind:'start',via:null,glideLeft:0};
  const fired={}; let cur=null; const pts=[[u.x,u.y]];
  for(let t=0;t<140;t++){
    const onJ=isP(at(h,u.x,u.y+1))&&at(h,u.x,u.y)==='J'&&!u.jumped;
    if(onJ&&!cur){let hd=0;for(let i=1;i<=3;i++){if(!isW(at(h,u.x,u.y-i)))hd=i;else break}
      cur={x0:u.x,y0:u.y,head:hd,fired:false}}
    const r=stepUnit(h,u,ex||[-9,-9]);
    if(cur&&u.kind==='rise')cur.fired=true;
    if(cur&&cur.fired&&isP(at(h,u.x,u.y+1))&&!u.jumped&&u.kind!=='rise'){
      let ho=false,wa=false;const a=Math.min(cur.x0,u.x),b=Math.max(cur.x0,u.x);
      for(let xx=a+1;xx<b;xx++){if(isW(at(h,xx,cur.y0)))wa=true;if(!isP(at(h,xx,cur.y0+1)))ho=true}
      const nx=cur.x0+(u.x>cur.x0?1:-1);
      if(isW(at(h,u.x,cur.y0))||isW(at(h,nx,cur.y0)))wa=true;
      const k=cur.x0+','+cur.y0;
      if(!fired[k])fired[k]={tag:legOf({head:cur.head,span:Math.min(Math.abs(u.x-cur.x0),2),
        raw:cur.y0-u.y,obs:wa&&ho?'벽구멍':wa?'벽':ho?'구멍':'턱'}),land:[u.x,u.y]};
      cur=null;
    }
    pts.push([u.x,u.y]);
    if(r!=='go')return {fired,res:r,end:[u.x,u.y],pts};
  }
  return {fired,res:'t',end:[u.x,u.y],pts};
}
function chain3(seq,sy0){
  const g=blank(); const EMPTY=new Set();
  const sx=0; let sy=sy0, dir=1;
  g[sy+1][sx]='#';
  let cur=[sx,sy]; const pads=[];
  for(let idx=0;idx<seq.length;idx++){
    const tag=seq[idx], base=P[tag]; if(!base)return null;
    const opts=[];
    for(let gap=1;gap<=5;gap++)opts.push([gap,dir,0]);
    for(let gap=1;gap<=5;gap++)opts.push([gap,-dir,1]);
    let ok=false;
    for(const [gap,d2,fold] of opts){ if(ok)break;
      const p=base.dir===d2?base:mirror(base);
      const jx=cur[0]+d2*gap, jy=cur[1];
      if(!inb(jx,jy))continue;
      const g2=g.map(r=>r.slice()); const E2=new Set(EMPTY);
      const way=walkway(g2,E2,cur,d2,jx); if(!way)continue;
      way.forEach(([x,y])=>g2[y][x]='#');
      if(fold){ const wx=cur[0]+dir; if(!inb(wx,cur[1]))continue;
        if(E2.has(wx+','+cur[1]))continue; g2[cur[1]][wx]='#' }
      const st2=stamp(g2,E2,p,jx,jy); if(!st2)continue;
      st2.forEach(([x,y])=>g2[y][x]='#');
      p.empty.forEach(([dx,dy])=>{const x=jx+dx,y=jy+dy;if(inb(x,y))E2.add(x+','+y)});
      way.forEach(([x,y])=>{if(inb(x,y-1))E2.add(x+','+(y-1))});
      const pads2=pads.concat([[jx,jy]]);
      const t=trace2(g2,[sx,sy],pads2,null);
      // 지금까지 놓은 조각이 모두 밟히고 의도한 전이를 내야 한다
      let good=true;
      for(let i=0;i<pads2.length;i++){
        const k=pads2[i][0]+','+pads2[i][1];
        if(!t.fired[k]||t.fired[k].tag!==seq[i]){good=false;break}
      }
      if(!good)continue;
      const land=t.fired[jx+','+jy].land;
      // 하나씩 빼봐서 그래도 같은 데 닿으면 그 조각은 없어도 되는 것이다
      let needed=true;
      for(let i=0;i<pads2.length;i++){
        const sub=pads2.filter((_,k)=>k!==i);
        if(trace2(g2,[sx,sy],sub,land).res==='win'){needed=false;break}
      }
      if(!needed)continue;
      for(let i=0;i<g.length;i++)g[i]=g2[i];
      EMPTY.clear(); E2.forEach(v=>EMPTY.add(v));
      pads.push([jx,jy]); cur=land.slice(); dir=d2;
      const k2=t.pts.findIndex(q=>q[0]===land[0]&&q[1]===land[1]);
      if(k2>=0&&t.pts[k2+1]){ const dd=Math.sign(t.pts[k2+1][0]-land[0]); if(dd)dir=dd }
      ok=true;
    }
    if(!ok)return null;
  }
  const ex=cur.slice();
  if(inb(ex[0],ex[1]+1)&&g[ex[1]+1][ex[0]]!=='#'){
    if(EMPTY.has(ex[0]+','+(ex[1]+1)))return null; g[ex[1]+1][ex[0]]='#' }
  // 출구를 붙인 뒤에도 모든 조각이 제 전이를 내는지 다시 본다
  const t=trace2(g,[sx,sy],pads,ex);
  for(let i=0;i<pads.length;i++){
    const k=pads[i][0]+','+pads[i][1];
    if(!t.fired[k]||t.fired[k].tag!==seq[i])return null;
  }
  if(t.res!=='win')return null;
  for(let i=0;i<pads.length;i++){
    const sub=pads.filter((_,k)=>k!==i);
    if(trace2(g,[sx,sy],sub,ex).res==='win')return null;
  }
  return {g,st:[sx,sy],ex,jcs:pads,EMPTY};
}
