"""Verify public RCAST catalogue coverage and metadata against official current RMF."""
import sys,json,re,time,html,pathlib,urllib.request as req,urllib.parse as up,urllib.error as err,unicodedata,concurrent.futures as cf
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
mounts['maxxxpoz']='208' # published AAC mount, same as exact native Poznan station
mapped=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
stations={}
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF'):continue
    id=mounts.get(up.urlparse(p[1]).path.strip('/').lower())
    if id:stations[id]={'name':p[0],'url':p[1],'mapped':mapped.get(p[0],{}).get('url')==p[1]}
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url):
    row={'url':url,'checkedAt':int(time.time())}
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}),timeout=8) as r:
            row.update(status=r.status,effective=r.geturl(),acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'))
            b=r.read(1500001)
            if len(b)>1500000:raise ValueError('response too large')
            return row,b.decode('utf-8-sig','replace')
    except Exception as e:row['error']=str(e);return row,''
def jget(url):
    r,t=get(url)
    try:return r,json.loads(t)
    except:return r,None
def norm(x):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(str(x or '')).lower()) if c.isalnum() and not unicodedata.combining(c))
def identity(url):
    p=up.urlparse(url);h=p.hostname or ''
    if not (h.endswith('.rmfstream.pl') or h in ('rmfstream1.interia.pl','rmfstream2.interia.pl') or h.startswith(('195.150.20.','31.192.216.','217.74.72.'))):return None
    return mounts.get(p.path.strip('/').lower())
class Links(HTMLParser):
    def __init__(self):super().__init__();self.links=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.links.append(a['href'])
def parse(t):
    p=Links()
    try:p.feed(t)
    except:pass
    return p
seeds=['https://www.rcast.net/dir/230765/rmf-fm','https://www.rcast.net/dir/250062/rmf-classic','https://dir.rcast.net/radio/252869/rmf-maxxx','https://dir.rcast.net/radio/249318/rmf-classic-rock','https://dir.rcast.net/radio/254520/rmf-top-30-dance']
found={up.urlparse(u).path.split('/')[2]:u for u in seeds}
found['238925']='https://www.rcast.net/dir/238925/rmf-vibe'
# Target known published directory records first, including entries whose old names hide newer channels.
targeted='--targeted' in sys.argv
if targeted:
    found.update({rid:'https://www.rcast.net/dir/'+rid+'/'+slug for rid,slug in [
        ('252869','rmf-maxxx'),('254520','rmf-top-30-dance'),('254526','rmf-top-30-pl'),
        ('254519','rmf-top-30-pop'),('2623351','rmf-klasyka-polskiego-hip-hopu'),
        ('1014807','rmf-polska-alternatywa'),('254510','rmf-hop-bec'),('250114','rmf-top5'),
        ('250166','rmf-top3'),('250579','rmf-top4'),('238925','rmf-vibe')]})
else:
    for q,p in [('rmf',1),('rmf',2),('rmf',3),('rmf',4),('rmf',5),('rmf',6),('rmf rock',1),('rmf fresh',1),('rmf maxx',1),('rmf classic',1)]:
        u='https://www.rcast.net/dir?'+up.urlencode({'p':p,'q':q});r,t=get(u)
        links=[]
        for href in parse(t).links:
            v=up.urljoin(u,href);path=up.urlparse(v).path;m=re.match(r'^/(?:dir|radio)/(\d+)/([^/]+)',path)
            if m and up.urlparse(v).hostname in ('www.rcast.net','dir.rcast.net') and re.search(r'rmf|fresh|fmf',m[2],re.I):
                found.setdefault(m[1],v);links.append(m[1])
        emit({'stage':'catalogue',**r,'q':q,'page':p,'links':len(set(links))})
        time.sleep(.5)
