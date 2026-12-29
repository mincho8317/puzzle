// 스킨 그림. 아직 게임에 넣지 않은 시안
const items=require('./items'),{svg}=require('./lib'),{hero,A}=require('./hero');
const hsl=h=>{const[r,g,b]=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255),x=Math.max(r,g,b),n=Math.min(r,g,b);return (x+n)/2};
const hex=(h,s,l)=>{const a=s*Math.min(l,1-l);return [0,8,4].map(k=>{const q=(k+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(q-3,9-q,1)))).toString(16).padStart(2,'0')}).join('')};
// 색 묶음: 색상, 진하기, 그늘로 갈수록 옮겨 갈 색상, 밝기 조절
const TONE={mint:['민트',165,.52,25,.02],berry:['딸기',346,.82,-14,.04],lemon:['레몬',45,.95,-20,-.02],grape:['포도',266,.62,-12,0]};
// 설비마다 물들일 색. 쇠·나무·금색 부분은 그대로 둔다
const PART={J:'ffc795 fb8a3c e8742c cf5a22 a5411b',CH:'ffb3c2 f2587a c5344f a3264a 7d1b3c d8557a',CV:'b8fbf6 2fc9cb 1a9fa8 137f8b 0d626f 4fb6bf',S:'a5d0ff 7db4f7 4b8ff0 3f81e3 3473d4',K:'dfe6f4 b3bfd8 a0adc8 8b99b9 73819f 65728f 7886a6',D:'ecd9ff c591fb b57cf2 9a60da 8d52cf 6d3aa8 5a2d90 4b2478'};
const USE={J:['mint','berry','grape'],S:['mint','berry','lemon'],K:['mint','berry','lemon'],D:['mint','berry','lemon'],CH:['mint','lemon','grape'],CV:['berry','lemon','grape']};
const dye=(p,t)=>{const[,h,s,sh,dl]=TONE[t];return items['img-'+p].replace(new RegExp('#('+PART[p].split(' ').join('|')+')','g'),(m,c)=>{const l=hsl(c);return '#'+hex((h+sh*Math.max(0,.62-l)*2.2+360)%360,l>.85?Math.min(1,s+.1):s,Math.min(.95,l+dl+(p==='CV'?.1:0)))})};
const out={};for(const p in USE)for(const t of USE[p])out[p+'-'+t]=dye(p,t);
out['unit-chef']=svg('156 -4 768 1068',()=>hero({...A,chef:1,boot:['#4b5a78','#3b4763','#2f3850','#8a9bbd'],sole:'#2b2c40',dark:'#343b55',top:['#fff6ea','#e0cbca'],cuff:['#f5f7ff','#d9cdd8'],pants:['#5c6b8c','#465272'],hem:['#7384a8','#5c6b8c'],belt:'#3a4059'}));
module.exports={skins:out,TONE,USE};
