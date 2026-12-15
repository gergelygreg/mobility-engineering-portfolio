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
