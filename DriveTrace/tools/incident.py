"""Run the same simulated incident that powers the browser workbench."""
import argparse,csv,io,json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def score(data,column):
    tp=sum(int(r['truth']) and int(r[column]) for r in data)
    fp=sum(not int(r['truth']) and int(r[column]) for r in data)
    fn=sum(int(r['truth']) and not int(r[column]) for r in data)
    return dict(tp=tp,fp=fp,fn=fn)
def incident(exe,folder,mode,limit):
    folder.mkdir(parents=True,exist_ok=True)
    with (root/'data/incident.csv').open() as f: rows=list(csv.DictReader(f))
    cam=[('C'+r['seq'],int(r['camera_ms'])) for r in rows]
    gps=[]
    for i,r in enumerate(rows):
        if mode=='drop' and i==40:continue
        gps.append(('G'+r['seq'],int(r['gps_ms'])+{'offset':20,'drift':i//3}.get(mode,0)))
    for name,data in [('camera',cam),('gps',gps)]:
        with (folder/(name+'.csv')).open('w',newline='') as f:
            csv.writer(f,lineterminator='\n').writerows([[name+'_id','time_ms'],*data])
    result=dict(mode=mode,limit_ms=limit,frames=len(cam),models={k:score(rows,k) for k in ['pred_a','pred_b']})
    for policy in ('index','nearest','past'):
        run=subprocess.run([str(exe),str(folder/'camera.csv'),str(folder/'gps.csv'),policy,str(limit)],
                           check=True,timeout=10,text=True,capture_output=True)
        (folder/(policy+'.csv')).write_text(run.stdout)
        matched=list(csv.DictReader(io.StringIO(run.stdout)))
        if [r['camera_id'] for r in matched]!=[k for k,t in cam]:raise ValueError('frame IDs changed')
        ok=sum(r['gps_id']=='G'+str(i) for i,r in enumerate(matched))
        miss=sum(not r['gps_id'] for r in matched)
        result[policy]=dict(correct=ok,wrong=len(cam)-ok-miss,missing=miss)
    if mode=='drop' and limit==15:
        if result['index']!=dict(correct=40,wrong=79,missing=1) or result['nearest']!=dict(correct=119,wrong=0,missing=1):
            raise ValueError('incident regression')
    (folder/'comparison.json').write_text(json.dumps(result,indent=2))
    return result
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('exe',type=Path)
    ap.add_argument('mode',choices=['clean','drop','offset','drift'],nargs='?',default='drop')
    ap.add_argument('limit',type=int,nargs='?',default=15)
    ap.add_argument('--out',type=Path,default=root/'build/reports')
    opts=ap.parse_args()
    if not 0<=opts.limit<=120:ap.error('limit must be in 0..120')
    print(json.dumps(incident(opts.exe.resolve(),opts.out/f'{opts.mode}-{opts.limit}',opts.mode,opts.limit),indent=2))
