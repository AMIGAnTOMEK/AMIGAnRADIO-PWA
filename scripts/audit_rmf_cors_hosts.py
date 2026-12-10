"""Bounded ICY/CORS comparison of advertised RMF hosts and legacy playlist URLs."""
import concurrent.futures as cf, json, pathlib, urllib.request, urllib.error, urllib.parse as up, re, collections
ORIGIN='https://amigantomek.github.io'
targets=json.loads(pathlib.Path('scripts/rmf_cors_targets.json').read_text())
targets.append({'host':'strm112.1.fm','format':'reference','url':'https://strm112.1.fm/trance_mobile_mp3'})
keys=['Content-Type','icy-name','icy-br','icy-metaint','Access-Control-Allow-Origin','Access-Control-Allow-Headers','Access-Control-Expose-Headers','Access-Control-Allow-Methods']
def request(url,kind):
    row={'kind':kind}
    headers={'Origin':ORIGIN,'User-Agent':'Mozilla/5.0'}
    if kind=='options':headers.update({'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'icy-metadata'})
    if kind=='icy':headers['Icy-MetaData']='1'
    try:
        req=urllib.request.Request(url,method='OPTIONS' if kind=='options' else 'GET',headers=headers)
        with urllib.request.urlopen(req,timeout=5) as r:
            row.update(status=r.status,effective=r.geturl(),headers={k:r.headers.get(k) for k in keys})
            if kind=='icy':
                n=int(r.headers.get('icy-metaint') or 0)
                if 0<n<=65536:
                    for _ in range(3):
                        if len(r.read(n))!=n:break
                        size=r.read(1)
                        if not size:break
                        data=r.read(size[0]*16).rstrip(b'\0').decode('utf-8','replace')
                        if data:
                            m=re.search(r"StreamTitle='(.*?)';",data)
                            if m:row['title']=m[1];break
                else:row['metadataMissing']=True
            elif kind=='plain':
                raw=r.read(16384)
                row['embeddedTitle']=bool(re.search(rb'StreamTitle=',raw))
    except urllib.error.HTTPError as e:
        row.update(status=e.code,error=str(e),headers={k:e.headers.get(k) for k in keys})
    except Exception as e:row['error']=str(e)
    return row
def tokens(value):return {x.strip().lower() for x in (value or '').split(',')}
def cors(h):return h.get('Access-Control-Allow-Origin') in ('*',ORIGIN)
def probe(t):
    url=t['url'];p=request(url,'options')
    row={**t,'options':p}
    if t.get('optionsOnly'):return row
    i=request(url,'icy');row['icy']=i
    ph=p.get('headers',{});ih=i.get('headers',{})
    row['preflightAllowsICY']=p.get('status') in (200,204) and cors(ph) and ('icy-metadata' in tokens(ph.get('Access-Control-Allow-Headers')) or '*' in tokens(ph.get('Access-Control-Allow-Headers')))
    row['exposesMetaint']=cors(ih) and ('icy-metaint' in tokens(ih.get('Access-Control-Expose-Headers')) or '*' in tokens(ih.get('Access-Control-Expose-Headers')))
    row['serverTitle']=bool(i.get('title'))
    row['browserCandidate']=row['preflightAllowsICY'] and row['exposesMetaint'] and row['serverTitle'] and i.get('effective','').startswith('https://')
    if row['browserCandidate']:row['plain']=request(url,'plain')
    return row
with cf.ThreadPoolExecutor(max_workers=5) as pool:
    rows=list(pool.map(probe,targets))
for r in rows:print(json.dumps(r,ensure_ascii=False),flush=True)
public=[r for r in rows if not r.get('optionsOnly') and r['format']!='reference']
summary={'stage':'summary','endpoints':len(public),'hosts':len(set(r['host'] for r in public)),'premiumOptions':sum(r.get('optionsOnly',False) for r in rows),'serverTitles':sum(r['serverTitle'] for r in public),'preflightAllowsICY':sum(r['preflightAllowsICY'] for r in public),'exposesMetaint':sum(r['exposesMetaint'] for r in public),'browserCandidates':sum(r['browserCandidate'] for r in public),'optionsStatus':dict(collections.Counter(str(r['options'].get('status','error')) for r in public))}
print(json.dumps(summary),flush=True)
