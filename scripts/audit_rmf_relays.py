"""Discover published RMF relay URLs and verify actual ICY/CORS; no production routing."""
import concurrent.futures as cf, json, pathlib, re, time, urllib.request as req, urllib.error as err, urllib.parse as up, html, collections, ipaddress, socket, unicodedata
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
mapped=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
stations={}
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF'):continue
    u=up.urlparse(p[1]);id=mounts.get(u.path.strip('/').lower())
    if id:stations[p[0]]={'name':p[0],'url':p[1],'id':id,'mapped':p[0] in mapped and mapped[p[0]]['url']==p[1]}
def emit(row):print(json.dumps(row,ensure_ascii=False),flush=True)
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(str(s or '')).lower()) if c.isalnum() and not unicodedata.combining(c))
def names(s):return norm(s).replace('radio','').replace('rmf','').replace('maxxx','maxx')
def direct(url):
    u=up.urlparse(url);h=u.hostname or ''
    return h.endswith('.rmfstream.pl') or h in ('rmfstream1.interia.pl','rmfstream2.interia.pl') or h.startswith(('195.150.20.','31.192.216.','217.74.72.'))
def safe(url):
    u=up.urlparse(url)
    if u.scheme not in ('http','https') or not u.hostname or u.username or u.password:return False
    try:return all(ipaddress.ip_address(a[4][0]).is_global for a in socket.getaddrinfo(u.hostname,u.port or (443 if u.scheme=='https' else 80),type=socket.SOCK_STREAM))
    except OSError:return False
class Redirect(req.HTTPRedirectHandler):
    def redirect_request(self,r,fp,code,msg,headers,newurl):
        if not safe(newurl):raise ValueError('Non-public redirect')
        return super().redirect_request(r,fp,code,msg,headers,newurl)
