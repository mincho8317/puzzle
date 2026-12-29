# 게임에 쓰는 글자만 골라 제목·버튼 글꼴을 작게 만든다. 화면 문구가 크게 바뀌면 다시 돌린다
# npm i --no-save @fontsource/jua && pip install fonttools brotli && python3 art/font.py && node art/build.js
import re,glob,subprocess,base64,html
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
t=open('index.html',encoding='utf8').read()
use={ch for ch in t if '가'<=ch<='힣'}|set(map(chr,range(32,127)))|set('·−×→…')
parts=[];got=set();left=set(map(ord,use))
for i,f in enumerate(sorted(glob.glob('node_modules/@fontsource/jua/files/*.woff2'))):
    F=TTFont(f); have=set(F.getBestCmap())&left
    if not have: continue
    left-=have; o=subset.Options(); o.layout_features=[]; o.hinting=False; s=subset.Subsetter(o); s.populate(unicodes=have); s.subset(F); F.flavor=None; p=f'/tmp/jua_p{i}.ttf'; F.save(p); parts.append(p); got|=have
print('글자',len(got),'없음',''.join(map(chr,left)),'조각',len(parts))
M=Merger().merge(parts) if len(parts)>1 else TTFont(parts[0])
for k in ('GSUB','GPOS','GDEF'):
    if k in M: del M[k]
M.flavor='woff2'; M.save('art/jua.woff2'); import os; print(os.path.getsize('art/jua.woff2'))
