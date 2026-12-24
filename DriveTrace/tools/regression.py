"""Regression runner. Independent frame-ID truth, not the matching function."""
import csv, io, sys, re, subprocess, tempfile, json
from pathlib import Path

def run(exe, out):
    exe = str(Path(exe).resolve())
    out.mkdir(parents=True, exist_ok=True)
    cam = [(f'C{i}', i*100) for i in range(5)]
    pos = list(zip(['G0','G1','G2','G3','G4'],[3,98,201,301,399]))
    drop = pos[:2]+pos[3:]
    cases = [
        ('normal',pos,'nearest',15,(5,0,0)),
        ('index',drop,'index',15,(2,2,1)),
        ('drop',drop,'nearest',15,(4,0,1)),
        ('tight',drop,'nearest',1,(2,0,3)),
        ('offset',[(k,t+20) for k,t in drop],'nearest',15,(0,0,5)),
        ('loose',[(k,t+20) for k,t in drop],'nearest',120,(4,1,0)),
        ('past',drop,'past',15,(2,0,3)),
        ('empty',[],'nearest',15,(0,0,5))]
    def write(path, name, rows):
        with path.open('w', newline='') as f:
            csv.writer(f, lineterminator='\n').writerows([[name+'_id','time_ms'],*rows])
    with tempfile.TemporaryDirectory() as tmp:
        a,b=Path(tmp)/'cam.csv',Path(tmp)/'gps.csv'
        def launch(policy='nearest',limit=15,*extra):
            return subprocess.run([exe,str(a),str(b),policy,str(limit),*map(str,extra)],
                                  text=True,capture_output=True,timeout=20)
        write(a,'camera',cam)
        report=[]
        for name, rows, policy, limit, expected in cases:
            write(b,'gps',rows)
            p=launch(policy,limit)
            if p.returncode: raise RuntimeError(p.stderr)
            result=list(csv.DictReader(io.StringIO(p.stdout)))
            if [r['camera_id'] for r in result]!=[k for k,t in cam]:
                raise ValueError(name+' invalid camera sequence')
            correct=sum(r['gps_id']=='G'+str(i) for i,r in enumerate(result))
            missing=sum(not r['gps_id'] for r in result)
            actual=(correct,len(cam)-correct-missing,missing)
            if actual!=expected: raise ValueError(f'{name} {actual} != {expected}')
            report.append(dict(case=name,policy=policy,limit_ms=limit,correct=correct,
                               wrong=actual[1],missing=missing))
            (out/(name+'.csv')).write_text(p.stdout)
            print('PASS',name,*actual)
        write(b,'gps',pos[::-1]);p=launch()
        if p.returncode!=2 or 'order' not in p.stderr: raise ValueError('bad order not rejected')
        print('PASS unsorted')
        with (out/'summary.csv').open('w',newline='') as f:
            w=csv.DictWriter(f,fieldnames=report[0].keys());w.writeheader();w.writerows(report)
        allrows=[('C'+str(i),i*10) for i in range(60)]
        write(a,'camera',allrows);write(b,'gps',[('G'+str(i),i*10) for i in range(60)])
        stats=[]
        for cap in (60,3):
            p=launch('nearest',15,cap,25)
            if p.returncode: raise RuntimeError(p.stderr)
            s={k:int(v) for k,v in re.findall(r'(\w+)=(\d+)',p.stderr)}
            if s['accepted']+s['dropped']!=60 or s['peak']>cap or (cap==60 and s['dropped']):
                raise ValueError('bad counters')
            s['capacity']=cap
            stats.append(s)
            (out/f'pressure-{cap}.csv').write_text(p.stdout)
            print('PASS pressure',cap,p.stderr.strip())
        (out/'pressure.json').write_text(json.dumps(stats,indent=2))
        print('REGRESSION 11/11')
if __name__=='__main__':
    run(sys.argv[1],Path(sys.argv[2] if len(sys.argv)>2 else 'reports'))
