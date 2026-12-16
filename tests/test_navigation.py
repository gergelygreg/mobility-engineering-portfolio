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

    def test_project_and_case_counts(self):
        self.open('home')
        p = self.p
        card = p.locator('.profile-stats a[href="#library"]')
        expect(card).to_contain_text('92 test cases across 8 projects')
        expect(card).to_contain_text('18 bench tests · 10 lab tests')
        expect(card).not_to_contain_text('92 project')
        for width in [320, 390, 768, 1363]:
            p.set_viewport_size({'width':width, 'height':850})
            self.assertTrue(card.evaluate('el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight'))
        p.get_by_role('link', name='Try a route API check →').click()
        expect(p.locator('#testdetail')).to_contain_text('EV-014 /')

    def test_api_filter_and_fixture_search(self):
        self.open('library')
        p = self.p
        p.locator('#typeFilter').select_option('examples')
        expect(p.locator('#testrows tr[data-id]')).to_have_count(12)
        p.locator('#search').fill('TYPE_INTEGER')
        expect(p.locator('#testrows tr[data-id]')).to_have_count(1)
        expect(p.locator('#testrows')).to_contain_text('ZF-018')
        expect(p.locator('#testrows')).to_contain_text('TYPE_INTEGER')
        p.locator('#search').fill('/v2/planroute')
        expect(p.locator('#testrows tr[data-id]')).to_have_count(2)
        p.locator('#search').fill('no-api-example-xyz')
        expect(p.locator('#api-result')).to_have_count(0)
        expect(p.locator('#testdetail')).to_contain_text('No test selected')

    def test_all_sample_exchanges_offline(self):
        self.open('library')
        p = self.p
        outbound = []
        p.on('request', lambda request: outbound.append(request.url))
        p.locator('#typeFilter').select_option('examples')
        identifiers = p.locator('#testrows tr[data-id] button').all_text_contents()
        self.assertEqual(len(identifiers), 12)
        checked = 0
        for case in identifiers:
            with self.subTest(case=case):
                p.get_by_role('button', name=case, exact=True).click()
                expect(p.locator('#testdetail')).to_contain_text(case+' /')
                n = p.locator('#api-variant option').count()
                self.assertGreaterEqual(n, 2)
                for i in range(n):
                    p.locator('#api-variant').select_option(str(i))
                    expect(p.locator('#api-result')).to_be_empty()
                    p.locator('#api-check').click()
                    expect(p.locator('#api-result .matches')).to_be_visible()
                    expect(p.locator('#testdetail .panelcap')).to_contain_text('NOT EXECUTED')
                    checked += 1
        self.assertEqual(checked, 32)
        self.assertEqual(outbound, [])

    def test_route_schema_mutation_and_reset(self):
        self.open('library/EV-014')
        p = self.p
        editor = p.locator('#api-json')
        status = p.locator('#api-result')
        original = json.loads(editor.input_value())
        del original['route'][2]['soc']
        editor.fill(json.dumps(original))
        p.locator('#api-check').click()
        expect(status).to_contain_text('Unexpected response')
        expect(status.locator('.miss')).to_contain_text('route[2].soc')
        p.locator('#api-reset').click()
        expect(status).to_be_empty()
        self.assertEqual(json.loads(editor.input_value())['route'][2]['soc'], 20)
        p.locator('#api-variant').select_option('3')
        p.locator('#api-check').click()
        expect(status).to_contain_text('Expected defect detected')
        expect(status.locator('.miss')).to_contain_text('stopsCount')
        p.locator('#api-variant').select_option('0')
        expect(status).to_be_empty()

    def test_editor_input_and_mobile_layout(self):
        self.p.set_viewport_size({'width':320,'height':750})
        self.open('library/ZF-018')
        p = self.p
        status = p.locator('#api-result')
        p.locator('#api-check').click()
        expect(status).to_contain_text('Sample matches')
        p.locator('#api-json').fill('{')
        expect(status).to_be_empty()
        p.locator('#api-check').click()
        expect(status).to_contain_text('Invalid JSON')
        p.locator('#api-reset').click()
        p.locator('#api-status').fill('200')
        p.locator('#api-check').click()
        expect(status.locator('.miss')).to_contain_text('HTTP 201')
        p.locator('#api-reset').click()
        p.locator('#api-json').fill('{"id":"BAT-18","battery":{"capacityWh":"500"}}')
        p.locator('#api-check').click()
        expect(status.locator('.miss')).to_contain_text('battery.capacityWh')
        self.assertTrue(p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
        p.locator('#api-variant').select_option('2')
        expect(p.locator('#api-status')).to_have_value('422')
        p.locator('#api-check').click()
        expect(status).to_contain_text('Sample matches')

if __name__=='__main__':
    unittest.main()
