import pytest
from model import *

def test_LAB_001():
    bus=Bus(); q=bus.endpoint({0x180}); f=encode_rpm(85); assert f.data[:2]==bytes.fromhex('55 00'); bus.send(f); assert decode_rpm(q.popleft())==85

def test_LAB_002():
    bus=Bus(); q=bus.endpoint({0x280}); valid=[]
    for value in (0,100): bus.send(encode_soc(value)); valid.append(decode_soc(q.popleft()))
    with pytest.raises(ValueError): encode_soc(101)
    bus.send(Frame(0x280,bytes([101])+bytes(7)))
    with pytest.raises(ValueError): decode_soc(q.popleft())
    assert valid==[0,100] and not q

def test_LAB_003():
    bus=Bus(); q=bus.endpoint({0x180}); bus.send(Frame(0x181,b'\x00')); bus.send(encode_rpm(85)); assert [f.id for f in q]==[0x180]

def test_LAB_004():
    bus=Bus(); q=bus.endpoint({0x180}); state=Freshness(300)
    for now in (0,100,200): bus.send(encode_rpm(85),now); decode_rpm(q.popleft()); state.receive(now); assert state.fresh(now)
    assert state.fresh(500); assert not state.fresh(501); assert not state.fresh(550)
    bus.send(encode_rpm(85),600); decode_rpm(q.popleft()); state.receive(600); assert state.fresh(600) and state.events==[('timeout',501)]

def test_LAB_005():
    expected=85; clean=decode_rpm(encode_rpm(expected)); compare(expected,clean)
    with pytest.raises(AssertionError,match='expected=85, actual=90'):
        compare(expected,clean+5)

def test_LAB_006():
    payload=bytes.fromhex('22 F1 90'); result,trace=transfer(payload,Receiver()); assert trace[0][1].data[:4]==bytes.fromhex('03 22 F1 90'); assert len(trace)==1 and result==payload

def test_LAB_007():
    payload=bytes(range(20)); result,trace=transfer(payload,Receiver(block=1,stmin=5)); assert trace[0][1].data[:2]==bytes.fromhex('10 14'); assert [f.data[0] for _,f in trace]==[0x10,0x30,0x21,0x30,0x22]; assert [t for t,f in trace if f.data[0]>>4==2]==[5,10]; assert result==payload

def test_LAB_008():
    rx=Receiver(); result,fc=rx.receive(bytes.fromhex('10 14 00 01 02 03 04 05')); assert result is None and fc==b'\x30\x00\x00'
    with pytest.raises(TransportError,match='sequence mismatch'): rx.receive(bytes.fromhex('22 06 07 08 09 0A 0B 0C'))
    assert rx.total==0 and rx.errors==['sequence mismatch']
    with pytest.raises(TransportError): rx.receive(bytes.fromhex('21 06 07 08 09 0A 0B 0C'))

def test_LAB_009():
    response,req,res=diagnostic(bytes.fromhex('22 F1 90')); assert req[0][1].data[:4]==bytes.fromhex('03 22 F1 90'); assert response[:3]==bytes.fromhex('62 F1 90'); assert decode_response(response)=={'negative':False,'vin':'LAB00000000000001'}

def test_LAB_010():
    assert not decode_response(diagnostic(bytes.fromhex('22 F1 90'))[0])['negative']; response,*_=diagnostic(bytes.fromhex('22 F1 99')); assert response==bytes.fromhex('7F 22 31'); assert decode_response(response)=={'negative':True,'nrc':0x31,'meaning':'Request out of range'}
