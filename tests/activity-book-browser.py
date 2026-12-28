"""Run from repo root with Python Playwright and Chromium. All requests stay local."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 p=b.new_page(viewport={"width":375,"height":830})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 from pathlib import Path
 from urllib.parse import urlparse
 def serve(route):
  file=Path(urlparse(route.request.url).path[1:] or "index.html")
  if file.resolve().is_relative_to(Path.cwd()) and file.is_file():route.fulfill(path=file)
  else:route.fulfill(status=404,body="")
 p.route("**/*",serve)
 p.goto('http://127.0.0.1:8787/')
 p.evaluate("document.querySelector('#mqWelcome button:last-child')?.click()")
 p.locator('#guestPractice').click(timeout=3000)
 p.evaluate("""async()=>{const [a,b,c,d]=await Promise.all(['question-bank','question-bank-b','substrand-bank','substrand-bank-b'].map(async n=>(await (await fetch('/data/'+n+'.json')).json()).questions));bank=a.map((q,i)=>({...q,alternate:b[i]}));focused=c.map((q,i)=>({...q,alternate:d[i]}))}""")
 p.set_default_timeout(3500)
 for width in [360,768,1280]:
  p.set_viewport_size(dict(width=width,height=900))
  result=p.evaluate("""async width=>{
   const stats={},errors=[],counts={};let index=0;
   const panel=document.querySelector('#question').closest('.question-pair');
   for(const q of [...bank,...focused]){
    for(const variant of ['game','test']){
     if(width!==360&&index++%7)continue;
     const item=MQPictures.student(variant==='game'?q:q.alternate);
     mode=variant;items=[item];pos=0;render();await Promise.resolve();
     const graphic=panel.querySelector('.mq-art, #questionVisual>svg,#questionVisual>img,#answers svg,.mq-sample,.picture-data');
     const stat=stats[q.grade]??=[0,0];stat[0]++;if(graphic)stat[1]++;
     if(graphic){const k=graphic.dataset.model||graphic.tagName;counts[k]=(counts[k]||0)+1}
     if(panel.querySelector(".mq-grid").getBoundingClientRect().top<panel.querySelector(".mq-stem").getBoundingClientRect().bottom||panel.querySelectorAll('.mq-head').length!==1||panel.querySelectorAll('#answers>button').length!==item.options.length||panel.scrollWidth>panel.clientWidth+2||panel.querySelector('.mq-solution')||panel.querySelectorAll('.mq-tools').length!==1)errors.push(q.qid);
    }
   }
   return [stats,counts,errors.length,errors.slice(0,10)]
  }""",width)
  print(width,result,flush=True)
  assert result[2]==0, result[3]
  if width==360: assert sum(v[0] for v in result[0].values())==5720
 assert not errors,errors
 b.close()
