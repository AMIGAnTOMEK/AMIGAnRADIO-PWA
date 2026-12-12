"""Read-only preflight for 20 public RMF streams; never submits stations."""
import json, re, unicodedata, time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse, urlencode
from urllib.error import HTTPError
ROOT=Path(__file__).resolve().parents[1]
TARGETS=json.loads((ROOT/'docs/tuneping-import-20.json').read_text())
BASE='https://de1.api.radio-browser.info'
UA='AMIGAnRADIO/0.1.101 (public radio catalogue preflight)'
def get(url):
    with urlopen(Request(url,headers={'User-Agent':UA,'Accept':'application/json'}),timeout=10) as r:
        return json.loads(r.read(5000000))
def emit(**v): print(json.dumps(v,ensure_ascii=False),flush=True)
def mount(url):
    u=urlparse(url or '')
    return u.path.strip('/').casefold() if (u.hostname or '').endswith('.rmfstream.pl') else ''
def norm(v):
    v=unicodedata.normalize('NFKD',v.casefold()).replace('ł','l')
    return re.sub('[^a-z0-9]','',v)
def strings(x):
    if isinstance(x,str): yield x
    elif isinstance(x,list):
        for v in x: yield from strings(v)
    elif isinstance(x,dict):
        for v in x.values(): yield from strings(v)
def query(q):
    rows=get(BASE+'/json/stations/search?'+urlencode(q))
    if not isinstance(rows,list) or len(rows)>=1000: raise ValueError('incomplete search')
    return rows
# Common group search including broken stations and non-PL catalogue entries.
common=query({'name':'RMF','hidebroken':'false','limit':1000})
polish=[]
for offset in range(0,20000,500):
    page=get(BASE+'/json/stations/search?'+urlencode({'countrycode':'PL','hidebroken':'false','order':'name','limit':500,'offset':offset}))
    if not isinstance(page,list): raise ValueError('invalid PL catalogue page')
    if page and any(r.get('countrycode')!='PL' for r in page): raise ValueError('country filter not respected')
    if page and set(r.get('stationuuid') for r in page)<=set(r.get('stationuuid') for r in polish): raise ValueError('repeated catalogue page')
    polish.extend(page)
    if len(page)<500: break
else: raise ValueError('PL catalogue pagination incomplete')
emit(stage='catalogue',rmf_records=len(common),pl_records=len(polish))
for s in TARGETS:
    try:
        m=mount(s['url'])
        official=get('https://api.rmfon.pl/stations/'+str(s['rmf_id'])+'/streams')
        public=[v for v in strings([official.get('playlistMp3',[]),official.get('playlist',[])]) if mount(v)==m]
        if not public: raise ValueError('official public mount not confirmed')
        # Advanced search has no URL substring filter. Use documented exact URL endpoint.
        rows=common+query({'name':s['directory_name'],'hidebroken':'false','limit':1000})
        # Scan the country catalogue once for aliases with unrelated station names.
        rows+=polish
        for u in sorted(set(public+[s['url']])):
            exact=get(BASE+'/json/stations/byurl?'+urlencode({'url':u,'hidebroken':'false','limit':1000}))
            if not isinstance(exact,list) or len(exact)>=1000: raise ValueError('incomplete byurl response')
            rows+=exact
        names={norm(s['name']),norm(s['directory_name'])}
        hits={r.get('stationuuid'):r for r in rows if any(mount(r.get(k))==m for k in ('url','url_resolved')) or norm(r.get('name','')) in names}
        if hits:
            emit(name=s['name'],status='existing_or_alias_review',matches=[{k:r.get(k) for k in ('stationuuid','name','url','url_resolved','lastcheckok')} for r in hits.values()])
            continue
        with urlopen(Request(s['url'],headers={'User-Agent':UA,'Icy-MetaData':'1'}),timeout=10) as r:
            ct=r.headers.get('Content-Type','')
            sample=r.read(1024)
            if not ct.startswith('audio/') or not sample: raise ValueError('audio not confirmed')
            emit(name=s['name'],status='candidate_review',official_mount=m,content_type=ct,icy_metaint=r.headers.get('icy-metaint'),bytes=len(sample))
    except Exception as e:
        emit(name=s['name'],status='blocked',reason=str(e))
    finally: time.sleep(0.6)
