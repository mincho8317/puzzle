// 사람처럼 풀어본다. 두 가지 방식으로.
//   탐욕   — 유닛이 도착점에 가장 가까워지는 자리에 놓는다. 막히면 되돌려 다음 후보.
//   두수앞 — 한 수 놓고 그다음 수까지 내다본 뒤 고른다.
//   node engine/make.js engine/play.js
const html=fs.readFileSync(ENG+'/../index.html','utf8');
const body=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=body.slice(body.indexOf('const BASE_STAGES=['));
const STG=eval(src.slice(0,src.indexOf('\n]\n')+3).replace('const BASE_STAGES=',''));
const course=DATA('course.json');
const C1R={c:'CH',v:'CV'};
const PR=r=>{const o=[];for(let i=0;i<r.length;i++)o.push(C1R[r[i]]||r[i]);return o};
const PN={J:'점프대',D:'다리',S:'계단',K:'블록',CH:'수평대포',CV:'수직대포'};
function moves(g,st,ex,left){
  const t=trace6(g.map(z=>z.slice()),st,ex);
  const base=(t.pts||[]).map(p=>p.join(',')).join(' ');
  const seen=t.pts||[];
  const nr=(x,y)=>seen.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<=1);
  const out=[];
  for(const p in left){ if(left[p]<=0)continue;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(!nr(x,y))continue;
      const h=g.map(z=>z.slice());
      const L=legal(h,x,y,p); if(!L)continue;
      if(Array.isArray(L))L.forEach(([a,b])=>h[b][a]=p); else h[y][x]=p;
      const t2=trace6(h.map(z=>z.slice()),st,ex);
      const pts=t2.pts||[];
      if(pts.map(q=>q.join(',')).join(' ')===base)continue;
      const near=Math.min(...pts.map(q=>Math.abs(q[0]-ex[0])+Math.abs(q[1]-ex[1])));
      out.push({p,c:Array.isArray(L)?L:[[x,y]],g:h,win:t2.res==='win',near,len:pts.length});
    } }
  return out;
}
function play(s,look){
  const g0=s.g.map(PR);
  let tried=0, undo=0, best=null;
  const seenState=new Set();
  const go=(g,left,used,depth)=>{
    if(best)return;
    if(depth>s.min+2)return;
    let ms=moves(g,s.s,s.e,left);
    ms.forEach(m=>{ m.score=m.near*100-m.len;
      if(look>1&&!m.win){ const nf=Object.assign({},left); nf[m.p]--;
        const nx=moves(m.g,s.s,s.e,nf);
        m.score=(nx.length?Math.min(...nx.map(q=>q.near)):m.near)*100-m.len; } });
    ms.sort((a,b)=>a.score-b.score);
    for(const m of ms){
      tried++;
      if(m.win){ best={used:used.concat([m]),tried,undo}; return }
      const key=m.g.map(r=>r.join('')).join('|');
      if(seenState.has(key))continue; seenState.add(key);
      const nf=Object.assign({},left); nf[m.p]--;
      go(m.g,nf,used.concat([m]),depth+1);
      if(best)return;
      undo++;
    }
  };
  go(g0,Object.assign({},s.give),[],1);
  return best?{...best,ok:true}:{ok:false,tried,undo};
}
// 95개를 전부 탐욕으로 풀어본다
const rows=[];
STG.forEach((s,i)=>{
  const kind=(course[i]&&course[i].kind)||('설비'+s.min);
  const r=play(s,1);
  rows.push({no:i+1,kind,min:s.min,ok:r.ok,tried:r.tried,undo:r.undo});
});
const by={}; rows.forEach(r=>{(by[r.kind]=by[r.kind]||[]).push(r)});
console.log('= 탐욕(도착점에 가장 가까워지는 자리에 놓기)으로 풀어본 결과 =');
for(const k in by){const a=by[k];
  const z=a.filter(r=>r.undo===0).length;
  console.log('  '+k.padEnd(5)+' '+String(a.length).padStart(3)+'개 — 한 번도 안 되돌리고 풀림 '+String(z).padStart(3)
   +'개 ('+Math.round(z/a.length*100)+'%)  되돌림 중앙값 '
   +a.map(r=>r.undo).sort((x,y)=>x-y)[Math.floor(a.length/2)]);}
const Z=rows.filter(r=>r.undo===0).length;
console.log('\n전체 '+rows.length+'개 중 한 번도 안 되돌리고 풀리는 판 '+Z+'개 ('+Math.round(Z/rows.length*100)+'%)');
console.log('되돌림 0회인 판 번호: '+rows.filter(r=>r.undo===0).map(r=>r.no).join(' '));
console.log('\n되돌림이 많은 10개');
rows.slice().sort((a,b)=>b.undo-a.undo).slice(0,10)
  .forEach(r=>console.log('  #'+String(r.no).padStart(3)+' '+r.kind.padEnd(5)+' 최소해 '+r.min+'  되돌림 '+r.undo));
