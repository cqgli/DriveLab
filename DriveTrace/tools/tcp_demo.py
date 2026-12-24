"""Loopback-only smoke test of a newline-framed GPS adapter. No external listener."""
import socket, tempfile, threading, csv, io, subprocess, sys
from pathlib import Path

class Decoder:
    def __init__(self):
        self.tail=b''
    def feed(self,chunk):
        self.tail+=chunk
        lines=self.tail.split(b'\n')
        self.tail=lines.pop()
        if max(map(len,lines+[self.tail]))>256:
            raise ValueError('frame too large')
        return [row.decode('ascii') for row in lines]
    def finish(self):
        if self.tail:raise ValueError('truncated stream')

def stream(client, chunks):
    with socket.create_connection(client,timeout=4) as sender:
        for chunk in chunks:sender.sendall(chunk)

def run():
    base=Path(__file__).resolve().parents[1]
    expected=(base/'data/gps.csv').read_text().splitlines()[1:]
    raw=('\n'.join(expected)+'\n').encode()
    with socket.socket() as server:
        server.bind(('127.0.0.1',0))
        server.settimeout(5)
        server.listen(1)
        for chunks in ([raw],[raw[:3],raw[3:8],raw[8:]],[bytes([v]) for v in raw]):
            worker=threading.Thread(target=stream,args=(server.getsockname(),chunks))
            worker.start()
            conn,_=server.accept()
            decoder=Decoder()
            rows=[]
            with conn:
                conn.settimeout(4)
                while True:
                    data=conn.recv(7)
                    if not data: break
                    rows.extend(decoder.feed(data))
            worker.join()
            decoder.finish()
            if rows!=expected:raise ValueError('mismatched data')
    for payload in (b'abcd',b'x'*257+b'\n'):
        try:
            d=Decoder()
            d.feed(payload)
            d.finish()
        except ValueError:continue
        raise ValueError('bad input accepted')
    with tempfile.TemporaryDirectory() as tmp:
        gps=Path(tmp)/'gps.csv'
        gps.write_text('gps_id,time_ms\n'+'\n'.join(rows)+'\n')
        p=subprocess.run([sys.argv[1],str(base/'data/camera.csv'),str(gps)],
                         text=True,capture_output=True,timeout=5,check=True)
        if [r['gps_id'] for r in csv.DictReader(io.StringIO(p.stdout))]!=['G0','G1','','G3','G4']:
            raise ValueError('end to end mismatch')
    print('TCP 6/6')
if __name__=='__main__':run()
