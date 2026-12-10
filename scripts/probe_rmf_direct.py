"""Investigate RMF public browser-compatible metadata without any relay."""
import concurrent.futures, json, re, urllib.request, urllib.error, urllib.parse
ORIGIN='https://amigantomek.github.io'
stations={'208':'rmf_maxxx_poz','82':'rmf_20lat','261':'rmf_classic_fmf','268':'rmf_top17','270':'rmf_top19'}
host='https://rs103-krk.rmfstream.pl'
def read(name,url,method='GET',extra=None,limit=131072):
    row={'name':name,'url':url,'method':method}
    try:
        req=urllib.request.Request(url,method=method,headers={'User-Agent':'Mozilla/5.0 AMIGAnRADIO','Origin':ORIGIN,'Accept':'*/*',**(extra or {})})
        with urllib.request.urlopen(req,timeout=6) as r:
            row.update(status=r.status,effective=r.geturl(),headers={k:r.headers.get(k) for k in ['Access-Control-Allow-Origin','Access-Control-Allow-Headers','Access-Control-Expose-Headers','Access-Control-Allow-Methods','Content-Type','icy-metaint','X-Content-Type-Options']})
            if limit:
                data=r.read(limit)
                row['bodyPrefix']=data[:180].decode('utf-8','replace')
                if name.startswith('site'):
                    html=data.decode('utf-8','replace')
                    row['scripts']=[urllib.parse.urljoin(r.geturl(),v) for v in re.findall(r'<script[^>]+src=["\']([^"\']+)',html,re.I)][:40]
                if name.startswith('api'):
                    txt=data.decode('utf-8-sig','replace').strip()
                    row['jsonp']=bool(re.match(r'^amiganRds\s*\(',txt))
                    row['jsonArray']=txt.startswith('[')
    except urllib.error.HTTPError as e: row.update(status=e.code,error=str(e))
    except Exception as e: row['error']=str(e)
    return row
# CORS-safelisted plain GET/Range; confirm actual metadata frames, not just headers.
def plain_stream(entry):
    id,mount,query,headers=entry
    url=host+'/'+mount+query
    row={'name':'plain-icy','id':id,'url':url,'requestHeaders':headers}
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN,**headers})
        with urllib.request.urlopen(req,timeout=6) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),metaint=r.headers.get('icy-metaint'),expose=r.headers.get('Access-Control-Expose-Headers'))
            data=r.read(16384)
            row['bytes']=len(data)
            row['titles']=[m.group(1).decode('utf-8','replace') for m in re.finditer(rb"StreamTitle='([^']*)';",data)][:8]
            row['positions']=[m.start() for m in re.finditer(rb"StreamTitle=",data)][:8]
    except Exception as e:row['error']=str(e)
    return row
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    entries=[(id,mount,q,h) for id,mount in stations.items() for q,h in [('',{}),('',{'Range':'bytes=0-16383'}),('?icy-metadata=1',{}),('?icy=1',{})]]
    for row in pool.map(plain_stream,entries):print(json.dumps(row,ensure_ascii=False),flush=True)
tasks=[]
for id,mount in stations.items():
    u='https://api.rmfon.pl/stations/'+id+'/playlist'
    tasks.extend([(f'api-{id}',u),(f'api-callback-{id}',u+'?callback=amiganRds'),(f'api-jsonp-{id}',u+'?jsonp=amiganRds'),(f'api-www-{id}','https://www.rmfon.pl/api/stations/'+id+'/playlist'),(f'icy-preflight-{id}',host+'/'+mount,'OPTIONS',{'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'icy-metadata'},0),(f'icy-headers-{id}',host+'/'+mount,'GET',{'Icy-MetaData':'1'},0)])
tasks.extend([('status-icecast',host+'/status-json.xsl'),('status-shoutcast',host+'/stats?sid=1&json=1'),('site-rmfon','https://www.rmfon.pl/stacja/rmf-fm','GET',{},524288),('site-rmfon-app','https://app.rmfon.pl/','GET',{},524288)])
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    rows=list(pool.map(lambda t:read(*t),tasks))
    for row in rows: print(json.dumps(row,ensure_ascii=False),flush=True)
    scripts=list(dict.fromkeys(u for row in rows for u in row.get('scripts',[]) if 'custom.js' in u or 'rmfon-v2' in u or 'ibor-ankieta' in u))
    def inspect(u):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=7) as r: js=r.read(2000000).decode('utf-8','replace')
            matches=[m.group(0) for m in re.finditer(r'.{0,80}(?:api\.rmfon\.pl|/playlist|nowPlaying|now_playing|jsonp|/stations/).{0,100}',js,re.I)][:30]
            return {'name':'official-js','url':u,'matches':matches}
        except Exception as e:return {'name':'official-js','url':u,'error':str(e)}
    for row in pool.map(inspect,scripts):print(json.dumps(row,ensure_ascii=False),flush=True)
