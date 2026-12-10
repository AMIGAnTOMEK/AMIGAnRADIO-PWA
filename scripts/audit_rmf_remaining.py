"""Second-stage RMF audit: exact URadio candidates, official site and ORB exceptions."""
import concurrent.futures as cf, json, pathlib, re, time, urllib.request, urllib.error, urllib.parse as up, html, unicodedata
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
mapped=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
def get(url,limit=1500000):
    row={'url':url,'checkedAt':int(time.time())}
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN,'Accept':'*/*'})
        with urllib.request.urlopen(req,timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            data=r.read(limit+1)
            if len(data)>limit:raise ValueError('too large')
            return row,data.decode('utf-8-sig','replace')
    except urllib.error.HTTPError as e:row.update(status=e.code,error=str(e))
    except Exception as e:row['error']=str(e)
    return row,''
def jget(url):
    r,t=get(url)
    try:return r,json.loads(t)
    except:return r,None
def official(id):
    r,j=jget('https://api.rmfon.pl/stations/'+id+'/playlist')
    rows=[x for x in j if isinstance(x,dict) and str(x.get('order'))=='0'] if isinstance(j,list) else []
    return {k:rows[0].get(k) for k in ['author','title','timestamp','lenght']} if len(rows)==1 else None
def norm(t):
    return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(str(t or '')).lower()) if c.isalnum() and not unicodedata.combining(c))
def eq(a,b):return bool(norm(a)) and norm(a)==norm(b)
def emit(r):print(json.dumps(r,ensure_ascii=False),flush=True)
def mount(url):
    p=up.urlparse(html.unescape(url));return mounts.get(p.path.strip('/').lower()) if (p.hostname or '').endswith('.rmfstream.pl') else None
stations=[]
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF'):continue
    name,url=p[:2];id=mount(url)
    if id and mapped.get(name,{}).get('url')!=url:stations.append({'name':name,'url':url,'id':id})
