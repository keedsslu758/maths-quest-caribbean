from playwright.sync_api import sync_playwright
import json,glob
from pathlib import Path
from urllib.parse import urlparse
import os
qs=[dict(id=str(i),topic="Time",strand=["measurement","geometry","number","data"][i%4],question="Test question",options=["A","B","C","D"],answer=1,explanation="Working",sourceTitle="Mock",sourceYear=2026,sourceQuestion=str(i)) for i in range(60)]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--disable-gpu'])
 p=b.new_page();errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def serve(r):
  name=urlparse(r.request.url).path[1:] or 'index.html'
  if name.startswith('rest/v1/rpc/mqc_cpea_'): r.fulfill(json=qs if name.endswith('questions') else True)
  elif Path(name).is_file():r.fulfill(path=Path(name))
  else:r.fulfill(status=404)
 p.route('**/*',serve)
 p.goto('http://localhost:8888/')
 p.locator('#guestPractice').click(timeout=4000)
 p.wait_for_timeout(500)
 print(errors,p.inner_text('#cpeaStatus'))
 first,saved,meta=p.evaluate("""()=>{
 mqOpenSection('cpea');
 examMark.click();examList.value='marks';cpeaStart.click();
 const first=cpeaQuestionMeta.textContent;
 cpeaChoices.firstChild.click();cpeaNext.click();
 const saved=examHistory.textContent;
 examMode.value='mock';examMinutes.value='1';cpeaStart.click();
 const meta=cpeaQuestionMeta.textContent;
 cpeaChoices.firstChild.click();
 const now=Date.now(); Date.now=()=>now+61000;
 return [first,saved,meta];
 }""")
 p.wait_for_timeout(800)
 print(errors,p.inner_text('#cpeaScore'),p.locator('#examReview details').count())
 assert p.locator('#examReview details').count()==50
 assert not errors and "1 of 1" in first and "1 bookmarks" in saved and "1 of 50" in meta
 assert p.locator("#examReview summary",has_text="Blank").count()==49
 assert p.locator("#cpeaStart").is_enabled()
