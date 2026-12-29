import os
from playwright.sync_api import sync_playwright
import http.server,threading
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 p=browser.new_page()
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
 requests=[]
 p.on('request',lambda r:requests.append(r.url) if 'cpea-review.json' in r.url else None)
 p.goto('http://127.0.0.1:'+str(server.server_port),wait_until='domcontentloaded')
 p.wait_for_function('typeof mqOpenSection==="function"',timeout=4000)
 for state in ['student','guest','individual']:
  p.evaluate("""state=>{
   const el=id=>document.getElementById(id);
   el('loginView').classList.toggle('hidden',state!=='guest');
   el('loginView').classList.toggle('guest-open',state==='guest');
   el('workspace').classList.toggle('hidden',state==='guest');
   el('studentView').classList.toggle('hidden',state!=='student');
   el('teacherView').classList.add('hidden');
  }""",state)
  for g in ['K','1','2','3','4','5','6','2']:
   count=len(requests)
   p.evaluate("""([state,g])=>{
    const individual=state==='individual',el=document.getElementById(individual?'skillGrade':'grade');
    el.value=individual?g:g==='K'?'Kindergarten':'Grade '+g;
    el.dispatchEvent(new Event('change',{bubbles:true}));
    mqOpenSection('review');
   }""",[state,g])
   if g in ['5','6']:
    p.wait_for_function("!document.getElementById('reviewStart').disabled",timeout=3000)
    assert p.locator('#reviewGrade').input_value()==g and p.locator('#reviewGrade').is_disabled()
    p.locator('#reviewStart').evaluate('el=>el.click()')
    assert 'Grade '+g in p.locator('#reviewMeta').text_content()
   else:
    assert p.evaluate("mqSection!=='review' && document.getElementById('reviewQuiz').hidden")
    assert not p.locator('#reviewPrompt').text_content() and len(requests)==count
  print(state,'passed')
 browser.close()
server.shutdown()
