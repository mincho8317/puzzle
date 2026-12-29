# 정지 그림이 꼭 맞게 들어갈 틀을 잰다. 발은 바닥(1064)에 맞춘다
import json,glob,io,os,subprocess
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from PIL import Image
from playwright.sync_api import sync_playwright
o=json.loads(subprocess.check_output(['node','-e',"const {rigs}=require('./art/sets'),{RK,RIGF}=require('./art/sets/rigs');const o={};for(const k in rigs)o[k]=RK.put(rigs[k].m,rigs[k].p,RIGF[k](1.1,.24,0,0,0,0)).replace(/@/g,'s');console.log(JSON.stringify(o))"],cwd=R))
B={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0]); q=b.new_page(viewport={'width':840,'height':990})
    for k,s in o.items():
        q.set_content('<body style="margin:0"><svg viewBox="-300 -420 1680 1980" width="840" height="990">'+s+'</svg>'); x=Image.open(io.BytesIO(q.screenshot(omit_background=True))).convert('RGBA').split()[3].getbbox(); l,t,r,m=[v*2 for v in x]; l-=300; r-=300; t-=420; m-=420; m=max(m,1060)
        B[k]=f'{l-8} {t-8} {r-l+16} {m-t+12}'
    b.close()
json.dump(B,open(R+'/art/sets/box.json','w'),indent=1); print(B)