class Page(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.scripts=[];self.active=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.active=[a['href'],'']
        if tag=='script' and a.get('src'):self.scripts.append(a['src'])
    def handle_data(self,d):
        if self.active:self.active[1]+=d
    def handle_endtag(self,tag):
        if tag=='a' and self.active:self.links.append(self.active);self.active=None
def parse(t):
    p=Page()
    try:p.feed(t)
    except:pass
    return p
seeds=['https://uradio.pl/113680-fresh-pop.html','https://uradio.pl/113681-fresh-dance.html','https://uradio.pl/117111-rmf-maxx-poznan-868841.html','https://uradio.pl/167-rmf-on-rmf-top-30-wi-ta.html']
links={u:'' for u in seeds}
for u in seeds:
    r,t=get(u);p=parse(t)
    for href,label in p.links:
        v=up.urljoin(u,href);h=up.urlparse(v)
        if h.hostname=='uradio.pl' and re.match(r'^/\d+-.+\.html$',h.path) and re.search(r'rmf|fresh|fmf|top-100',h.path,re.I):links[up.urlunsplit((h.scheme,h.netloc,h.path,'',''))]=label.strip()
    emit({'provider':'uradio','stage':'catalogue',**r,'links':len(links)})
# Names are used only for discovery; verify identity by explicit URL/mount, or public broadcaster station slug.
def short(t):return norm(t).replace('rmf','').replace('classicplus','classic')
def relevant(u,label):
    slug=re.sub(r'^/\d+-','',up.urlparse(u).path).removesuffix('.html')
    n=short(label or slug)
    return any(short(s['name'])==n or (short(s['name']) and short(s['name']) in short(slug)) for s in stations)
selected=[u for u,label in links.items() if u in seeds or relevant(u,label)]
def uradio(u):
    r,t=get(u);id=re.search(r'/(\d+)-',up.urlparse(u).path)[1]
    raw=html.unescape(t).replace('\\/','/')
    allurls=list(dict.fromkeys(re.findall(r'https?://[^\s"\'<>\\]+',raw)))
    # Only the main player's first explicit data-stream-url; related station cards contaminate the rest.
    primary=re.search(r"""data-stream-url\s*=\s*["']([^"']+)["']""",raw,re.I)
    primaryUrl=primary[1] if primary else None
    primaryId=mount(primaryUrl) if primaryUrl else None
    officialLinks=[x for x in allurls if 'rmfon.pl/stacja/' in x][:5]
    api,j=jget('https://uradio.pl/api/widget/'+id+'/playlist?offset=0')
    songs=j.get('songs',[]) if isinstance(j,dict) else []
    songs=[x for x in songs if isinstance(x,dict) and isinstance(x.get('time'),(int,float))]
    latest=max(songs,key=lambda x:x['time'],default=None)
    matches=[]
    for st in stations:
        if st['id']!=primaryId:continue
        a=official(st['id'])
        age=api['checkedAt']-latest['time'] if latest else None
        currentAge=api['checkedAt']-a['timestamp'] if a and isinstance(a['timestamp'],(int,float)) else None
        current=bool(a and currentAge is not None and -10<=currentAge<=int(a['lenght'] or 0)+30)
        normal=bool(a and latest and eq(latest.get('artist'),a['author']) and eq(latest.get('song'),a['title']))
        reversedFields=bool(a and latest and eq(latest.get('song'),a['author']) and eq(latest.get('artist'),a['title']))
        matches.append({'station':st,'official':a,'exactTrack':normal or reversedFields,'orientation':'normal' if normal else 'reversed' if reversedFields else 'unmatched','age':age,'officialCurrent':current,'delay':latest['time']-a['timestamp'] if latest and a and isinstance(a['timestamp'],(int,float)) else None})
    return {'provider':'uradio','stage':'station',**r,'uradioId':id,'primaryUrl':primaryUrl,'primaryId':primaryId,'officialLinks':officialLinks,'api':api,'latest':latest,'matches':matches}
result=[]
for cycle in range(3):
    with cf.ThreadPoolExecutor(max_workers=4) as pool:
        batch=list(pool.map(uradio,selected))
    for r in batch:emit({'cycle':cycle,**r})
    result.extend(batch)
    if cycle<2:time.sleep(30)
# Check known ORB alias exceptions with HTML-decoded comparison, official freshness and track duration.
exceptions=[('2','pl.rfmclassicrock',1514),('29','pl.rfmclub',1511),('171','pl.2019discopolo',88927),('84','pl.rfmrockprogresywny',1517),('172','pl.maxxx2019',88921)]
def orb(row):
    id,alias,expected=row;r,j=jget('https://scraper.onlineradiobox.com/'+alias);a=official(id);j=j if isinstance(j,dict) else {}
    age=r['checkedAt']-j['updated'] if isinstance(j.get('updated'),(int,float)) else None
    raw=j.get('title')
    return {'provider':'orb','stage':'exception','id':id,'alias':alias,'expected':expected,'response':r,'identity':j.get('alias')==alias and j.get('stationId')==expected,'data':{k:j.get(k) for k in ['title','updated','stationId','iArtist','iName']},'age':age,'official':a,'exactTrack':bool(a and (eq(raw,a['author']+' '+a['title']) or eq(raw,a['title']+' '+a['author'])))}
for cycle in range(2):
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        for r in pool.map(orb,exceptions):emit({'cycle':cycle,**r})
    if cycle==0:time.sleep(20)
# Public official all-station page may expose different metadata route; inspect script references and CORS.
u='https://www.rmf.fm/radio-internetowe.html'
r,t=get(u);p=parse(t)
emit({'provider':'official','stage':'catalogue',**r,'scripts':[up.urljoin(u,x) for x in p.scripts],'markers':[m.group(0) for m in re.finditer(r'.{0,80}(?:nowPlaying|playlist|rmfon\.pl|rmf_top17|rmf_vibe).{0,120}',t,re.I)][:24]})
emit({'stage':'summary','unmapped':len(stations),'uradioPages':len(result),'uradioExact':sum(any(x['exactTrack'] for x in r['matches']) for r in result),'uradioBrowserCandidates':sum(r['api'].get('acao') in ('*',ORIGIN) and any(x['exactTrack'] for x in r['matches']) for r in result)})
,h.path) and re.search(r'rmf|fresh|fmf|top-100',h.path,re.I):links[up.urlunsplit((h.scheme,h.netloc,h.path,'',''))]=label.strip()
    emit({'provider':'uradio','stage':'catalogue',**r,'links':len(links)})
