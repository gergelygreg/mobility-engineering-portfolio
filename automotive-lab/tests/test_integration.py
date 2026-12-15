"""Optional smoke tests; these do not substitute for the ten model cases."""
import pytest
from pathlib import Path
from uuid import uuid4
from model import ECU, VIN
pytestmark=pytest.mark.integration

def test_virtual_can_dbc():
    can=pytest.importorskip('can'); cantools=pytest.importorskip('cantools')
    db=cantools.database.load_file(Path(__file__).parents[1]/'synthetic.dbc'); channel=str(uuid4())
    with can.Bus(interface='virtual',channel=channel) as tx, can.Bus(interface='virtual',channel=channel,can_filters=[{'can_id':0x180,'can_mask':0x7ff,'extended':False}]) as rx:
        tx.send(can.Message(arbitration_id=0x181,data=b'\x00',is_extended_id=False)); tx.send(can.Message(arbitration_id=0x180,data=db.encode_message(0x180,{'RPM':85}),is_extended_id=False)); f=rx.recv(1); assert f is not None and f.arbitration_id==0x180; assert db.decode_message(f.arbitration_id,f.data)['RPM']==85; assert rx.recv(0.01) is None

def test_isotp_virtual_transfer():
    can=pytest.importorskip('can'); isotp=pytest.importorskip('isotp'); from time import monotonic,sleep
    channel=str(uuid4())
    with can.Bus(interface='virtual',channel=channel) as a, can.Bus(interface='virtual',channel=channel) as b:
        tx=isotp.CanStack(bus=a,address=isotp.Address(isotp.AddressingMode.Normal_11bits,txid=0x700,rxid=0x708)); rx=isotp.CanStack(bus=b,address=isotp.Address(isotp.AddressingMode.Normal_11bits,txid=0x708,rxid=0x700),params={'blocksize':1,'stmin':5})
        tx.send(bytes(range(20))); deadline=monotonic()+2
        while monotonic()<deadline and not rx.available(): tx.process(); rx.process(); sleep(.001)
        assert rx.available() and bytes(rx.recv())==bytes(range(20))

def test_uds_response_codec():
    uds=pytest.importorskip('udsoncan'); from udsoncan.services import ReadDataByIdentifier
    request=ReadDataByIdentifier.make_request(0xF190, {0xF190: "17s"}); assert request.get_payload()==b'\x22\xf1\x90'
    response=uds.Response.from_payload(ECU().respond(request.get_payload())); assert response.positive and response.data==b'\xf1\x90'+VIN
    negative=uds.Response.from_payload(ECU().respond(b'\x22\xf1\x99')); assert not negative.positive and negative.code==0x31
