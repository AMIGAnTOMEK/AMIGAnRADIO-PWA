"""Public catalogue/player discovery for unresolved RMF stations; no production traffic."""
import json,re,time,html,pathlib,urllib.request as req,urllib.error as err,urllib.parse as up,unicodedata
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
orb=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
ur=json.loads(re.search(r'const RMF_URADIO_HISTORY_097=(\{[^\n]+\});',app)[1])
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(s or '').casefold().replace('ł','l')) if c.isalnum() and not unicodedata.combining(c)).replace('rmfclassicclassic','rmfclassic')
targets={}
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF') or p[0] in orb or p[0] in ur or p[0] in ('RMF MAXX Poznań','RMF - RADIO RMF24','RMF24 WROCŁAW'):continue
    i=mounts.get(up.urlparse(p[1]).path.strip('/').lower())
    if i:targets[norm(p[0])]={'name':p[0],'id':i,'url':p[1]}
blocked=set()
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,limit=2200000,extra=None,read_body=True):
    host=up.urlparse(url).hostname
    row={'url':url,'checkedAt':int(time.time())}
    if host in blocked:return {**row,'error':'provider access/rate limit'},''
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN,**(extra or {})}),timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            b=r.read(limit+1) if read_body else b'';row['truncated']=len(b)>limit
            return row,b[:limit].decode('utf-8-sig','replace')
    except err.HTTPError as e:
        row.update(status=e.code,error=str(e))
        if e.code in (401,403,429):blocked.add(host)
    except Exception as e:row['error']=str(e)
    return row,''
class Page(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.scripts=[];self.options=[];self.a=None;self.o=None;self.attrs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.a=[a['href'],'']
        if tag=='option':self.o=[a.get('value'),'']
        if tag=='script' and a.get('src'):self.scripts.append(a['src'])
        d={k:v for k,v in a.items() if k.startswith('data-') and re.search(r'station|channel|stream|song|track|metadata|url|endpoint',k,re.I)}
        if d:self.attrs.append(d)
    def handle_data(self,d):
        if self.a:self.a[1]+=d
        if self.o:self.o[1]+=d
    def handle_endtag(self,tag):
        if tag=='a' and self.a:self.links.append(self.a);self.a=None
        if tag=='option' and self.o:self.options.append(self.o);self.o=None
def parse(t):
    p=Page()
    try:p.feed(t)
    except Exception:pass
    return p
def selected_scripts(u,p):
    return list(dict.fromkeys(up.urljoin(u,x) for x in p.scripts if up.urlparse(up.urljoin(u,x)).hostname in (up.urlparse(u).hostname,'www.phonostar.de','phonostar.de','www.radiotrucker.com','radiotrucker.com','www.odsluchane.eu','odsluchane.eu') and not re.search(r'jquery|bootstrap|analytics|consent|cookie|captcha|gtag|advert|hls\.|chart\.|moment\.|vendor',x,re.I)))
def snippets(t):
    out=[]
    for pattern in (r'now.?playing|now.?on.?air|current.?track|last.?played|song.?title|metadata|streamtitle|icy-metaint',r'/api/|/ajax/|jsonp|EventSource\(|fetch\(|\.ajax\(|\.getJSON\('):
        for m in list(re.finditer(pattern,t,re.I))[:30]:
            x=t[max(0,m.start()-120):m.end()+160]
            if re.search(r'authorization|password|secret|access.token|sessionid|csrf',x,re.I):continue
            if x not in out:out.append(x)
    return out[:35]
inspected=set()
def inspect_scripts(u,p):
    for v in selected_scripts(u,p)[:6]:
        if v in inspected:continue
        inspected.add(v);r,t=get(v)
        emit({'stage':'script',**r,'bytes':len(t),'hits':snippets(t)})
def readpage(u,stage):
    r,t=get(u);p=parse(t)
    emit({'stage':stage,**r,'scripts':selected_scripts(u,p),'attrs':p.attrs[:15],'hits':snippets(t)[:12]})
    return r,t,p


# Inspect the actual public metadata client's call site, not bundled HLS library.
u='https://player.phonostar.de/main.990584301c476f7a0ff0.js'
r,t=get(u,5000000)
hits=[]
for pattern in (r'\.metaUrl\b',r'\bmetaUrl\s*:',r'metadata\.phonostar\.de',r'getTrackInfo|getNowPlaying|trackinfo|nowPlaying|songTitle|currentSong',r'getMetadata|loadMetadata|streamMetadata'):
    found=[]
    for m in re.finditer(pattern,t,re.I):
        x=t[max(0,m.start()-220):m.end()+350]
        if re.search(r'authorization|password|secret|access.token|sessionid|csrf',x,re.I):continue
        if x not in found:found.append(x)
        if len(found)>=16:break
    hits.append({'pattern':pattern,'contexts':found})
emit({'stage':'phonostar-call-sites',**r,'bytes':len(t),'hits':hits})
# Inspect response headers on the exact public URL from the player configuration.
# No guessed commands, credential handling or private access.
u='https://metadata.phonostar.de/interfaces/phonostar_mobile_interface.json'
r,t=get(u,100000)
try:
    d=json.loads(t)
    shape=type(d).__name__
    keys=list(d) if isinstance(d,dict) else []
    preview={k:v for k,v in d.items() if k.lower() in ('error','message','status','code','result') and isinstance(v,(str,int,bool,type(None)))} if isinstance(d,dict) else {}
except Exception:
    shape='non-json';keys=[];preview={}
emit({'stage':'phonostar-public-interface',**r,'shape':shape,'keys':keys,'summary':preview})
