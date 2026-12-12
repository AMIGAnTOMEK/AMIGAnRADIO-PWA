"""Read-only Tuneping replacement audit. No submissions, no changes to Worker."""
import json,time,unicodedata,re
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlencode,urlsplit
from urllib.error import HTTPError
ROOT=Path(__file__).resolve().parents[1]
RB='https://de1.api.radio-browser.info'
TP='https://api.tuneping.com/v1'
UA='AMIGAnRADIO/0.1.102 (read-only metadata coverage audit)'
def get(url):
    with urlopen(Request(url,headers={'User-Agent':UA,'Accept':'application/json','Origin':'https://amigantomek.github.io'}),timeout=12) as r:
        return json.loads(r.read(5000000)),r.headers.get('Access-Control-Allow-Origin')
def emit(**v):print(json.dumps(v,ensure_ascii=False),flush=True)
def norm(s):
    return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s.casefold()).replace('ł','l'))
def urlkey(s):
    u=urlsplit(s or '')
    return (u.hostname or '',u.port or (443 if u.scheme=='https' else 80),u.path.rstrip('/') or '/',u.query)
def query(path,params):return get(RB+path+'?'+urlencode(params))[0]
def batch(ids,label):
    for i in range(0,len(ids),20):
        part=ids[i:i+20]
        try:
            d,cors=get(TP+'/now-playing?'+urlencode({'station_ids':','.join(part),'max_age_seconds':300}))
            emit(stage='tuneping_batch',group=label,cors=cors,missing=d.get('missing'),rows=[{k:v.get(k) for k in ('station','raw_title','artist','title','classification','method','confirmed_at','observed_at','is_stale')} for v in d.get('data',[])])
        except Exception as e:
            emit(stage='tuneping_error',group=label,reason=str(e))
            if isinstance(e,HTTPError) and e.code==429:raise
        time.sleep(1)
rmf=json.loads((ROOT/'docs/tuneping-import-20.json').read_text())
batch([s['uuid'] for s in rmf], 'rmf20')
workers=json.loads((ROOT/'docs/tuneping-worker-migration.json').read_text())
ids=[]
for s in workers:
    try:
        byurl=query('/json/stations/byurl',{'url':s['url']})
        byname=query('/json/stations/search',{'name':s['name'],'hidebroken':'false','limit':100})
        if not isinstance(byurl,list) or not isinstance(byname,list) or len(byname)>=100:raise ValueError('incomplete lookup')
        candidates={r['stationuuid']:r for r in byurl+byname if r.get('stationuuid')}
        exact=[r for r in candidates.values() if any(urlkey(r.get(k))==urlkey(s['url']) for k in ('url','url_resolved'))]
        ids.extend(r['stationuuid'] for r in exact)
        emit(stage='regional_directory',name=s['name'],schedule=s['uses_daily_schedule'],exact=[{k:r.get(k) for k in ('stationuuid','name','url','url_resolved','lastcheckok')} for r in exact],name_candidates=[{k:r.get(k) for k in ('stationuuid','name','url','url_resolved','lastcheckok')} for r in candidates.values() if r not in exact])
    except Exception as e:
        emit(stage='regional_blocked',name=s['name'],reason=str(e))
        if isinstance(e,HTTPError) and e.code==429:raise
    time.sleep(.6)
batch(list(dict.fromkeys(ids)),'regional_exact')
