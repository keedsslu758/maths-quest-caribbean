"""Offline pupil fixture, with no account or network access."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--disable-gpu'])
    p=b.new_page(viewport=dict(width=375,height=830))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def serve(r):
        path=Path(urlparse(r.request.url).path[1:] or 'index.html')
        if path.resolve().is_relative_to(Path.cwd()) and path.is_file():
            r.fulfill(path=path)
        else:
            r.fulfill(status=404)
    p.route('**/*',serve)
    p.set_default_timeout(5000)
    p.goto('http://localhost:8888/')
    p.evaluate("""()=>{
      document.querySelector('#mqWelcome button:last-child')?.click();
      profile={role:'student',classId:'test',id:'demo'};
      loginView.classList.add('hidden');workspace.classList.remove('hidden');
      studentView.classList.remove('hidden');teacherView.classList.add('hidden');
      mqOpenSection('home');mqOpenSection('arcade');
    }""")
    p.locator('#maMenu button').nth(2).click()
    p.select_option('#maStyle','pair')
    p.click('#maStart')
    p.locator('#maControls button').first.click()
    assert 'Player 2' in p.inner_text('#maHud')
    p.click('#maExit')
    p.select_option('#maStyle','free')
    p.select_option('#maSpeed','0.7')
    p.click('#maStart')
    assert p.locator('#maCanvas').is_visible()
    p.click('#maExit')
    p.evaluate("""async()=>{
      MQC_API.weeklyJourney=async()=>({rounds:5,goal:8});
      mqOpenSection('progress');
      const rows=Array.from({length:5},()=>({total:10,correct:10,mode:'Arcade',completed_at:new Date().toISOString()}));
      updateJourneySummary(rows);await MQRewards.update(profile,rows);
    }""")
    assert p.locator('#weekClass').is_visible()
    assert '5 / 8' in p.inner_text('#weekClass')
    assert p.locator('.landmark-stamp.earned').count()==4
    for width in [375,768,1280]:
        p.set_viewport_size(dict(width=width,height=850))
        assert p.evaluate("document.querySelector('.weekly-voyage').scrollWidth<=document.querySelector('.weekly-voyage').clientWidth+1")
    assert not errors,errors
    print('Two-player turns, canvas practice, weekly passport and mobile layouts passed')
