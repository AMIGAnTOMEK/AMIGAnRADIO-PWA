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
# Use exact public site's JSONP caller and its half-minute cache key.
now=datetime.now(ZoneInfo('Europe/Warsaw'))
cb=f'{now.year}{now.month}{now.day}-{now.hour}{now.minute}-{int(now.second>30)}'
for section in ('other','index'):
    u='https://rmfmaxx.pl/js-data/get?'+up.urlencode({'s':section,'cb':cb,'callback':'fdData'})
    r,t=get(u,1500000)
    m=re.fullmatch(r'\s*(?:/\*\*/\s*)?fdData\(([\s\S]*)\);?\s*',t)
    d=j(m[1]) if m else j(t)
    datasets=d.get('datasets',[]) if isinstance(d,dict) else []
    rows=[]
    for item in datasets:
        if not isinstance(item,list) or len(item)<2:continue
        name,body=item[:2]
        raw=json.dumps(body,ensure_ascii=False)
        rows.append({'name':name,'length':len(raw),'sample':raw[:500],'musicHint':bool(re.search(r'now.?playing|artist|title|utwór|wykonawca|piosenk|poznań|playlist',raw,re.I))})
    emit({'stage':'official-jsonp',**r,'section':section,'jsonp':bool(m),'datasets':rows,'unparsedPreview':t[:300] if not isinstance(d,dict) else ''})
    if r.get('status') in (401,403,429):break
emit(official('208'))
