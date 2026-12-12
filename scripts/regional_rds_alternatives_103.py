"""Read-only public metadata probes. No submissions, no Worker calls, no deployment."""
import json,re,time,concurrent.futures,html
from urllib.request import Request,urlopen
from urllib.parse import urlencode,urlsplit
from urllib.error import HTTPError
ORIGIN='https://amigantomek.github.io'
UA='AMIGAnRADIO/0.1.102 (metadata audit)'
TARGETS={
 'Nasze Radio': ['1bdc2de6-7f01-48be-b92b-672d1dd415ac'],
 'Muzyczne Radio': ['45047af4-56c2-47fe-b322-af6f6b67c111','5906c6b6-0f78-413b-86c5-a103347e10b5'],
 'Radio Katowice': ['961b32f7-0601-11e8-ae97-52543be04c81'],
 'Radio Jard': ['7117001a-8e20-40eb-9d51-e297f92e6d52'],
 'Folk Radio': ['e90516a7-224c-4a3e-85c9-96fd15657698'],
 'Radio Centrum': ['80b7bbc8-0d95-479f-a2cf-1b9f8fae2261'],
 'Radio Rzeszów': ['75acae79-f105-43b2-a4ef-88b1e3dbb655'],
 'Radio Olsztyn': ['2e940fdc-c354-48af-a01f-41ef9193fdba']}
URLS={
 'Nasze Radio': ['https://www.nasze.fm/nowplaying.php','https://nasze.fm/nowplaying.php','https://online.nasze.fm:8443/status-json.xsl','https://s1.slotex.pl:7146/status-json.xsl','https://s1.slotex.pl:7146/stats?sid=1&json=1'],
 'Muzyczne Radio': ['https://www.muzyczneradio.pl/current_playing.txt','https://muzyczneradio.pl/current_playing.txt','https://ftp.muzyczneradio.com.pl/current_playing.txt','https://stream3.technologicznie.net/status-json.xsl','https://www.revma.com/api/stations/umvz3dg5072vv/now_playing/','https://scraper2.onlineradiobox.com/pl.muzycznerad?l=0'],
 'Radio Katowice': ['https://www.radio.katowice.pl/ramowka.html','https://www.radio.katowice.pl/player_transmisja/co-jest-grane.html','https://www.radio.katowice.pl/player2/co-jest-grane.html','https://stream4.nadaje.com:9213/status-json.xsl','http://stream4.nadaje.com:9212/status-json.xsl','https://scraper.onlineradiobox.com/pl.prrkatowice?l=0','https://scraper2.onlineradiobox.com/pl.prrkatowice?l=0']}
STREAMS={
 'Nasze Radio': ['https://online.nasze.fm:8443/stream','https://s1.slotex.pl:7146/stream'],
 'Muzyczne Radio': ['https://stream.rcs.revma.com/umvz3dg5072vv','https://stream3.technologicznie.net/muzyczne_radio_192.mp3','https://stream.rcs.revma.com/mnyz64f5072vv'],
 'Radio Katowice': ['https://stream4.nadaje.com:9213/radiokatowice','http://stream4.nadaje.com:9212/radiokatowice']}
def emit(**v):print(json.dumps(v,ensure_ascii=False),flush=True)
def get(url,icy=False):
 return urlopen(Request(url,headers={'User-Agent':UA,'Origin':ORIGIN,'Accept':'*/*',**({'Icy-MetaData':'1'} if icy else {})}),timeout=10)
def clean(v):
 return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',v))).strip()
def probe(name,url):
 try:
  with get(url) as r:
   raw=r.read(250000).decode('utf-8','replace')
   cors=r.headers.get('Access-Control-Allow-Origin')
   out=dict(station=name,url=url,final=r.url,status=r.status,cors=cors,mime=r.headers.get('Content-Type'),last_modified=r.headers.get('Last-Modified'))
   try: out['data']=json.loads(raw)
   except ValueError:
    out['sample']=clean(raw)[:500] if '<html' not in raw.lower() else clean(re.sub(r'<(script|style)\b[^>]*>.*?</\1>','',raw,flags=re.S|re.I))[:1800]
    if 'radio.katowice.pl' in url:
     out['script_sources']=re.findall(r'<script[^>]+src=["\']([^"\']+)',raw,re.I)[:30]
     out['schedule_excerpt']=[clean(x)[:300] for x in re.findall(r'[^<>]{0,80}\b\d{1,2}[:.]\d{2}\b[^<>]{0,150}',raw)[:25]]
   if 'data' in out:out['data']=str(out['data'])[:6000]
   emit(stage='endpoint',**out)
 except Exception as e:emit(stage='endpoint_error',station=name,url=url,reason=str(e))
def icy(name,url):
 try:
  with get(url,True) as r:
   interval=int(r.headers.get('icy-metaint') or 0)
   tags=[]
   if 0<interval<=100000:
    for _ in range(3):
     data=r.read(interval)
     if len(data)!=interval:break
     length=r.read(1)
     if not length:break
     raw=r.read(length[0]*16).rstrip(b'\0')
     if raw:tags.append(raw.decode('utf-8','replace'))
   emit(stage='icy',station=name,url=url,final=r.url,status=r.status,cors=r.headers.get('Access-Control-Allow-Origin'),mime=r.headers.get('Content-Type'),icy_name=r.headers.get('icy-name'),icy_url=r.headers.get('icy-url'),metaint=interval,tags=tags)
 except Exception as e:emit(stage='icy_error',station=name,url=url,reason=str(e))
ids=[x for xs in TARGETS.values() for x in xs]
url='https://api.tuneping.com/v1/now-playing?'+urlencode({'station_ids':','.join(ids),'max_age_seconds':300})
try:
 with get(url) as r:
  data=json.loads(r.read(500000))
  emit(stage='tuneping',cors=r.headers.get('Access-Control-Allow-Origin'),missing=data.get('missing'),rows=[{k:x.get(k) for k in ('station','raw_title','artist','title','classification','method','confirmed_at','is_stale')} for x in data.get('data',[])])
except HTTPError as e:
 emit(stage='tuneping_error',reason=str(e))
except Exception as e:emit(stage='tuneping_error',reason=str(e))
# Bounded concurrency, one read per endpoint; no proxy, no retry.
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
 futures=[pool.submit(probe,n,u) for n,urls in URLS.items() for u in urls]
 for f in futures:f.result()
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 futures=[pool.submit(icy,n,u) for n,urls in STREAMS.items() for u in urls]
 for f in futures:f.result()
emit(stage='complete')
