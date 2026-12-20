"""Playwright production and offline compatibility checks. Run from repo root."""
import os
from pathlib import Path
import sys
import re
from playwright.sync_api import sync_playwright

profiles = {
    'iphone': ('webkit', 'iPhone 13', 'Asia/Manila'),
    'crios': ('webkit', 'iPhone SE', 'America/Los_Angeles'),
    'android': ('chromium', 'Pixel 7', 'Asia/Seoul'),
    'desktop-webkit': ('webkit', None, 'Europe/London'),
    'desktop-chromium': ('chromium', None, 'America/New_York'),
    'firefox': ('firefox', None, 'Asia/Manila'),
}

def run(pw, profile):
    engine, device, tz = profiles[profile]
    driver = getattr(pw,engine)
    opts = {}
    if engine=='webkit':
        opts['executable_path'] = driver.executable_path
    if engine=='chromium' and os.getenv('CHROME'):
        opts.update(executable_path=os.environ['CHROME'],args=['--no-sandbox'])
    browser=driver.launch(**opts)
    ctx=dict(pw.devices[device]) if device else dict(viewport={'width':1440,'height':900})
    ctx.pop('default_browser_type', None)
    if profile=='crios':
        ctx['user_agent']=re.sub(r'Version/[^ ]+', 'CriOS/144.0.7559.95', ctx['user_agent'])
    page=browser.new_page(**ctx,timezone_id=tz,locale='ko-KR' if profile=='crios' else 'en-US')
    width=ctx['viewport']['width']
    url=os.getenv('BASE_URL') or Path('dist/index.html').resolve().as_uri()
    print(profile, engine,browser.version,width,tz,'production' if url.startswith('http') else 'standalone',flush=True)
    page.set_default_timeout(15000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
    if not url.startswith('http'):
        page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    loc=page.locator
    def hit(target):
        node=loc(target) if isinstance(target,str) else target
        (node.tap if device else node.click)()
    def btn(name):
        hit(page.get_by_role('button',name=name,exact=True).first)
    def check(stage):
        assert not errors,(stage,errors)
        assert 'couldn’t load' not in loc('body').inner_text()
        overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
        assert overflow<=1,(stage,overflow,page.evaluate("""Array.from(document.querySelectorAll('main *')).filter(n=>n.getBoundingClientRect().right>innerWidth+1 && n.clientWidth>0 && !n.closest('table')).map(n=>[n.tagName,n.className]).slice(0,6)"""))
    def nav(i):
        if width<=1160:hit('.hamb')
        if i>=8 and i<13 and loc('nav button').count()<11:hit('.more')
        hit(loc('nav button').nth(5 if i==13 else i+(i>=5)+(i>=8)))
        check('nav '+str(i))
    def close():
        loc('.drawer').wait_for()
        btn('Close')
        loc('.drawer').wait_for(state='hidden')
    def load():
        page.goto(url,timeout=45000)
        loc('button.priority').first.wait_for()
        assert loc('.kpi').count()==5
        assert [el.split()[0] for el in loc('.big').all_inner_texts()[:5]]==['53.7','82.4%','46.4%','59.1%','9'],loc('.big').all_inner_texts()
        assert '33,768' in loc('.strategic').inner_text()
        check('overview')
    try:
        load()
        if os.getenv('SHOTS'):
            page.screenshot(path=os.environ['SHOTS']+'/'+profile+'.png')
        for i in [1, 2, 0]:
            loc('.impactHead select').select_option(index=i)
            check('summary switch')
        for j in range(5):
            hit(loc('.kpi').nth(j))
            assert loc('.drawer tbody tr').count()
            close()
        hit(loc('.bar').first)
        close()
        for j in range(5):
            page.get_by_label('Trend KPI',exact=True).select_option(index=j)
            assert loc('.trend g').count()==6 and loc('.trend circle').count()>0
            assert 'NaN' not in loc('.trend').inner_html()
            hit(loc('.trend g rect').nth(2))
            close()
        print('PASS 5 KPI drills, complaint bars, 5 SVG trend series and point drills',flush=True)
        for k,v in [('from','2026-11-07'),('to','2026-11-22')]:
            node=page.get_by_label(k,exact=True)
            node.fill(v)
            assert node.input_value()==v
        assert '296 opened' not in loc('.caption').inner_text()
        btn('Reset filters')
        for k in ['region','center','division']:
            page.get_by_label(k,exact=True).select_option(index=1)
            check(k)
            btn('Reset filters')
        for k in ['category','series','model','symptom','channel','service']:
            hit('.filters .btn')
            loc('.drawer select[aria-label="'+k+'"]').select_option(index=1)
            hit('.drawer .primary')
            check(k)
            btn('Reset filters')
        assert '296 opened' in loc('.caption').inner_text()
        print('PASS date range, 9 segment filters and reset',flush=True)
        btn('Guided demo')
        for stage in range(7):
            check('tour '+str(stage))
            assert str(stage+1)+' / 7' in loc('.guide').first.inner_text()
            if stage<6:btn('Next')
        btn('Back')
        btn('Next')
        btn('Finish')
        assert loc('.strategic').is_visible()
        print('PASS Guided Demo 1–7, back, finish',flush=True)
        nav(13)
        for j in range(3):
            loc('.initiative select').select_option(index=j)
            for step in range(7):
                hit(loc('.steps button').nth(step))
                check('initiative '+str(j)+' step '+str(step))
                if step==2:
                    assert loc('.hyp').count()==[7,4,4][j]
                    hit(loc('.hyp .btn').first)
                    close()
                if step==5 and not j:
                    btn('Test failed adoption')
                    assert 'Discontinue' in loc('.initiative').inner_text()
                    btn('Reset')
                    assert '33,768' in loc('.impactSummary').inner_text()
                if step==6:
                    btn('한국어')
                    assert '경영 현안' in loc('.report').inner_text()
                    btn('English')
        print('PASS 3 initiatives × 7 stages, evidence, scenario reset, EN/KO',flush=True)
        seen=set()
        for i in range(13):
            nav(i)
            seen.add(loc('h1').inner_text())
            if i in (1,2,3,4):
                hit(loc('tbody tr').first)
                close()
            if i==7:
                btn('한국어')
                assert '핵심 요약' in loc('.report').inner_text()
                btn('English')
        assert len(seen)==13
        print('PASS all 14 views, drill-downs, no page overflow',flush=True)
        if device:
            page.set_viewport_size({'width':ctx['viewport']['height'],'height':width})
            nav(0)
            check('landscape')
            page.set_viewport_size(ctx['viewport'])
            check('portrait')
        if profile in ('iphone','android'):
            page.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new DOMException('disabled','SecurityError')}})""")
            load()
            btn('Guided demo')
            btn('Next')
            assert '2 / 7' in loc('.guide').first.inner_text()
            check('storage unavailable')
            print('PASS storage denied and demo restart',flush=True)
        assert not errors,errors
        print('PASS',profile,'no page or console errors',flush=True)
    except Exception:
        print('FAIL',profile,errors,loc('body').inner_text()[:310],flush=True)
        page.screenshot(path='../failed-'+profile+'.png',timeout=5000)
        raise
    finally:
        browser.close()

with sync_playwright() as pw:
    for name in sys.argv[1:] or profiles:
        run(pw,name)

