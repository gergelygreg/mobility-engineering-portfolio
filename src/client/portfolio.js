import { fullCases, groupMeta, piGroups, piTests, visuals, visualPhotos, visualLinks, labRunSnapshot } from '../data/catalogues';
import { esc } from './format';
import { apiExamples, checkSample } from './api-examples.js';

const icons={home:'<path d="M3 10 12 3l9 7v10H3zM9 20v-7h6v7"/>',projects:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M8 5V3h8v2"/>',bench:'<path d="M3 17h18M5 17v4m14-4v4M5 7h14v10H5zM8 11h3l2-3 3 6"/>',protocol:'<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h5V6h5m-5 6v6h5"/>',library:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h8"/>',lab:'<path d="M9 3h6m-5 0v7l-6 10h16l-6-10V3M7 15h10"/>',research:'<path d="M3 7l9-4 9 4-9 4-9-4zm3 2v7l6 4 6-4V9"/>',patents:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h6"/>',about:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'};
const navGroups=[['home','projects','bench','protocol'],['library','lab','visual'],['research','patents','about']];const labels={home:'Overview',projects:'Professional projects',bench:'Testing environments',protocol:'Communication protocols',library:'Test case explorer',lab:'Engineering lab',visual:'Visual library',research:'Thesis & research',patents:'Patent research',about:'About & references'};
const projects=[{id:'zf',name:'ZF / SACHS Config Tool',code:'01 / OEM CONFIGURATION',description:'Manufacturing configuration, component data, release lifecycle and API validation.',tags:['Angular','PHP','REST','MySQL'],kind:'config',count:20},{id:'sigma',name:'SIGMA ROX 12.1 EVO',code:'02 / EMBEDDED DEVICES',description:'Firmware, connected sensors, wireless interfaces and field navigation.',tags:['ANT+','BLE','GNSS'],kind:'display',count:24},{id:'zfbike',name:'ZF eBike App',code:'03 / CONNECTED MOBILITY',description:'Drive-system integration, vehicle telemetry and mobile compatibility.',tags:['BLE','HMI','Android / iOS'],kind:'motor',count:6},{id:'fantic',name:'Fantic eBike',code:'04 / MULTI-OEM',description:'Application integration across supported drive-system platforms.',tags:['Brose','Yamaha','TQ'],kind:'motor',count:8},{id:'fischer',name:'Fischer e-Connect',code:'05 / CONNECTED MOBILITY',description:'Vehicle connectivity, dashboard and navigation validation.',tags:['BLE','Telemetry'],kind:'display',count:6},{id:'navie',name:'Navie',code:'06 / MULTI-OEM',description:'Navigation and range estimation across supported e-mobility systems.',tags:['GNSS','Range','BLE'],kind:'map',count:8},{id:'vmax',name:'VMAX E-Scooter',code:'07 / E-SCOOTER',description:'Mobile integration, vehicle data and route functions.',tags:['Mobile','Telemetry'],kind:'motor',count:5},{id:'ev',name:'EV Navigation',code:'08 / EV ROUTING',description:'Charging routes, energy-aware navigation and infotainment integration.',tags:['REST','GNSS','CarPlay'],kind:'map',count:15}];
const tests = [];
let page='home',pid='zf',detail='ZF-001',labMode='CAN',projectTab='overview',filter='',search='',typeFilter='',labState={online:true,rpm:85,soc:76,inject:false,hr:145,power:180,log:['[INFO] Synthetic session initialized']},weights={distance:35,availability:45,price:20};
const $=s=>document.querySelector(s);
function icon(k){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`}function tags(arr){return `<div class="tags">${arr.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div>`}function btn(text,route,primary=false){return `<button class="btn ${primary?'primary':''}" data-go="${route}">${text} <span aria-hidden="true">→</span></button>`}function go(route){if(location.hash.slice(1)===route){renderRoute();return;}location.hash=route;}
function head(k,title,desc,action=''){return `<div class="page-head"><div><div class="eyebrow">${k}</div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`}function footer(){return `<div class="bottomnote"><span>Independent portfolio · reconstructed examples · no original company test results or confidential artifacts.</span><span>Engineering content / v1.0.0</span></div>`}
function diagram(kind='hero'){const blue='#83b9ef',teal='#67c8b7',amber='#ecb16c',mut='#92a7bc';let body='';if(kind==='config'){body=`<g fill="none" stroke="${blue}" stroke-width="1.6"><rect x="42" y="27" width="244" height="140" rx="8" fill="#142231"/><path d="M42 53h244"/><circle cx="56" cy="40" r="3"/><circle cx="66" cy="40" r="3"/><circle cx="76" cy="40" r="3"/><rect x="56" y="66" width="73" height="85" rx="4"/><rect x="143" y="66" width="126" height="35" rx="4"/><path d="M154 77h93m-93 10h60m-94 32h-53m0 12h53m29-14h102m-102 13h80m-80 13h95"/><path d="M164 167v19h-35m35 0h35"/></g><g fill="${mut}" font-size="9" font-family="monospace"><text x="57" y="19">OEM CONFIGURATION / UI</text><text x="153" y="96">RELEASE / DATA</text></g><g transform="translate(305 82)" stroke="${teal}" fill="#193332"><ellipse cx="37" cy="0" rx="28" ry="10"/><path d="M9 0v55c0 14 56 14 56 0V0"/><path d="M9 17c0 14 56 14 56 0M9 35c0 14 56 14 56 0" fill="none"/></g><path d="M286 111h27" stroke="${teal}" stroke-dasharray="3 3"/><text x="304" y="161" fill="${mut}" font-size="9" font-family="monospace">DB / API</text>`}else if(kind==='display'){body=`<g transform="translate(130 15)"><rect x="0" y="0" width="125" height="180" rx="17" fill="#101722" stroke="#70869c" stroke-width="2"/><rect x="8" y="16" width="109" height="135" rx="7" fill="#23394a" stroke="#405c73"/><path d="M14 85l28-38 17 20 24-22 28 26M15 99h93M15 118h93" stroke="${teal}" fill="none" stroke-width="2"/><path d="M20 106h37v18h34v18" stroke="${blue}" stroke-width="2" fill="none"/><circle cx="62" cy="163" r="6" fill="#2c3c4d" stroke="#7891a8"/><text x="62" y="38" fill="#e4f2ff" text-anchor="middle" font-size="20" font-family="monospace">25.4</text></g><g stroke="${blue}" fill="none" stroke-width="1.8"><path d="M279 55q30 24 0 48m10-57q42 34 0 66M103 69q-26 20 0 40m-10-49q-39 29 0 58"/></g><text x="34" y="148" fill="${mut}" font-size="10" font-family="monospace">ANT+ / BLE</text><text x="268" y="147" fill="${mut}" font-size="10" font-family="monospace">GNSS</text>`}else if(kind==='map'){body=`<g stroke="#41586b" fill="none" stroke-width="2">${Array.from({length:6},(_,i)=>`<path d="M${25+i*66} 0v200M0 ${10+i*34}h400"/>`).join('')}<path d="M0 166 100 82 220 141 400 55" stroke="#537b89" stroke-width="10" opacity=".55"/></g><path d="M33 176V112h91V46h148v75h85V32" stroke="${teal}" stroke-width="4" fill="none" stroke-linejoin="round"/><g fill="#102431" stroke="${teal}" stroke-width="2"><circle cx="33" cy="176" r="6"/><circle cx="357" cy="32" r="6"/><rect x="113" y="99" width="22" height="22" rx="4"/><rect x="260" y="109" width="22" height="22" rx="4"/></g><text x="20" y="20" font-size="10" fill="${mut}" font-family="monospace">SYNTHETIC ROUTE / ENERGY</text>`}else{body=`<g transform="translate(50 14)" stroke="#85a4ba" stroke-width="1.5" fill="none"><path d="M25 51 77 19h93l40 23 25 62-35 47-79 29-78-31-30-45z" fill="#203c4a"/><path d="M27 58 79 31h85l34 21 24 51-32 40-68 23-68-26-26-37z" stroke="#9ab4c6"/><circle cx="120" cy="98" r="62" fill="#192b38"/><circle cx="120" cy="98" r="48"/><circle cx="120" cy="98" r="29" fill="#284857"/><circle cx="120" cy="98" r="12" fill="#13222d"/>${Array.from({length:12},(_,i)=>`<path d="M120 45v13" transform="rotate(${i*30} 120 98)" stroke="#54778a"/>`).join('')}<path d="M215 66h35l13 17v38h-36m-13-43h29v30h-24"/><circle cx="35" cy="82" r="4"/><circle cx="199" cy="66" r="4"/><circle cx="190" cy="140" r="4"/><path d="M250 94h20v48h28" stroke="${amber}" stroke-dasharray="4 3"/><rect x="298" y="125" width="38" height="34" rx="4" stroke="${amber}"/><path d="M304 135h26m-26 8h26m-26 8h26" stroke="${amber}"/></g><g font-family="monospace" font-size="9" fill="${mut}"><text x="13" y="19">DRIVE UNIT / ILLUSTRATION</text><text x="290" y="188">CAN INTERFACE</text></g>`}return `<svg viewBox="0 0 400 205" role="img" aria-label="Illustrative ${kind} engineering schematic"><defs><pattern id="grid${kind}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#6987a5" stroke-opacity=".12"/></pattern></defs><rect width="400" height="205" fill="url(#grid${kind})"/>${body}</svg>`}
function projectCard(p){return `<button class="project" data-go="projects/${p.id}"><div class="project-art">${diagram(p.kind)}</div><div class="project-copy"><div class="kicker">${p.code}</div><h3>${p.name} <span style="color:var(--blue);float:right">↗</span></h3><p>${p.description}</p>${tags(p.tags)}</div></button>`}
function profileIntro() {
  const report = readSuite(labRunSnapshot.cases);
  const benchCount = tests.filter(t => t.project === 'bench').length;
  const labCount = tests.filter(t => t.project === 'lab').length;
  const projectCases = tests.filter(t => t.project !== 'lab' && t.project !== 'bench');
  const representedProjects = new Set(projectCases.map(t => t.project)).size;
  const stats = [
    ['#projects', projects.length, 'Professional projects', 'GPS Tuner · 2022–2025'],
    ['#library', tests.length, 'Engineering test designs', `${projectCases.length} test cases across ${representedProjects} projects<br>${benchCount} bench tests · ${labCount} lab tests`],
    ['#lab/results', report.passed+'/'+report.total, 'Python tests passed', report.models+' model · '+report.integrations+' integration'],
    ['#research/tests', piTests.length, 'Thesis test designs', 'Research in progress']
  ];
  return `<div class="hero">
    <div>
      <div class="eyebrow">Gergely Gulácsi · Software Test Engineer</div>
      <h1>Testing mobility.<br><em>From signals to systems.</em></h1>
      <p>I tested e-bike drive systems on a physical bench using USB–CAN and compared motor data with HMI readings. In my independent Python lab, I test how software detects signal errors.</p>
      <div class="actions">
        <a class="btn primary" href="#bench">Explore the motor bench →</a>
        <a class="btn" href="#library/LAB-005">See a fault detection test →</a>
      </div>
    </div>
    <div class="hero-art"><div class="art-label"><span>FIG. 01 — DRIVE SYSTEM</span><span>CONCEPT SCHEMATIC</span></div>
      ${diagram('motor')}<div class="art-label"><span>ECU / HMI / CAN</span><span>NOT TO SCALE</span></div>
    </div>
  </div>
  <div class="stats profile-stats">${stats.map(([href,n,label,caption]) =>
    `<a href="${href}" class="stat"><strong>${n}</strong><span>${label} ↗</span><small>${caption}</small></a>`
  ).join('')}</div>
  <div class="scope-note"><strong>How to read the results</strong>
    <span>The Python report covers ${report.models} of the ${tests.length} engineering designs and ${report.integrations} additional integration checks.
    Project and bench test designs use synthetic data. Thesis designs are counted separately.</span>
    <a class="example-entry" href="#library/EV-014">Try a route API check →</a>
  </div>`;
}
function home(){return profileIntro() + `<div class="sectionhead"><div><h2>Selected engineering case studies</h2><p>Professional project context, reconstructed test examples and illustrative diagrams.</p></div><button class="textbtn" data-go="projects">All 8 projects →</button></div><div class="cards">${[projects[0],projects[1],projects[7]].map(projectCard).join('')}</div><div class="two space"><div class="panel"><div class="kicker">Independent development</div><h3 style="margin-top:7px">Virtual Engineering Lab</h3><p>Experiment with simulated CAN, BLE and ANT+ data. No physical device connection is required.</p>${btn('Open lab','lab')}</div><div class="panel"><div class="kicker" style="color:var(--teal)">Academic research · in progress</div><h3 style="margin-top:7px">Parking Intelligence</h3><p>Urban parking decision support using Python, FastAPI, GIS and data quality engineering.</p>${btn('Explore thesis','research')}</div></div>${footer()}`}
function arch(nodes=['Angular UI','PHP REST API','MySQL'],labels2=['HTTPS / JSON','Data access']){return `<svg class="arch" viewBox="0 0 560 205" role="img" aria-label="Illustrative system layer diagram"><g stroke="#334c62" fill="none">${Array.from({length:9},(_,i)=>`<path d="M${i*70} 0v205" opacity=".35"/>`).join('')}${Array.from({length:5},(_,i)=>`<path d="M0 ${i*50}h560" opacity=".35"/>`).join('')}</g>${nodes.map((n,i)=>`<g transform="translate(${15+i*185} 72)"><rect width="160" height="60" rx="7" fill="#1b3249" stroke="#5d83a9"/><text x="80" y="24" text-anchor="middle" fill="#e7f2ff" font-size="13" font-weight="600">${esc(n)}</text><text x="80" y="43" text-anchor="middle" fill="#9fb6ce" font-size="10">${['Interface','Logic / interface','Data / target'][i]}</text></g>`).join('')}<g stroke="#79b6ef" stroke-width="2" fill="none"><path d="M175 102h25m-6-4 6 4-6 4M360 102h25m-6-4 6 4-6 4"/></g><g fill="#91abc2" font-size="10" text-anchor="middle" font-family="monospace"><text x="187" y="56">${esc(labels2[0])}</text><text x="372" y="56">${esc(labels2[1])}</text><text x="280" y="176">ILLUSTRATIVE LOGICAL MODEL · NOT ORIGINAL ARCHITECTURE</text></g></svg>`}
const zfUse=[['UC-01','OEM configuration','Create and validate model-specific configurations.'],['UC-02','Components & association','Check supported component records and relationships.'],['UC-03','Release lifecycle','Validate software version metadata and status.'],['UC-04','Production & EOL data','Verify identification and configuration consistency.'],['UC-05','API & database validation','Validate JSON schemas, rules and persisted records.']];
function bench(){return `${head('03 / Testing environments','Physical & interface testing','The physical bench is a separate environment from the OEM configuration web application.')}<div class="two"><div class="panel"><div class="panelcap">Physical test environment</div><h2>Motor bench and USB–CAN</h2><p>Illustrative setup: PC, communication interface and real drive-system components.</p>${arch(['Test PC','USB–CAN','Motor ECU'],['USB','CAN'])}<div class="note">Confirmed functional integration experience; raw CAN frame analysis and closed-loop HiL are not claimed.</div><button class="btn space" data-filter="bench">Explore bench tests →</button></div><div class="panel"><div class="panelcap">Wireless validation</div><h2>Sensor simulation & BLE tools</h2><div class="rowlist"><div class="item"><span class="num">01</span><div><b>nRF Connect</b><small>BLE discovery and connection investigation; sample GATT operations.</small></div></div><div class="item"><span class="num">02</span><div><b>SimulANT</b><small>Illustrative controlled sensor inputs for physical device validation.</small></div></div><div class="item"><span class="num">03</span><div><b>Field testing</b><small>Navigation, GNSS and connected device functionality under real usage.</small></div></div></div>${btn('Open virtual lab','lab')}</div></div>${footer()}`}
function protocol(){return `${head('04 / Communication interfaces','Protocol & interface map','The physical bench and the independent Python model cover different kinds of testing.')}<div class="cards">${[['CAN / USB–CAN','Physical drive-system integration','Functional bench experience'],['Bluetooth LE / GATT','Connected devices, nRF Connect','Sample GATT tests; exact historical operations unverified'],['ANT+ / ANT+ LEV','Sensors and SimulANT','Sensor integration and illustrative inputs'],['Wi-Fi / HTTP / REST','Connectivity and application services','Functional and API validation'],['GNSS / GPX / FIT','Navigation and activity data','Positioning and file formats, not bus protocols'],['UDS / ISO-TP','Independent lab','Python model and virtual integration checks. No physical ECU validation.']].map(x=>`<div class="panel"><div class="kicker">Interface / technology</div><h2 style="margin-top:8px">${x[0]}</h2><p>${x[1]}</p><div class="note">${x[2]}</div></div>`).join('')}</div>${footer()}`}
function library() {
  const sources = [...projects.map(p=>[p.id,p.name]), ['bench','Physical bench'], ['lab','Independent lab']];
  const types = [...new Set(tests.map(t=>t.type))];
  const intro = 'Reconstructed project and bench designs use illustrative data. Only the independent lab cases link to recorded Python results.';
  return `${head('05 / Test engineering library','Test case explorer',intro)}
  <nav class="example-links" aria-label="Featured examples">
    <strong>Try an example</strong>
    <a href="#library/EV-014">EV route JSON ↗</a>
    <a href="#library/ZF-018">Battery data types ↗</a>
    <a href="#library/SIG-023">Activity sync ↗</a>
  </nav>
  <div class="library">
    <div class="panel" style="padding:14px">
      <div class="filters">
        <label class="sr" for="search">Search cases</label>
        <input id="search" class="search" placeholder="ID, keyword, API path…" value="${esc(search)}">
        <select id="filter" aria-label="Filter by project">
          <option value="">All projects</option>
          ${sources.map(([v,n])=>`<option value="${v}" ${v===filter?'selected':''}>${esc(n)}</option>`).join('')}
        </select>
        <select id="typeFilter" aria-label="Filter by type">
          <option value="">All types</option>
          <option value="examples" ${typeFilter==='examples'?'selected':''}>API samples (${Object.keys(apiExamples).length})</option>
          ${types.map(x=>`<option ${x===typeFilter?'selected':''}>${esc(x)}</option>`).join('')}
        </select>
      </div>
      <div class="panelcap"><span id="resultCount" role="status"></span><span>SELECT A CASE</span></div>
      <div class="tablewrap"><table>
        <thead><tr><th>ID</th><th>Test case</th><th>Type</th></tr></thead>
        <tbody id="testrows"></tbody>
      </table></div>
    </div>
    <div class="panel" id="testdetail"></div>
  </div>${footer()}`;
}

function caseProject(t) {
  return projects.find(p=>p.id===t.project)?.name || (t.project==='bench'?'Physical motor bench':'Independent lab');
}

// Include the matching field in the row when a search hits a fixture or a step.
function matchCase(t, term) {
  const heading = [t.id,t.title,t.type,t.project,caseProject(t),apiExamples[t.id]?'API sample':''];
  if (!term || heading.some(s=>s.toLowerCase().includes(term))) return '';
  const variants = apiExamples[t.id] || [];
  const fields = [t.objective,t.fixture,t.pre,...t.steps,...t.oracles,t.expected,
    ...variants.flatMap(v=>[v.request.method+' '+v.request.path,v.label,JSON.stringify(v.request),JSON.stringify(v.response)])];
  const match=fields.find(s=>s.toLowerCase().includes(term));
  if (!match) return null;
  const start=Math.max(0,match.toLowerCase().indexOf(term)-22);
  const end=start+term.length+56;
  return (start?'…':'')+match.slice(start,end)+(end<match.length?'…':'');
}

function renderCaseList() {
  const term=search.trim().toLowerCase();
  const found=[];
  for (const t of tests) {
    if (filter && t.project!==filter) continue;
    if (typeFilter==='examples' ? !apiExamples[t.id] : typeFilter && t.type!==typeFilter) continue;
    const snippet=matchCase(t,term);
    if (snippet!==null) found.push({t,snippet});
  }
  if (!found.some(row=>row.t.id===detail)) detail=found[0]?.t.id||'';
  $('#resultCount').textContent=`${found.length} of ${tests.length} test cases`;
  $('#testrows').innerHTML=found.map(({t,snippet})=>`<tr data-id="${t.id}" class="${t.id===detail?'selected':''}">
    <td><button class="textbtn id" style="padding:0" data-id="${t.id}">${t.id}</button></td>
    <td><strong>${esc(t.title)}</strong><small>${esc(caseProject(t))}${apiExamples[t.id]?' · <span class="api-flag">API sample</span>':''}</small>
      ${snippet?`<small>${esc(snippet)}</small>`:''}</td>
    <td><span class="tag ${t.type==='Negative'?'negative':''}">${esc(t.type)}</span></td>
  </tr>`).join('') || '<tr><td colspan="3">No cases match your filters.</td></tr>';
  return found.find(row=>row.t.id===detail)?.t;
}

function updateLibrary() {
  const t=renderCaseList();
  const el=$('#testdetail');
  if (!t) {
    el.innerHTML='<h2>No test selected</h2><p>Adjust your search or project filter.</p>';
    return;
  }
  const g=groupRows.find(g=>g.key===t.group);
  const project=t.project!=='lab' && t.project!=='bench';
  const recorded=t.project==='lab' && labResults[t.id];
  const kind=t.scope.startsWith('Independent') ? 'Independent example' :
    t.scope.startsWith('Documentation-inspired') ? 'Documentation-inspired example' : 'Reconstructed design';
  el.innerHTML=`<div class="panelcap"><span>${t.id} / Test specification</span><span>NOT EXECUTED</span></div>
    <h2 tabindex="-1" class="detail-title">${esc(t.title)}</h2>
    ${tags([t.type,'Priority: '+t.priority,kind])}
    <p class="case-objective">${esc(t.objective)}</p>
    <div class="detail-label">${project?'Synthetic test data':'Test data / reference'}</div>
    <p class="case-data">${esc(t.fixture)}</p>
    ${apiPanel(t.id)}
    <div class="detail-label">Preconditions</div><p>${esc(t.pre)}</p>
    <div class="detail-label">Steps and expected results</div>
    <div class="steps">${t.steps.map((a,i)=>`<div class="eng-step"><span class="num">${i+1}</span><div><strong>${esc(a)}</strong><small>Expected: ${esc(t.oracles[i])}</small></div></div>`).join('')}</div>
    <div class="detail-label">Acceptance criterion</div><div class="note teal">${esc(t.expected)}</div>
    <div class="detail-label">Requirement / use case</div><p><strong>${g.id} · ${g.uc}</strong><br>${esc(g.requirement)}</p>
    <div class="detail-label">Execution and scope</div>
    <p data-execution>${recorded?'':'No original execution result is claimed.'}</p>
    <p>${evidence(t)}</p>
    ${t.project==='bench'?'<p>Manufacturer-approved procedures and real specifications are required.</p>':''}
    ${t.project==='lab'?'<p>Physical HiL and ISO conformance are outside the scope of the model.</p>':''}
    <div class="summary-nav">
      <a class="btn small" href="${scenarioURL(t)}">View scenario design →</a>
      <button type="button" class="textbtn back-list" data-list-return="library">← Back to list</button>
    </div>`;
  if (recorded) {
    el.querySelector('.panelcap span:last-child').textContent='MODEL '+recorded.status;
    const explain = t.id==='LAB-005'
      ? 'The comparison must reject 90 RPM against an 85 RPM reference. Detecting the discrepancy is the expected outcome. ' : '';
    el.querySelector('[data-execution]').innerHTML=`Recorded Python model · <strong>${esc(recorded.status)}</strong>. ${explain}
      <a href="#lab/results/${t.id}">View execution report ↗</a>`;
  }
}

function apiPanel(id) {
  const variants = apiExamples[id];
  if (!variants) return '';
  const published = variants[0].request.path.startsWith('/v2/');
  const origin = published
    ? '<a href="https://developer.evnavigation.com/api" target="_blank" rel="noopener noreferrer">EV API documentation ↗</a> · selected fields with synthetic values and local rules'
    : 'Fictional endpoint and rules for this portfolio';
  return `<section class="api-panel" aria-label="Offline API exercise">
    <div class="api-title"><h3>API response check</h3><span>OFFLINE</span></div>
    <p>${origin}. No request is sent. Checks use the sample status and selected fields.</p>
    <label for="api-variant">Sample exchange</label>
    <select id="api-variant">${variants.map((v,i)=>`<option value="${i}">${i+1} / ${variants.length} · ${esc(v.label)}</option>`).join('')}</select>
    <div id="api-exchange">${renderExchange(variants[0])}</div>
  </section>`;
}

function renderExchange(item) {
  const {method, path, headers, query, body, timeoutMs} = item.request;
  const payload = [['Headers',headers],['Query parameters',query],['JSON body',body]].map(([label,data])=>
    data ? `<details ${Object.keys(data).length<=4 && JSON.stringify(data).length<120?'open':''}><summary>${label}</summary><pre>${esc(JSON.stringify(data,null,2))}</pre></details>` : '').join('');
  const response = item.status === null
    ? `<div class="api-path">Timeout after ${timeoutMs} ms · no response</div>`
    : `<div class="api-response">
        <label for="api-json">Response JSON · editable</label>
        <label>HTTP <input id="api-status" aria-label="HTTP status" type="text" inputmode="numeric" maxlength="3" value="${item.status}"></label>
      </div>
      <textarea id="api-json" spellcheck="false" autocapitalize="off" autocomplete="off" rows="${Math.min(11,JSON.stringify(item.response,null,2).split('\n').length)}">${esc(JSON.stringify(item.response,null,2))}</textarea>`;
  return `<div class="api-path"><b>${method}</b> ${esc(path)}</div>${payload}
    <p class="api-expect"><strong>Expected</strong> ${esc(item.expectation)}</p>
    ${response}
    <div class="api-buttons">
      <button type="button" class="btn primary small" id="api-check">Check sample</button>
      ${item.status===null?'':'<button type="button" class="textbtn" id="api-reset">Reset sample</button>'}
    </div>
    <div id="api-result" role="status" aria-live="polite"></div>
  `;
}

function runSample(item) {
  const out = $('#api-result');
  const status = $('#api-status')?.value.trim();
  if (item.status !== null && !/^[1-5]\d\d$/.test(status)) {
    out.textContent = 'Enter a three-digit HTTP status from 100 to 599.';
    return;
  }
  let body = null;
  try {
    if (item.status !== null) body = JSON.parse($('#api-json').value);
  } catch {
    out.textContent = 'Invalid JSON. Check the quotes, commas and brackets, or reset the sample.';
    return;
  }
  const result = checkSample(item, status === undefined ? null : Number(status), body);
  const title = result.matched ? (item.fault ? 'Expected defect detected' : 'Sample matches the checks') :
    (!result.failures.length ? 'Fields are valid. The intended defect is absent.' : 'Unexpected response');
  out.innerHTML = `<div class="api-outcome ${result.matched?'matches':''}"><strong>${title}</strong>
    <ul>${result.tests.map(r=>`<li class="${r.ok?'':'miss'}">${r.ok?'✓':r.key===item.fault?'Expected mismatch ·':'Mismatch ·'} ${esc(r.label)}</li>`).join('')}</ul>
    <small>Local response check only. No product, UI or database test was run.</small></div>`;
}
document.addEventListener('change', e => {
  if (e.target.id==='api-variant') $('#api-exchange').innerHTML=renderExchange(apiExamples[detail][e.target.value]);
});
document.addEventListener('input', e => {
  if (['api-json','api-status'].includes(e.target.id)) $('#api-result').textContent='';
});
document.addEventListener('click', e => {
  const id=e.target.id;
  if (id!=='api-check' && id!=='api-reset') return;
  const item=apiExamples[detail][$('#api-variant').value];
  if (id==='api-reset') {
    $('#api-exchange').innerHTML=renderExchange(item);
    $('#api-json').focus();
  } else {
    runSample(item);
    $('#api-result').scrollIntoView({block:'nearest'});
  }
});

function lab(){return `${head('06 / Independent engineering lab','Virtual interface validation','Interactive browser models with synthetic signals. These are not real CAN, BLE or ANT+ interfaces and are not HiL tests.',`<span class="tag amber">Educational simulation</span>`)}<div class="subtabs">${['CAN','BLE','ANT+'].map(m=>`<button data-mode="${m}" class="${labMode===m?'active':''}">${m==='CAN'?'CAN / ECU':m==='BLE'?'BLE / GATT':'ANT+ sensors'}</button>`).join('')}</div><div class="labgrid"><div class="panel"><div class="panelcap">Signal control / input</div><h2>${labMode==='CAN'?'Virtual motor ECU':labMode==='BLE'?'Virtual BLE peripheral':'Virtual ANT+ sensor source'}</h2><p>Change reference values and introduce an example decoding discrepancy.</p><div id="labcontrols"></div><div class="actions"><button class="btn primary" id="labrun">Run validation →</button><button class="btn" id="labreset">Reset</button></div><div class="note">${labMode==='CAN'?'Try +5 at 85 RPM. A failing signal check is the expected outcome in <a href="#library/LAB-005">LAB-005</a>.':'All values are synthetic.'}</div></div><div class="panel"><div class="panelcap"><span>Receiver / output</span><span id="labstatus"></span></div><div id="laboutput"></div><div class="panelcap space">Synthetic diagnostic log</div><div id="lablog" class="log" role="log" aria-live="polite"></div></div></div><div class="panel space"><div class="sectionhead"><div><h2>Architecture</h2><p>Logical model of the browser simulation.</p></div></div>${arch(['Reference signal','Virtual transport','Receiver / check'],['Synthetic data','Decode'])}</div>${footer()}`}
function control(k,n,min,max,unit){return `<div class="control"><label for="${k}">${n}<output id="out-${k}">${labState[k]} ${unit}</output></label><input type="range" id="${k}" data-lab="${k}" min="${min}" max="${max}" value="${labState[k]}" data-unit="${unit}"></div>`}
function setupLab(){ $('#labcontrols').innerHTML=`${labMode==='BLE'?control('soc','Battery state of charge',0,100,'%'):labMode==='ANT+'?control('rpm','Cadence',0,180,'RPM')+control('hr','Heart rate',40,220,'BPM')+control('power','Power',0,600,'W'):control('rpm','Motor speed',0,200,'RPM')+control('soc','Battery state of charge',0,100,'%')}<label class="toggle"><input id="online" type="checkbox" ${labState.online?'checked':''}> Simulated connection available</label><label class="toggle"><input id="inject" type="checkbox" ${labState.inject?'checked':''}> Inject +5 error in primary decoded signal</label>`;updateLab()}
function labPairs(){let pairs=labMode==='BLE'?[['Battery level',labState.soc,'%']]:labMode==='ANT+'?[['Cadence',labState.rpm,'RPM'],['Heart rate',labState.hr,'BPM'],['Power',labState.power,'W']]:[['Motor speed',labState.rpm,'RPM'],['Battery SoC',labState.soc,'%']];return pairs.map((p,i)=>[...p,p[1]+(i===0&&labState.inject?5:0)])}
function updateLab(){let pairs=labPairs();$('#labstatus').innerHTML=`<span style="color:${labState.online?'var(--teal)':'var(--red)'}">${labState.online?'● ONLINE':'● OFFLINE'}</span>`;$('#laboutput').innerHTML=`<div class="screen"><h3>${labMode} / SIMULATED DEVICE DISPLAY</h3><div class="metrics">${pairs.map(([n,v,u,a])=>`<div class="metric"><span>${n}</span><strong>${labState.online?a:'—'}</strong><small>${u}</small></div>`).join('')}</div></div><table><thead><tr><th>Signal</th><th>Expected</th><th>Actual</th><th>Check</th></tr></thead><tbody>${pairs.map(([n,v,u,a])=>`<tr><td>${n}</td><td>${v}</td><td>${labState.online?a:'—'}</td><td style="color:${!labState.online?'var(--dim)':v===a?'var(--teal)':'var(--red)'}">${!labState.online?'N/A':v===a?'MATCH':'MISMATCH'}</td></tr>`).join('')}</tbody></table>`;$('#lablog').textContent=labState.log.join('\n');$('#lablog').scrollTop=$('#lablog').scrollHeight}
const parking=[{name:'Facility A',d:250,f:12,p:600,x:120,y:73},{name:'Facility B',d:450,f:75,p:500,x:300,y:102},{name:'Facility C',d:800,f:55,p:300,x:60,y:205},{name:'Facility D',d:350,f:30,p:450,x:205,y:194}];function rankData(){let sum=weights.distance+weights.availability+weights.price;return parking.map(p=>({...p,score:sum?100*(weights.distance*(1-p.d/1000)+weights.availability*p.f/100+weights.price*(1-p.p/1000))/sum:0})).sort((a,b)=>b.score-a.score)}
function research(){return `${head('07 / Academic research','Parking Intelligence','Urban parking decision support system with Python and FastAPI.',`<span class="tag research">BProf research · in progress</span>`)}<div class="research-intro"><div class="symbol">P</div><div><h2>From spatial data to parking recommendations</h2><p>Neumann János University · GAMF · Engineering informatics BProf. Planned data source: Budapest Közút parking data. The prototype below uses synthetic data only.</p></div></div><div class="research-layout"><div class="panel"><div class="panelcap"><span>Spatial decision support</span><span>FIG. 05 / SYNTHETIC</span></div><h2>Destination-based ranking</h2><p>Adjust criteria and compare example parking alternatives.</p><div id="parkingmap"></div><div class="legend"><span><i style="background:var(--teal)"></i> Highest rank</span><span>● Destination</span><span>Illustrative map, not geography</span></div></div><div class="panel"><div class="panelcap">Decision engine / inputs</div><h2>Preference weights</h2>${[['distance','Distance'],['availability','Free capacity'],['price','Price']].map(([k,n])=>`<div class="control" style="margin:10px 0"><label for="w-${k}">${n}<output id="wout-${k}">${weights[k]}</output></label><input type="range" min="0" max="100" value="${weights[k]}" step="5" id="w-${k}" data-weight="${k}"></div>`).join('')}<div class="panelcap space">Ranked alternatives</div><div id="ranking"></div></div></div><div class="two space"><div class="panel"><div class="panelcap">Planned architecture</div><h2>Data to recommendation</h2>${arch(['Data / ETL','Spatial engine','FastAPI'],['Validated data','Ranked results'])}</div><div class="panel"><div class="panelcap">Research scope</div><h2>Methods & validation</h2><div class="rowlist"><div class="item"><span class="num">01</span><div><b>Data engineering & GIS</b><small>Python, Pandas, GeoPandas, Shapely; SQLite → PostGIS.</small></div></div><div class="item"><span class="num">02</span><div><b>Recommendation and API validation</b><small>Ranking, freshness, geospatial logic, OpenAPI.</small></div></div><div class="item"><span class="num">03</span><div><b>Predictive analytics</b><small>Planned machine learning experiments; no results claimed.</small></div></div></div></div></div>${footer()}`}
function updateResearch(){const r=rankData(),sum=weights.distance+weights.availability+weights.price;$('#parkingmap').innerHTML=`<svg class="arch" viewBox="0 0 410 265" role="img" aria-label="Synthetic parking location map"><rect width="410" height="265" fill="#162830"/><g stroke="#3b505b" fill="none" stroke-width="13">${[45,120,205,300,370].map(x=>`<path d="M${x} 0v265"/>`).join('')}${[30,73,125,194,237].map(y=>`<path d="M0 ${y}h410"/>`).join('')}</g><g stroke="#60747b" stroke-width="1" stroke-dasharray="3 5">${[45,120,205,300,370].map(x=>`<path d="M${x} 0v265"/>`).join('')}</g><path d="M0 250Q105 150 190 260" stroke="#356878" stroke-width="25" fill="none"/><circle cx="205" cy="125" r="85" fill="none" stroke="#77b6fc" stroke-dasharray="5 5" opacity=".6"/><circle cx="205" cy="125" r="6" fill="#77b6fc" stroke="#eff6ff" stroke-width="2"/><text x="218" y="119" fill="#c7d9ec" font-size="11">Destination</text>${parking.map(p=>`<g transform="translate(${p.x} ${p.y})"><rect x="-14" y="-14" width="28" height="28" rx="5" fill="${sum&&r[0].name===p.name?'#60d4bc':'#304c5d'}" stroke="${sum&&r[0].name===p.name?'#b3f4e3':'#7a9aaf'}"/><text y="4" text-anchor="middle" font-size="12" font-weight="700" fill="${sum&&r[0].name===p.name?'#10332e':'#dcebf4'}">${p.name.slice(-1)}</text></g>`).join('')}<text x="12" y="252" fill="#92a9b5" font-size="10" font-family="monospace">SYNTHETIC DATA · NOT A REAL MAP</text></svg>`;$('#ranking').innerHTML=sum?r.map((p,i)=>`<div class="rank"><span class="ranknum">0${i+1}</span><div><strong>${p.name}</strong><small>${p.d} m · ${p.f} free / 100 · ${p.p} HUF/h</small><div class="bar"><div style="width:${p.score}%"></div></div></div><div class="score">${p.score.toFixed(1)}</div></div>`).join(''):'<p>Set at least one nonzero weight to rank alternatives.</p>'}
function patents(){return `${head('08 / Technology research','Public patent references','Separate background research, not a claim of authorship, implementation or personal participation.')}<div class="panel links"><h2>GPS Tuner related public documents</h2>${[['EP3033593B1','Real range display'],['EP3033590B1','Energy monitoring'],['EP3033592B1','Draw & Plan routing'],['EP3033591B1','Performance-based routing'],['US9080872B2','GPS and map processing']].map(([id,t])=>`<a href="https://patents.google.com/patent/${id}/en" target="_blank" rel="noopener noreferrer">${id} — ${t} ↗</a>`).join('')}<div class="note">Patent identifiers are carried forward from the research plan; legal status and current ownership are not evaluated in this portfolio.</div></div>${footer()}`}
function about(){return `${head('09 / Profile & references','About the portfolio','Gergely Gulácsi · Software Test Engineer. Independent showcase of professional activities and ongoing learning.')}<div class="two"><div class="panel"><h2>Professional background</h2><p>GPS Tuner Systems, 2022–2025: software QA, e-mobility, connected devices and navigation. I used a physical bench and a USB–CAN interface to compare drive data with the display and to check recovery after communication loss.</p><p>My automation work includes Playwright, C#/.NET, Reqnroll and API testing. The <a href="#lab/results">Python lab</a> is an independent project.</p><h3>Education</h3><p>Engineering informatics BProf, Neumann János University (in progress). Planned MSc studies.</p><div class="note">This portfolio is independent, not an official GPS Tuner or partner publication.</div></div><div class="panel links"><h2>Public technical references</h2>${[['GPS Tuner','https://gpstuner.com/'],['SIGMA','https://sigma.bike/'],['Nordic Semiconductor','https://www.nordicsemi.com/'],['Garmin ANT developer','https://developer.garmin.com/ant-program/'],['Bluetooth SIG','https://www.bluetooth.com/specifications/']].map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${n} ↗</a>`).join('')}</div></div>${footer()}`}

const projectSpecs={
zf:{group:'manufacturing',nodes:['Angular UI','PHP REST API','MySQL'],links:['HTTPS / JSON','Data access'],scope:'OEM-specific manufacturing configuration and software lifecycle management. The physical motor bench is documented separately.',tasks:[['OEM configuration','Model, brand, motor and battery configuration rules.'],['API validation','Postman / JavaScript assertions, nested JSON and negative cases.'],['Data consistency','MySQL / phpMyAdmin record verification.'],['Production & lifecycle','Component associations, EOL data and release metadata.']],uses:zfUse,sources:[['GPS Tuner','https://gpstuner.com/'],['ZF public product information','https://www.zf.com/']]},
sigma:{group:'embedded',nodes:['Sensor / eBike','ANT+ / BLE','ROX device'],links:['Wireless signals','Device data'],scope:'Physical cycling computer firmware, sensor integration, GNSS and field validation.',tasks:[['Firmware validation','Installation, version compatibility and regression.'],['Sensor integration','ANT+, BLE, radar, Shimano Di2 and eBike connections.'],['Navigation','GNSS, offline maps, GPX/FIT and rerouting.'],['HMI & sync','Display, buttons, USB-C and SIGMA RIDE data exchange.']],uses:[['SIG-UC-01','Sensor connectivity','Discovery, pairing, signal validation and recovery.'],['SIG-UC-02','Firmware lifecycle','Installation and regression.'],['SIG-UC-03','Navigation','Position, route and rerouting validation.']],sources:[['SIGMA ROX product information','https://sigma.bike/product/rox-12-1-evo/'],['nRF Connect','https://www.nordicsemi.com/Products/Development-tools/nRF-Connect-for-mobile']]},
zfbike:{group:'connected',nodes:['eBike drive','Vehicle interface','Mobile app'],links:['Vehicle data','BLE / app link'],scope:'Android/iOS integration with compatible eBike drive systems and physical hardware.',tasks:[['Connection','Vehicle discovery and connectivity.'],['Telemetry','Motor, battery and ride data.'],['Compatibility','Supported hardware and firmware combinations.'],['Regression','Mobile and field validation.']],uses:[['APP-UC-01','Vehicle integration','Connection and telemetry consistency.'],['APP-UC-02','Compatibility','Mobile and firmware combinations.']],sources:[['GPS Tuner','https://gpstuner.com/'],['Companion app features','https://gpstuner.com/white-label/']]},
fantic:{group:'connected',nodes:['Supported drive','Vehicle interface','Fantic app'],links:['Vehicle data','Mobile link'],scope:'Multi-platform eBike application testing; product support is not proof of personal testing of every device.',tasks:[['Drive integration','Supported Brose, Yamaha and TQ environments.'],['Mobile compatibility','Android / iOS versions and connected hardware.'],['Telemetry & tuning','Supported settings, battery and assistance data.'],['Field regression','Reproduce issues and verify fixes.']],uses:[['FAN-UC-01','Multi-drive compatibility','Supported configuration and connection.'],['FAN-UC-02','Telemetry','Vehicle data and supported settings.']],sources:[['GPS Tuner','https://gpstuner.com/'],['Companion app features','https://gpstuner.com/white-label/']]},
fischer:{group:'connected',nodes:['eBike display','BLE interface','e-Connect app'],links:['Vehicle data','Mobile link'],scope:'Connected eBike dashboard, navigation and compatibility validation.',tasks:[['Pairing','Mobile device and supported eBike connection.'],['Dashboard','Battery, speed, distance and assistance data.'],['Navigation','Offline maps, GPX and routes.'],['Regression','Platform compatibility and defect retesting.']],uses:[['FIS-UC-01','Vehicle dashboard','Battery and ride data consistency.'],['FIS-UC-02','Connectivity','Pairing, recovery and compatibility.']],sources:[['GPS Tuner','https://gpstuner.com/'],['Companion app features','https://gpstuner.com/white-label/']]},
navie:{group:'connected',nodes:['eBike / scooter','Vehicle interface','Navie app'],links:['Telemetry','App data'],scope:'Multi-vendor e-mobility navigation, range estimation and app integration.',tasks:[['Vehicle integration','Supported drive-system connections.'],['Navigation','Route planning, offline maps and rerouting.'],['Range','Battery and environmental inputs.'],['Compatibility','Firmware, mobile platform and regression checks.']],uses:[['NAV-UC-01','Offline navigation','Downloaded maps and route behavior.'],['NAV-UC-02','Vehicle integration','Telemetry and compatibility.']],sources:[['GPS Tuner Navie','https://gpstuner.com/navie/']]},
vmax:{group:'connected',nodes:['Scooter','Vehicle interface','VMAX app'],links:['Telemetry','Mobile link'],scope:'Electric scooter and mobile application integration.',tasks:[['Connection','Scooter-to-phone link and recovery.'],['Vehicle data','Battery, speed and range display.'],['Navigation','Scooter route and ride functions.'],['Regression','Android/iOS compatibility and retesting.']],uses:[['VMAX-UC-01','Connectivity','Pairing and recovery.'],['VMAX-UC-02','Ride data','Dashboard and route functions.']],sources:[['GPS Tuner','https://gpstuner.com/'],['Companion app features','https://gpstuner.com/white-label/']]},
ev:{group:'navigation',nodes:['Vehicle inputs','Routing / API','App / IVI'],links:['Energy data','Route data'],scope:'Energy-aware routing, charging planning, REST integration and mobile / infotainment validation.',tasks:[['Route planning','Charging stops, arrival SoC and preferences.'],['Range inputs','Vehicle, load, temperature, wind and terrain.'],['Infotainment','Android Auto and Apple CarPlay functional validation.'],['REST integration','Route and weather response checks.']],uses:[['EV-UC-01','Charging route','Feasible stop planning and arrival SoC.'],['EV-UC-02','Energy prediction','Controlled input variation.'],['EV-UC-03','Platform integration','Mobile and vehicle HMI behavior.']],sources:[['EV Navigation','https://gpstuner.com/evnavigation/'],['EV Navigation web app','https://evnavigation.com/'],['EV Navigation API documentation','https://developer.evnavigation.com/api'],['GPS Tuner API and SDK overview','https://gpstuner.com/sdk/']]}}
const categories=[['manufacturing','Manufacturing & configuration'],['embedded','Embedded devices'],['connected','Connected e-mobility'],['navigation','Navigation & energy']];
let projectCategory='all';
function rowItems(rows){return `<div class="rowlist">${rows.map((x,i)=>`<div class="item"><span class="num">${String(i+1).padStart(2,'0')}</span><div><b>${esc(x[0])}</b><small>${esc(x[1])}</small></div></div>`).join('')}</div>`}
function projectsList(){let selected=projectCategory;return `${head('Professional experience','Engineering case studies','Eight project areas from GPS Tuner Systems (2022–2025), organized by engineering domain.')}<div class="project-filters" aria-label="Filter projects">${[['all','All projects'],...categories].map(([id,n])=>`<button class="btn small" data-category="${id}" aria-pressed="${selected===id}">${n}</button>`).join('')}</div><div class="category">${selected==='all'?'All engineering domains':categories.find(c=>c[0]===selected)[1]} · ${projects.filter(p=>selected==='all'||projectSpecs[p.id].group===selected).length} projects</div><div class="cards">${projects.filter(p=>selected==='all'||projectSpecs[p.id].group===selected).map(projectCard).join('')}</div><div class="scope-note"><strong>Evidence boundary</strong> Professional activities are self-reported; public product capabilities and newly designed example tests are identified separately.</div>${footer()}`}
const projectTabs=[['overview','Overview'],['architecture','Architecture'],['use','Use cases'],['tests','Test cases'],['evidence','Sources & scope']];
function projectDetail(p){const s=projectSpecs[p.id],ts=tests.filter(t=>t.project===p.id);const use=s.uses;let content='';const isZF=p.id==='zf';
if(projectTab==='overview')content=`<div class="two"><section class="panel"><div class="panelcap">Professional scope</div><h2>System under test</h2><p>${s.scope}</p>${tags(p.tags)}<div class="diagram-block">${arch(s.nodes,s.links)}</div><button class="textbtn" data-pt="architecture">Explore architecture →</button></section><section class="panel"><div class="panelcap">Self-reported activities</div><h2>Personal responsibilities</h2>${rowItems(s.tasks)}</section></div><div class="group-grid space"><section class="panel"><div class="panelcap">Test design inventory</div><h2>${use.length} example use cases</h2>${rowItems(use.map(x=>[x[1],x[2]]))}<button class="textbtn" data-pt="use">View use cases →</button></section><section class="panel"><div class="panelcap">Catalogue progress</div><h2>${ts.length} / ${p.count} sample designs</h2><p>Reconstructed designs in this catalogue. No historical execution results are claimed.</p><div class="bar"><div style="width:${100*ts.length/p.count}%"></div></div><div class="actions space"><button class="btn primary" data-pt="tests">Browse project cases →</button>${isZF?btn('Physical CAN bench','bench'):''}</div></section></div>`;
else if(projectTab==='architecture')content=`<section class="panel"><div class="panelcap">Logical system model / reconstructed</div><h2>${isZF?'Web configuration stack':'Functional integration model'}</h2><p>${s.scope}</p><div class="diagram-block">${arch(s.nodes,s.links)}</div><div class="legend"><span><i></i> Logical data path</span><span>Illustrative, not original architecture</span></div></section><div class="group-grid space"><section class="panel"><h2>Technology & interfaces</h2>${tags(p.tags)}${rowItems(s.nodes.map((n,i)=>[n,['Input / interface','Processing or communication','Target or data layer'][i]]))}</section><section class="panel"><h2>Test boundaries</h2><p>Functional behavior, integration, data consistency and supported configurations. Exact proprietary protocol definitions and original internal architecture are not published.</p>${isZF?'<div class="note">No direct CAN traffic from the Angular/PHP application is claimed. Physical ECU operations belong to the separate bench environment.</div>'+btn('View bench','bench'):''}</section></div>`;
else if(projectTab==='use')content=`<section class="panel"><div class="panelcap">Reconstructed use case catalogue</div><h2>Scenarios & validation goals</h2><p>Illustrative use cases derived from confirmed activities; detailed original specifications are not available.</p>${use.map(x=>`<div class="case-row"><span class="num">${x[0]}</span><div><b>${x[1]}</b><p>${x[2]}</p></div></div>`).join('')}<button class="btn space" data-pt="tests">Related example tests →</button></section>`;
else if(projectTab==='tests')content=`<section class="panel"><div class="sectionhead"><div><div class="panelcap">Reconstructed test designs</div><h2>${ts.length} test cases</h2><p>Inputs, thresholds and expected results are synthetic.</p></div><button class="btn small" data-filter="${p.id}">Open full explorer →</button></div>${ts.map(t=>`<div class="case-row"><span class="num">${t.id}</span><div><b>${esc(t.title)}</b><p>${esc(t.objective)}</p>${tags(apiExamples[t.id]?[t.type,"API sample"]:[t.type])}</div><button class="btn small" data-open="${t.id}">Details →</button></div>`).join('')}</section>`;
else content=`<div class="group-grid"><section class="panel"><h2>Public technical references</h2><p>Background references, not proof of individual participation or historical execution.</p>${s.sources.map(([n,u])=>`<a class="source-link" href="${u}" target="_blank" rel="noopener noreferrer">${n} ↗</a>`).join('')}</section><section class="panel"><h2>Evidence classification</h2>${rowItems([['Professional experience','Self-reported responsibilities from the career appendix.'],['Reconstructed test designs','New examples with no original run result.'],['Illustrative diagrams','Logical models, no confidential architecture.'],['Public documentation','Product context, not a claim of authorship.']])}</section></div>`;
return `<div style="margin-bottom:12px"><button class="textbtn" data-go="projects">← All professional projects</button></div>${head(p.code,p.name,p.description,`<div class="project-title-art">${diagram(p.kind)}</div>`)}<div class="project-meta"><div><small>Experience</small><strong>GPS Tuner · 2022–2025</strong></div><div><small>Engineering domain</small><strong>${categories.find(c=>c[0]===s.group)[1]}</strong></div><div><small>Portfolio evidence</small><strong>Self-reported + reconstructed</strong></div></div><div class="subtabs" aria-label="Project sections">${projectTabs.map(([v,n])=>`<button data-pt="${v}" class="${projectTab===v?'active':''}" ${projectTab===v?'aria-current="page"':''}>${n}</button>`).join('')}</div>${content}<div class="scope-note"><strong>Portfolio note</strong> No original company test results, confidential artifacts or unverified HiL experience are claimed.</div>${footer()}`}

// Resolve each link through a catalogue key. User-supplied fragments never become selectors.
function scenarioURL(t) {
  const section = ['bench','lab'].includes(t.project) ? t.project + '/scenario' : 'projects/' + t.project + '/use';
  return '#' + section + '/' + t.id;
}

function readSuite(cases) {
  const count = key => cases.filter(c => c.kind === key).length;
  return { total: cases.length, passed: cases.filter(c => c.status === 'PASS').length,
           models: count('model'), integrations: count('integration') };
}

function groupOutcome(group) {
  if (group.project !== 'lab') return 'Not executed';
  const results = group.cases.map(t => labResults[t.id]?.status || 'UNRECORDED');
  if (results.length && results.every(status => status === 'PASS')) return 'Model PASS';
  if (results.includes('FAIL') || results.includes('ERROR')) return 'Model failed';
  return 'Incomplete model results';
}

function titleFor(t) {
  const prefix = t ? t.id + ' · ' + t.title :
    page === 'projects' && pid ? projects.find(p => p.id === pid)?.name || labels[page] : labels[page];
  document.title = prefix + ' | Gergely Gulácsi · Mobility QA';
}

function reveal(target) {
  if (!target) return;
  if (!target.matches('summary,a,button,input,select')) target.tabIndex = -1;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'});
}

function centerRow(list, row) {
  if (!row || !list) return;
  const panel = list.getBoundingClientRect();
  const box = row.getBoundingClientRect();
  list.scrollTop += box.top - panel.top - (panel.height - box.height)/2;
}

function markSelection(academic=false) {
  const current = academic ? $('#pi-list a[aria-current="true"]') : $('#testrows .selected button');
  const list = academic ? $('#pi-list') : $('.library .tablewrap');
  const id = academic ? current?.querySelector('.id')?.textContent : current?.dataset.id;
  const t = (academic ? piTests : tests).find(x => x.id === id);
  if (current && !academic) current.setAttribute('aria-current','true');
  titleFor(t);
  centerRow(list, current?.closest('tr') || current);
  return t;
}

function saveSelection(academic=false, push=false) {
  const t = markSelection(academic);
  const base = academic ? '#research/tests' : '#library';
  const hash = base + (t ? '/' + t.id : '');
  const state = academic ? {hash,piSearch,piFilter} : {hash,filter,typeFilter,search};
  if (push && hash !== location.hash) history.pushState(state, '', hash);
  else history.replaceState(state, '', hash);
}

function restoreSelection(parts) {
  const cached = history.state?.hash === location.hash ? history.state : null;
  if (page === 'library' && cached) {
    filter = cached.filter || '';
    typeFilter = cached.typeFilter || '';
    search = cached.search || '';
  }
  if (page === 'research' && parts[1] === 'tests') {
    piSearch = cached?.piSearch || '';
    piFilter = cached?.piFilter || '';
  }
}

function handleListPick(id) {
  if (!tests.some(t => t.id === id)) return;
  saveSelection();
  detail = id;
  updateLibrary();
  saveSelection(false,true);
  reveal($('#testdetail h2'));
}

function finishNavigation(parts) {
  window.scrollTo({top:0,behavior:'instant'});
  titleFor();
  if (page === 'library' || (page === 'research' && parts[1] === 'tests')) {
    const academic = page === 'research';
    const id = parts[academic ? 2 : 1];
    const t = markSelection(academic);
    if (id && t?.id !== id) {
      const area = $(academic ? '#pi-detail' : '#testdetail');
      area.innerHTML = '<h2>Unknown test ID</h2><p>Choose an entry from the catalogue.</p>';
      document.querySelectorAll('#testrows .selected,#pi-list [aria-current],#testrows [aria-current]').forEach(x => {
        x.removeAttribute('aria-current'); x.classList.remove('selected');
      });
      titleFor();
      reveal(area.querySelector('h2'));
    } else if (id && window.matchMedia('(max-width: 850px)').matches) {
      reveal($(academic ? '#pi-detail h2' : '#testdetail h2'));
    } else if (id && t) {
      const container = $(academic ? '#pi-detail' : '#testdetail');
      if (container && container.getBoundingClientRect().top > window.innerHeight * .6) reveal(container);
    }
    return;
  }
  if (page === 'lab' && parts[1] === 'results') {
    const entry = tests.find(t => t.id === parts[2] && t.project === 'lab');
    const target = entry && [...document.querySelectorAll('#python-results tbody tr')].find(
      tr => tr.querySelector('a')?.textContent.trim() === entry.id
    );
    if (target) {
      target.classList.add('result-target');
      titleFor(entry);
      reveal(target.querySelector('a'));
    } else {
      reveal($('#python-results h2'));
    }
    return;
  }
  if ((page === 'projects' && projectTab === 'use' && parts[3]) ||
      (['bench','lab'].includes(page) && parts[1] === 'scenario' && parts[2])) {
    const id = parts[page === 'projects' ? 3 : 2];
    const chosen = [...document.querySelectorAll('details[data-scenario]')].find(el => el.dataset.scenario === id);
    if (!chosen) return;
    const group = chosen.parentElement.closest('details');
    for (const other of group.parentElement.querySelectorAll(':scope > details')) other.open = (other === group);
    chosen.open = true;
    const summary = chosen.querySelector('summary');
    chosen.classList.add('result-target');
    titleFor(tests.find(t => t.id === id));
    reveal(summary);
    if (group.querySelector('summary').getBoundingClientRect().top < 70) {
      const label = group.querySelector('summary').textContent.split(' · ')[0];
      summary.prepend(document.createTextNode(label + ' / '));
    }
  }
}

document.addEventListener('click', event => {
  const control = event.target.closest('[data-list-return]');
  if (!control) return;
  const academic = control.dataset.listReturn === 'research';
  const target = $(academic ? '#pi-list [aria-current]' : '#testrows .selected button');
  if (target) {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center',behavior:'instant'});
  }
});

function renderRoute(){let route=location.hash.slice(1)||'home';let parts=route.split('/');page=Object.hasOwn(labels,parts[0])?parts[0]:'home';if(page==='projects'){pid=parts[1]||'';projectTab=projectTabs.some(t=>t[0]===parts[2])?parts[2]:'overview'}if(page==='library'&&parts[1]){const target=tests.find(t=>t.id===parts[1]);if(target){detail=target.id;filter=target.project;search='';typeFilter=''}}restoreSelection(parts);for(let i=0;i<3;i++)$('#nav'+(i+1)).innerHTML=navGroups[i].map(k=>`<button class="${page===k?'active':''}" data-go="${k}" ${page===k?'aria-current="page"':''}>${icon(k)}<span>${labels[k]}</span>${k==='projects'?'<span class="n">08</span>':''}</button>`).join('');$('#crumb').innerHTML=`Portfolio / <strong>${labels[page]}</strong>${page==='projects'&&pid?' / '+esc(projects.find(p=>p.id===pid)?.name||''):''}`;const p=projects.find(p=>p.id===pid);$('#main').innerHTML=({home,projects:()=>p?projectDetail(p):projectsList(),bench,protocol,library,lab,visual,research,patents,about}[page])();if(page==='library')updateLibrary();if(page==='lab')setupLab();if(page==='research')updateResearch();closeNav();finishNavigation(parts)}
function closeNav(){$('#sidebar').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sidebar').classList.contains('open')){closeNav();$('#menu').focus()}});
document.addEventListener('click',e=>{let b=e.target.closest('[data-go],[data-pt],[data-id],[data-filter],[data-open],[data-mode],[data-category],#labrun,#labreset,#menu,#backdrop');if(!b)return;if(b.dataset.go){if(b.dataset.go==='library'){filter='';search='';typeFilter=''}go(b.dataset.go)}else if(b.dataset.pt){go('projects/'+pid+'/'+b.dataset.pt)}else if(b.dataset.category){projectCategory=b.dataset.category;renderRoute()}else if(b.dataset.filter){filter=b.dataset.filter;search='';typeFilter='';go('library')}else if(b.dataset.open){let t=tests.find(t=>t.id===b.dataset.open);detail=t.id;filter=t.project;search='';typeFilter='';go('library/'+t.id)}else if(b.dataset.id){handleListPick(b.dataset.id)}else if(b.dataset.mode){labMode=b.dataset.mode;labState.log=['[INFO] '+labMode+' synthetic session'];renderRoute()}else if(b.id==='labrun'){let result=!labState.online?'N/A · connection unavailable':labState.inject?'FAIL · decoded value mismatch':'PASS · synthetic values match';labState.log.push('[CHECK] '+result);updateLab()}else if(b.id==='labreset'){labState={online:true,rpm:85,soc:76,inject:false,hr:145,power:180,log:['[INFO] Synthetic session reset']};setupLab()}else if(b.id==='menu'){const open=$('#sidebar').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open));if(open)$('#nav1 button')?.focus()}else if(b.id==='backdrop'){closeNav();$('#menu').focus()}});
document.addEventListener('input',e=>{let t=e.target;if(t.id==='search'){search=t.value;updateLibrary();saveSelection()}else if(t.dataset.lab){labState[t.dataset.lab]=Number(t.value);$('#out-'+t.dataset.lab).textContent=t.value+' '+t.dataset.unit;updateLab()}else if(t.dataset.weight){weights[t.dataset.weight]=Number(t.value);$('#wout-'+t.dataset.weight).textContent=t.value;updateResearch()}});document.addEventListener('change',e=>{let t=e.target;if(t.id==='filter'){filter=t.value;updateLibrary();saveSelection()}else if(t.id==='typeFilter'){typeFilter=t.value;updateLibrary();saveSelection()}else if(t.id==='online'){labState.online=t.checked;labState.log.push(t.checked?'[INFO] Connection restored':'[ERROR] Connection unavailable');updateLab()}else if(t.id==='inject'){labState.inject=t.checked;updateLab()}});
// v0.9: source-aware detailed design templates. All requirements are new portfolio examples.
const detailDesign={
 zf:{nodes:[['Angular UI','OEM/model configuration','Validate form rules and displayed values.','ZF-001'],['PHP REST API','JSON / business rules','Validate response schema, duplicate handling and component relationships.','ZF-002'],['MySQL','Persisted records','Compare saved configuration and component references.','ZF-004']], links:['HTTPS / JSON','Data access'], cases:[['REQ-ZF-01','UC-01','OEM configuration','A valid OEM/model configuration can be created and retrieved.','ZF-001','Synthetic OEM and model exist.','Create → retrieve → compare','Reject a duplicate identifier under the illustrative rule.','ZF-003'],['REQ-ZF-02','UC-02','Component associations','Required component fields and relationships are consistent.','ZF-002','Example component list with identifiers.','Read response → check schema → compare references','Reject missing required data; no historical outcome claimed.','ZF-004'],['REQ-ZF-03','UC-03','Release metadata','Release version, component reference and lifecycle state are consistent.','ZF-005','Mock release response.','Retrieve → validate version → check status','Invalid or missing reference should fail the design oracle.',''],['REQ-ZF-04','UC-04','Production & EOL','Production record and configuration identifiers agree.','ZF-004','Synthetic production and component records.','Associate → retrieve → reconcile','Unsupported association must not be accepted under the example rule.',''],['REQ-ZF-05','UC-05','API & database validation','UI/API/DB values agree for a saved example record.','ZF-001','Mock API and example record.','Submit → read API → compare persisted data','Duplicate record rejected.','ZF-003']]},
 bench:{nodes:[['Test PC','Approved tool','Operate the interface and read permitted parameters.','BENCH-001'],['USB–CAN','Communication adapter','Check functional connection and controlled interruption/recovery.','BENCH-003'],['Motor ECU','Real drive controller','Read back approved parameters; compare reference data with HMI.','BENCH-002']],links:['USB','CAN'],cases:[['REQ-BENCH-01','BENCH-UC-01','Interface establishment','A known parameter can be read via an approved connected interface.','BENCH-001','Stationary, approved bench and supported interface.','Connect → establish → read','Connection loss reported as specified.','BENCH-003'],['REQ-BENCH-02','BENCH-UC-02','Parameter readback','An authorized changed value can be read back.','BENCH-002','Approved parameter and safe conditions.','Read → change permitted value → read back','Out-of-scope values not tested on real hardware.',''],['REQ-BENCH-03','BENCH-UC-03','Communication recovery','System handles a controlled communication loss and restoration.','BENCH-003','Stable link in a safe bench state.','Interrupt by approved method → observe → restore → reread','No live electrical manipulation instructions are included.',''],['REQ-BENCH-04','BENCH-UC-04','HMI data consistency','Reference motor values and display values agree within the specification.','BENCH-004','Supported motor and display, controlled reference.','Observe → compare → evaluate tolerance','Mismatch reported, not silently accepted.','']]},
 sigma:{nodes:[['Sensor / eBike','Controlled inputs','Real or simulated compatible sensors, eBike telemetry.','SIG-001'],['ANT+ / BLE','Wireless interface','Validate connection, signal reception and recovery.','SIG-003'],['ROX device','Firmware and HMI','Compare cadence, navigation and displayed values.','SIG-002']],links:['Wireless signals','Device data'],cases:[['REQ-SIG-01','SIG-UC-01','Sensor connectivity','A compatible simulated sensor is recognized and its signal is displayed correctly.','SIG-001','Supported sensor profile and physical receiver.','Transmit → discover → connect → compare','Controlled signal variation or disconnection.','SIG-002'],['REQ-SIG-02','SIG-UC-01','BLE recovery','A supported BLE connection recovers according to its specification.','SIG-003','Compatible peripheral and receiver.','Discover → connect → interrupt → restore','Observe timeout and recovery behavior.',''],['REQ-SIG-03','SIG-UC-02','Firmware lifecycle','Selected functions meet acceptance criteria after approved firmware installation.','SIG-004','Approved firmware and physical test device.','Install → verify boot/version → regress','Record any new failure; no original run claimed.',''],['REQ-SIG-04','SIG-UC-03','Navigation','Route deviation produces valid updated navigation as specified.','SIG-005','Example route and approved field/replay environment.','Load → deviate → observe rerouting','Handle position uncertainty according to specification.','']]}
};
const refImages=[{id:'sensor',name:'Cycling computer & ANT+ sensors',sub:'iGPSPORT BSC300T — representative equipment, not SIGMA or the former workplace.',license:'CC0 1.0',author:'JaredMcKenzie',source:'https://commons.wikimedia.org/wiki/File:Bike_computer_and_sensors_set_1.jpg',lic:'https://creativecommons.org/publicdomain/zero/1.0/',url:'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Bike_computer_and_sensors_set_1.jpg/500px-Bike_computer_and_sensors_set_1.jpg'}, {id:'sigma',name:'SIGMA ROX 12.1 EVO',sub:'Manufacturer media pack labelled “More Free to use Images”. Exact portfolio and repository redistribution permission still to be confirmed.',license:'Pending scope verification',author:'SIGMA-ELEKTRO GmbH',source:'https://roxassets.sigmasport.com/'},{id:'motor',name:'Shimano EP8 drive unit',sub:'Representative e-bike motor; not the ZF/SACHS motor and not evidence of personal testing.',license:'CC BY-SA 4.0',author:'Alextredz / Tredz',source:'https://commons.wikimedia.org/wiki/File:E-bike_electric_motor_shimano_ep_8.jpg',lic:'https://creativecommons.org/licenses/by-sa/4.0/',credit:'https://www.tredz.co.uk/',url:'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/E-bike_electric_motor_shimano_ep_8.jpg/960px-E-bike_electric_motor_shimano_ep_8.jpg'},{id:'zf',name:'ZF / SACHS product photographs',sub:'ZF press content is restricted to editorial use; portfolio promotion and redistribution require clarification or permission.',license:'Permission required',author:'ZF',source:'https://press.zf.com/press/en/terms_of_use.html'}];
function photoCards(ids){return `<section class="eng-section"><div class="eng-label">Visual reference library</div><h2>Hardware imagery & rights</h2><p>Real equipment references are separate from logical diagrams and historical evidence. External preview is optional; the original diagrams are available offline.</p><div class="eng-refs">${refImages.filter(r=>ids.includes(r.id)).map(r=>`<figure><div class="eng-label">${esc(r.license)}</div><h3>${esc(r.name)}</h3><div id="photo-${r.id}">${r.url?`<button class="btn small" data-photo="${r.id}">Load licensed photo (online)</button>`:diagram(r.id==='sigma'?'display':'motor')}</div><figcaption>${esc(r.sub)} ${esc(r.author)}. ${r.lic?`<a href="${r.lic}" target="_blank" rel="noopener">License</a> · `:''}<a href="${r.source}" target="_blank" rel="noopener">Original source ↗</a>${r.credit?` · <a href="${r.credit}" target="_blank" rel="noopener">Creator website</a>`:''}</figcaption></figure>`).join('')}</div></section>`}
function interactiveArch(key){const d=detailDesign[key];return `<section class="panel eng-section"><div class="eng-label">Interactive logical architecture</div><h2>System components & test boundaries</h2><p>Select a component to inspect its validation responsibility and linked test design.</p><svg class="eng-flow" viewBox="0 0 560 205" role="group" aria-label="Selectable logical architecture"><g stroke="#34495d" stroke-width="1" opacity=".55">${Array.from({length:9},(_,i)=>`<path d="M${i*70} 0v205"/>`).join('')}</g>${d.nodes.map((n,i)=>`<g class="eng-node" tabindex="0" role="button" aria-label="${esc(n[0])}" data-node="${key}:${i}" transform="translate(${12+186*i} 70)"><rect width="160" height="65" rx="8" fill="#20364d" stroke="#6e96bf"/><text x="80" y="25" text-anchor="middle" fill="#f0f4f9" font-size="14" font-weight="600">${esc(n[0])}</text><text x="80" y="44" text-anchor="middle" fill="#b3c0d0" font-size="10">${esc(n[1])}</text></g>`).join('')}<g stroke="#8bc4ff" stroke-width="2" fill="none"><path d="M172 102h25m-6-4 6 4-6 4M358 102h25m-6-4 6 4-6 4"/></g><g fill="#a3b2c5" font-size="10" text-anchor="middle"><text x="185" y="55">${esc(d.links[0])}</text><text x="371" y="55">${esc(d.links[1])}</text><text x="280" y="178">RECONSTRUCTED MODEL · NOT ORIGINAL SYSTEM DESIGN</text></g></svg><div class="eng-focus" id="eng-focus">${nodeDetail(key,0)}</div></section>`}
function nodeDetail(key,i){const n=detailDesign[key].nodes[i];return `<h3>${esc(n[0])}</h3><p>${esc(n[2])}</p><button class="textbtn" data-open="${n[3]}">Related test: ${n[3]} →</button>`}
function flowSvg(key,caseIndex){const c=detailDesign[key].cases[caseIndex];let steps=c[6].split(' → ');const h=steps.length*48+16;return `<svg class="eng-flow" viewBox="0 0 420 ${h}" role="img" aria-label="Illustrative scenario flow">${steps.map((x,i)=>`<rect x="65" y="${8+i*48}" width="290" height="32" rx="5" fill="#20364d" stroke="#527da5"/><text x="210" y="${28+i*48}" font-size="12" text-anchor="middle" fill="#edf2f7">${esc(x)}</text>${i<steps.length-1?`<path d="M210 ${40+i*48}v16m-4-5 4 5 4-5" stroke="#8bc4ff" fill="none"/>`:''}`).join('')}</svg>`}
function useDetails(key){const d=detailDesign[key];return `<section class="eng-section"><div class="eng-label">Detailed design template</div><h2>Use cases & scenario flows</h2><p>Newly reconstructed requirements and scenario examples; open a card for its main and exception flows.</p>${d.cases.map((c,i)=>`<details class="eng-case" ${i===0?'open':''}><summary>${esc(c[1])} · ${esc(c[2])} <small class="eng-note"> / ${esc(c[0])}</small></summary><div class="eng-case-body"><div class="eng-grid"><div><h4>Requirement / expected behavior</h4><p>${esc(c[3])}</p><h4>Preconditions</h4><p>${esc(c[5])}</p><h4>Alternative / exception scenario</h4><p>${esc(c[7])}</p><button class="btn small" data-open="${c[4]}">Primary test ${c[4]} →</button>${c[8]?` <button class="btn small" data-open="${c[8]}">${c[8]} →</button>`:''}</div><div><h4>Main flow (illustrative)</h4>${flowSvg(key,i)}</div></div></div></details>`).join('')}</section>`}
function traceMatrix(key){return `<section class="panel eng-section"><div class="eng-label">Requirements traceability</div><h2>Design coverage matrix</h2><p>Mapped examples only. Coverage means a test design exists, not that it has been run or passed.</p><div class="eng-matrix"><table><thead><tr><th>Requirement</th><th>Use case</th><th>Linked designs</th><th>Execution</th></tr></thead><tbody>${detailDesign[key].cases.map(c=>`<tr><td><strong>${c[0]}</strong><small>${esc(c[3])}</small></td><td>${c[1]}</td><td>${[c[4],c[8]].filter(Boolean).map(id=>`<button class="textbtn" data-open="${id}">${id} ↗</button>`).join(' ')}</td><td>Not executed</td></tr>`).join('')}</tbody></table></div></section>`}
const oldProjectDetail=projectDetail,oldBench=bench,oldAbout=about;
projectDetail=function(p){let html=oldProjectDetail(p);const k=p.id;if(!detailDesign[k])return html;if(projectTab==='architecture'){html=html.replace(/<section class="panel"><div class="panelcap">Logical system model \/ reconstructed<\/div>[\s\S]*?<\/section>/,interactiveArch(k));}let extra=projectTab==='architecture'?'':projectTab==='use'?useDetails(k):projectTab==='tests'?traceMatrix(k):projectTab==='evidence'?photoCards(k==='sigma'?['sigma','sensor']:['zf','motor']):'';return html.replace('<div class="scope-note"><strong>Portfolio note</strong>',extra+'<div class="scope-note"><strong>Portfolio note</strong>')};
bench=function(){return oldBench().replace(footer(),interactiveArch('bench')+useDetails('bench')+traceMatrix('bench')+photoCards(['motor','zf','sensor'])+footer())};
about=function(){return oldAbout().replace(footer(),photoCards(['sensor','sigma','motor','zf'])+footer())};
document.addEventListener('click',e=>{let n=e.target.closest('[data-node]');if(n){let [key,i]=n.dataset.node.split(':');$('#eng-focus').innerHTML=nodeDetail(key,+i)}let b=e.target.closest('[data-photo]');if(b){const r=refImages.find(x=>x.id===b.dataset.photo);const target=$('#photo-'+r.id);const im=document.createElement('img');im.alt=r.name+' (representative equipment)';im.referrerPolicy='no-referrer';im.addEventListener('error',()=>{target.innerHTML='<p class="eng-note">Photo unavailable in this browser. Use the original source link below.</p>'});target.replaceChildren(im);im.src=r.url}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-node]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});


// v0.9: complete engineering catalogue, embedded for offline browsing.

tests.splice(0,tests.length);
tests.unshift(...fullCases);
const groupRows=Object.entries(groupMeta).map(([key,[project,title,requirement]])=>({key,project,title,requirement,id:'REQ-'+(({sigma:'SIG',zfbike:'APP',fantic:'FAN',fischer:'FIS',navie:'NAV',vmax:'VMAX',ev:'EV',lab:'LAB'}[project]||project.toUpperCase()))+'-'+key.slice(1).padStart(2,'0'),uc:(({sigma:'SIG',zfbike:'APP',fantic:'FAN',fischer:'FIS',navie:'NAV',vmax:'VMAX',ev:'EV',lab:'LAB'}[project]||project.toUpperCase()))+'-UC-'+key.slice(1).padStart(2,'0'),cases:fullCases.filter(t=>t.group===key)}));
for(const key of Object.keys(projectSpecs))projectSpecs[key].uses=groupRows.filter(g=>g.project===key).map(g=>[g.uc,g.title,g.requirement]);
function evidence(t){return esc(t.scope||'Reconstructed or planned example. No historical execution result claimed.')}
function groupLinks(g){return g.cases.map(t=>`<button class="textbtn" data-open="${t.id}">${t.id} ↗</button>`).join(' ')}
function scenarioGraph(t){return `<ol class="scenario-path">${t.steps.map((a,i)=>`<li><strong>${esc(a)}</strong><small>${esc(t.oracles[i])}</small></li>`).join('')}</ol>`}
useDetails=function(key){return `<section class="eng-section"><div class="eng-label">Requirements & scenarios / reconstructed</div><h2>Use cases and test scenario catalogue</h2><p>Expand a scenario for the test data, actions and expected results. Values and thresholds are illustrative.</p>${groupRows.filter(g=>g.project===key).map((g,i)=>`<details class="eng-case" ${i===0?'open':''}><summary>${g.uc} · ${esc(g.title)} <small class="eng-note">${g.cases.length} test scenarios / ${g.id}</small></summary><div class="eng-case-body"><h4>Illustrative requirement</h4><p>${esc(g.requirement)}</p>${g.cases.map(t=>`<details class="eng-case scenario-inner" data-scenario="${t.id}"><summary>${t.id} · ${esc(t.title)} <small>${esc(t.type)}</small></summary><div class="eng-case-body"><div class="eng-grid"><div><h4>Preconditions</h4><p>${esc(t.pre)}</p><h4>Test data</h4><p>${esc(t.fixture)}</p><p class="eng-note">${evidence(t)}</p><button class="btn small" data-open="${t.id}">${apiExamples[t.id]?'Try API sample':'Open full test design'} →</button></div><div><h4>Scenario activity flow</h4>${scenarioGraph(t)}</div></div></div></details>`).join('')}</div></details>`).join('')}</section>`};
traceMatrix=function(key){let rows=groupRows.filter(g=>g.project===key);return `<section class="panel eng-section"><div class="eng-label">Requirements traceability / design only</div><h2>${rows.length} requirements · ${rows.reduce((n,g)=>n+g.cases.length,0)} mapped designs</h2><p>100% of this example requirement set is mapped to at least one test design. No execution or product coverage claim.</p><div class="eng-matrix"><table><thead><tr><th>Requirement</th><th>Use case</th><th>Linked designs</th><th>Execution</th></tr></thead><tbody>${rows.map(g=>`<tr><td><strong>${g.id}</strong><small>${esc(g.requirement)}</small></td><td>${g.uc}</td><td>${groupLinks(g)}</td><td>${groupOutcome(g)}</td></tr>`).join('')}</tbody></table></div></section>`};
const v04Bench=bench;bench=function(){return v04Bench().replace(footer(),`<section class="panel eng-section"><h2>18 detailed physical bench test designs</h2><p>All are example specifications, not live test instructions or historical run records.</p><button class="btn primary" data-filter="bench">Open bench catalogue →</button></section>`+footer())};


const v05Project=projectDetail;
projectDetail=function(p){let html=v05Project(p);if(detailDesign[p.id])return html;let extra=projectTab==='use'?useDetails(p.id):projectTab==='tests'?traceMatrix(p.id):'';return html.replace('<div class="scope-note"><strong>Portfolio note</strong>',extra+'<div class="scope-note"><strong>Portfolio note</strong>')};
const v05Lab=lab;
lab=function(){return v05Lab().replace(footer(),`<section class="panel eng-section"><div class="eng-label">Independent development / planned Python harness</div><h2>10 CAN, ISO-TP and UDS test specifications</h2><p>These are planned independent protocol tests, distinct from the existing browser signal models. No protocol harness or real hardware test has been executed.</p><button class="btn primary" data-filter="lab">Open independent test catalogue →</button></section>`+useDetails('lab')+traceMatrix('lab')+footer())};


// v0.9 academic catalogue is separate from the engineering catalogue.

const piTabs=[['overview','Research overview'],['architecture','Architecture & data'],['demo','Interactive demo'],['tests','Test catalogue'],['traceability','Traceability'],['methods','ML & future research']];
let piSearch='',piFilter='';
const baseResearch=research,baseResearchUpdate=updateResearch;
function piGroupLabel(g){return 'PI-UC-'+g.slice(1).padStart(2,'0')}
function piReq(g){return 'REQ-PI-'+g.slice(1).padStart(2,'0')}
function piTab(){const s=location.hash.slice(1).split('/')[1]||'overview';return piTabs.some(t=>t[0]===s)?s:'overview'}
function piNav(){return `<nav class="pi-tabs" aria-label="Research sections">${piTabs.map(([k,t])=>`<a href="#research/${k}" ${piTab()===k?'aria-current="page"':''}>${t}</a>`).join('')}</nav>`}
function piOverview(){return `<div class="stats">${[['6','Research test groups','Proposed requirements'],['30','Academic test designs','Not executed'],['4','Synthetic facilities','Browser demo only'],['0','Reported experiments','Research in progress']].map(s=>`<div class="stat"><strong>${s[0]}</strong><span>${s[1]}</span><small>${s[2]}</small></div>`).join('')}</div><div class="two space"><section class="panel"><div class="panelcap">Research objective</div><h2>Destination-oriented parking decisions</h2><p>Develop a decision-support system using parking availability and spatial data to recommend facilities near a destination. The initial scope focuses on parking garages; surface zones and EV charging are possible later extensions.</p><h3>Research questions</h3>${[['RQ-01','How can source freshness, completeness and capacity consistency be represented in a recommendation?'],['RQ-02','How do distance and availability preferences affect rankings?'],['RQ-03','Can historical occupancy improve future parking availability estimates compared with a persistence baseline?']].map(([id,t])=>`<div class="pi-rq"><b>${id}</b><br>${t}</div>`).join('')}</section><section class="panel"><div class="panelcap">Academic scope / proposed</div><h2>Parking Intelligence</h2><p>Neumann János University · GAMF · Engineering informatics BProf. Python, FastAPI, Pandas, NumPy, GeoPandas, Shapely; SQLite for MVP, PostgreSQL/PostGIS as possible extension.</p><div class="note teal">A preference score ranks alternatives. A confidence score describes data quality or uncertainty; it is not automatically a calibrated probability.</div><p>Research status: in progress. No measured model accuracy, live source integration or implemented backend is asserted by this portfolio.</p><a href="#research/tests" class="btn primary">Explore 30 academic tests →</a></section></div>`}
function piArchitecture(){const layers=[['Source adapter','Planned Budapest Közút PFHistory parking data (P111). Verify access, fields, coverage and terms before integration.'],['ETL & validation','Normalize identifiers, capacity and free counts; UTC timestamps; quarantine invalid records.'],['Storage','SQLite MVP; candidate PostgreSQL/PostGIS spatial storage. Retain latest state and history.'],['GIS & ranking','Explicit CRS, metric distance, eligibility, preference score and separate confidence indicator.'],['FastAPI contract','Proposed facility and recommendation endpoints; OpenAPI schema and explicit error responses.'],['Presentation','Destination-based map and list. Show source age and uncertainty; avoid implying live availability from stale data.']];return `<div class="two"><section class="panel"><div class="panelcap">Planned system / logical data flow</div><h2>Source to decision support</h2><div class="pi-flow">${layers.map(([t,d],i)=>`<div class="pi-node"><b>${i+1}. ${t}</b><small>${d}</small></div>${i===layers.length-1?'':'<div class="pi-arr">↓</div>'}`).join('')}</div></section><section class="panel"><div class="panelcap">Data dictionary / synthetic contract</div><h2>Canonical parking snapshot</h2><div class="pi-table"><table><thead><tr><th>Field</th><th>Constraint / unit</th></tr></thead><tbody>${[['facility_id','Stable unique source ID'],['capacity','Positive integer (spaces)'],['free_spaces','Integer 0…capacity, or unknown'],['longitude / latitude','WGS84, explicit axis order'],['observed_at','UTC source timestamp'],['data_age_seconds','Nonnegative age from frozen clock'],['score','Normalized utility, 0…100'],['confidence','Proposed quality indicator; policy to be evaluated']].map(([a,b])=>`<tr><td class="id">${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div><h3>Source and scope</h3><p>Source candidate: Budapest Közút parking history (PFHistory, P111). Actual endpoint, schema, licensing, availability and collection schedule are not verified in this iteration. No real data is embedded.</p><a href="https://www.budapestkozut.hu/" target="_blank" rel="noopener noreferrer">Budapest Közút – public website ↗</a><p><a href="#research/traceability">View data and GIS test requirements →</a></p></section></div>`}
function piTestsPage(){return `<div class="pi-layout"><section class="panel"><div class="panelcap">Academic test designs</div><h2>Test catalogue</h2><div class="pi-fields"><input id="pi-search" aria-label="Search academic tests" placeholder="Search ID, topic, data…" value="${esc(piSearch)}"><select id="pi-filter" aria-label="Research group"><option value="">All groups</option>${Object.entries(piGroups).map(([g,[t]])=>`<option value="${g}" ${g===piFilter?'selected':''}>${esc(t)}</option>`).join('')}</select></div><p id="pi-count" role="status"></p><div id="pi-list" class="pi-list"></div></section><section class="panel" id="pi-detail"></section></div>`}
function piUpdate(){if(!$('#pi-list'))return;const found=piTests.filter(t=>(!piFilter||t.group===piFilter)&&[t.id,t.title,t.fixture,t.type,piGroups[t.group][0]].join(' ').toLowerCase().includes(piSearch.toLowerCase()));const target=location.hash.split('/')[2],t=found.find(t=>t.id===target)||found[0];$('#pi-count').textContent=found.length+' of 30 academic designs';$('#pi-list').innerHTML=found.map(x=>`<a href="#research/tests/${x.id}" ${x===t?'aria-current="true"':''}><span class="id">${x.id}</span> · ${esc(x.title)}<small>${esc(piGroups[x.group][0])} · ${esc(x.type)}</small></a>`).join('')||'<p>No matching academic tests.</p>';$('#pi-detail').innerHTML=t?`<div class="panelcap"><span>${t.id} / Academic specification</span><span>NOT EXECUTED</span></div><h2>${esc(t.title)}</h2>${tags([t.type,'Planned research'])}<div class="detail-label">Requirement / use case</div><p><a href="#research/traceability">${piReq(t.group)} · ${piGroupLabel(t.group)}</a><br>${esc(piGroups[t.group][1])}</p><div class="detail-label">Objective</div><p>${esc(t.objective)}</p><div class="detail-label">Preconditions</div><p>${esc(t.pre)}</p><div class="detail-label">Synthetic test data</div><p>${esc(t.fixture)}</p><div class="detail-label">Test steps & expected results</div>${t.steps.map((a,i)=>`<div class="eng-step"><span class="num">${i+1}</span><div><strong>${esc(a)}</strong><small>Expected: ${esc(t.oracles[i])}</small></div></div>`).join('')}<div class="detail-label">Acceptance criterion</div><div class="note teal">${esc(t.expected)}</div><p>${esc(t.scope)}</p><button class="textbtn back-list" data-list-return="research">← Back to list</button>`:'<h2>No academic test selected</h2><p>Adjust your search or group filter.</p>'}
function piTrace(){return `<section class="panel"><div class="panelcap">Academic requirements / proposed</div><h2>6 requirements · 30 linked designs</h2><p>Design mapping only; no test execution or actual product coverage claimed.</p><div class="pi-table"><table><thead><tr><th>Requirement / use case</th><th>Expected behavior</th><th>Linked test designs</th></tr></thead><tbody>${Object.entries(piGroups).map(([g,[t,req]])=>`<tr><td><strong>${piReq(g)}</strong><small>${piGroupLabel(g)} · ${esc(t)}</small></td><td>${esc(req)}</td><td>${piTests.filter(x=>x.group===g).map(x=>`<a href="#research/tests/${x.id}">${x.id} ↗</a>`).join('')}</td></tr>`).join('')}</tbody></table></div></section>`}
function piMethods(){return `<div class="two"><section class="panel"><div class="panelcap">Future experiments / no results</div><h2>Forecasting strategy</h2><p>Target: occupancy or free-space count at a defined future horizon, subject to sufficient time-series data.</p><div class="pi-flow">${[['Baseline','Persistence and time-of-week averages'],['Tabular models','Linear regression, Random Forest, Gradient Boosting, XGBoost, TabPFN, KNN, SVM, Decision Tree'],['Classification','Logistic Regression and Naive Bayes for a defined occupancy class'],['Sequence models','Neural networks, LSTM and Transformer when data volume justifies them']].map(([a,b])=>`<div class="pi-node"><b>${a}</b><small>${b}</small></div>`).join('')}</div></section><section class="panel"><div class="panelcap">Experimental protocol / planned</div><h2>Evaluation without leakage</h2><svg viewBox="0 0 360 102" class="arch" role="img" aria-label="Chronological split diagram"><rect x="8" y="20" width="205" height="42" rx="4" fill="#284e68"/><rect x="217" y="20" width="65" height="42" rx="4" fill="#306e65"/><rect x="286" y="20" width="65" height="42" rx="4" fill="#72562e"/><g fill="#f0f4f9" font-size="11" text-anchor="middle"><text x="110" y="45">Training</text><text x="249" y="45">Validation</text><text x="318" y="45">Test</text></g><path d="M8 80H351l-6-4m6 4-6 4" fill="none" stroke="#94a3b8"/><text x="180" y="97" fill="#a3b2c5" font-size="10" text-anchor="middle">Time → illustrative only</text></svg><p>Fit preprocessing on training data only; tune on validation; hold out the final time period. Use MAE/RMSE for counts and precision, recall and F1 for defined classes. Record dataset version, split, configuration and random seed.</p><p>No experimental metrics are available here. The numerical test fixtures are synthetic analytical oracles.</p><a href="#research/tests/PI-026">Explore planned model validation →</a></section></div>`}
research=function(){let tab=piTab();if(tab==='demo'){let h=baseResearch();return h.replace('<div class="research-intro">',piNav()+'<div class="research-intro">').replace('Adjust criteria and compare example parking alternatives.','Adjust criteria and compare example parking alternatives. This synthetic demonstration uses utility only, not a validated confidence score.');}let content=({overview:piOverview,architecture:piArchitecture,tests:piTestsPage,traceability:piTrace,methods:piMethods}[tab]||piOverview)();return head('07 / Academic research','Parking Intelligence','Urban parking decision support system with Python and FastAPI.', '<span class="tag research">BProf research · in progress</span>')+piNav()+content+footer()};
updateResearch=function(){if($('#parkingmap'))baseResearchUpdate();if($('#pi-list'))piUpdate()};
document.addEventListener('input',e=>{if(e.target.id==='pi-search'){piSearch=e.target.value;piUpdate();saveSelection(true)}});document.addEventListener('change',e=>{if(e.target.id==='pi-filter'){piFilter=e.target.value;piUpdate();saveSelection(true)}});document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#research/tests/"]');if(a&&!a.closest('#pi-list')){piSearch='';piFilter='';}});






icons.visual='<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m4 18 5-5 4 3 4-6 4 8"/>';
const visualAreaNames={...Object.fromEntries(projects.map(p=>[p.id,p.name])),bench:'Physical motor bench',protocol:'Communication protocols',lab:'Independent lab',research:'Thesis & research',patents:'Patent research'};
let vf='',vkind='';
function caseHref(id){return id.startsWith('PI-')?'#research/tests/'+id:'#library/'+id}
function visualCard(d){return `<article class="panel visual-card"><div class="panelcap">${esc(d.kind)} · Original diagram</div><h3>${esc(d.title)}</h3><div class="visual-svg">${d.svg}</div><p>${esc(d.description)}</p><div class="visual-actions">${d.cases.map(id=>`<a class="textbtn" href="${caseHref(id)}">${id} ↗</a>`).join(' ')}<button class="btn small" data-vzoom="${d.id}">Expand diagram</button></div></article>`}
function visualPhoto(p){return `<article class="panel visual-card"><div class="panelcap">Real photo · ${esc(p.license)}</div><h3>${esc(p.title)}</h3><div class="visual-photo" data-photobox="${p.id}"><span class="visual-placeholder">External image · optional loading</span><button class="btn small" data-vphoto="${p.id}">Load online photo</button></div><p>${esc(p.description)}</p><p class="visual-credit">${esc(p.author)} · <a href="${p.licenseUrl}" target="_blank" rel="noopener">${esc(p.license)}</a> · <a href="${p.source}" target="_blank" rel="noopener">Original file ↗</a>${p.credit?` · <a href="${p.credit}" target="_blank" rel="noopener">Creator website</a>`:''}<br>No modifications; remote reference only.</p></article>`}
function visualLink(l){return `<article class="panel visual-card"><div class="panelcap">Link only / permission not established</div><h3>${esc(l.title)}</h3><p>${esc(l.status)}</p><a href="${l.source}" target="_blank" rel="noopener">Open original reference ↗</a></article>`}
function visualContent(area='',kind=''){let ds=visuals.filter(d=>!area||d.areas.includes(area)),ps=visualPhotos.filter(d=>!area||d.areas.includes(area)),ls=visualLinks.filter(d=>!area||d.areas.includes(area));return `<div class="visual-grid">${!kind||kind==='diagram'?ds.map(visualCard).join(''):''}${!kind||kind==='photo'?ps.map(visualPhoto).join(''):''}${!kind||kind==='source'?ls.map(visualLink).join(''):''}</div>`}
function visual(){return `${head('Visual engineering / references','Visual engineering library','Original engineering diagrams and independently licensed equipment references. No images are presented as evidence of former workplace equipment.')}<div class="stats">${[['17','Original diagrams','Offline-ready'],['5','Photo references','Online preview'],['5','Link-only references','Permission not assumed']].map(s=>`<div class="stat"><strong>${s[0]}</strong><span>${s[1]}</span><small>${s[2]}</small></div>`).join('')}</div><section class="panel"><div class="filters"><label>Area <select id="visual-area"><option value="">All areas</option>${Object.entries(visualAreaNames).map(([v,n])=>`<option value="${v}" ${vf===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label><label>Asset type <select id="visual-kind"><option value="">All types</option>${[['diagram','Original diagrams'],['photo','Licensed photo references'],['source','Link-only references']].map(([v,n])=>`<option value="${v}" ${vkind===v?'selected':''}>${n}</option>`).join('')}</select></label></div><p class="note">Photos are loaded only when requested. An offline diagram remains available even if a remote host fails. Brand-specific media and original tool screenshots require separate permission checks.</p></section><div id="visual-results">${visualContent(vf,vkind)}</div>${footer()}`}
function visualSection(area){return `<section class="eng-section"><div class="eng-label">Visual engineering / representative models</div><h2>Project visual gallery</h2><p>Original diagrams are reconstructed or independent examples. Photographs are representative references, not verified historical devices.</p>${visualContent(area)}</section>`}
const v06Proj=projectDetail,v06Bench=bench,v06Protocol=protocol,v06Patents=patents,v06Research=research,v06Lab=lab;
projectDetail=function(p){let out=v06Proj(p);return projectTab==='architecture'?out.replace(footer(),visualSection(p.id)+footer()):out};
bench=function(){return v06Bench().replace(footer(),visualSection('bench')+footer())};
protocol=function(){return v06Protocol().replace(footer(),visualSection('protocol')+footer())};
patents=function(){return v06Patents().replace(footer(),visualSection('patents')+footer())};
research=function(){let out=v06Research();return piTab()==='architecture'?out.replace(footer(),visualSection('research')+footer()):out};
lab=function(){return v06Lab().replace(footer(),visualSection('lab')+footer())};
document.addEventListener('change',e=>{if(e.target.id==='visual-area'||e.target.id==='visual-kind'){vf=$('#visual-area').value;vkind=$('#visual-kind').value;$('#visual-results').innerHTML=visualContent(vf,vkind)}});
document.addEventListener('click',e=>{let p=e.target.closest('[data-vphoto]');if(p){let data=visualPhotos.find(x=>x.id===p.dataset.vphoto),parent=p.closest('.visual-photo');let im=new Image();im.alt=data.title+' — representative reference';im.referrerPolicy='no-referrer';im.onload=()=>{parent.replaceChildren(im)};im.onerror=()=>{parent.querySelector('.visual-placeholder').textContent='Photo unavailable. Use the original file link below.';p.disabled=false;p.textContent='Retry online photo'};p.disabled=true;p.textContent='Loading…';im.src=data.preview}let z=e.target.closest('[data-vzoom]');if(z){let d=visuals.find(x=>x.id===z.dataset.vzoom),dlg=document.createElement('dialog');dlg.className='visual-dialog';dlg.innerHTML=`<div class="visual-dialog-head"><h2>${esc(d.title)}</h2><button class="btn" data-vclose>Close ×</button></div>${d.svg}<p>${esc(d.description)}</p>`;document.body.appendChild(dlg);dlg.addEventListener('close',()=>dlg.remove());dlg.showModal();dlg.querySelector('[data-vclose]').focus()}if(e.target.closest('[data-vclose]'))e.target.closest('dialog').close()});


// Actual recorded run snapshot (generated from JUnit, not from browser simulation).

const labResults=Object.fromEntries(labRunSnapshot.cases.filter(c=>c.kind==='model').map(c=>[c.id,c]));
function labResultPanel(){let cs=labRunSnapshot.cases;let counts=['PASS','FAIL','SKIPPED'].map(st=>[cs.filter(c=>c.status===st).length,st]);return `<section class="panel eng-section" id="python-results"><div class="eng-label">Independent development / executed Python model</div><h2>Automotive Python Lab — execution evidence</h2><p>${esc(labRunSnapshot.scope)}</p><div class="stats">${counts.map(([n,st])=>`<div class="stat"><strong>${n}</strong><span>${st}</span></div>`).join('')}</div><p>Run: ${esc(labRunSnapshot.timestamp)} · Python ${esc(labRunSnapshot.python)} · pytest ${esc(labRunSnapshot.pytest)} · ${labRunSnapshot.duration.toFixed(3)} s</p><p>${resultNotes()}</p><div class="eng-matrix"><table><thead><tr><th>Case</th><th>Layer</th><th>Result</th><th>Notes</th></tr></thead><tbody>${cs.map(c=>`<tr><td>${c.kind==='model'?`<a href="#library/${c.id}">${c.id}</a>`:esc(c.id)}</td><td>${esc(c.kind)}</td><td><strong>${esc(c.status)}</strong></td><td>${esc(c.reason||(c.status==='PASS'?'Assertions passed':c.status))}</td></tr>`).join('')}</tbody></table></div><h3>Generated communication traces</h3><p>Separate deterministic model examples, not real CAN captures. Time values are simulated milliseconds.</p>${Object.entries(labRunSnapshot.traces).map(([name,frames])=>`<details class="eng-case"><summary>${esc(name)}</summary><div class="eng-matrix"><table><thead><tr><th>Simulated ms</th><th>CAN ID</th><th>Payload (hex)</th></tr></thead><tbody>${frames.map(f=>`<tr><td>${f.ms}</td><td>${esc(f.id)}</td><td><code>${esc(f.data)}</code></td></tr>`).join('')}</tbody></table></div></details>`).join('')}<p><button class="btn small" id="download-lab-json">Export run snapshot JSON</button></p><p class="eng-note">The JSON contains recorded outcomes, synthetic traces and source hashes. The browser demo runs separately.</p></section>`}
function resultNotes() {
  const {models,integrations} = readSuite(labRunSnapshot.cases);
  return `${models} model cases and ${integrations} integration checks are listed below. The status of each row comes from the exported run.
    In <a href="#library/LAB-005">LAB-005</a> the signal check must fail when 90 RPM is received instead of 85.
    The Python test passes only if the comparison detects the discrepancy and reports both values.`;
}

const v07Lab = lab;
lab = function() {
  const body = v07Lab()
    .replace('Independent development / planned Python harness','Independent development / Python test designs')
    .replace('These are planned independent protocol tests, distinct from the existing browser signal models. No protocol harness or real hardware test has been executed.',
      'The report covers the independent Python model. The browser demo uses a separate simulation. No physical HiL or protocol conformance is claimed.');
  return body.replace(footer(), labResultPanel() + footer());
};
document.addEventListener('click',e=>{if(e.target.id!=='download-lab-json')return;let url=URL.createObjectURL(new Blob([JSON.stringify(labRunSnapshot,null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=url;a.download='automotive-lab-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});

document.querySelector('.skip')?.addEventListener('click', e => { e.preventDefault(); document.getElementById('main')?.focus(); });
window.addEventListener('hashchange',renderRoute);renderRoute();
