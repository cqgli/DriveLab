from pathlib import Path
import subprocess,sys
exe=sys.argv[1]
source=Path(__file__).resolve().parents[1]/'data'/'incident.csv'
def verify(lo,hi,want,rate='1',mode='scan'):
    p=subprocess.run([exe,str(source),str(lo),str(hi),rate,mode],text=True,capture_output=True,timeout=5)
    if want is None:
        if p.returncode!=2:raise ValueError('expected rejected argument')
    elif p.returncode or [int(row.split(',')[0]) for row in p.stdout.splitlines()[1:]]!=want:
        raise ValueError(f'{lo}-{hi}: {p.stderr}')
verify(0,11900,list(range(120)))
verify(3999,4200,[40,41,42])
verify(4000,4000,[40])
verify(4001,4099,[])
verify(12000,13000,[])
verify(4100,4000,None)
verify(0,100,None,'0')
verify(3900,4100,[39,40,41],'4','play')
print('SEEK 8/8')
