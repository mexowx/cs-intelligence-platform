"""Run from repo root using Chromium and Python Playwright."""
import os,re,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
def test(page,w,h):
    errors=[];requests=[]
    page.set_default_timeout(20000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    page.on('request',lambda r: requests.append(r.url) if r.url.startswith('http') else None)
    page.goto(os.environ.get('BASE_URL',Path('dist/index.html').resolve().as_uri()))
    page.wait_for_selector('button.priority')
    loc=page.locator
    def click(s): page.get_by_text(s,exact=True).first.click()
    def btn(s):page.get_by_role('button',name=s,exact=True).first.click()
    def nav(i):
        if w<1161: loc('.hamb').click()
        if i>=8 and loc('nav button').count()<11:loc('.more').click()
        loc('nav button').nth(5 if i==13 else i+(i>=5)+(i>=8)).click()
    def close():btn('Close')
    def overflow():return page.evaluate("document.documentElement.scrollWidth-innerWidth")
    assert loc('.kpi').count()==5
    assert overflow()<=0,overflow()
    bottom=loc('button.priority').last.bounding_box()
    if w>=1280:assert bottom['y']+bottom['height']<=h
    if not os.getenv('BASE_URL'):page.screenshot(path='docs/screenshots/after-%d.png'%w)
    print(w,h,'priority bottom',bottom['y']+bottom['height'],flush=True)
    summary=loc('.strategic')
    assert all(text in summary.inner_text() for text in ['81.3%', '+4.2 pp', '76.1%', '33,768','7 more on-time','Simulated','Projected'])
    assert loc('.dimensions button').count()==3
    if w==390: assert summary.bounding_box()['y']<loc('.metrics').bounding_box()['y']
    for j,expected in [(1,'Repeat repair'),(2,'Waiting time'),(0,'Mobile ≤72h')]:
        loc('.impactHead select').select_option(index=j)
        assert expected in summary.inner_text() and overflow()<=1
    if w==1440:
        loc('.dimensions button').nth(2).click()
        assert '25,119' in loc('.boundary').inner_text()
        click('Test failed adoption')
        nav(0)
        assert 'Discontinue' in summary.inner_text()
        loc('.dimensions button').first.click()
        btn('Reset')
        nav(0)
        assert '33,768' in summary.inner_text()
        loc('.verdict').click()
        assert loc('.report').is_visible()
        if not os.getenv('BASE_URL'):
            with page.expect_download() as sample:click('Bilingual workbook')
            sample.value.save_as('docs/RP-01-Business-Impact.xlsx')
        nav(0)
        loc('.methodsLink').click()
        assert loc('.methodRows>div').count()==5 and loc('.methodSteps li').count()==4
        assert 'Implemented ML' in loc('.methodRows').inner_text()
        loc('.methodRows button').nth(2).click()
        assert 'Offline validation lab' in loc('article').inner_text()
        nav(0)
        page.get_by_label('division',exact=True).select_option(index=1)
        if loc('.emptyPilot').count()==0:page.get_by_label('division',exact=True).select_option(index=2)
        assert loc('.emptyPilot').is_visible() and not loc('.dimensions').count()
        btn('Reset filters')
        for i in range(5):
            loc('.kpi').nth(i).click()
            print('KPI',i,loc('.drawer .row b').inner_text(),flush=True)
            assert int(loc('.drawer .row b').inner_text().split()[0])>0
            close()
        loc('button.priority').first.click()
        assert '63 cases' in loc('.drawer').inner_text()
        click('Compare with the remaining cohort');assert '69.8%' in loc('.drawer details').first.inner_text();click('Compare with the remaining cohort');loc('.drawer tbody tr:visible').first.click()
        click('Summarize locally')
        assert 'Offline summary' in loc('.drawer').inner_text()
        page.get_by_label('Disposition').select_option(index=1)
        click('Record review');close()
        loc('.trend g').first.click();close()
        page.get_by_label('region',exact=True).select_option('Visayas')
        assert '296 opened' not in loc('.caption').inner_text()
        loc('.filters .btn').click();page.get_by_label('service',exact=True).select_option('Repair');loc('.drawer .primary').click()
        btn('Reset filters')
        assert '296 opened' in loc('.caption').inner_text()
        btn('Guided demo')
        for i,duration in enumerate([25,30,40,30,35,50,30]):
            assert f'{i+1} / 7 · {duration}s' in loc('.guide').first.inner_text()
            if i<6:btn('Next')
        btn('Back')
        assert 'Modeled survey' in loc('.guide').first.inner_text()
        btn('Next')
        btn('Finish')
    nav(13)
    for j in [0,1,2]:
        loc('.initiative select').select_option(index=j)
        for z in range(7):
            loc('.steps button').nth(z).click()
            assert overflow()<=1,(w,j,z,overflow())
            if j==0 and z==5 and not os.getenv('BASE_URL'): page.screenshot(path='docs/screenshots/impact-%d.png'%w)
            if w!=1440:continue
            if z==1:
                loc('tbody tr').first.click();close()
            if z==2:
                assert loc('.pathway').count()==[7,4,4][j]
                assert all('Proposed AI' in v and 'target' in v for v in loc('.pathway').all_inner_texts())
                loc('.pathway button').first.click()
                assert loc('.redesign').first.is_visible()
                loc('.steps button').nth(2).click()
                loc('.pathway button').nth(1).click()
                assert loc('.impactSummary').is_visible()
                loc('.steps button').nth(2).click()
                loc('.hyp .btn').first.click()
                if loc('.drawer tbody tr').count():
                    loc('.drawer tbody tr').first.click()
                    assert 'synthetic' in loc('.drawer').inner_text().lower() or 'outside' in loc('.drawer').inner_text().lower()
                close()
                loc('.hyp summary').first.click()
                loc('.hyp textarea').first.fill('Synthetic review log')
                loc('.hyp select').first.select_option('Inconclusive')
            if z==4:
                loc('.task input').first.check()
                page.get_by_label('Blocker',exact=True).fill('Scan audit pending')
            if z==5:
                old=loc('.impactSummary').inner_text()
                if j==0:
                    click('Exclude freight savings')
                    assert '25,119' in loc('.impactSummary').inner_text()
                    btn('Reset')
                click('Test failed adoption')
                assert 'Discontinue' in loc('.initiative').inner_text()
                click('Revise intervention')
                assert old!=loc('.impactSummary').inner_text()
                btn('Reset')
                assert old==loc('.impactSummary').inner_text()
                loc('tbody tr').first.click();close()
            if z==6:
                btn('한국어');assert '경영 현안' in loc('.report').inner_text()
                assert 'Scan audit pending' in loc('.report').inner_text()
                with page.expect_download() as info:click('Bilingual workbook')
                with tempfile.TemporaryDirectory() as tmp:
                    f=Path(tmp)/'decision.xlsx';info.value.save_as(f)
                    book=load_workbook(f)
                    assert book['Records'].max_row>100 and '경영 현안' in book['Korean']['A3'].value
                    mapping=book['Investigation']
                    assert {'proposedAI','owner','kpi','goal','reviewer','step'} <= {cell.value for cell in mapping[1]}
                    assert mapping.max_row==[8,5,5][j]
                    assert book['Economics']['A2'].value==['RP-01','QW-02','CR-03'][j]
                btn('English')
        print(w,'initiative',j,'seven stages checked',flush=True)
    for i in range(13):
        nav(i)
        print(w,i,loc('h1').inner_text(),'overflow',overflow(),flush=True)
        assert overflow()<=1
        if w!=1440:continue
        if i in [1,2,3,4]:
            loc('tbody tr').first.click();assert loc('.drawer').is_visible();close()
        if i==5:
            for j in range(3):
                loc('.tabs button').nth(j).click()
                page.get_by_label('phase',exact=True).select_option('In Progress')
                page.get_by_label('sponsor',exact=True).fill('CS leadership')
                click('Save review')
                page.get_by_text('Review saved.',exact=False).first.wait_for()
        if i==6:
            loc('tbody tr').first.click();page.get_by_label('uat',exact=True).select_option('Passed');click('Save record')
            assert 'Passed' in loc('table').inner_text()
        if i==7:
            for j in range(7):
                page.get_by_label('Report type').select_option(index=j)
                btn('한국어');assert '핵심 요약' in loc('.report').inner_text()
                btn('English');assert 'Executive summary' in loc('.report').inner_text()
            with page.expect_download() as info:click('Excel · EN + KO')
            with tempfile.TemporaryDirectory() as tmp:
                f=Path(tmp)/'out.xlsx';info.value.save_as(f)
                book=load_workbook(f);assert len(book.sheetnames)==5 and '핵심 요약' in book['Korean']['A3'].value
            page.emulate_media(media='print');assert loc('.report').is_visible() and not loc('header').is_visible();page.emulate_media(media='screen')
        if i==8:
            v=loc('tbody').inner_text();loc('.tabs button').first.click();assert v!=loc('tbody').inner_text()
        if i==10:
            loc('input[type=checkbox]').check()
            with tempfile.TemporaryDirectory() as tmp:
                sample=Path(tmp)/'Cases.csv';sample.write_text('id,model,center,service,opened,due\n1,X,Y,Repair,notadate,2026-01-01')
                loc('input[type=file]').set_input_files(sample);btn('Validate')
                assert 'Invalid local time' in loc('body').inner_text()
                with page.expect_download() as error:click('Export errors')
                click('Clear staging')
            loc('input[type=file]').set_input_files('data/demo.xlsx');btn('Validate')
            assert '0 validation errors' in loc('body').inner_text()
            btn('Use local data')
            print('Reimport',loc('.caption').inner_text(),flush=True)
            assert '296 opened' in loc('.caption').inner_text()
            assert '59.1%' in loc('.metrics').inner_text()
            assert not summary.count() and loc('.localNote').is_visible()
        if i==11:
            loc('.form input').first.fill('73');nav(0);assert 'Target 73' in loc('.metrics').inner_text()
    assert not errors,errors
    if not os.getenv('BASE_URL'):assert not requests,requests
    print('PASS',w,'no console or page errors',flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox'])
    for w,h in ([(1440,900)] if os.getenv('BASE_URL') else [(1440,900),(1366,768),(1280,800),(390,844)]):
        page=b.new_page(viewport=dict(width=w,height=h))
        test(page,w,h);page.close()
    b.close()
