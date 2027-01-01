# 첫 화면 로고. python3 art/logo.py → art/logo-base.svg, art/logo-pang.svg, 그다음 node art/build.js
# 튀어 오른 '팡' 조각은 달리기 연출에서 따로 덜컥거리므로 그림을 나눈다. 자리는 640×348 짜리 그림판 기준 (index.html 의 LG 와 같다)
# npm i --no-save @fontsource/jua && pip install fonttools brotli
import glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
FS=[TTFont(f) for f in sorted(glob.glob('node_modules/@fontsource/jua/files/*.woff2'))]
DK='#4a2118'; H=74; N=[0]
def glyph(ch,size):      # 글자 외곽선. 상자 가운데가 (0,0)
    for F in FS:
        c=F.getBestCmap()
        if ord(ch) in c:
            gs=F.getGlyphSet(); g=gs[c[ord(ch)]]; b=BoundsPen(gs); g.draw(b); x0,y0,x1,y1=b.bounds; k=size/F['head'].unitsPerEm
            p=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')); g.draw(TransformPen(p,(k,0,0,-k,-(x0+x1)/2*k,(y0+y1)/2*k)))
            return p.getCommands(),(x1-x0)*k,(y1-y0)*k,g.width*k,(y0+y1)/2*k
def edge(T,d,w,dy): s=f'd="{d}" fill="{DK}" stroke="{DK}" stroke-width="{w}" stroke-linejoin="round"'; return f'<path transform="translate(0 {dy}) {T}" {s}/><path transform="{T}" {s}/>'
def letter(ch,x,y,size=104,rot=0):
    d,w,h,_,_=glyph(ch,size); N[0]+=1; i=f'g{N[0]}'; T=f'translate({x} {y}) rotate({rot})'; l,t=-w/2-4,-h/2-4; W,Q=w+8,h+8
    return edge(T,d,15,6)+f'<clipPath id="{i}"><path d="{d}"/></clipPath><g transform="{T}"><path d="{d}" fill="#fffdf6"/><path clip-path="url(#{i})" d="M{l:.1f} {t:.1f}h{W*.36:.1f}L{l+W*.1:.1f} {t+Q:.1f}H{l:.1f}z" fill="#ecdcc0"/></g>'
def shape(w,l,r,h=H):    # 오른쪽은 볼록, 왼쪽은 그만큼 오목
    a=w/2; q=15
    R=f'V-17C{a+4} -14 {a+7} -24 {a+21} -21C{a+40} -18 {a+40} 18 {a+21} 21C{a+7} 24 {a+4} 14 {a} 17' if r else ''
    L=f'V17C{-a+4} 14 {-a+7} 24 {-a+21} 21C{-a+40} 18 {-a+40} -18 {-a+21} -21C{-a+7} -24 {-a+4} -14 {-a} -17' if l else ''
    return f'M{-a+q} {-h}H{a-q}Q{a} {-h} {a} {-h+q}{R}V{h-q}Q{a} {h} {a-q} {h}H{-a+q}Q{-a} {h} {-a} {h-q}{L}V{-h+q}Q{-a} {-h} {-a+q} {-h}z'
def tile(x,y,w,l,r,soil=True,rot=0):
    c,sh=('#d9925a','#b56f40') if soil else ('#ff6b57','#d9443a')
    N[0]+=1; i=f't{N[0]}'; d=shape(w,l,r); T=f'translate({x} {y}) rotate({rot})'; a=w/2
    g=f'<path d="M{-a} {-H}h{w*.36:.0f}L{-a+w*.1:.0f} {H}H{-a}z" fill="{sh}"/><path d="M{-a} {H-15}H{a+45}V{H}H{-a}z" fill="{sh}"/>'
    if soil:
        n=round(w/24); u=w/n; g+=''.join(f'<ellipse cx="{p}" cy="{q}" rx="{s}" ry="{s*.7:.1f}" fill="{sh}"/>' for p,q,s in ((a-13,-26,6),(-a+48,H-24,5),(a-20,H-26,7)))
        g+=f'<path d="M{-a} {-H}H{a}V{-H+21}'+''.join(f'q{-u/2:.1f} 15 {-u:.1f} 0' for _ in range(n))+f'z" fill="#4fa935"/><path d="M{-a} {-H}H{a}V{-H+11}H{-a}z" fill="#8ade5c"/>'
    else: g+=f'<path d="M{a-46} {-H+10}h34l-5 13h-34z" fill="#fff" opacity=".55"/>'
    return (f'<path transform="translate(0 13) {T}" d="{d}" fill="{DK}" stroke="{DK}" stroke-width="11" stroke-linejoin="round"/>',
      f'<path transform="{T}" d="{d}" fill="{c}"/><clipPath id="{i}"><path d="{d}"/></clipPath><g transform="{T}"><g clip-path="url(#{i})">{g}</g></g><path transform="{T}" d="{d}" fill="none" stroke="{DK}" stroke-width="10" stroke-linejoin="round"/>')
def line(s,cx,y,size,c):
    G=[(ch,None if ch==' ' else glyph(ch,size)) for ch in s]; ad=lambda g:g[3] if g else size*.3; x=cx-sum(ad(g) for _,g in G)/2; o=''
    for _,g in G:
        if g: o+=f'<path transform="translate({x+ad(g)/2:.1f} {y-g[4]:.1f})" d="{g[0]}" fill="{c}"/>'
        x+=ad(g)
    return o
svg=lambda b:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 348">{b}</svg>'
Y=214; W=146; X=232      # X 는 튀어 오르는 '팡' 조각과 그 빈자리
hole=f'<path transform="translate({X} {Y})" d="{shape(W,1,1)}" fill="#2a2e63" opacity=".17"/><path transform="translate({X} {Y})" d="{shape(W-16,1,1,H-8)}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="13 12" stroke-linecap="round" opacity=".95"/>'
P=[tile(84,Y,150,0,1),tile(378,Y,W,1,1),tile(541,Y,180,1,0)]
# 글자는 제각각 기울어 갈팡질팡해 보이게 한다
base=hole+''.join(p[0] for p in P)+''.join(p[1] for p in P[::-1])+letter('길',80,Y+11,110,-5)+letter('질',384,Y+11,110,7)+letter('팡',549,Y+11,110,-8)
# 아래에 걸린 팻말
S='M196 288H444Q456 288 456 300V326Q456 338 444 338H196Q184 338 184 326V300Q184 288 196 288z'
base+=edge('translate(0 0)',S,10,5)+f'<path d="{S}" fill="#ffc933"/><path d="M196 288H250L236 338H196Q184 338 184 326V300Q184 288 196 288z" fill="#f5a524"/>'+line('Way, Please!',320,325,38,DK)
open('art/logo-base.svg','w').write(svg(base))
m=tile(X,124,W,1,1,False,-12); open('art/logo-pang.svg','w').write(svg(m[0]+m[1]+letter('팡',X+2,126,110,-16)))
