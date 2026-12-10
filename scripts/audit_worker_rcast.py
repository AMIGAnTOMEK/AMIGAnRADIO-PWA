"""Audit RCAST for the exact stations currently configured for the PWA Worker."""
import concurrent.futures as cf, json, pathlib, re, time, urllib.request as req, urllib.parse as up, urllib.error as err, html, unicodedata
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
block=app.split('const WORKER_RDS_082_STATIONS=[',1)[1].split('];',1)[0]
stations=[{'name':a,'url':b,'worker':c} for a,b,c in re.findall(r"""['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]""",block)]
schedule=set(re.findall(r"'([^']+)'",app.split('const DAILY_SCHEDULE_087_IDS=new Set([',1)[1].split(']);',1)[0]))
queries={'krakow':['radio krakow'],'muzyczne':['muzyczne radio'],'jard':['radio jard'],'folk':['folk radio'],'centrum':['radio centrum'],'nasze':['nasze radio'],'parada':['radio parada'],'wnet':['radio wnet'],'rdc':['polskie radio rdc','radio dla ciebie'],'wasze':['wasze radio'],'radioseven':['radio 7','radio seven'],'park':['radio park'],'warta':['radio warta'],'pop':['pop radio'],'hit':['radio hit'],'oko':['radio oko'],'bayer':['bayer fm'],'katowice':['radio katowice'],'rkk':['radio krakow kultura'],'rzeszow':['radio rzeszow'],'olsztyn':['radio olsztyn'],'gdansk':['radio gdansk'],'gdanskregiony':['radio gdansk regiony'],'prwest':['radio poland','polskie radio dla zagranicy'],'preast':['polskie radio dla zagranicy','radio poland']}
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,kind='page',cap=2000000):
    row={'url':url,'checkedAt':int(time.time())}
    hdr={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}
    if kind=='icy':hdr['Icy-MetaData']='1'
    try:
        with req.urlopen(req.Request(url,headers=hdr),timeout=7) as r:
            row.update(status=r.status,effective=r.geturl(),acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'))
            if kind=='icy':
                n=int(r.headers.get('icy-metaint') or 0);row['metaint']=n
                if 0<n<=65536:
                    for _ in range(3):
                        if len(r.read(n))!=n:break
                        size=r.read(1)
                        if not size:break
                        m=re.search(r"StreamTitle='(.*?)';",r.read(size[0]*16).rstrip(b'\0').decode('utf-8','replace'))
                        if m:row['title']=m[1];break
                return row,''
            b=r.read(cap+1)
            if len(b)>cap:raise ValueError('response too large')
            return row,b.decode('utf-8-sig','replace')
    except err.HTTPError as e:row.update(status=e.code,error=str(e))
    except Exception as e:row['error']=str(e)
    return row,''
def norm(x):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(str(x or '')).lower()) if c.isalnum() and not unicodedata.combining(c))
def identity(url):
    try:
        p=up.urlparse(html.unescape(url));return ((p.hostname or '').lower(),p.port or (443 if p.scheme=='https' else 80),p.path.rstrip('/'),p.query)
    except:return None
def same(a,b):
    if not a or not b:return False
    return identity(a)==identity(b)
class Page(HTMLParser):
    def __init__(self):super().__init__();self.links=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.links.append(a['href'])
def parse(t):
    p=Page()
    try:p.feed(t)
    except:pass
    return p
def directory(st):
    found={}
    for q in queries.get(st['worker'],[st['name']]):
        url='https://www.rcast.net/dir?'+up.urlencode({'p':1,'q':q})
        r,t=get(url);links=[]
        for href in parse(t).links:
            u=up.urljoin(url,href);p=up.urlparse(u);m=re.match(r'^/(?:dir|radio)/(\d+)/([^/]+)',p.path)
            if m and p.hostname in ('www.rcast.net','dir.rcast.net'):
                rid,slug=m.groups()
                # Filter directory links by station query; aliases never establish identity.
                n=norm(slug);qn=norm(q)
                if qn in n or n in qn or (st['worker']=='olsztyn' and 'olsztyn' in n):
                    found.setdefault(rid,u);links.append(rid)
        emit({'stage':'directory','worker':st['worker'],'query':q,**r,'links':len(set(links))})
    return st,list(found.items())[:8]
