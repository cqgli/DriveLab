"""End-to-end CLI checks. All files and failure paths live under a fresh temp dir."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, subprocess, sys, hashlib
app, old, new = map(lambda p: str(Path(p).resolve()),sys.argv[1:4])
fixture=Path(__file__).resolve().parents[1]/'fixtures'/'TenMessages.mcap'
if hashlib.sha256(fixture.read_bytes()).hexdigest()!='813c4eb55e1195e5af9482f60d9b214cd083a8805720ec1663812637d716e4d5':
    raise RuntimeError('upstream fixture hash mismatch')
checks=[]
def run(name, args, expect, match=''):
    p=subprocess.run(list(map(str,args)),cwd=tmp,capture_output=True,text=True,timeout=30)
    if p.returncode!=expect or match not in p.stdout:
        raise RuntimeError(f'{name} | {p.returncode} | {p.stdout} | {p.stderr}')
    checks.append(dict(name=name,exit=p.returncode,output=p.stdout.strip()))
with TemporaryDirectory() as tmp:
    d=Path(tmp)
    run('previous',[old,fixture],0,'rows=0 problems=0')
    run('migrated',[new,fixture],0,'rows=0 problems=1 invalid=1')
    run('official',[app,'info',fixture],0,'example 10')
    def clip(out,a,b,topic='example',src=fixture):
        return [app,'clip',src,out,topic,a,b]
    # Upstream file order is 0,2,1,3,3,5,4,7,8,9. Timestamps are not unique IDs.
    run('bounds',clip('slice',2,5),0,'verified=4 first_ns=2 last_ns=4')
    run('roundtrip',[app,'info','slice'],0,'example 4')
    run('duplicate',clip('pair',3,4),0,'verified=2 first_ns=3 last_ns=3')
    run('gap',clip('out',6,7),4)
    initial=(d/'slice').read_bytes()
    run('overwrite',clip('slice',1,5),3)
    if initial!=(d/'slice').read_bytes(): raise RuntimeError('overwritten')
    run('reversed',clip('out',9,2),2)
    run('empty-range',clip('out',3,3),2)
    run('negative',clip('out',-1,5),2)
    run('overflow',clip('out',0,2**64),2)
    run('missing-topic',clip('out',0,9,'none'),4)
    run('no-overlap',clip('out',10,20),4)
    (d/'truncated').write_bytes(fixture.read_bytes()[:-15])
    run('truncated',clip('out',0,10,src='truncated'),3)
    (d/'bad').write_text('0 1 2\n')
    run('bad-pose',[app,'ingest','bad','out'],3)
    if (d/'out').exists() or list(d.glob('*.partial')): raise RuntimeError('residue')
    (d/'poses').write_text('1 0 0 0 0 1 0 0 0 0 1 0\n'*3000)
    run('ingest',[app,'ingest','poses','roslog'],0,'messages=3000')
    run('multichunk',clip('bulk',0,300000000000,'/kitti/pose','roslog'),0,'verified=3000 ')
    run('last',clip('last',299900000000,300000000000,'/kitti/pose','roslog'),0,'verified=1 ')
    print(json.dumps(checks,ensure_ascii=False))

