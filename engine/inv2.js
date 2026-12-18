function solveInv2(g0,st,ex,inv0,cap){
  for(let D=0;D<=cap;D++){ const seen=new Set();
    const dfs=(g,pl,left,inv,dk)=>{
      const {r,path}=run(g,st,ex,true);
      if(r==='win')return pl.slice(); if(left===0)return null;
      const kit=Object.keys(inv).filter(k=>inv[k]>0); if(!kit.length)return null;
      for(const s of relevant(g,path,kit)){
        let ok=true; for(const[cx,cy]of s.c){ if(g[cy][cx]!=='.'){ok=false;break} }
        if(!ok)continue;
        const ent=s.p+s.c.map(c=>c[0]+'_'+c[1]).join(';');
        const k=dk.concat(ent).sort().join('|'); if(seen.has(k))continue; seen.add(k);
        const h=g.map(r2=>r2.slice()); for(const[cx,cy]of s.c)h[cy][cx]=s.p;
        inv[s.p]--; pl.push(s); dk.push(ent);
        const r2=dfs(h,pl,left-1,inv,dk);
        dk.pop(); pl.pop(); inv[s.p]++;
        if(r2)return r2 }
      return null };
    const r=dfs(g0.map(a=>a.slice()),[],D,{...inv0},[]); if(r)return r }
  return null;
}