def entry(st,rid,url):
    r,t=get(url);raw=html.unescape(t).replace('\\/','/')
    allurls=list(dict.fromkeys(re.findall(r"""https?://[^\s"'<>\\]+""",raw)))
    meta='https://meta.rcast.net/'+rid
    panel=re.search(r'<h2>Audio source</h2>[\s\S]{0,8000}?</section>',raw,re.I)
    panelText=panel[0] if panel else ''
    values=re.findall(r'<div class="rc-source-value">([^<]+)</div>',panelText)
    source=values[0].strip() if values else ''
    # Audio source panel omits the scheme. Match the exact hostname, port and path;
    # consider HTTP/HTTPS alternatives only when explicit source port/path agrees.
    srcs=[source] if source.startswith(('https://','http://')) else ['http://'+source,'https://'+source] if source else []
    exact=any(same(x,st['url']) for x in srcs)
    # A different mount or port is not automatically equivalent.
    return {'stage':'entry','worker':st['worker'],'rid':rid,**r,'source':source,'exactPanel':exact,'metaPublished':meta in allurls}
# Reuse exact source panels from completed directory scan 48571495470 for a bounded retest.
import sys
if '--verified-only' in sys.argv:
    verified={"nasze":"233639","wnet":"277916","rdc":"252854","wasze":"236660","warta":"270221","oko":"2651901","rzeszow":"281351","olsztyn":"237624","gdansk":"232964"}
    chosen=[(st,verified[st['worker']]) for st in stations if st['worker'] in verified]
    tasks=[];entries=[]
else:
    with cf.ThreadPoolExecutor(max_workers=3) as pool:dirs=list(pool.map(directory,stations))
    tasks=[(st,rid,url) for st,rows in dirs for rid,url in rows]
    with cf.ThreadPoolExecutor(max_workers=4) as pool:entries=list(pool.map(lambda x:entry(*x),tasks))
    for e in entries:emit(e)
    chosen=[]
    for st in stations:
        candidates=[e for e in entries if e['worker']==st['worker'] and e['exactPanel'] and e['metaPublished']]
        if candidates:chosen.append((st,candidates[0]['rid']))
def sample(x):
    st,rid=x
    r,t=get('https://meta.rcast.net/'+rid)
    try:
        j=json.loads(t);d=j.get('data',{}) if isinstance(j,dict) else {}
        if not isinstance(d,dict):d={}
    except:d={}
    ref,_=get(st['url'],'icy')
    metadata=d.get('metadata');metadata=metadata if isinstance(metadata,dict) else {}
    title=d.get('raw') or metadata.get('streamtitle') or ''
    title=title if isinstance(title,str) else ''
    original=ref.get('title','')
    # No title comparisons from unrelated streams or guessed names.
    ident=str(d.get('id'))==rid and same(d.get('stream_url'),st['url'])
    generic=not title or norm(title) in (norm(st['name']),norm('Unknown - Track'),norm('no metadata')) or ' - ' not in title
    return {'stage':'sample','worker':st['worker'],'station':st['name'],'rid':rid,'response':r,'identity':ident,'source':d.get('source'),'stationLabel':d.get('station'),'metadataShape':type(d.get('metadata')).__name__,'raw':title,'generic':generic,'original':ref,'exactTrack':bool(title and original and norm(title)==norm(original)),'schedule':st['worker'] in schedule}
for cycle in range(2):
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        for x in pool.map(sample,chosen):emit({'cycle':cycle,**x})
    if cycle==0 and chosen:time.sleep(20)
emit({'stage':'summary','stations':len(stations),'scheduleStations':len(schedule),'directoryCandidates':len(tasks),'inspected':len(entries),'exactCandidates':len(chosen),'unmatched':[s['worker'] for s in stations if not any(x[0]['worker']==s['worker'] for x in chosen)]})
