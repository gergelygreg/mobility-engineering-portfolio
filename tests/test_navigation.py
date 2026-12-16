"""Browser checks for selection, deep links, accessibility and evidence.
Set PORTFOLIO_URL to the local preview URL or path. The default opens the offline preview.
Run with: python tests/test_navigation.py -v
"""
import json
import os
from pathlib import Path
import re
import unittest
from playwright.sync_api import sync_playwright, expect

DEFAULT = Path(__file__).resolve().parents[1] / 'preview' / 'index.html'
path = os.getenv('PORTFOLIO_URL', str(DEFAULT))
BASE = path.split('#',1)[0] if path.startswith(('http://','https://','file://')) else Path(path).resolve().as_uri()

class PortfolioFlows(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)
        args = {}
        if os.getenv('CHROMIUM_PATH'):
            args['executable_path'] = os.environ['CHROMIUM_PATH']
        cls.browser=cls.pw.chromium.launch(**args)
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.p=self.browser.new_page(viewport={'width':1363,'height':936}, reduced_motion='reduce')
        self.addCleanup(self.p.close)
        self.errors=[]
        self.p.on('pageerror',lambda e:self.errors.append(str(e)))
        self.p.set_default_timeout(5500)

    def tearDown(self):
        self.assertEqual(self.errors,[])

    def open(self, fragment):
        self.p.goto(BASE+'#'+fragment,wait_until='load')
        expect(self.p.locator('main h1')).to_be_visible()

    def visible_heading(self, locator):
        expect(locator).to_be_in_viewport(ratio=0.6)
        top=self.p.locator('header.top').bounding_box()
        self.assertGreaterEqual(locator.bounding_box()['y'],top['y']+top['height']-1)

    def test_selected_sigma_and_replay_criterion(self):
        self.open('library/SIG-023')
        p=self.p
        expect(p.locator('#testdetail')).to_contain_text('0 → 1 → 1')
        expect(p.locator('#testdetail')).to_contain_text('00:37:30')
        expect(p.locator('#testdetail')).to_contain_text('NOT EXECUTED')
        expect(p.locator('#testrows [aria-current=true]')).to_have_text('SIG-023')
        expect(p.locator('#testrows [aria-current=true]')).to_be_in_viewport()
        expect(p).to_have_title(re.compile('SIG-023'))
        expect(p.locator('header')).not_to_contain_text('MIGRATION PREVIEW')

    def test_scenario_targets_and_back(self):
        for case,group in [('SIG-023','SIG-UC-06'),('BENCH-003','BENCH-UC-04'),('LAB-010','LAB-UC-02')]:
            with self.subTest(case=case):
                self.open('library/'+case)
                p=self.p
                p.get_by_text('View scenario design →',exact=True).click()
                box=p.locator(f'details[open] [data-scenario="{case}"][open]')
                expect(box).to_have_count(1)
                expect(box.locator('xpath=ancestor::details[1]/summary')).to_contain_text(group)
                self.visible_heading(box.locator('summary'))
                p.reload()
                expect(box).to_have_count(1)
                p.go_back()
                expect(p.locator('#testdetail')).to_contain_text(case+' /')

    def test_keyboard_selection_and_history(self):
        self.open('library/SIG-023')
        p=self.p
        p.get_by_role('button',name='SIG-024',exact=True).press('Enter')
        title=p.locator('#testdetail h2')
        expect(title).to_contain_text('Physical controls')
        expect(title).to_be_focused()
        self.visible_heading(title)
        p.go_back()
        expect(p.locator('#testdetail')).to_contain_text('SIG-023 /')
        p.go_forward()
        expect(p.locator('#testdetail')).to_contain_text('SIG-024 /')

    def test_report_anchor_and_return(self):
        self.open('library/LAB-005')
        p=self.p
        expect(p.locator('#testdetail')).to_contain_text('MODEL PASS')
        expect(p.locator('#testdetail')).not_to_contain_text('Planned lab')
        p.get_by_role('link',name=re.compile('View execution report')).click()
        row=p.locator('#python-results tr').filter(has_text='LAB-005')
        expect(row).to_contain_text('PASS')
        self.visible_heading(row.get_by_role('link'))
        p.reload()
        expect(row).to_be_in_viewport()
        row.get_by_role('link').click()
        expect(p.locator('#testdetail h2')).to_contain_text('Injected signal')

    def test_academic_share_after_filter(self):
        self.open('research/tests/PI-016')
        p=self.p
        p.locator('#pi-search').fill('PI-018')
        expect(p.locator('#pi-detail')).to_contain_text('PI-018 /')
        expect(p).to_have_url(re.compile(r'#research/tests/PI-018$'))
        shared=p.url
        second=self.browser.new_page()
        self.addCleanup(second.close)
        second.goto(shared)
        expect(second.locator('#pi-detail h2')).to_have_text('All-zero weights')
        p.reload()
        expect(p.locator('#pi-detail')).to_contain_text('PI-018 /')
        p.locator('#pi-search').fill('PI-XYZ')
        expect(p.locator('#pi-detail')).to_contain_text('No academic test selected')
        expect(p).to_have_url(re.compile(r'#research/tests$'))

    def test_demo_signal_and_verdict(self):
        self.open('lab')
        p=self.p
        def run(last):
            p.locator('#labrun').click()
            expect(p.locator('#lablog')).to_have_text(re.compile(r'\[CHECK\] '+last+r'[^\n]*$'))
        run('PASS')
        p.locator('#inject').check()
        run('FAIL')
        motor=p.locator('#laboutput tbody tr').filter(has_text='Motor speed')
        expect(motor.locator('td')).to_have_text(['Motor speed','85','90','MISMATCH'])
        p.locator('#online').uncheck()
        run('N/A')
        expect(motor.locator('td')).to_have_text(['Motor speed','85','—','N/A'])
        p.locator('#labreset').click()
        run('PASS')
        expect(motor.locator('td')).to_have_text(['Motor speed','85','85','MATCH'])

    def test_report_and_export_match(self):
        self.open('lab')
        p=self.p
        with p.expect_download() as downloaded:
            p.locator('#download-lab-json').click()
        cases=json.loads(downloaded.value.path().read_text(encoding='utf-8-sig'))['cases']
        rows=p.locator('#python-results table').first.locator('tbody tr')
        self.assertEqual(rows.count(),len(cases))
        self.assertEqual(len({t['id'] for t in cases}),len(cases))
        for t in cases:
            row=rows.filter(has=p.get_by_text(t['id'],exact=True))
            expect(row).to_have_count(1)
            expect(row.locator('td').nth(2)).to_have_text(t['status'])

    def test_direct_on_mobile(self):
        p=self.p
        for width in [390,320]:
            for path, target in [('library/SIG-023','#testdetail'),('research/tests/PI-018','#pi-detail')]:
                with self.subTest(width=width,path=path):
                    p.set_viewport_size({'width':width,'height':844})
                    self.open(path)
                    self.visible_heading(p.locator(target+' h2'))
                    self.assertTrue(p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
                    p.locator(target+' .back-list').click()
                    expect(p.locator('main [aria-current="true"]')).to_be_focused()
                    expect(p.locator('main [aria-current="true"]')).to_be_in_viewport()

if __name__=='__main__':
    unittest.main()
