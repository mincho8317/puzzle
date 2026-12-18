// 유닛이 선 자리에서 그 설비가 필요한 지형을 지어준다
// 반환: {g, piece:{p,c}, land} 또는 null
function attachS(g,cur,way,k){            // 계단 — 앞에 벽을 세우고 그 앞에 계단
  const [x,y]=cur, g2=g.map(r=>r.slice());
  for(let i=0;i<=k;i++){const px=x+i*way;
    if(!inb4(px,y)||!inb4(px,y+1))return null;
    if(g2[y][px]==='#')return null;
    if(g2[y+1][px]!=='#')g2[y+1][px]='#'}
  const wx=x+(k+1)*way, sx2=x+k*way;
  if(!inb4(wx,y)||!inb4(wx,y-1))return null;
  if(g2[y][wx]==='#')return null;
  g2[y][wx]='#';                                   // 넘어야 할 한 칸 벽
  if(g2[y-1][wx]==='#'||g2[y-1][sx2]==='#')return null;
  return {g:g2,piece:{p:'S',c:[[sx2,y]]},land:[wx,y-1]};
}
function attachD(g,cur,way,a,p){          // 다리 — 앞에 구덩이를 파고 건너편에 바닥
  const [x,y]=cur, g2=g.map(r=>r.slice());
  for(let i=0;i<=a;i++){const px=x+i*way;
    if(!inb4(px,y+1))return null;
    if(g2[y][px]==='#')return null;
    if(g2[y+1][px]!=='#')g2[y+1][px]='#'}
  const pit=[];
  for(let i=1;i<=p;i++){const px=x+(a+i)*way;
    if(!inb4(px,y)||!inb4(px,y+1))return null;
    if(g2[y+1][px]==='#'||g2[y][px]==='#')return null;
    pit.push([px,y+1])}
  const fx=x+(a+p+1)*way;
  if(!inb4(fx,y)||!inb4(fx,y+1))return null;
  if(g2[y][fx]==='#')return null;
  g2[y+1][fx]='#';                                 // 건너편 바닥
  return {g:g2,piece:{p:'D',c:pit},land:[fx,y]};
}
function attachK(g,cur,way,k){            // 블록 — 앞에 놓아 되돌려 보낸다
  const [x,y]=cur, g2=g.map(r=>r.slice());
  for(let i=0;i<=k;i++){const px=x+i*way;
    if(!inb4(px,y+1))return null;
    if(g2[y][px]==='#')return null;
    if(g2[y+1][px]!=='#')g2[y+1][px]='#'}
  const bx=x+(k+1)*way;
  if(!inb4(bx,y)||g2[y][bx]==='#')return null;
  if(inb4(bx+way,y)&&g2[y][bx+way]==='#')return null;   // 블록은 양옆이 비어야 한다
  return {g:g2,piece:{p:'K',c:[[bx,y]]},land:[x,y]};    // 되돌아온 자리
}
