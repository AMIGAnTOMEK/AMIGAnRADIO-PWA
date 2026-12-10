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
# Follow only assets actually published by each public player.
assets={}
for u in pages[:4]:
    r,urls=page(u);emit(r)
    rr,body=get(u)
    for match in re.finditer(r'playlist|now.?playing|postMessage|api\.rmf|MAXXXPOZ|rmf_maxxx_poz|<iframe',body,re.I):
        if match.start()>0 and re.search(r'(?:src|url|endpoint|fetch|ajax|iframe|data-)',body[max(0,match.start()-120):match.end()+120],re.I):
            emit({'stage':'html-hit','url':u,'hit':body[max(0,match.start()-100):match.end()+160]})
            if match.start()>400000:break
    for v in urls:
        host=up.urlparse(v).hostname or ''
        if host not in ('rmfmaxx.pl','www.rmfmaxx.pl','rmfon.pl','www.rmfon.pl','static.rmf.pl','kooradio.app'):continue
        if re.search(r'jquery|analytics|cookie|google|bootstrap|swiper|iframeResizer|video?ads|piano|ClientRouter',v,re.I):continue
        assets.setdefault(v,0)
def inspect(v):
    rr,t=get(v,2500000)
    patterns=r'playlist|now.?playing|api\.rmfon|MAXXXPOZ|rmf_maxxx_poz|postMessage|StreamTitle|Icy-MetaData|icy-metaint|/api/|metadata|\.ajax\(|fetch\('
    hits=[]
    for m in re.finditer(patterns,t,re.I):
        hit=t[max(0,m.start()-110):m.end()+180]
        if hit not in hits:hits.append(hit)
        if len(hits)>=35:break
    imports=[]
    for m in re.finditer(r"""(?:from\s*|import\s*\(\s*|import\s*)["'](\.?\.?/[^"']+\.js(?:\?[^"']*)?)["']""",t):
        x=up.urljoin(v,m[1])
        if up.urlparse(x).hostname==up.urlparse(v).hostname and x not in imports:imports.append(x)
    emit({'stage':'script',**rr,'bytes':len(t),'hits':hits,'imports':imports[:15]})
    return imports[:15]
seen=set()
for v in list(assets)[:20]:
    seen.add(v)
    for x in inspect(v):assets.setdefault(x,1)
for v in [x for x in assets if x not in seen][:12]:
    seen.add(v);inspect(v)
emit({'stage':'summary','scriptsInspected':len(seen),'note':'Public source discovery only; observed routes require separate identity and CORS verification.'})
