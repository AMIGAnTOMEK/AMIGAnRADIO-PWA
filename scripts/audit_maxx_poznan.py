"""Public MAXX Poznan metadata alternatives; no proxies, no production changes."""
import urllib.request as req, urllib.parse as up, urllib.error as err
import re, json, time, html, concurrent.futures as cf
ORIGIN='https://amigantomek.github.io'
def emit(x): print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,limit=900000):
    r={'url':url,'time':int(time.time())}
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}),timeout=7) as f:
            r.update(status=f.status,effective=f.geturl(),acao=f.headers.get('Access-Control-Allow-Origin'),contentType=f.headers.get('Content-Type'))
            if (r['contentType'] or '').startswith('audio/'):return r,''
            t=f.read(limit+1)
            if len(t)>limit:r['truncated']=True
            return r,t[:limit].decode('utf-8-sig','replace')
    except err.HTTPError as e:r.update(status=e.code,error=str(e))
    except Exception as e:r['error']=str(e)
    return r,''
def j(t):
    try:return json.loads(t)
    except:return None
def official(id):
    r,t=get('https://api.rmfon.pl/stations/'+id+'/playlist');d=j(t)
    a=next((x for x in d if isinstance(x,dict) and str(x.get('order'))=='0'),None) if isinstance(d,list) else None
    return {'stage':'official','id':id,**r,'track':{k:a.get(k) for k in ('author','title','timestamp','lenght')} if a else None}

from datetime import datetime
from zoneinfo import ZoneInfo
import unicodedata
# Inspect actual public city selector and callbacks, not guessed city parameters.
for path in ('/','/muzyka/playlista','/strony/kontakt'):
    u='https://www.rmfmaxx.pl'+path
    r,t=get(u,1500000)
    hits={}
    for pattern in (r'Pozna[ńn]|Pozna\\u0144',r'location_id|setLocation|change_location|data-location|locationId',r'["\x27]onair["\x27]|wykonawcy_prezentacja|fdData'):
        hits[pattern]=[t[max(0,m.start()-160):m.end()+200] for m in list(re.finditer(pattern,t,re.I))[:14]]
    emit({'stage':'location-html',**r,'hits':hits})
r,t=get('https://rmfmaxx.pl/assets-22/scripts/service.js?c=6a20b',150000)
for pattern in (r'location_id|setLocation|change_location|Cookies\.set',r'["\x27]onair["\x27]|wykonawcy_prezentacja|js-data/get'):
    emit({'stage':'location-js',**r,'pattern':pattern,'hits':[t[max(0,m.start()-130):m.end()+200] for m in list(re.finditer(pattern,t,re.I))[:30]]})
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',str(s or '').casefold()) if c.isalnum() and not unicodedata.combining(c))
def jsonp():
    now=datetime.now(ZoneInfo('Europe/Warsaw'))
    cb=f'{now.year}{now.month}{now.day}-{now.hour}{now.minute}-{int(now.second>30)}'
    u='https://rmfmaxx.pl/js-data/get?'+up.urlencode({'s':'other','cb':cb,'callback':'fdData'})
    r,t=get(u,1500000)
    m=re.fullmatch(r'\s*(?:/\*\*/\s*)?fdData\(([\s\S]*)\);?\s*',t)
    d=j(m[1]) if m else None
    data=next((x[1] for x in d.get('datasets',[]) if isinstance(x,list) and len(x)>1 and x[0]=='onair'),[]) if isinstance(d,dict) else []
    return {**r,'onair':data,'jsonp':bool(m)}
for cycle in range(4):
    q=jsonp()
    if q.get('status') in (401,403,429):emit(q);break
    ref=[official('6'),official('208')]
    current=next((x for x in q['onair'] if isinstance(x,dict) and x.get('typ')=='teraz'),{})
    checks=[]
    for o in ref:
        a=o.get('track') or {}
        try:fresh=-10<=o['time']-int(a['timestamp'])<=int(a['lenght'])+30
        except:fresh=False
        checks.append({'id':o['id'],'track':a,'fresh':fresh,'exact':bool(a and norm(current.get('tytul'))==norm(a.get('title')) and norm(current.get('wykonawcy_prezentacja'))==norm(a.get('author')))})
    emit({'stage':'compare','cycle':cycle,'jsonp':q,'reference':checks})
    if cycle<3:time.sleep(30)