emit({'stage':'catalogue-summary','uniquePublishedEntries':len(found)})
def page(entry):
    rid,url=entry
    path=up.urlparse(url).path.split('/')
    if up.urlparse(url).hostname=='dir.rcast.net' and len(path)>=4:url='https://www.rcast.net/dir/'+rid+'/'+path[3]
    r,t=get(url);raw=html.unescape(t).replace('\\/','/')
    allurls=list(dict.fromkeys(re.findall(r"""https?://[^\s"'<>\\]+""",raw)))
    meta='https://meta.rcast.net/'+rid
    ids=sorted(set(x for u in allurls if (x:=identity(u))),key=int)
    panel=re.search(r'<h2>Audio source</h2>[\s\S]{0,8000}?</section>',raw,re.I)
    panelText=panel[0] if panel else ''
    # Source panels sometimes omit scheme; only match published text, not related cards.
    values=re.findall(r'<div class="rc-source-value">([^<]+)</div>',panelText)
    source=values[0].strip() if values else ''
    rawPanel=[source if source.startswith(('https://','http://')) else 'https://'+source] if source else []
    panelIds=sorted(set(x for u in rawPanel if (x:=identity(u))),key=int)
    return {'stage':'entry','rid':rid,**r,'metaPublished':meta in allurls,'ids':panelIds or ids,'panelIds':panelIds,'panelSource':source,'sources':[u for u in allurls if identity(u)][:10]}
entries=[]
with cf.ThreadPoolExecutor(max_workers=2) as pool:
    for e in pool.map(page,list(found.items())[:15] if targeted else list(found.items())):
        entries.append(e);emit(e)
# Prefer unmet channels and progressive rock; at most 12 endpoints, two short samples.
candidates=[]
for e in entries:
    if not e['metaPublished'] or len(e['panelIds'])!=1:continue
    id=e['ids'][0]
    if id not in stations:continue
    if not stations[id]['mapped'] or id in ('84','5','7') or targeted:
        if not any(x[0]==id for x in candidates):candidates.append((id,e['rid']))
candidates=candidates[:12] # deliberately bounded live metadata requests
def sample(x):
    id,rid=x;r,j=jget('https://meta.rcast.net/'+rid)
    d=j.get('data',{}) if isinstance(j,dict) else {}
    if not isinstance(d,dict):d={}
    off,oj=jget('https://api.rmfon.pl/stations/'+id+'/playlist')
    a=next((x for x in oj if isinstance(x,dict) and str(x.get('order'))=='0'),None) if isinstance(oj,list) else None
    match=bool(a and norm(d.get('raw')) in (norm(str(a.get('author',''))+' '+str(a.get('title',''))),norm(str(a.get('title',''))+' '+str(a.get('author','')))))
    try:fresh=bool(a and -10<=off['checkedAt']-int(a['timestamp'])<=int(a['lenght'])+30)
    except:fresh=False
    return {'stage':'sample','id':id,'rid':rid,'station':stations[id]['name'],'response':r,'identity':str(d.get('id'))==rid and identity(d.get('stream_url') or '')==id,'source':d.get('source'),'raw':d.get('raw'),'artist':d.get('artist'),'title':d.get('title'),'official':{k:a.get(k) for k in ['author','title','timestamp','lenght']} if a else None,'exactTrack':match,'officialCurrent':fresh}
for cycle in range(2):
    with cf.ThreadPoolExecutor(max_workers=2) as pool:
        for x in pool.map(sample,candidates):emit({'cycle':cycle,**x})
    if cycle==0 and candidates:time.sleep(20)
emit({'stage':'summary','catalogueEntries':len(found),'inspected':len(entries),'candidates':len(candidates),'panelMatchedIds':sorted(set(id for e in entries if e['metaPublished'] for id in e['panelIds'] if id in stations),key=int),'unmappedPanelIds':sorted(set(id for e in entries if e['metaPublished'] for id in e['panelIds'] if id in stations and not stations[id]['mapped']),key=int),'failedPages':sum(e.get('status')!=200 for e in entries)})
