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
pages=['https://rmfmaxx.pl/muzyka/playlista','https://www.rmfmaxx.pl/muzyka/playlista','https://rmfmaxx.pl/radio-internetowe','https://kooradio.app/stations/rmf-maxx-poznan-b1e391da/','https://getradio.reconv.pl/rmfon?s=rmf_maxxx_poz','https://fm.video/station/rmfmaxx/played']
def page(u):
    r,t=get(u);t=html.unescape(t)
    scripts=[up.urljoin(u,x) for x in re.findall(r'<script\b[^>]*\bsrc=["\']([^"\']+)',t,re.I)]
    refs=list(dict.fromkeys(re.findall(r"""https?://[^\s"'<>\\]+""",t)))
    return {'stage':'page',**r,'scripts':scripts[:25],'metadataRefs':[x for x in refs if re.search(r'playlist|now.?playing|api\.rmf|rmf_maxxx_poz|maxxxpoz',x,re.I)][:25]},scripts
for u in pages:
    r,s=page(u);emit(r)
    if up.urlparse(u).hostname in ('rmfmaxx.pl','www.rmfmaxx.pl'):
        for v in s[:12]:
            host=up.urlparse(v).hostname or ''
            if not (host in ('rmfmaxx.pl','www.rmfmaxx.pl','rmfon.pl','www.rmfon.pl') or host.endswith('.static.rmf.pl')):continue
            if re.search(r'jquery|analytics|cookie|google|bootstrap',v,re.I):continue
            rr,t=get(v,1500000)
            hits=[]
            for m in re.finditer(r'playlist|now.?playing|api\.rmfon|MAXXXPOZ|rmf_maxxx_poz',t,re.I):
                hit=t[max(0,m.start()-80):m.end()+120]
                if hit not in hits:hits.append(hit)
                if len(hits)>=15:break
            emit({'stage':'script',**rr,'hits':hits})
# Standard public Icecast/Shoutcast status routes, not administration interfaces.
hosts=['https://rs103-krk.rmfstream.pl','https://rs103-krk-cyfronet.rmfstream.pl']
def status(u):
    r,t=get(u,150000);d=j(t)
    return {'stage':'status',**r,'json':isinstance(d,(dict,list)),'pozMention':bool(re.search(r'maxxxpoz|rmf_maxxx_poz|poznań',t,re.I)),'preview':t[:300]}
with cf.ThreadPoolExecutor(max_workers=2) as p:
    for x in p.map(status,[h+s for h in hosts for s in ['/status-json.xsl','/status.xsl','/stats?sid=1&json=1','/7.html']]):emit(x)
for cycle in range(3):
    with cf.ThreadPoolExecutor(max_workers=2) as p:
        for x in p.map(official,['208','6']):emit({'cycle':cycle,**x})
    if cycle<2:time.sleep(25)
emit({'stage':'summary','note':'Official local and national snapshots do not establish equivalence; reject mismatches.'})
