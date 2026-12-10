"""Inspect published RMF and Radiospis metadata surfaces for the remaining exact stations."""
import json,re,time,pathlib,urllib.request as req,urllib.error as err,urllib.parse as up,html,unicodedata,concurrent.futures as cf,threading
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
orb=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
ur=json.loads(re.search(r'const RMF_URADIO_HISTORY_097=(\{[^\n]+\});',app)[1])
targets={}
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(s).casefold().replace('ł','l')) if c.isalnum() and not unicodedata.combining(c))
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF') or p[0] in orb or p[0] in ur or p[0] in ('RMF MAXX Poznań','RMF - RADIO RMF24','RMF24 WROCŁAW'):continue
    i=mounts.get(up.urlparse(p[1]).path.strip('/').lower())
    if i:targets[norm(p[0])]={'name':p[0],'url':p[1],'id':i}
blocked=set();lock=threading.Lock()
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,limit=2500000):
    host=up.urlparse(url).hostname
    row={'url':url,'checkedAt':int(time.time())}
    with lock:
        if host in blocked:return {**row,'error':'provider access/rate limit'},''
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}),timeout=10) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            b=r.read(limit+1);row['truncated']=len(b)>limit
            return row,b[:limit].decode('utf-8-sig','replace')
    except err.HTTPError as e:
        row.update(status=e.code,error=str(e))
        if e.code in (401,403,429):
            with lock:blocked.add(host)
    except Exception as e:row['error']=str(e)
    return row,''
class Page(HTMLParser):
    def __init__(self):super().__init__();self.scripts=[];self.links=[];self.active=None;self.attrs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='script' and a.get('src'):self.scripts.append(a['src'])
        if tag=='a' and a.get('href'):self.active=[a['href'],'',a.get('title','')]
        if a.get('data-script') or a.get('data-url') or a.get('data-endpoint'):self.attrs.append({k:v for k,v in a.items() if k.startswith('data-')})
    def handle_data(self,d):
        if self.active:self.active[1]+=d
    def handle_endtag(self,tag):
        if tag=='a' and self.active:self.links.append(self.active);self.active=None
def parse(t):
    p=Page()
    try:p.feed(t)
    except:pass
    return p
def scripts(u,p,host):
    return list(dict.fromkeys(up.urljoin(u,x) for x in p.scripts if up.urlparse(up.urljoin(u,x)).hostname==host and not re.search(r'jquery|bootstrap|analytics|cookie|owl.carousel|sticky|consent|zgody|tracking|tracker|topbar',x,re.I)))
def inspect_js(u):
    r,t=get(u)
    hits={}
    for pattern in (r'jsonp|callback\s*:',r'/js-data/|/api/|api\.rmfon\.pl',r'now.?playing|onair|playlist|playlista|xradiorow',r'fetch\(|\.ajax\(|\.getJSON\(|EventSource\('):
        hits[pattern]=[t[max(0,m.start()-120):m.end()+180] for m in list(re.finditer(pattern,t,re.I))[:14]]
    emit({'stage':'js',**r,'bytes':len(t),'hits':hits})
emit({'stage':'targets','stations':list(targets.values())})
# Official site lists music in HTML; inspect its actual published client JS and data attributes.
u='https://www.rmf.fm/radio-internetowe.html'
r,t=get(u);p=parse(t)
rows=[]
for href,label,title in p.links:
    if 'rmfon.pl/stacja/' not in href:continue
    k=norm(re.sub(r'^Słuchaj stacji\s*','',title,flags=re.I))
    if k in targets:rows.append({'station':targets[k],'link':href,'text':label.strip()[:300]})
emit({'stage':'rmf-page',**r,'targetRows':rows,'scripts':scripts(u,p,'www.rmf.fm'),'dataAttrs':p.attrs[:30]})
for v in scripts(u,p,'www.rmf.fm')[:8]:inspect_js(v)
# Public Classic+ landing page only; no sign-in, paid resources, or access workarounds.
u='https://app.rmfon.pl/classicplus-dist/v1.7/index.html'
r,t=get(u);p=parse(t)
emit({'stage':'classic-public-shell',**r,'scripts':scripts(u,p,'app.rmfon.pl')})
for v in scripts(u,p,'app.rmfon.pl')[:4]:inspect_js(v)
# Discover real Radiospis station links, not guessed API routes.
seeds=['https://radiospis.pl/stacja/rmf-ladies','https://radiospis.pl/stacja/rmf-20s/playlista','https://radiospis.pl/stacja/rmf-classic-srodziemie/playlista','https://radiospis.pl/stacja/rmf-leniwa-niedziela/playlista']
r,t=get(seeds[0]);p=parse(t)
catalogues=[up.urljoin(seeds[0],href) for href,label,title in p.links if norm(label)=='stacje' and up.urlparse(up.urljoin(seeds[0],href)).hostname=='radiospis.pl']
links={}
for u in list(dict.fromkeys(catalogues))[:1]+seeds:
    r,t=get(u);p=parse(t)
    for href,label,title in p.links:
        v=up.urljoin(u,href);k=norm(label)
        if up.urlparse(v).hostname=='radiospis.pl' and up.urlparse(v).path.startswith('/stacja/') and k in targets:links[k]=v
    emit({'stage':'radiospis-discovery',**r,'matched':len(links),'scripts':scripts(u,p,'radiospis.pl'),'dataAttrs':p.attrs[:15]})
    for v in scripts(u,p,'radiospis.pl')[:3]:
        if v not in links.values():inspect_js(v)
    if 'radiospis.pl' in blocked:break
for k,u in list(links.items())[:21]:
    if 'radiospis.pl' in blocked:break
    r,t=get(u);p=parse(t)
    records=[]
    for href,label,title in p.links:
        if '/piosenka/' in href and label.strip():records.append({'link':href,'label':label.strip()})
    dates=re.findall(r'\b\d{2}-\d{2}-\d{4}\s+\d{2}:\d{2}\b',t)
    emit({'stage':'radiospis-station',**r,'station':targets[k],'songs':records[:8],'dates':dates[:8],'dataAttrs':p.attrs[:15]})
emit({'stage':'summary','remaining':len(targets),'officialRows':len(rows),'radiospisLinks':len(links),'blocked':list(blocked)})
