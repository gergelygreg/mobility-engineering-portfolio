"""Convert real JUnit results to a portable snapshot; never infer a pass."""
import json, sys, platform, hashlib
from pathlib import Path
from xml.etree import ElementTree as ET
from importlib.metadata import version
from model import diagnostic, transfer, Receiver
root=Path(__file__).parent
suite=ET.parse(root/'results/junit.xml').getroot().find('testsuite')
cases=[]
for node in suite.findall('testcase'):
    status='PASS'; reason=''
    for tag,label in [('failure','FAIL'),('error','ERROR'),('skipped','SKIPPED')]:
        item=node.find(tag)
        if item is not None: status=label; reason=item.attrib.get('message',''); break
    name=node.attrib['name']; cases.append(dict(id=name.removeprefix('test_').replace('_','-') if name.startswith('test_LAB_') else name, kind='model' if name.startswith('test_LAB_') else 'integration',status=status,seconds=float(node.attrib['time']),reason=reason))
def frames(trace): return [{'ms':t,'id':f'0x{f.id:03X}','data':f.data.hex(' ').upper()} for t,f in trace]
_,multi=transfer(bytes(range(20)),Receiver(block=1,stmin=5));resp,req,res=diagnostic(bytes.fromhex('22 F1 90')); neg,nreq,nres=diagnostic(bytes.fromhex('22 F1 99'))
result={'timestamp':suite.attrib['timestamp'],'python':platform.python_version(),'pytest':version('pytest'),'duration':float(suite.attrib['time']),'cases':cases,'traces':{'ISO-TP 20-byte payload':frames(multi),'UDS request (separate transfer clock)':frames(req),'UDS positive response':frames(res),'UDS negative response':frames(nres)},'sourceHashes':{str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in [root/'model.py',*sorted((root/'tests').glob('test_*.py'))]},'scope':'Deterministic educational model; optional integration smoke tests are separate. No hardware, real timing or ISO conformance evidence.'}
(root/'results/results.json').write_text(json.dumps(result,indent=2)+'\n')
