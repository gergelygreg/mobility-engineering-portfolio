// In-memory contract exercises. Requests are descriptive data, never transmitted.
// Expected fields are separate from the editable response. Rules cover the named
// fields of a projected payload, not a complete vendor API or a running server.
function example(label, request, status, response, expectation, fields, fault = null, extra = []) {
  return { label, request, status, response, expectation, fields, fault, extra };
}
function get(path, query) { return {method:'GET', path, query}; }
function send(method, path, body) { return {method, path, body}; }
function checkField(body, path) {
  return path.replace(/\[(\d+)\]/g, '.$1').split('.').reduce((value, key) =>
    value != null && typeof value === 'object' && Object.hasOwn(value, key) ? value[key] : undefined, body);
}
export function checkSample(item, status, body) {
  const tests = [{ key:'status', label:item.status === null ? 'No HTTP response' : 'HTTP ' + item.status, ok:status === item.status }];
  if (item.status === null) {
    tests.push({key:'body', label:'No body arrived before the deadline', ok:body === null});
  } else {
    for (const [path, expected] of Object.entries(item.fields)) {
      const actual = checkField(body, path);
      tests.push({key:path, label:path+' = '+JSON.stringify(expected), ok:actual === expected});
    }
    for (const [key,label,test] of item.extra) tests.push({key,label,ok:Boolean(test(body))});
  }
  const failures = tests.filter(t => !t.ok);
  const matched = item.fault === null ? !failures.length : failures.length === 1 && failures[0].key === item.fault;
  return {tests, matched, failures};
}

const configPath = '/mock/configurations';
const configInput = {id:'CFG-101', oemId:'OEM-A', modelId:'MODEL-CITY', name:'City 01'};
const savedConfig = {...configInput, status:'DRAFT', revision:1};
const configFields = {id:'CFG-101', oemId:'OEM-A', modelId:'MODEL-CITY', name:'City 01', status:'DRAFT', revision:1};
const configRead = get(configPath+'/CFG-101');
const partsPath = configPath+'/CFG-101/components';
const parts = [{kind:'drive',id:'DRIVE-01'}, {kind:'battery',id:'BAT-01'}, {kind:'display',id:'HMI-01'}];
const releaseRead = get('/mock/releases/REL-01');
const release = {id:'REL-01', componentId:'DRIVE-01', version:'1.2.0', status:'APPROVED'};
const releaseFields = {id:'REL-01', componentId:'DRIVE-01', version:'1.2.0', status:'APPROVED'};
const batteryWrite = (id, capacityWh) => send('POST','/mock/components',{id, battery:{capacityWh}});
const editedFields = {id:'CFG-104', name:'City Green', revision:4, oemId:'OEM-A'};
const noRecord = [['leak','Error contains no record fields', b =>
  b && typeof b==='object' && !Array.isArray(b) && Object.keys(b).every(k=>['code','field','id'].includes(k))]];
const editRead = get(configPath+'/CFG-104');