# Names are used only for discovery; verify identity by explicit URL/mount, or public broadcaster station slug.
def short(t):return norm(t).replace('rmf','').replace('classicplus','classic')
def relevant(u,label):
    slug=re.sub(r'^/\d+-','',up.urlparse(u).path).removesuffix('.html')
    n=short(label or slug)
    return any(short(s['name'])==n or (short(s['name']) and short(s['name']) in short(slug)) for s in stations)
selected=[u for u,label in links.items() if u in seeds or relevant(u,label)]
def uradio(u):
    r,t=get(u);id=re.search(r'/(\d+)-',up.urlparse(u).path)[1]
    raw=html.unescape(t).replace('\\/','/')
    allurls=list(dict.fromkeys(re.findall(r'https?://[^\s"\'<>\\]+',raw)))
    # Require explicit stream or official station path. Related links may be present, so report ambiguity.
    mids=sorted(set(v for x in allurls if (v:=mount(x))),key=int)
    officialLinks=[x for x in allurls if 'rmfon.pl/stacja/' in x][:20]
    markers=[m.group(0) for m in re.finditer(r'.{0,70}(?:stationId|radioId|streamUrl|/api/widget/|rmfstream\.pl).{0,100}',raw,re.I)][:16]
    api,j=jget('https://uradio.pl/api/widget/'+id+'/playlist?offset=0')
    songs=j.get('songs',[]) if isinstance(j,dict) else []
    songs=[x for x in songs if isinstance(x,dict)]
    latest=max(songs,key=lambda x:x.get('time',0) if isinstance(x.get('time'),(int,float)) else 0,default=None)
    matches=[]
    for st in stations:
        if st['id'] not in mids and not any(up.urlparse(x).path.rstrip('/').split('/')[-1]==up.urlparse(st['url']).path.strip('/') for x in officialLinks):continue
        a=official(st['id'])
        matches.append({'station':st,'official':a,'exactTrack':bool(a and latest and eq(latest.get('artist'),a['author']) and eq(latest.get('song'),a['title']))})
    return {'provider':'uradio','stage':'station',**r,'uradioId':id,'mountIds':mids,'officialLinks':officialLinks,'markers':markers,'api':api,'latest':latest,'matches':matches}
with cf.ThreadPoolExecutor(max_workers=4) as pool:
    result=list(pool.map(uradio,selected))
for r in result:emit(r)
# Check known ORB alias exceptions with HTML-decoded comparison, official freshness and track duration.
exceptions=[('2','pl.rfmclassicrock',1514),('29','pl.rfmclub',1511),('171','pl.2019discopolo',88927),('84','pl.rfmrockprogresywny',1517),('172','pl.maxxx2019',88921)]
def orb(row):
    id,alias,expected=row;r,j=jget('https://scraper.onlineradiobox.com/'+alias);a=official(id);j=j if isinstance(j,dict) else {}
    age=r['checkedAt']-j['updated'] if isinstance(j.get('updated'),(int,float)) else None
    raw=j.get('title')
    return {'provider':'orb','stage':'exception','id':id,'alias':alias,'expected':expected,'response':r,'identity':j.get('alias')==alias and j.get('stationId')==expected,'data':{k:j.get(k) for k in ['title','updated','stationId','iArtist','iName']},'age':age,'official':a,'exactTrack':bool(a and (eq(raw,a['author']+' '+a['title']) or eq(raw,a['title']+' '+a['author'])))}
for cycle in range(2):
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        for r in pool.map(orb,exceptions):emit({'cycle':cycle,**r})
    if cycle==0:time.sleep(20)
# Public official all-station page may expose different metadata route; inspect script references and CORS.
u='https://www.rmf.fm/radio-internetowe.html'
r,t=get(u);p=parse(t)
emit({'provider':'official','stage':'catalogue',**r,'scripts':[up.urljoin(u,x) for x in p.scripts],'markers':[m.group(0) for m in re.finditer(r'.{0,80}(?:nowPlaying|playlist|rmfon\.pl|rmf_top17|rmf_vibe).{0,120}',t,re.I)][:24]})
emit({'stage':'summary','unmapped':len(stations),'uradioPages':len(result),'uradioExact':sum(any(x['exactTrack'] for x in r['matches']) for r in result),'uradioBrowserCandidates':sum(r['api'].get('acao') in ('*',ORIGIN) and any(x['exactTrack'] for x in r['matches']) for r in result)})
