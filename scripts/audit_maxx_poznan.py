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

# One ordinary public-player snapshot and one short SSE session, exact published station.
stream='https://rs103-krk-cyfronet.rmfstream.pl/MAXXXPOZ'
base='https://api.kooradio.app'
u=base+'/v1/snapshot?'+up.urlencode({'urls':stream})
r,t=get(u,60000)
emit({'stage':'koo-snapshot',**r,'body':j(t) if j(t) is not None else t[:1000]})
if r.get('status') not in (401,403,429):
    u=base+'/v1/now-playing?'+up.urlencode({'url':stream})
    row={'stage':'koo-sse','url':u,'events':[]}
    try:
        with req.urlopen(req.Request(u,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN,'Accept':'text/event-stream'}),timeout=8) as resp:
            row.update(status=resp.status,acao=resp.headers.get('Access-Control-Allow-Origin'),contentType=resp.headers.get('Content-Type'))
            end=time.monotonic()+12
            event=''
            while time.monotonic()<end and len(row['events'])<6:
                line=resp.readline(8192).decode('utf-8','replace').strip()
                if line.startswith('event:'):event=line[6:].strip()
                if line.startswith('data:'):
                    row['events'].append({'event':event,'data':line[5:].strip()[:2500]})
                    if event=='track':break
                if not line and resp.closed:break
    except Exception as e:row['error']=str(e)
    emit(row)
emit(official('208'))
# Read the published JSONP caller's context; do not guess parameters.
r,t=get('https://rmfmaxx.pl/assets-22/scripts/service.js?c=6a20b',150000)
m=t.find('/js-data/get')
emit({'stage':'official-jsonp-context',**r,'code':t[max(0,m-1600):m+2500] if m>=0 else ''})