export const apiExamples = {
  'ZF-001': [
    example('Create a draft', send('POST', configPath, configInput), 201, savedConfig,
      'The API returns the requested model as a new draft at revision 1.', configFields),
    example('Read it back', configRead, 200, savedConfig,
      'The saved record has the same six fields. Database verification is a separate manual step.', configFields)
  ],
  'ZF-002': [
    example('All three components', send('PUT',partsPath,{components:parts}), 200, {components:parts},
      'Each expected pair occurs once. Order may vary.', {}, null, [
        ['parts','Three components with the expected kind and ID pairs', b =>
          Array.isArray(b?.components) && b.components.length===3 &&
          parts.every(p => b.components.some(v=>v?.kind===p.kind && v.id===p.id))]
      ]),
    example('Battery ID omitted', send('PUT',partsPath,{components:[parts[0],{kind:'battery'},parts[2]]}),
      422, {code:'REQUIRED',field:'components[1].id'},
      'Reject the entire write and identify the second item. Check for partial writes separately.',
      {code:'REQUIRED',field:'components[1].id'})
  ],
  'ZF-003': [
    example('Duplicate ID', send('POST',configPath,{...configInput,name:'City copy'}),409,
      {code:'DUPLICATE_ID',id:'CFG-101'},'The conflict must identify the original key.',{code:'DUPLICATE_ID',id:'CFG-101'}),
    example('Read after conflict',configRead,200,savedConfig,
      'City 01 must still be at revision 1. Count the rows independently.',configFields)
  ],
  'ZF-005': [
    example('Approved release', releaseRead,200,release,'Allow the matching release card.',releaseFields),
    example('Wrong drive', releaseRead,200,{...release,componentId:'DRIVE-02'},
      'Reject the response at componentId, even though the version matches.',releaseFields,'componentId'),
    example('Numeric version',releaseRead,200,{...release,version:1.2},
      'Reject version. The version must be the full string "1.2.0".',releaseFields,'version')
  ],
  'ZF-017': [
    example('Known ID',configRead,200,savedConfig,'Display the matching record.',configFields),
    example('Invalid syntax',get(configPath+'/CFG-X'),400,{code:'INVALID_ID',field:'id'},
      'Prompt for a corrected ID. Do not retain the last record.',{code:'INVALID_ID',field:'id'},null,noRecord),
    example('Unknown record',get(configPath+'/CFG-999'),404,{code:'NOT_FOUND',id:'CFG-999'},
      'Show an empty lookup for CFG-999 without disclosing any record.',{code:'NOT_FOUND',id:'CFG-999'},null,noRecord)
  ],
  'ZF-018': [
    example('Integer capacity',batteryWrite('BAT-18',500),201,{id:'BAT-18',battery:{capacityWh:500}},
      'Accept the number 500. Try replacing it with "500" in the response.',{id:'BAT-18','battery.capacityWh':500}),
    example('Null identifier',batteryWrite(null,500),422,{code:'REQUIRED',field:'id'},
      'Reject this request at the top-level ID.',{code:'REQUIRED',field:'id'}),
    example('Capacity sent as text',batteryWrite('BAT-18','500'),422,{code:'TYPE_INTEGER',field:'battery.capacityWh'},
      'Reject the string and identify the nested capacity field.',{code:'TYPE_INTEGER',field:'battery.capacityWh'})
  ],
  'ZF-020': [
    example('Rename the draft',send('PATCH',editRead.path,{name:'City Green'}),200,
      {id:'CFG-104',name:'City Green',oemId:'OEM-A',revision:4},
      'The name changes and the revision advances to 4. Check the database independently.',editedFields),
    example('Fresh read',editRead,200,{id:'CFG-104',name:'City Green',oemId:'OEM-A',revision:4},
      'The fresh API read must agree with the database row and UI.',editedFields),
    example('Stale read',editRead,200,{id:'CFG-104',name:'City Blue',oemId:'OEM-A',revision:3},
      'Flag the old name and revision together. The HTTP status alone cannot prove persistence.',
      {id:'CFG-104',oemId:'OEM-A'},'stale',[
        ['stale','name = "City Green" and revision = 4',b=>b?.name==='City Green' && b?.revision===4]
      ])
  ]
};
// Only GET paths and a subset of field names follow the public documentation.
// The waypoints spelling follows its example URL. Keys, IDs, geography, energy
// model and thresholds are synthetic. Session and weather adapters are invented.
const routeRequest = (SOC, waypoints) => get('/v2/planroute', {
  carId:91001, SOC, passengerNumber:1, minSOC:10, minSOCAtDestination:20,
  waypoints, tollroads:1, ferries:0, highway:1, key:'DEMO_ONLY'
});
const directTrip = routeRequest(80,'47.10,18.10|48.10,19.00');
const directBody = soc => ({
  route:[{lat:47.1,lon:18.1,soc:80},{lat:48.1,lon:19,soc}],
  routeData:{lengthMeters:165000,stopsCount:0}, chargingStations:[], chargeplan:[]
});
const stopTrip = routeRequest(50,'47.10,18.10|48.40,19.50');
const stopBody = {
  route:[{lat:47.1,lon:18.1,soc:50},{lat:47.7,lon:18.4,soc:20},{lat:48.4,lon:19.5,soc:20}],
  routeData:{lengthMeters:240000,stopsCount:1,chargeTimeMinutes:30},
  chargingStations:[{lat:47.7,lon:18.4,maxPower:100,chargeTimeMinutes:30}],
  chargeplan:[{startSOC:20,endSOC:70,chargeTimeMinutes:30}]
};
function tripRules(request, distance, points, stops) {
  const q = request.query;
  const [start,end] = q.waypoints.split('|').map(p=>p.split(',').map(Number));
  return [
    ['geometry','Route endpoints match the requested lat/lon pairs',b=>{
      const r = b?.route;
      return Array.isArray(r) && r.length===points && r[0]?.lat===start[0] && r[0]?.lon===start[1] &&
        r.at(-1)?.lat===end[0] && r.at(-1)?.lon===end[1];
    }],
    ['start','Departure charge matches SOC',b=>b?.route?.[0]?.soc===q.SOC],
    ['reserve','Intermediate charge stays within '+q.minSOC+'–100%',b=>
      Array.isArray(b?.route) && b.route.slice(1,-1).every(p=>Number.isFinite(p?.soc) && p.soc>=q.minSOC && p.soc<=100)],
    ['arrival','route['+(points-1)+'].soc is numeric and matches the '+(stops?20:25)+'% energy budget (minimum '+q.minSOCAtDestination+'%)',b=>{
      const endSoc=b?.route?.[points-1]?.soc;
      const chargeAddedWh=stops*30000;
      const expected=q.SOC - (distance/1000*200-chargeAddedWh)/60000*100;
      return Number.isFinite(endSoc) && endSoc>=q.minSOCAtDestination && Math.abs(endSoc-expected)<1e-6;
    }],
    ['stops','routeData.stopsCount and both charging lists agree ('+stops+')',b=>
      b?.routeData?.stopsCount===stops && Array.isArray(b.chargingStations) && Array.isArray(b.chargeplan) &&
      b.chargingStations.length===stops && b.chargeplan.length===stops]
  ];
}
const directRules = tripRules(directTrip,165000,2,0);
const stopRules = [...tripRules(stopTrip,240000,3,1),
  ['station','The charging station matches the intermediate point at 20%',b=>{
    const station=b?.chargingStations?.[0], point=b?.route?.[1];
    return point?.lat===47.7 && point.lon===18.4 && point.soc===20 &&
      station?.lat===point.lat && station.lon===point.lon;
  }],
  ['charge','The charge plan adds 30 kWh in the same 30 min window',b=>{
    const plan=b?.chargeplan?.[0];
    return plan?.startSOC===20 && plan.endSOC===70 && plan.chargeTimeMinutes===30 &&
      b?.routeData?.chargeTimeMinutes===30 && b?.chargingStations?.[0]?.chargeTimeMinutes===30;
  }]
];
const vehicles = [{id:91002,name:'City Demo',designcapacity:40},{id:91003,name:'City Demo',designcapacity:70}];
const carsRequest = get('/v2/getecars',{key:'DEMO_ONLY'});
const vehicleRules = [
  ['profiles','Each ID occurs once with its own numeric capacity',b=>Array.isArray(b) && b.length===2 &&
    vehicles.every(v=>b.some(c=>c?.id===v.id && c.designcapacity===v.designcapacity && c.name===v.name))]
];
const tripRead = get('/mock/trips/T-13');
const noTrip = [['trip','The error has no trip data',b=>b && typeof b==='object' && Object.keys(b).length===1]];
const weather = {...get('/mock/weather',{point:'W15',time:'09:00Z'}),timeoutMs:2000};
const routeProjection = (label, response, expectation, fault = null) =>
  example(label,stopTrip,200,response,expectation,{'routeData.lengthMeters':240000},fault,stopRules);

