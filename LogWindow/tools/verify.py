"""Run after building. Emits a machine-readable report without local paths."""
from pathlib import Path
import sys,subprocess,hashlib,json,tempfile
root=Path(__file__).resolve().parents[1]
build=Path(sys.argv[1] if len(sys.argv)>1 else 'build').resolve()
def exe(name):
    return str(build/(name+('.exe' if sys.platform=='win32' else '')))
def run(*args):
    return subprocess.run(args,capture_output=True,text=True,check=True).stdout.strip()
report={'project':'LogWindow/1','source':'9b4d3e36c7f7742541df33e0cff35c95de6af2a1',
        'upstream':run(exe('upstream'),'~*2GiB*').splitlines()[-1],
        'checks':json.loads(run(sys.executable,root/'tests/contracts.py',exe('logwindow'),exe('baseline'),exe('migrated')))}
if len(sys.argv)>2:
    poses=Path(sys.argv[2]).resolve()
    with tempfile.TemporaryDirectory() as name:
        full=Path(name)/'full.mcap'
        window=Path(name)/'window.mcap'
        app=exe('logwindow')
        report['poses']={'sha256':hashlib.sha256(poses.read_bytes()).hexdigest(),
            'clock':'synthetic 100 ms','full':run(app,'ingest',poses,full),
            'slice':run(app,'clip',full,window,'/kitti/pose','3900000000','4100000000'),
            'reopen':run(app,'info',window)}
out=build/'report.json'
out.write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(report['upstream'],len(report['checks']),'CLI checks')
print(out)

