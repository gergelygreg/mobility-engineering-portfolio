"""Independent educational subset, no physical bus, no ISO conformance claim."""
from dataclasses import dataclass
from collections import deque

@dataclass(frozen=True)
class Frame:
    id: int
    data: bytes
    def __post_init__(self):
        if not 0 <= self.id <= 0x7ff or not 1 <= len(self.data) <= 8:
            raise ValueError('Only standard IDs and 1–8 byte classical CAN data in this model')

class Bus:
    def __init__(self):
        self.endpoints = []
        self.trace = []
    def endpoint(self, ids=None):
        queue = deque(); self.endpoints.append((ids, queue)); return queue
    def send(self, frame, time=0):
        self.trace.append((time,frame))
        for ids, q in self.endpoints:
            if ids is None or frame.id in ids: q.append(frame)

def encode_rpm(rpm):
    return Frame(0x180, rpm.to_bytes(2, 'little') + bytes(6))
def decode_rpm(frame):
    if frame.id != 0x180 or len(frame.data)!=8: raise ValueError('Unexpected frame')
    return int.from_bytes(frame.data[:2], 'little')
def encode_soc(soc):
    if not isinstance(soc,int) or not 0 <= soc <= 100: raise ValueError('SoC outside application range')
    return Frame(0x280,bytes([soc])+bytes(7))
def decode_soc(frame):
    if frame.id!=0x280 or len(frame.data)!=8 or frame.data[0]>100: raise ValueError('Invalid SoC frame')
    return frame.data[0]

class Freshness:
    def __init__(self, timeout=300): self.timeout=timeout; self.last=None; self.events=[]; self.stale=False
    def receive(self, now): self.last=now; self.stale=False
    def fresh(self, now):
        valid=self.last is not None and now-self.last<=self.timeout
        if not valid and not self.stale: self.events.append(('timeout',now)); self.stale=True
        return valid

def compare(expected, actual):
    assert expected==actual, f'expected={expected}, actual={actual}'

class TransportError(ValueError): pass
class Receiver:
    """Classical CAN, normal addressing, lengths 1..4095; CTS only. Not a complete stack."""
    def __init__(self, block=0, stmin=0):
        if not 0<=block<=255 or not 0<=stmin<=127: raise ValueError('Unsupported FC setting')
        self.block=block; self.stmin=stmin; self.reset(); self.errors=[]
    def reset(self): self.total=0; self.buf=bytearray(); self.seq=1; self.count=0; self.last=None
    def fail(self, reason): self.errors.append(reason); self.reset(); raise TransportError(reason)
    def receive(self, data, now=0):
        if not 1<=len(data)<=8: self.fail('frame length')
        typ=data[0]>>4
        if typ==0:
            n=data[0]&15
            if self.total or not 1<=n<=7 or len(data)<n+1: self.fail('invalid single frame')
            return bytes(data[1:n+1]),None
        if typ==1:
            if len(data)!=8 or self.total: self.fail('invalid first frame')
            n=((data[0]&15)<<8)|data[1]
            if n<=7: self.fail('invalid first frame length')
            self.total=n; self.buf=bytearray(data[2:]); self.seq=1; self.count=0; self.last=None
            return None,bytes([0x30,self.block,self.stmin])
        if typ!=2 or not self.total: self.fail('unexpected frame')
        if data[0]&15!=self.seq: self.fail('sequence mismatch')
        if self.last is not None and now-self.last<self.stmin: self.fail('separation time')
        remaining=self.total-len(self.buf)
        if len(data)-1<min(7,remaining): self.fail('short consecutive frame')
        self.buf.extend(data[1:1+min(7,remaining)]); self.seq=(self.seq+1)%16; self.count+=1; self.last=now
        if len(self.buf)==self.total:
            result=bytes(self.buf); self.reset(); return result,None
        if self.block and self.count==self.block:
            self.count=0; return None,bytes([0x30,self.block,self.stmin])
        return None,None

def transfer(payload, receiver, padding=0xAA, txid=0x700, rxid=0x708):
    """Deterministic transfer with explicit flow-control frames and simulated clock."""
    if not 1<=len(payload)<=4095: raise ValueError('unsupported length')
    bus=Bus(); rx=bus.endpoint({txid}); tx=bus.endpoint({rxid}); now=0
    def send(data):
        bus.send(Frame(txid,data.ljust(8,bytes([padding]))),now)
        result,fc=receiver.receive(rx.popleft().data,now)
        if fc: bus.send(Frame(rxid,fc.ljust(8,bytes([padding]))),now)
        return result
    if len(payload)<=7: return send(bytes([len(payload)])+payload),bus.trace
    result=send(bytes([0x10|(len(payload)>>8),len(payload)&255])+payload[:6]); pos=6; seq=1; credit=0; st=0; unlimited=False
    while pos<len(payload):
        if tx:
            fc=tx.popleft().data
            if fc[0]!=0x30: raise TransportError('CTS required')
            credit=fc[1]; unlimited=credit==0; st=fc[2]
        if not unlimited and credit<=0: raise TransportError('flow control required')
        now+=st; result=send(bytes([0x20|seq])+payload[pos:pos+7]); pos+=7; seq=(seq+1)%16; credit-=1
    return result,bus.trace

VIN=b'LAB00000000000001'
class ECU:
    def respond(self, request):
        if len(request)!=3 or request[0]!=0x22: return bytes([0x7f,request[0] if request else 0,0x13])
        return b'\x62\xf1\x90'+VIN if request[1:]==b'\xf1\x90' else b'\x7f\x22\x31'

def diagnostic(request):
    received,req_trace=transfer(request,Receiver()); response=ECU().respond(received)
    delivered,res_trace=transfer(response,Receiver(block=1,stmin=5),txid=0x708,rxid=0x700); return delivered, req_trace,res_trace

def decode_response(response):
    if response[:2]==b'\x7f\x22' and len(response)==3:
        return {'negative':True,'nrc':response[2],'meaning':{0x31:'Request out of range'}.get(response[2],'Other')}
    if response[:3]==b'\x62\xf1\x90' and len(response)==20: return {'negative':False,'vin':response[3:].decode('ascii')}
    raise ValueError('Unexpected diagnostic response')