Object.assign(apiExamples,{
  'EV-001': [
    example('25% at destination',directTrip,200,directBody(25),
      'Accept the 165 km trip. A 60 kWh pack at 80% minus 33 kWh leaves 25%.',{'routeData.lengthMeters':165000},null,directRules),
    example('19% below reserve',directTrip,200,directBody(19),
      'Reject the final charge below 20%.',{'routeData.lengthMeters':165000},'arrival',directRules)
  ],
  'EV-005': [
    example('Two identical names',carsRequest,200,vehicles,
      'Use the ID to distinguish 40 and 70 kWh capacities.',{},null,vehicleRules),
    example('Reversed list',carsRequest,200,[...vehicles].reverse(),
      'Position must not alter either ID and capacity pair.',{},null,vehicleRules)
  ],
  'EV-013': [
    example('Active session',{...tripRead,headers:{'X-Demo-Session':'demo-active'}},200,
      {id:'T-13',arrivalSoc:25},'Display trip T-13 with 25% arrival.',{id:'T-13',arrivalSoc:25}),
    example('Expired session',{...tripRead,headers:{'X-Demo-Session':'demo-expired'}},401,
      {code:'SESSION_EXPIRED'},'Clear the old trip and prompt for sign-in.',{code:'SESSION_EXPIRED'},null,noTrip),
    example('No session',tripRead,401,{code:'SESSION_REQUIRED'},
      'Do not reuse the previous trip or charge.',{code:'SESSION_REQUIRED'},null,noTrip)
  ],
  'EV-014': [
    routeProjection('One reachable stop',stopBody,'Accept one stop and 20% arrival. Try changing stopsCount to 0.'),
    routeProjection('Missing arrival charge',{...stopBody,route:[...stopBody.route.slice(0,2),{lat:48.4,lon:19.5}]},
      'Reject the missing route[2].soc field.','arrival'),
    routeProjection('Charge sent as text',{...stopBody,route:[...stopBody.route.slice(0,2),{lat:48.4,lon:19.5,soc:'20'}]},
      'Reject a string at route[2].soc, even when it looks numeric.','arrival'),
    routeProjection('Incorrect stop count',{...stopBody,routeData:{...stopBody.routeData,stopsCount:0}},
      'Reject a zero stop count when both lists contain one entry.','stops')
  ],
  'EV-015': [
    example('Zero is a forecast',weather,200,{point:'W15',temperatureC:0},
      'Keep 0 °C. Do not trigger the fallback.',{point:'W15',temperatureC:0}),
    example('No reply in 2 seconds',weather,null,null,
      'No HTTP response. Use 15 °C marked as an estimate.',{}),
    example('Temperature missing',weather,200,{point:'W15'},
      'Flag the missing field. Use the labeled 15 °C estimate.',{point:'W15'},'temperature',[
        ['temperature','temperatureC is a finite number',b=>Number.isFinite(b?.temperatureC)]
      ])
  ]
});