opener=req.build_opener(Redirect())
def get(url,kind='page',limit=1500000):
    row={'url':url,'kind':kind,'checkedAt':int(time.time())}
    hdr={'Origin':ORIGIN,'User-Agent':'AMIGAnRADIO/0.1.95 diagnostic','Accept':'*/*'}
    if kind=='icy':hdr['Icy-MetaData']='1'
    if kind=='options':hdr.update({'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'icy-metadata'})
    keys=['Content-Type','icy-name','icy-metaint','Access-Control-Allow-Origin','Access-Control-Allow-Headers','Access-Control-Expose-Headers','Access-Control-Allow-Methods','Location']
    try:
        if not safe(url):raise ValueError('Non-public or unresolved URL')
        with opener.open(req.Request(url,method='OPTIONS' if kind=='options' else 'GET',headers=hdr),timeout=7) as r:
            row.update(status=r.status,effective=r.geturl(),headers={k:r.headers.get(k) for k in keys})
            if kind=='options':return row,''
            if kind=='icy':
                n=int(r.headers.get('icy-metaint') or 0)
                if 0<n<=65536:
                    for _ in range(3):
                        if len(r.read(n))!=n:break
                        size=r.read(1)
                        if not size:break
                        meta=r.read(size[0]*16).rstrip(b'\0').decode('utf-8','replace')
                        m=re.search(r"StreamTitle='(.*?)';",meta)
                        if m:row['title']=m[1];break
                return row,''
            data=r.read(limit+1)
            if len(data)>limit:raise ValueError('response too large')
            return row,data.decode('utf-8-sig','replace')
    except err.HTTPError as e:row.update(status=e.code,error=str(e),headers={k:e.headers.get(k) for k in keys})
    except Exception as e:row['error']=str(e)
    return row,''
class Page(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.streams=[];self.a=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.a=[a['href'],'']
        for k,v in a.items():
            if v and (k in ('data-stream-url','stream','data-stream','data-audio','data-src','src') and (tag in ('audio','source') or 'stream' in k or 'audio' in k)):
                self.streams.append((tag,k,v))
    def handle_data(self,d):
        if self.a:self.a[1]+=d
    def handle_endtag(self,tag):
        if tag=='a' and self.a:self.links.append(self.a);self.a=None
def parse(s):
    p=Page()
    try:p.feed(s)
    except Exception:pass
    return p
targets={}
def add(provider,url,st=None):
    if not url.startswith(('http://','https://')) or direct(url):return
    if not safe(url):return
    row=targets.setdefault(url,{'url':url,'providers':[],'stations':[]})
    if provider not in row['providers']:row['providers'].append(provider)
    if st and st not in row['stations']:row['stations'].append(st)
def match_station(label,url=''):
    p=up.urlparse(url)
    id=mounts.get(p.path.strip('/').lower()) if direct(url) else None
    matches=[s for s in stations.values() if id and s['id']==id or names(s['name'])==names(label)]
    return matches[0] if len(matches)==1 else None
# Directory records: inspect declared and resolved URLs independently, not only station name.
records=[]
for mirror in ['https://de1.api.radio-browser.info','https://at1.api.radio-browser.info']:
    r,t=get(mirror+'/json/stations/byname/RMF?hidebroken=true&limit=1000')
    try:j=json.loads(t)
    except:j=None
    emit({'stage':'directory','provider':'radio-browser',**r,'records':len(j) if isinstance(j,list) else 0})
    if isinstance(j,list):records=j;break
for x in records:
    st=match_station(x.get('name',''),x.get('url_resolved',''))
    for key in ('url','url_resolved'):
        u=x.get(key,'')
        if u and not direct(u):add('radio-browser',u,st)
emit({'stage':'radio-browser-summary','records':len(records),'nonDirectUrls':len(targets),'hosts':sorted(set(up.urlparse(x).hostname for x in targets))})
# GETRADIO links are explicitly published for each station. Prefer unmapped channels and progressive.
r,t=get('https://getradio.reconv.pl/rmfon');p=parse(t)
count=0
for href,label in p.links:
    u=up.urljoin(r['url'],href)
    if up.urlparse(u).hostname!='getradio.reconv.pl' or 's=' not in up.urlparse(u).query:continue
    st=match_station(label)
    if st and (not st['mapped'] or st['id']=='84'):
        add('getradio',u,st);count+=1
emit({'stage':'directory','provider':'getradio',**r,'matchedLinks':count})
# Public station pages, no arbitrary open-proxy construction.
pages=[
 ('mro','https://myradioonline.pl/rmf-fm','RMF FM'),
 ('mro','https://myradioonline.pl/rmf-maxxx',''),
 ('mro','https://myradioonline.pl/rmf-classic','RMF Classic'),
 ('mro','https://myradioonline.pl/rmf-24','RMF - RADIO RMF24'),
 ('mro','https://myradioonline.pl/rmf-disco-polo','RMF Disco polo'),
 ('mro','https://myradioonline.pl/rmf-w-pracy','RMF - W Pracy'),
 ('rcast','https://www.rcast.net/dir/230765/rmf-fm','RMF FM'),
 ('radioguide','https://www.radioguide.fm/embed/polska/rmf-polska','RMF FM'),
 ('uradio','https://uradio.pl/113680-fresh-pop.html','RMF - FRESH Pop'),
 ('uradio','https://uradio.pl/113681-fresh-dance.html','RMF - FRESH Dance'),
 ('uradio','https://uradio.pl/117111-rmf-maxx-poznan-868841.html','RMF MAXX Poznań')
]
for provider,url,label in pages:
    r,t=get(url);p=parse(t);st=stations.get(label);streams=[]
    # Only explicit audio/player attributes or audio URL in page source. Never guess a generic proxy URL.
    for tag,k,v in (p.streams[:1] if provider=='uradio' else p.streams[:3]):
        u=up.urljoin(r['url'],html.unescape(v));streams.append(u);add(provider,u,st)
    raw=html.unescape(t).replace('\\/','/')
    matches=re.findall(r"""(?:audio\s+source|audioSource|streamUrl|stream_url|audio_url|streamurl|streamURL|proxyurl|proxyUrl|audioUrl|file)\s*['"]?\s*[:=]\s*['"](https?://[^'"<>\s]+)""",raw,re.I)
    for u in matches[:5]:streams.append(u);add(provider,u,st)
    emit({'stage':'page','provider':provider,**r,'streams':streams,'markers':[m.group(0) for m in re.finditer(r'.{0,55}(?:audio source|proxy|streamurl|stream_url|data-stream-url).{0,100}',raw,re.I)][:6]})
# Probe bounded samples. A redirect to a known RMF host is not a relay.
def tokens(h):return {x.strip().lower() for x in (h or '').split(',')}
def cors(h):return h.get('Access-Control-Allow-Origin') in ('*',ORIGIN)
def official(id):
    r,t=get('https://api.rmfon.pl/stations/'+id+'/playlist')
    try:j=json.loads(t);return next((x for x in j if str(x.get('order'))=='0'),None)
    except:return None
def probe(x):
    p,_=get(x['url'],'options');i,_=get(x['url'],'icy')
    ph=p.get('headers',{});ih=i.get('headers',{})
    effective=i.get('effective','')
    title=i.get('title','')
    allow=p.get('status') in (200,204) and cors(ph) and bool(tokens(ph.get('Access-Control-Allow-Headers'))&{'icy-metadata','*'})
    expose=cors(ih) and bool(tokens(ih.get('Access-Control-Expose-Headers'))&{'icy-metaint','*'})
    candidate=bool(title and effective.startswith('https://') and not direct(effective) and allow and expose)
    verified=[]
    if candidate:
        for st in x['stations']:
            a=official(st['id'])
            if a:
                raw=norm(title);match=raw in (norm(str(a.get('author',''))+' '+str(a.get('title',''))),norm(str(a.get('title',''))+' '+str(a.get('author',''))))
                verified.append({'station':st['name'],'match':match,'official':{k:a.get(k) for k in ['author','title','timestamp','lenght']}})
    return {'stage':'probe',**x,'options':p,'icy':i,'directRedirect':bool(effective and direct(effective)),'allowICY':allow,'exposeMetaint':expose,'candidate':candidate,'officialComparison':verified}
with cf.ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(probe,list(targets.values())[:100]))
for x in results:emit(x)
emit({'stage':'summary','discovered':len(targets),'tested':len(results),'directRedirects':sum(x['directRedirect'] for x in results),'icyTitles':sum(bool(x['icy'].get('title')) for x in results),'browserCandidates':sum(x['candidate'] for x in results),'exactMatches':sum(any(y['match'] for y in x['officialComparison']) for x in results)})
