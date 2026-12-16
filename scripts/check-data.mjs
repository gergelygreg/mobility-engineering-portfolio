import { apiExamples, checkSample } from '../src/client/api-examples.js';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const e=read('catalogue.json'), a=read('thesis-catalogue.json'), v=read('visual-catalogue.json'), r=read('automotive-lab/results/results.json');
assert.equal(e.tests.length,120); assert.equal(a.tests.length,30);
assert.equal(Object.keys(e.groups).length,33); assert.equal(Object.keys(a.groups).length,6);
const ids=new Set();
for(const c of [e,a]) for(const t of c.tests){assert(!ids.has(t.id),t.id);ids.add(t.id);assert(c.groups[t.group],t.id);assert.equal(t.steps.length,t.oracles.length,t.id);assert(t.steps.length>0,t.id);assert(t.scope,t.id);}
assert.equal(ids.size,150);
for(const d of v.diagrams){assert(existsSync(new URL('../'+d.file,import.meta.url)),d.file);for(const id of d.cases)assert(ids.has(id),id);}
for(const p of v.photos)assert(p.license && p.source && p.author,p.id);
assert.equal(r.cases.filter(c=>c.kind==='model'&&c.status==='PASS').length,10);
assert.equal(r.cases.length, 13);
assert.equal(r.cases.filter(c => c.status === 'PASS').length, 13);
for(const c of r.cases.filter(c=>c.kind==='model'))assert(ids.has(c.id),c.id);
console.log('PASS: 150 unique designs, 39 groups, step oracles, 17 diagram links, photo credits, recorded run links');
// These checks validate local examples. They never execute a project test or call an API.
const projectTests = e.tests.filter(t => !['bench', 'lab'].includes(t.project));
assert.equal(projectTests.length, 92);
assert.equal(new Set(projectTests.map(t => t.project)).size, 8);
assert.equal(e.tests.filter(t => t.project === 'bench').length, 18);
assert.equal(e.tests.filter(t => t.project === 'lab').length, 10);
for (const t of projectTests) {
  assert.equal(e.groups[t.group][0], t.project, t.id);
  assert.match(t.fixture, /\d/, t.id);
  assert(t.steps.length >= 3 && [...t.steps, ...t.oracles].every(s => s.trim()), t.id);
  assert.doesNotMatch(t.objective + t.expected, /All step-level criteria|against the declared reference|^Validate:/, t.id);
  if (t.type === 'API') assert(apiExamples[t.id], t.id);
}
const examples = Object.entries(apiExamples);
let count = 0;
for (const [id, variants] of examples) {
  assert(projectTests.some(t => t.id === id), id);
  assert(variants.length >= 2, id);
  assert.equal(new Set(variants.map(v => v.label)).size, variants.length, id);
  for (const sample of variants) {
    const { request, status, response, label, fault } = sample;
    const context = id + ' / ' + label;
    assert.match(request.path, /^\/(?:mock|v2)\//, context);
    if (request.path.startsWith('/v2/')) {
      assert.equal(request.method, 'GET', context);
      assert.equal(request.query.key, 'DEMO_ONLY', context);
    }
    const result = checkSample(sample, status, structuredClone(response));
    assert(result.matched, context);
    assert.deepEqual(result.failures.map(t => t.key), fault ? [fault] : [], context);
    assert(!checkSample(sample, 503, response).matched, context);
    if (status !== null) {
      for (const bad of [null, {}, [], false, '']) assert(!checkSample(sample, status, bad).matched, context);
    }
    count++;
  }
}
function mutate(id, index, change) {
  const sample = apiExamples[id][index];
  const body = structuredClone(sample.response);
  change(body);
  return checkSample(sample, sample.status, body).failures.map(t=>t.key);
}
assert.deepEqual(mutate('ZF-002',0,b=>b.components.reverse()), []);
assert.deepEqual(mutate('ZF-002',0,b=>b.components[1]=b.components[0]), ['parts']);
assert.deepEqual(mutate('ZF-017',2,b=>b.name='Old record'), ['leak']);
assert.deepEqual(mutate('ZF-018',0,b=>b.battery.capacityWh='500'), ['battery.capacityWh']);
assert.deepEqual(mutate('EV-001',0,b=>b.route[1].soc=24), ['arrival']);
assert.deepEqual(mutate('EV-005',0,b=>b[1].id=b[0].id), ['profiles']);
assert.deepEqual(mutate('EV-013',1,b=>b.arrivalSoc=25), ['trip']);
assert.deepEqual(mutate('EV-014',0,b=>delete b.route[2].soc), ['arrival']);
assert.deepEqual(mutate('EV-014',0,b=>b.route[2].soc='20'), ['arrival']);
assert.deepEqual(mutate('EV-014',0,b=>b.routeData.stopsCount=0), ['stops']);
assert.deepEqual(mutate('EV-014',0,b=>b.route[0].lon=0), ['geometry']);
assert.deepEqual(mutate('EV-014',0,b=>b.chargeplan[0].endSOC=69), ['charge']);
assert.deepEqual(mutate('EV-015',0,b=>delete b.temperatureC), ['temperatureC']);
console.log(`PASS: ${projectTests.length} designs across 8 projects, ${count} offline exchanges in ${examples.length} cases and negative controls`);
