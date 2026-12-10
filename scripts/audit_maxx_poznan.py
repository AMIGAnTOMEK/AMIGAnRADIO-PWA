"""Public MAXX Poznan metadata alternatives; no proxies, no production changes."""
import urllib.request as req, urllib.parse as up, urllib.error as err
import re, json, time, html, concurrent.futures as cf
ORIGIN='https://amigantomek.github.io'
def emit(x): print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,limit=900000,location=None):
    r={'url':url,'time':int(time.time())}
    try:
        headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}
        if location is not None:headers['Cookie']='lokalizacja='+str(location)
        with req.urlopen(req.Request(url,headers=headers),timeout=7) as f:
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
import hashlib
def decode(t):
    m=re.fullmatch(r'\s*(?:/\*\*/\s*)?fdData\(([\s\S]*)\);?\s*',t)
    return j(m[1]) if m else None
def compare(url,loc):
    r,t=get(url,1500000,loc)
    d=decode(t)
    sets=d.get('datasets',[]) if isinstance(d,dict) else []
    onair=next((x[1] for x in sets if isinstance(x,list) and len(x)>1 and x[0]=='onair'),[])
    return {**r,'location':loc,'onair':onair,'keys':list(d) if isinstance(d,dict) else [],'t':d.get('t') if isinstance(d,dict) else None,'onairHash':hashlib.sha256(json.dumps(onair,sort_keys=True,ensure_ascii=False).encode()).hexdigest(),'datasetNames':[x[0] for x in sets if isinstance(x,list) and x]}
for cycle in range(2):
    now=datetime.now(ZoneInfo('Europe/Warsaw'))
    cb=f'{now.year}{now.month}{now.day}-{now.hour}{now.minute}-{int(now.second>30)}'
    u='https://www.rmfmaxx.pl/js-data/get?'+up.urlencode({'s':'other','cb':cb,'callback':'fdData'})
    results=[compare(u,None),compare(u,12)]
    emit({'stage':'cookie-compare','cycle':cycle,'results':results,'sameOnAir':results[0]['onairHash']==results[1]['onairHash']})
    for id in ('6','208'):emit({'cycle':cycle,**official(id)})
    if cycle==0:time.sleep(20)
# Inspect the public page for an actual location-dependent music route or onair callback.
r,t=get('https://www.rmfmaxx.pl/muzyka/playlista',1500000,12)
hits=[]
for m in re.finditer(r'playlist|playlista|rmfon_stacja_id|onair|wykonawcy_prezentacja|data-script|/live/|/js-data/',t,re.I):
    hit=t[max(0,m.start()-100):m.end()+150]
    if re.search(r'ajax|fetch|url|src|href|callback|data-script|location',hit,re.I) and hit not in hits:hits.append(hit)
emit({'stage':'public-page','status':r.get('status'),'url':r['url'],'hits':hits[:35]})
