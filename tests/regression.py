"""Run against an Astro preview URL or the explicitly labelled offline fallback."""
from pathlib import Path
import json, os, sys
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def check(name, passed):
    assert passed, name
    checks.append('PASS: '+name)
def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))
engine=read('catalogue.json'); thesis=read('thesis-catalogue.json')
url=os.environ.get('PORTFOLIO_URL')
with sync_playwright() as pw:
    options={'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM_PATH'): options['executable_path']=os.environ['CHROMIUM_PATH']
    b=pw.chromium.launch(**options)
    p=b.new_page(viewport={'width':1440,'height':1000}); errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    if url:
        p.goto(url,wait_until='load')
        mode='Astro preview URL: '+url
    else:
        # Browser in this environment may deny file://; set_content tests the exact generated HTML.
        p.set_content((ROOT/'preview/index.html').read_text(encoding='utf-8'),wait_until='load')
        mode='Generated offline HTML, directly loaded (not Astro build)'
    expect(p.locator('#main h1')).to_contain_text('Testing mobility.')
    check('home renders',True)
    def route(x):
        p.evaluate('''async x => {if(location.hash.slice(1)===x)return; await new Promise(resolve=>{window.addEventListener('hashchange',()=>setTimeout(resolve,0),{once:true});location.hash=x;});}''',x)
    p.locator('#nav1 [data-go="projects"]').click()
    expect(p.locator('#main h1')).to_contain_text('Engineering')
    check('sidebar navigation',True)
    for project in ['zf','sigma','zfbike','fantic','fischer','navie','vmax','ev']:
        for tab in ['overview','architecture','use','tests','evidence']:
            # Verify that the requested tab, not just the project fallback, is active.
            route(f'projects/{project}/{tab}')
            check(f'{project}/{tab} renders',p.locator('#main h1').count()==1 and p.locator(f'.subtabs [data-pt="{tab}"][aria-current="page"]').count()==1)
    for t in engine['tests']:
        route('library/'+t['id'])
        expect(p.locator('#testdetail h2')).to_have_text(t['title'])
        detail=p.locator('#testdetail').inner_text()
        check(t['id']+' title and evidence',('MODEL PASS' if t['project']=='lab' else 'NOT EXECUTED') in detail)
    for t in thesis['tests']:
        route('research/tests/'+t['id'])
        expect(p.locator('#pi-detail h2')).to_have_text(t['title'])
        check(t['id']+' title',True)
    route('library');p.locator('#filter').select_option('sigma');p.locator('#search').fill('cadence')
    check('catalogue search returns SIGMA cadence', p.locator('#testrows tr[data-id]').count()>0 and all('cadence' in row.inner_text().lower() for row in p.locator('#testrows tr[data-id]').all()))
    p.locator('#search').fill('zz_no_matching_case_zz');check('empty result',p.locator('[data-id]').count()==0)
    route('visual');check('27 visual references',p.locator('#visual-results .visual-card').count()==27)
    p.select_option('#visual-area','sigma');p.select_option('#visual-kind','diagram');check('visual filter',p.locator('#visual-results .visual-card').count()==5)
    p.locator('[data-vzoom]').first.click();expect(p.locator('dialog[open]')).to_be_visible();p.keyboard.press('Escape');expect(p.locator('dialog')).to_have_count(0);check('diagram zoom and close',True)
    route('lab');check('13 recorded lab outcomes',p.locator('#python-results tbody').first.locator('tr').count()==13)
    p.locator('#online').uncheck();p.locator('#labrun').click();check('communication loss', 'OFFLINE' in p.locator('#labstatus').inner_text())
    p.locator('#online').check();p.locator('#inject').check();p.locator('#labrun').click();check('fault injection', p.locator('#lablog').inner_text().splitlines()[-1].startswith('[CHECK] FAIL') and 'MISMATCH' in p.locator('#laboutput').inner_text())
    with p.expect_download() as dl:p.locator('#download-lab-json').click()
    check('recorded JSON download matches source',json.loads(Path(dl.value.path()).read_text(encoding='utf-8'))==read('automotive-lab/results/results.json'))
    route('research/demo');check('parking demo visible',p.locator('#parkingmap').count()==1)
    for el in p.locator('[data-weight]').all():el.fill('0')
    check('zero weights handled', 'Set at least one nonzero weight' in p.locator('#ranking').inner_text())
    p.set_viewport_size({'width':390,'height':844});route('home');p.locator('#menu').click();expect(p.locator('#sidebar')).to_have_class('side open');p.locator('#nav1 [data-go="projects"]').click();expect(p.locator('#sidebar')).to_have_class('side');check('mobile navigation',True)
    for route_id in ['home','projects/zf/architecture','library/ZF-001','research/tests/PI-016','visual','lab']:
        route(route_id);check('mobile no overflow '+route_id,p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
    check('no uncaught JavaScript errors',not errors)
    b.close()
report=mode+'\n'+ '\n'.join(checks)+f'\n{len(checks)} successful checks\n'
print(report)
if os.environ.get('PORTFOLIO_REPORT'):Path(os.environ['PORTFOLIO_REPORT']).write_text(report)
