"""One-time authorized contribution of verified missing public RMF stations. Fail closed."""
import json, re, unicodedata, time, os, sys, uuid
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse, urlencode
from urllib.error import HTTPError
ROOT=Path(__file__).resolve().parents[1]
TARGETS=json.loads((ROOT/'docs/tuneping-import-20.json').read_text())
if os.environ.get('GITHUB_RUN_ATTEMPT')!='1' or os.environ.get('RMF_DIRECTORY_WRITE')!='approved-20-2026-12-12':
    sys.exit('Submission not authorized for this run')
if len(TARGETS)!=20 or len({s['url'] for s in TARGETS})!=20 or any(s['rmf_id']==236 for s in TARGETS):
    sys.exit('Unexpected target manifest')
BASE='https://de1.api.radio-browser.info'
UA='AMIGAnRADIO/0.1.101 (public station directory contribution)'
def get(url):
    with urlopen(Request(url,headers={'User-Agent':UA,'Accept':'application/json'}),timeout=10) as r:
        return json.loads(r.read(5000000))
def emit(**v): print(json.dumps(v,ensure_ascii=False),flush=True)
def mount(url):
    u=urlparse(url or '')
    host=(u.hostname or '').lower()
    return u.path.strip('/').casefold() if host.endswith('.rmfstream.pl') or host in ('rmfstream1.interia.pl','rmfstream2.interia.pl') else ''
def norm(v):
    v=unicodedata.normalize('NFKD',v.casefold()).replace('ł','l')
    return re.sub('[^a-z0-9]','',v)
def namekey(v):
    return re.sub(r'^radio','',norm(v))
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
counts={'submitted':0,'existing_or_alias_review':0,'blocked':0,'uncertain':0}
for s in TARGETS:
    try:
        m=mount(s['url'])
        official=get('https://api.rmfon.pl/stations/'+str(s['rmf_id'])+'/streams')
        public=[v for v in strings([official.get('playlistMp3',[]),official.get('playlist',[])]) if mount(v)==m]
        if not public: raise ValueError('official public mount not confirmed')
        # Advanced search has no URL substring filter. Use documented exact URL endpoint.
        rows=common+query({'name':s['directory_name'],'hidebroken':'false','limit':1000})
        if s['name']!=s['directory_name']:
            rows+=query({'name':s['name'],'hidebroken':'false','limit':1000})
        # Scan the country catalogue once for aliases with unrelated station names.
        rows+=polish
        for u in sorted(set(public+[s['url']])):
            exact=get(BASE+'/json/stations/byurl?'+urlencode({'url':u}))
            if not isinstance(exact,list) or len(exact)>=1000: raise ValueError('incomplete byurl response')
            rows+=exact
        names={namekey(s['name']),namekey(s['directory_name'])}
        hits={r.get('stationuuid'):r for r in rows if any(mount(r.get(k))==m for k in ('url','url_resolved')) or namekey(r.get('name','')) in names}
        if hits:
            counts['existing_or_alias_review']+=1
            emit(name=s['name'],status='existing_or_alias_review',matches=[{k:r.get(k) for k in ('stationuuid','name','url','url_resolved','lastcheckok')} for r in hits.values()])
            continue
        with urlopen(Request(s['url'],headers={'User-Agent':UA,'Icy-MetaData':'1'}),timeout=10) as r:
            ct=r.headers.get('Content-Type','')
            sample=r.read(1024)
            if not ct.startswith('audio/') or not sample: raise ValueError('audio not confirmed')
            emit(name=s['name'],status='verified_candidate',official_mount=m,content_type=ct,icy_metaint=r.headers.get('icy-metaint'),bytes=len(sample))
        # Last exact URL check immediately before the sole write.
        exact=get(BASE+'/json/stations/byurl?'+urlencode({'url':s['url']}))
        if not isinstance(exact,list): raise ValueError('invalid final duplicate check')
        if exact:
            counts['existing_or_alias_review']+=1
            emit(name=s['name'],status='existing_or_alias_review',matches=[{k:r.get(k) for k in ('stationuuid','name','url','url_resolved','lastcheckok')} for r in exact])
            continue
    except Exception as e:
        counts['blocked']+=1
        emit(name=s['name'],status='blocked',reason=str(e))
        if isinstance(e,HTTPError) and e.code==429: break
        continue
    finally:
        time.sleep(1)
    # No retries of writes. Stop the batch if outcome is uncertain.
    payload=urlencode({'name':s['directory_name'],'url':s['url'],'homepage':s['homepage'],'countrycode':s['countrycode']}).encode()
    try:
        with urlopen(Request(BASE+'/json/add',data=payload,headers={'User-Agent':UA,'Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},method='POST'),timeout=15) as response:
            result=json.loads(response.read(65536))
        uid=result.get('uuid') or result.get('stationuuid')
        if result.get('ok') is not True or not uid:
            counts['uncertain']+=1
            emit(name=s['name'],status='write_not_confirmed',response=result)
            break
        uuid.UUID(uid)
        counts['submitted']+=1
        emit(name=s['name'],status='submitted',uuid=uid,url=s['url'],response=result)
        # Readback can lag; keep returned UUID even if the directory has not indexed it.
        try:
            rows=get(BASE+'/json/stations/byuuid?'+urlencode({'uuids':uid}))
            matched=any(r.get('stationuuid')==uid and any(mount(r.get(k))==m for k in ('url','url_resolved')) for r in rows)
            emit(name=s['name'],status='readback_verified' if matched else 'readback_pending',uuid=uid)
        except Exception as e:
            emit(name=s['name'],status='readback_pending',uuid=uid,reason=str(e))
        common.append({'name':s['directory_name'],'url':s['url'],'stationuuid':uid})
    except Exception as e:
        counts['uncertain']+=1
        emit(name=s['name'],status='write_uncertain',reason=str(e))
        break
    time.sleep(2)
emit(stage='summary',total=len(TARGETS),**counts)
if counts['uncertain']: sys.exit(2)
