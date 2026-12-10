"""Bounded public metadata probes, no audio downloads or private credentials."""
import concurrent.futures, datetime, json, time, urllib.request, urllib.error
ORIGIN='https://amigantomek.github.io'
worker='https://amiganradio-rds.amigatomek.workers.dev'
rmf=['208','82','261','268','270']
targets=[('worker-health',worker+'/health')]+[(f'rmf-{i}',f'https://api.rmfon.pl/stations/{i}/playlist') for i in rmf]+[(f'worker-rmf-{i}',worker+'/rds/rmf'+i) for i in rmf]+[('zet200','https://rds.eurozet.pl/reader/var/zet200_new.json?callback=rdsData'),('zpr6130','https://front-api.grupazprmedia.pl/music/v2/now_playing/6130/')]
def probe(entry):
    name,url=entry
    row={'name':name,'url':url,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'AMIGAnRADIO metadata diagnostics','Origin':ORIGIN,'Accept':'application/json, text/plain, */*','Cache-Control':'no-cache'})
        with urllib.request.urlopen(req,timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            raw=r.read(131073)
            if len(raw)>131072: raise ValueError('response too large')
            text=raw.decode('utf-8-sig')
            if text.strip().startswith('rdsData('): text=text.strip().rstrip(';').removeprefix('rdsData(').removesuffix(')')
            j=json.loads(text)
            if name.startswith('rmf-'):
                row['current']=[x for x in j if isinstance(x,dict) and str(x.get('order'))=='0'] if isinstance(j,list) else {'shape':type(j).__name__}
            elif name=='zet200': row['now']=j.get('now')
            elif name=='zpr6130': row['current']=j.get('current')
            elif name=='worker-health': row['version']=j.get('version')
            else: row['reply']={k:j.get(k) for k in ['version','id','ok','kind','title','source','attempts','remainingSeconds']}
    except urllib.error.HTTPError as e: row.update(status=e.code,error=str(e))
    except Exception as e: row['error']=str(e)
    return row
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for row in pool.map(probe,targets): print(json.dumps(row,ensure_ascii=False),flush=True)
    for i in range(2):
        time.sleep(5)
        for row in pool.map(probe,targets[-2:]): print(json.dumps(row,ensure_ascii=False),flush=True)
