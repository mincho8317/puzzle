// 기믹도 유닛이 선 자리에서 지어준다
function lay(g,x0,x1,y){            // y줄을 비우고 그 밑에 바닥
  for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++){
    if(!inb4(x,y)||!inb4(x,y+1)){note('기믹: 바닥 깔 자리가 틀 밖');return false}
    if(g[y][x]==='#'){note('기믹: 바닥 깔 줄에 지형이 있음');return false}
    if(g[y+1][x]!=='#')g[y+1][x]='#';
  } return true;
}
function air(g,x0,x1,y){            // y줄이 비어 있어야 한다
  for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++){
    if(!inb4(x,y)){note('기믹: 날아갈 길이 틀 밖');return false}
    if(g[y][x]==='#'){note('기믹: 날아갈 길이 지형에 막힘');return false}
  } return true;
}
function dig(g,x0,x1,y){           // 날아가는 구간 밑을 파낸다
  for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++){
    if(!inb4(x,y+1)){note('기믹: 팔 자리가 틀 밖');return false}
    g[y+1][x]='.';
  } return true;
}
const G2={};
// 날아가다 계단에 멈춘다 — 대포 · 멀리 계단 · 그 뒤 벽
G2['날아가다 계단에 멈춘다']=(g,c,w,d)=>{const [x,y]=g&&c; const h=g.map(r=>r.slice());
  if(!lay(h,x,x,y)){note('기믹[날아가다 계단에 멈] 조건1');return null}
  if(d<3){note('기믹: 날아갈 거리가 너무 짧다');return null}
  if(!air(h,x+w,x+(d-1)*w,y)){note('기믹[날아가다 계단에 멈] 조건2');return null}
  if(!dig(h,x+w,x+(d-2)*w,y)){note('기믹: 못 팜');return null}
  const sx2=x+d*w, wx=x+(d+1)*w;
  if(!inb4(wx,y-1)||!inb4(sx2,y-1)){note('기믹[날아가다 계단에 멈] 조건3');return null}
  if(!lay(h,sx2-w,wx,y)){note('기믹[날아가다 계단에 멈] 조건4');return null}
  if(h[y][wx]==='#'){note('기믹[날아가다 계단에 멈] 조건5');return null} h[y][wx]='#';
  if(h[y-1][wx]==='#'||h[y-1][sx2]==='#'){note('기믹[날아가다 계단에 멈] 조건6');return null}
  return {g:h,pieces:[{p:'CH',c:[[x,y]]},{p:'S',c:[[sx2,y]]}],land:[wx,y-1]};
};
// 날아가다 블록에 튕긴다 — 대포 · 멀리 블록 · 튕겨 돌아온다
G2['날아가다 블록에 튕긴다']=(g,c,w,d,e)=>{const [x,y]=c; const h=g.map(r=>r.slice());
  // 대포가 유일하게 필요하려면 구덩이가 둘 이상이어야 한다
  // 하나면 다리가 메우고, 한두 칸이면 점프대가 건넌다
  if(d<7){note('기믹: 구덩이 둘을 낼 거리가 안 된다');return null}
  if(!lay(h,x,x,y))return null;
  const bx=x+d*w, land=x+(d-1)*w;
  if(!inb4(bx,y)||!inb4(land,y+1)){note('기믹: 블록 자리가 틀 밖');return null}
  if(!air(h,x+w,x+(d-1)*w,y))return null;
  // 구덩이 둘 — 가운데 섬 하나를 남긴다
  const mid=x+Math.floor(d/2)*w;
  for(let k=1;k<=d-1;k++){const px=x+k*w;
    if(!inb4(px,y+1)){note('기믹: 팔 자리가 틀 밖');return null}
    h[y+1][px]=(px===mid)?'#':'.';
  }
  if(h[y+1][land]!=='#')h[y+1][land]='#';       // 튕겨 내려설 자리
  if(h[y][bx]==='#'){note('기믹: 블록 자리가 막힘');return null}
  if(inb4(bx+w,y)&&h[y][bx+w]==='#'){note('기믹: 블록 양옆이 막힘');return null}
  // 튕긴 뒤 한 칸 걸어가 빠지는 기둥 아래에만 받침 — 맨몸은 더 앞에서 빠진다
  const fall=x+(d-2)*w;
  if(fall===mid){note('기믹: 빠질 기둥이 섬과 겹침');return null}
  const fy=y+1+(e||2);                      // 떨어지는 깊이를 상황에 맞춰 고른다
  if(!inb4(fall,fy+1)){note('기믹: 받침 자리가 틀 밖');return null}
  for(let yy=y+1;yy<=fy;yy++) if(h[yy][fall]==='#'){note('기믹: 떨어질 길이 막힘');return null}
  h[fy+1][fall]='#';
  return {g:h,pieces:[{p:'CH',c:[[x,y]]},{p:'K',c:[[bx,y]]}],land:[fall,fy]};
};
// 날아가다 수직대포에 올라탄다 — 대포 · 멀리 수직대포 · 위로
G2['날아가다 수직대포에 올라탄다']=(g,c,w,d,up)=>{const [x,y]=c; const h=g.map(r=>r.slice());
  if(!lay(h,x,x,y)){note('기믹[날아가다 수직대포에] 조건1');return null}
  if(d<3){note('기믹: 날아갈 거리가 너무 짧다');return null}
  if(!air(h,x+w,x+(d-1)*w,y)){note('기믹[날아가다 수직대포에] 조건2');return null}
  if(!dig(h,x+w,x+(d-1)*w,y)){note('기믹: 못 팜');return null}
  const vx=x+d*w;
  if(!inb4(vx,y)||!inb4(vx,y+1)){note('기믹[날아가다 수직대포에] 조건3');return null}
  if(h[y][vx]==='#'){note('기믹[날아가다 수직대포에] 조건4');return null} if(h[y+1][vx]!=='#')h[y+1][vx]='#';
  const ty=y-up;
  if(!inb4(vx,ty-1)){note('기믹[날아가다 수직대포에] 조건5');return null}
  for(let yy=y-1;yy>=ty;yy--) if(h[yy][vx]==='#'){note('기믹[날아가다 수직대포에] 조건6');return null}
  if(h[ty-1][vx]==='#'){note('기믹[날아가다 수직대포에] 조건7');return null} h[ty-1][vx]='#';          // 천장
  return {g:h,pieces:[{p:'CH',c:[[x,y]]},{p:'CV',c:[[vx,y]]}],land:[vx,y]};
};
// 점프대를 지나쳐 날아간다 — 대포 · 지나칠 점프대 · 그 뒤 벽 · 돌아와 밟는다
G2['점프대를 지나쳐 날아간다']=(g,c,w,d,e)=>{const [x,y]=c; const h=g.map(r=>r.slice());
  // 대포가 유일하게 필요하려면 구덩이가 둘 이상 — 날아가는 구간을 섬으로 쪼갠다
  if(d<5){note('기믹: 구덩이 둘을 낼 거리가 안 된다');return null}
  if(!lay(h,x,x,y))return null;
  const jx=x+d*w, wx=x+(d+e)*w, lx=x+(d+e-1)*w;
  if(!inb4(wx,y)||!inb4(jx,y+1)){note('기믹: 자리가 틀 밖');return null}
  if(!air(h,x+w,x+(d+e-1)*w,y))return null;
  const mid=x+Math.floor(d/2)*w;
  for(let k=1;k<=d-1;k++){const px=x+k*w;
    if(!inb4(px,y+1)){note('기믹: 팔 자리가 틀 밖');return null}
    h[y+1][px]=(px===mid)?'#':'.';
  }
  if(!lay(h,jx,lx,y))return null;              // 점프대와 그 너머는 바닥
  if(h[y][wx]==='#'){note('기믹: 벽 자리가 막힘');return null}
  h[y][wx]='#';
  // 튕겨 돌아와 점프대를 밟고 솟는다 — 그 착지를 출구로
  const back=jx-w;
  if(!inb4(back,y)){note('기믹: 돌아갈 자리가 없음');return null}
  return {g:h,pieces:[{p:'CH',c:[[x,y]]},{p:'J',c:[[jx,y]]}],land:[lx,y]};
};
// 블록에 막혀 낮게 솟는다 — 점프대 · 머리 위 블록
G2['블록에 막혀 낮게 솟는다']=(g,c,w,hgt)=>{const [x,y]=c; const h=g.map(r=>r.slice());
  if(!lay(h,x,x,y)){note('기믹[블록에 막혀 낮게 ] 조건1');return null}
  const by=y-hgt;
  if(!inb4(by,0)||!inb4(x,by)){note('기믹[블록에 막혀 낮게 ] 조건2');return null}
  if(h[by][x]==='#'){note('기믹[블록에 막혀 낮게 ] 조건3');return null}
  if(inb4(x+1,by)&&h[by][x+1]==='#'){note('기믹[블록에 막혀 낮게 ] 조건4');return null}
  if(inb4(x-1,by)&&h[by][x-1]==='#'){note('기믹[블록에 막혀 낮게 ] 조건5');return null}
  const lx=x+w;
  if(!inb4(lx,y)||!lay(h,lx,lx,y-hgt+1)){note('기믹[블록에 막혀 낮게 ] 조건6');return null}
  return {g:h,pieces:[{p:'J',c:[[x,y]]},{p:'K',c:[[x,by]]}],land:[lx,y-hgt+1]};
};
// 다리를 뚫고 올랐다 다리에 앉는다 — 수직대포 · 위에 다리 · 더 위에 천장
G2['다리를 뚫고 올랐다 다리에 앉는다']=(g,c,w,hb,ch)=>{const [x,y]=c; const h=g.map(r=>r.slice());
  if(!lay(h,x,x,y)){note('기믹[다리를 뚫고 올랐다] 조건1');return null}
  const yb=y-hb, yc=yb-(ch+1);
  if(!inb4(x,yb)||!inb4(x,yc)||yc<0){note('기믹[다리를 뚫고 올랐다] 조건2');return null}
  for(let yy=y-1;yy>yc;yy--) if(h[yy][x]==='#'){note('기믹[다리를 뚫고 올랐다] 조건3');return null}
  if(!inb4(x-1,yb)||!inb4(x+1,yb)){note('기믹[다리를 뚫고 올랐다] 조건4');return null}
  if(h[yb][x-1]==='#'||h[yb][x+1]==='#'){note('기믹[다리를 뚫고 올랐다] 조건5');return null}
  h[yb][x-1]='#'; h[yb][x+1]='#';                       // 구덩이 양끝 벽
  if(h[yc][x]==='#'){note('기믹[다리를 뚫고 올랐다] 조건6');return null} h[yc][x]='#';          // 천장
  if(!inb4(x,yb-1)||h[yb-1][x]==='#'){note('기믹[다리를 뚫고 올랐다] 조건7');return null}
  return {g:h,pieces:[{p:'CV',c:[[x,y]]},{p:'D',c:[[x,yb]]}],land:[x,yb-1]};
};
// 다리는 점프대를 막지 않는다 — 점프대 · 위에 다리 · 뚫고 솟았다 그 위에 선다
G2['다리는 점프대를 막지 않는다']=(g,c,w,hb,gap)=>{const [x,y]=c; const h=g.map(r=>r.slice());
  if(!lay(h,x,x,y))return null;
  const yb=y-hb;
  gap=Math.max(2,gap||2);
  const bx=x+gap*w;                      // 다리는 점프대에서 두 칸 이상 떨어뜨린다
  const lw=bx-w, rw=bx+w;
  if(!inb4(bx,yb)||!inb4(lw,yb)||!inb4(rw,yb)){note('기믹: 다리 자리가 틀 밖');return null}
  if(lw===x||rw===x){note('기믹: 받침 벽이 점프대 위에 온다');return null}
  if(h[yb][bx]==='#'||h[yb][lw]==='#'||h[yb][rw]==='#'){note('기믹: 다리 자리가 막힘');return null}
  // 점프대가 솟는 기둥은 비어 있어야 한다 — 받침 벽이 그 위에 오면 안 된다
  for(let yy=y-1;yy>=yb-2;yy--){ if(!inb4(x,yy)){note('기믹: 솟을 공간이 틀 밖');return null}
    if(h[yy][x]==='#'){note('기믹: 솟는 길이 막힘');return null} }
  h[yb][lw]='#'; h[yb][rw]='#';
  if(!inb4(bx,yb-1)||h[yb-1][bx]==='#'){note('기믹: 다리 위가 막힘');return null}
  return {g:h,pieces:[{p:'J',c:[[x,y]]},{p:'D',c:[[bx,yb]]}],land:[bx,yb-1]};
};
// 쏘아올려지다 수평대포에 올라탄다 — 수직대포 · 위에 다리 · 그 위에 수평대포
G2['쏘아올려지다 수평대포에 올라탄다']=(g,c,w,hb,d)=>{const [x,y]=c; const h=g.map(r=>r.slice());
  if(!lay(h,x,x,y)){note('기믹[쏘아올려지다 수평대] 조건1');return null}
  const yb=y-hb, yc=yb-1;
  if(!inb4(x,yb)||!inb4(x,yc)||yc<1){note('기믹[쏘아올려지다 수평대] 조건2');return null}
  for(let yy=y-1;yy>=yc;yy--) if(h[yy][x]==='#'){note('기믹[쏘아올려지다 수평대] 조건3');return null}
  if(!inb4(x-1,yb)||!inb4(x+1,yb)){note('기믹[쏘아올려지다 수평대] 조건4');return null}
  if(h[yb][x-1]==='#'||h[yb][x+1]==='#'){note('기믹[쏘아올려지다 수평대] 조건5');return null}
  h[yb][x-1]='#'; h[yb][x+1]='#';
  if(!air(h,x+w,x+(d-1)*w,yc)){note('기믹[쏘아올려지다 수평대] 조건6');return null}
  const wx=x+d*w;
  if(!inb4(wx,yc)||!inb4(wx,yc+1)){note('기믹[쏘아올려지다 수평대] 조건7');return null}
  if(h[yc][wx]==='#'){note('기믹[쏘아올려지다 수평대] 조건8');return null}
  h[yc][wx]='#';                                        // 날아가 부딪힐 벽
  const lx=x+(d-1)*w;
  if(!inb4(lx,yc+1)){note('기믹[쏘아올려지다 수평대] 조건9');return null} if(h[yc+1][lx]!=='#')h[yc+1][lx]='#';
  return {g:h,pieces:[{p:'CV',c:[[x,y]]},{p:'D',c:[[x,yb]]},{p:'CH',c:[[x,yc]]}],land:[lx,yc]};
};
